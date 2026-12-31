// Visitors who shared their number, per tenant: data/tenants/<id>/leads.json (one record per phone number).
// Unverified when the code is requested, Verified after the OTP check. Consent time and wording version are kept.
import crypto from "node:crypto";
import { readJson, tenantPath, withFileLock, writeJsonAtomic } from "./store.js";

const file = (tenantId) => tenantPath(tenantId, "leads.json");

export function readLeads(tenantId) {
  return readJson(file(tenantId), { leads: {} }).leads;
}

export function getLead(tenantId, leadId) {
  return readLeads(tenantId)[leadId] || null;
}

export function findLeadByPhone(tenantId, phone) {
  return Object.values(readLeads(tenantId)).find((l) => l.phone === phone) || null;
}

/** Creates or updates the lead for this tenant + phone. `verified` only ever goes from false to true. */
export async function upsertLead(tenantId, { phone, name, page, consentVersion, verified = false, ip }) {
  return withFileLock(file(tenantId), async () => {
    const data = readJson(file(tenantId), { leads: {} });
    const now = new Date().toISOString();
    let lead = Object.values(data.leads).find((l) => l.phone === phone);
    if (!lead) {
      lead = { id: crypto.randomUUID(), phone, name, verified: false, firstSeen: now, page, consentAt: now, consentVersion, ip };
      data.leads[lead.id] = lead;
    }
    Object.assign(lead, { name: name || lead.name, page: page || lead.page, lastSeen: now, ip: ip || lead.ip });
    if (consentVersion && consentVersion !== lead.consentVersion) Object.assign(lead, { consentAt: now, consentVersion });
    if (verified && !lead.verified) Object.assign(lead, { verified: true, verifiedAt: now });
    await writeJsonAtomic(file(tenantId), data);
    return { ...lead };
  });
}

export async function deleteLeadByPhone(tenantId, phone) {
  return withFileLock(file(tenantId), async () => {
    const data = readJson(file(tenantId), { leads: {} });
    const lead = Object.values(data.leads).find((l) => l.phone === phone);
    if (!lead) return null;
    delete data.leads[lead.id];
    await writeJsonAtomic(file(tenantId), data);
    return lead;
  });
}
