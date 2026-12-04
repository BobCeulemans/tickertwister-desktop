// SPDX-License-Identifier: AGPL-3.0-only
// Keep the original note keys so older dossiers and Mobile retain the author's text.
export const swotFields = [
 ['thesis', 'Strengths'], ['disconfirm', 'Weaknesses'],
 ['nextStep', 'Opportunities'], ['risks', 'Threats']
];

// A dossier stores local wall time (not UTC). Date-only reminders are due at 09:00.
export function dueReviews(entries, now = new Date(), timeZone) {
 const parts = new Intl.DateTimeFormat('sv-SE', {timeZone, year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).formatToParts(now);
 const p = Object.fromEntries(parts.map(({type,value}) => [type,value]));
 const minute = `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
 return entries.filter(({notes}) => {
  const date = notes.reviewDate;
  return date && notes.reviewAcknowledged !== date && (date.includes('T') ? date : date+'T09:00') <= minute;
 }).sort((a,b) => a.notes.reviewDate.localeCompare(b.notes.reviewDate));
}
