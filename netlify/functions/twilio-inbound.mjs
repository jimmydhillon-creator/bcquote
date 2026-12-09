// Twilio inbound SMS webhook for: CLAIM BCQ-XXXXXXXX
// Configure Twilio Messaging webhook to POST directly to:
// https://bcquote.ca/.netlify/functions/twilio-inbound

import {
  airtableFindLead,
  airtableUpdateLead,
  dispatchMode,
  normalizePhone,
  parseClaim,
  twimlMessage,
  validateTwilioSignature,
} from "./_dispatch-utils.mjs";

function xml(message, status = 200) {
  return new Response(twimlMessage(message), {
    status,
    headers: { "Content-Type": "text/xml; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export default async function handler(request) {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

  if (dispatchMode() !== "live") {
    return xml("BCQuote automated claiming is currently paused.");
  }

  const authToken = process.env.TWILIO_AUTH_TOKEN || "";
  const signature = request.headers.get("x-twilio-signature") || "";
  const raw = await request.text();
  const params = new URLSearchParams(raw);

  // Set TWILIO_WEBHOOK_URL to the exact URL entered in the Twilio console.
  const validationUrl = process.env.TWILIO_WEBHOOK_URL || request.url;
  const valid = validateTwilioSignature({ url: validationUrl, params, signature, authToken });
  if (!valid) {
    console.warn("Rejected inbound SMS with invalid Twilio signature.");
    return new Response("Forbidden", { status: 403 });
  }

  const from = normalizePhone(params.get("From") || "");
  const messageSid = String(params.get("MessageSid") || "").slice(0, 80);
  const leadId = parseClaim(params.get("Body") || "");

  if (!leadId) {
    return xml("BCQuote: reply CLAIM followed by the lead ID shown in the alert, for example CLAIM BCQ-12AB34CD.");
  }

  try {
    const record = await airtableFindLead(leadId);
    if (!record) return xml(`BCQuote: ${leadId} was not found. Check the lead ID and try again.`);

    const fields = record.fields || {};
    const assignedPhone = normalizePhone(fields["Contractor Phone"] || "");
    if (!from || !assignedPhone || from !== assignedPhone) {
      console.warn(`Unauthorized CLAIM attempt for ${leadId}.`);
      return xml("BCQuote: this phone number is not assigned to that lead.");
    }

    if (fields.Consent !== true) return xml("BCQuote: contact sharing is not authorized for this request.");
    const status = String(fields.Status || "").toUpperCase();
    if (status === "CLAIMED") {
      return xml(`BCQuote: ${leadId} has already been claimed. Check the earlier contact-details message.`);
    }
    if (status !== "OPEN") {
      return xml(`BCQuote: ${leadId} is not currently available to claim.`);
    }

    const claimedAt = new Date().toISOString();
    await airtableUpdateLead(record.id, {
      "Status": "CLAIMED",
      "Claimed At": claimedAt,
      ...(messageSid ? { "Claim Message SID": messageSid } : {}),
    });

    const contact = [
      `BCQuote ${leadId} claimed.`,
      "",
      fields.Name ? `Name: ${fields.Name}` : "",
      fields.Phone ? `Phone: ${fields.Phone}` : "",
      fields.Email ? `Email: ${fields.Email}` : "",
      fields.Municipality ? `City: ${fields.Municipality}` : "",
      fields["Postal Code"] ? `Postal: ${fields["Postal Code"]}` : "",
      fields.Service ? `Service: ${fields.Service}${fields["Service Detail"] ? ` — ${fields["Service Detail"]}` : ""}` : "",
      fields.Timeline ? `Timing: ${fields.Timeline}` : "",
      fields["Project Details"] ? `Project: ${fields["Project Details"]}` : "",
      "",
      "Please contact the homeowner promptly. The homeowner consented to one matched contractor contacting them about this request.",
    ].filter(Boolean).join("\n");

    return xml(contact);
  } catch (error) {
    console.error("BC Quote inbound CLAIM error; review protected provider records.");
    return xml("BCQuote: we couldn't process that claim just now. Please try again shortly.");
  }
}
