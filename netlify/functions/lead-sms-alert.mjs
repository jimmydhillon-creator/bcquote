// BC Quote contractor dispatch hook.
// Safe default: BCQUOTE_CONTRACTOR_SMS_MODE=off means current Netlify Forms/email flow is unchanged.
// dry-run: matched leads are written to Airtable but no SMS is sent.
// live: matched leads are written to Airtable and the assigned contractor receives a CLAIM SMS.

import { selectContractor } from "./_dispatch-config.mjs";
import {
  airtableCreateLead,
  airtableFindLead,
  airtableUpdateLead,
  dispatchMode,
  extractLead,
  makeLeadId,
  twilioSendSms,
} from "./_dispatch-utils.mjs";

export default {
  async formSubmitted(event) {
    const mode = dispatchMode();
    if (mode === "off") {
      console.log("BC Quote contractor SMS dispatch is OFF; Netlify Forms/email continues normally.");
      return;
    }

    const lead = extractLead(event?.data || {});

    // Ignore contact forms/unrelated submissions and never route without homeowner consent.
    if (!lead.city || !lead.category || !lead.phone || !lead.name) return;
    if (!lead.consent) {
      console.warn("BC Quote contractor dispatch skipped: contact-sharing consent missing.");
      return;
    }

    const contractor = selectContractor({ city: lead.city, category: lead.category, detail: lead.detail });
    if (!contractor) {
      console.log(`BC Quote lead has no automatic contractor match: ${lead.category || lead.detail} / ${lead.city}`);
      return;
    }

    const leadId = makeLeadId(lead);

    // Idempotency: form event retries should not create duplicate contractor alerts.
    const existing = await airtableFindLead(leadId);
    if (existing) {
      console.log(`BC Quote dispatch already recorded for ${leadId}; duplicate event ignored.`);
      return;
    }

    const service = lead.detail ? `${lead.category || "Project"} — ${lead.detail}` : (lead.category || "Home service");
    const createdAt = lead.leadTimestamp || new Date().toISOString();

    const record = await airtableCreateLead({
      "Lead ID": leadId,
      "Created At": createdAt,
      "Name": lead.name,
      "Phone": lead.phone,
      ...(lead.email ? { "Email": lead.email } : {}),
      "Municipality": lead.city,
      ...(lead.postalCode ? { "Postal Code": lead.postalCode } : {}),
      "Service": lead.category || "Home service",
      ...(lead.detail ? { "Service Detail": lead.detail } : {}),
      ...(lead.timeline ? { "Timeline": lead.timeline } : {}),
      ...(lead.projectDetails ? { "Project Details": lead.projectDetails } : {}),
      ...(lead.landingPage ? { "Source URL": lead.landingPage } : {}),
      "Form Name": lead.formName,
      "Status": mode === "dry-run" ? "DRY RUN" : "OPEN",
      "Contractor ID": contractor.id,
      "Contractor Name": contractor.name,
      "Contractor Phone": contractor.phone,
      "Consent": true,
    });

    if (mode === "dry-run") {
      console.log(`BC Quote dry-run recorded ${leadId} -> ${contractor.name}; no SMS sent.`);
      return;
    }

    const smsBody = [
      `BCQuote lead ${leadId}`,
      `${lead.city}: ${service}`,
      lead.timeline ? `Timing: ${lead.timeline}` : "",
      `Reply CLAIM ${leadId} to receive the homeowner's contact details.`,
    ].filter(Boolean).join("\n");

    try {
      const sent = await twilioSendSms({ to: contractor.phone, body: smsBody });
      await airtableUpdateLead(record.id, {
        "Alert Message SID": sent.sid || "",
        "Alert Sent At": new Date().toISOString(),
      });
      console.log(`BC Quote contractor alert sent: ${leadId} -> ${contractor.name}`);
    } catch (error) {
      await airtableUpdateLead(record.id, {
        "Status": "SMS ERROR",
        "Dispatch Error": String(error?.message || error).slice(0, 500),
      }).catch(() => {});
      console.error(`BC Quote contractor SMS failed for ${leadId}. Review protected provider records.`);
    }
  },
};
