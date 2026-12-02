// SPDX-License-Identifier: AGPL-3.0-only
// Classification follows the business activity saved with each Yahoo snapshot.
export function reportedSectorModel(report) {
  const industry = String(report?.industry || '').trim().toLowerCase();
  const sector = String(report?.sector || '').trim().toLowerCase();
  if (/\bbanks?\b|\bbanking\b|\bthrifts?\b/.test(industry) || /^(banks?|banking)$/.test(sector)) return 'bank';
  const insurance = /insuranc|reinsur|insurer/.test(industry) || /insurance/.test(sector);
  if (insurance && !/broker|agenc/.test(industry)) return 'insurance';
  if (insurance || /^(financials?|financial services)$/.test(sector) || /credit services|payment (processing|processors?|services)|transaction (processing|services)/.test(industry)) return 'financial';
  return 'other';
}

function legacyIssuerSectorModel(report) {
  // Older releases assigned American Express a bank model by issuer identity.
  // This reproduces the defaults stored by those releases for dossier migration.
  if (Number(report?.cik) === 4962 || (report?.symbol === 'AXP' &&
      /^American Express(?: Company| Co\.?)?$/i.test(report.name || ''))) return 'bank';
  return reportedSectorModel(report);
}

export function isBuild33Method(method) {
  return method === 'damodaran-sector-v3' || method === 'sector-revenue-v3';
}

// Reconstruct build 33 exactly, including its broader bank classification.
function build33SectorModel(report) {
  const industry = String(report?.industry || '').toLowerCase();
  const sector = String(report?.sector || '').trim().toLowerCase();
  if (!sector || /^(financials?|financial services)$/.test(sector)) {
    if (/bank|credit services/.test(industry)) return 'bank';
    if (/insurance|financial conglomerates|asset management/.test(industry)) return 'insurance';
  }
  return legacyIssuerSectorModel(report);
}

// Keep historical classifications available to migrate saved automatic assumptions.
export function previousSectorModel(report, method) {
  if (method === 'damodaran-sector-v4' || method === 'damodaran-sector-v5') return sectorModel(report);
  if (isBuild33Method(method)) return build33SectorModel(report);
  if (method === 'sector-revenue-v2') return legacyIssuerSectorModel(report);
  if (method === 'sector-blend-v1') return reportedSectorModel(report);
  return 'other';
}

export function sectorModel(report) {
  const industry = String(report?.industry || '').trim().toLowerCase();
  const sector = String(report?.sector || '').trim().toLowerCase();
  if (industry === 'credit services') return 'credit';
  const financialSector = !sector || /^(financials?|financial services|banks?|banking)$/.test(sector);
  if (financialSector && industry.includes('bank')) return 'bank';
  if (financialSector && /insurance|financial conglomerates|asset management/.test(industry)) return 'insurance';
  const reported = reportedSectorModel(report);
  if (reported === 'bank') return financialSector ? 'financial' : 'other';
  return reported;
}

export function usesDefaultWacc(sector) {
  return sector === 'credit' || sector === 'financial';
}

// Keep the earnings proxy of formerly generic financial firms when they enter the
// insurance/holdings group. Discounting and growth still follow their new group.
export function sectorEarningsBasis(report, sector) {
  if (sector === 'credit') return 'other';
  return sector === 'insurance' && legacyIssuerSectorModel(report) === 'financial' ? 'financial' : sector;
}

export function directEquityModel(report) {
  const sector = sectorModel(report);
  return sector === 'bank' || sector === 'insurance';
}
