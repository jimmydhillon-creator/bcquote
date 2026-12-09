import crypto from "node:crypto";

export function clean(value, max = 1000) {
  return String(value ?? "")
    .replace(/\0/g, "")
    .replace(/\r/g, "")
    .trim()
    .slice(0, max);
}

export function oneLine(value, max = 180) {
  return clean(value, max).replace(/\s+/g, " ");
}

export function normalizePhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (String(value ?? "").startsWith("+") && digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  return "";
}

export function consentGiven(value) {
  const v = String(value ?? "").trim().toLowerCase();
  return ["true", "yes", "on", "1", "checked", "i agree", "yes - phone, text or email about this project"].includes(v) || Boolean(value === true);
}

export function extractLead(data = {}) {
  const category = oneLine(
    data["Service category"] ||
      (data["Roofing need"] ? "Roofing" : "") ||
      data["Service Category"] ||
      "",
    120,
  );

  const detail = oneLine(
    data["Service need"] || data["Roofing need"] || data["Service Need"] || "",
    180,
  );

  return {
    formName: oneLine(data["form-name"] || data.form_name || "", 120),
    routingStatus: oneLine(data["Routing status"] || data["Routing Status"] || "", 120),
    name: oneLine(data.Name || data.name || "", 120),
    phone: normalizePhone(data.Phone || data.phone || ""),
    email: oneLine(data.email || data.Email || "", 180),
    city: oneLine(data.City || data.city || "", 120),
    postalCode: oneLine(data["Postal code"] || data.postal_code || "", 20),
    category,
    detail,
    timeline: oneLine(data.Timeline || data.timeline || "", 100),
    projectDetails: clean(data["Project details"] || data.description || "", 3000),
    landingPage: clean(data.landing_page || data.first_landing_page || "", 500),
    leadTimestamp: oneLine(data.lead_timestamp || "", 80),
    consent: consentGiven(data["Contact consent"] || data.consent),
  };
}

export function makeLeadId(lead) {
  const fingerprint = [
    lead.formName,
    lead.leadTimestamp,
    lead.phone,
    lead.city,
    lead.category,
    lead.detail,
  ].join("|");

  const digest = crypto.createHash("sha256").update(fingerprint || crypto.randomUUID()).digest("hex").slice(0, 8).toUpperCase();
  return `BCQ-${digest}`;
}

function airtableConfig() {
  const pat = process.env.AIRTABLE_PAT || "";
  const baseId = process.env.AIRTABLE_BASE_ID || "";
  const tableName = process.env.AIRTABLE_TABLE_NAME || "Leads";
  if (!pat || !baseId || !tableName) throw new Error("Airtable environment variables are incomplete.");
  return { pat, baseId, tableName };
}

function airtableUrl(recordId = "") {
  const { baseId, tableName } = airtableConfig();
  const root = `https://api.airtable.com/v0/${encodeURIComponent(baseId)}/${encodeURIComponent(tableName)}`;
  return recordId ? `${root}/${encodeURIComponent(recordId)}` : root;
}

function airtableHeaders() {
  const { pat } = airtableConfig();
  return { Authorization: `Bearer ${pat}`, "Content-Type": "application/json" };
}

export async function airtableCreateLead(fields) {
  const response = await fetch(airtableUrl(), {
    method: "POST",
    headers: airtableHeaders(),
    body: JSON.stringify({ fields }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Airtable create failed (${response.status}): ${JSON.stringify(data).slice(0, 500)}`);
  return data;
}

function escapeFormulaString(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export async function airtableFindLead(leadId) {
  airtableConfig();
  const formula = `{Lead ID}='${escapeFormulaString(leadId)}'`;
  const url = `${airtableUrl()}?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`;
  const response = await fetch(url, { headers: airtableHeaders() });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Airtable lookup failed (${response.status}): ${JSON.stringify(data).slice(0, 500)}`);
  return data.records?.[0] || null;
}

export async function airtableUpdateLead(recordId, fields) {
  const response = await fetch(airtableUrl(recordId), {
    method: "PATCH",
    headers: airtableHeaders(),
    body: JSON.stringify({ fields }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Airtable update failed (${response.status}): ${JSON.stringify(data).slice(0, 500)}`);
  return data;
}

export async function twilioSendSms({ to, body }) {
  const sid = process.env.TWILIO_ACCOUNT_SID || "";
  const token = process.env.TWILIO_AUTH_TOKEN || "";
  const from = process.env.TWILIO_FROM_NUMBER || "";
  if (!sid || !token || !from) throw new Error("Twilio environment variables are incomplete.");

  const form = new URLSearchParams({ To: to, From: from, Body: body });
  const auth = Buffer.from(`${sid}:${token}`).toString("base64");
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Twilio send failed (${response.status}): ${JSON.stringify(data).slice(0, 500)}`);
  return data;
}

export function dispatchMode() {
  const mode = String(process.env.BCQUOTE_CONTRACTOR_SMS_MODE || "off").trim().toLowerCase();
  return ["off", "dry-run", "live"].includes(mode) ? mode : "off";
}

export function parseClaim(body) {
  const match = String(body ?? "").trim().match(/^CLAIM\s+(BCQ-[A-F0-9]{8})\s*$/i);
  return match ? match[1].toUpperCase() : "";
}

export function validateTwilioSignature({ url, params, signature, authToken }) {
  if (!url || !signature || !authToken) return false;
  const pairs = [];
  for (const [key, value] of params.entries()) pairs.push([key, value]);
  pairs.sort((a, b) => {
    const byKey = Buffer.from(a[0]).compare(Buffer.from(b[0]));
    if (byKey !== 0) return byKey;
    return Buffer.from(a[1]).compare(Buffer.from(b[1]));
  });
  let payload = url;
  for (const [key, value] of pairs) payload += key + value;
  const expected = crypto.createHmac("sha1", authToken).update(payload).digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function xmlEscape(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function twimlMessage(message = "") {
  const body = message ? `<Message>${xmlEscape(message)}</Message>` : "";
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`;
}
