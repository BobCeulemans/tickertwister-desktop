// SPDX-License-Identifier: AGPL-3.0-only
import {finite} from './finance.mjs';
import {savedStatementValue} from './valuationBalance.mjs';

const reitCapexFields = ['CapitalExpenditure', 'PurchaseOfInvestmentProperties', 'AdditionsToRealEstate',
  'NetInvestmentPropertiesPurchaseAndSale', 'CapitalExpenditureReported'];

// The engine retains the complete annual Yahoo cash-flow table in each snapshot.
// Never combine an investment from one year with depreciation from another year.
export function reitMaintenanceCapex(year, cashFlows) {
  for (const field of reitCapexFields) {
    const value = field === 'CapitalExpenditure' && finite(year.capex)
      ? year.capex : savedStatementValue(cashFlows, field, year.end);
    if (finite(value)) {
      const investment = Math.abs(value);
      return {field, investment, amount:year.da > 0 && finite(year.da) ? Math.min(investment, .50 * year.da) : investment};
    }
  }
  if (finite(year.income) && finite(year.da) && year.da > 0) {
    return {field:null, investment:null, amount:.35 * year.da};
  }
  return null;
}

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
  if (['damodaran-sector-v4','damodaran-sector-v5','damodaran-sector-v6'].includes(method)) return sectorModel(report, false);
  if (isBuild33Method(method)) return build33SectorModel(report);
  if (method === 'sector-revenue-v2') return legacyIssuerSectorModel(report);
  if (method === 'sector-blend-v1') return reportedSectorModel(report);
  return 'other';
}

export function sectorModel(report, includeRealEstate = true) {
  const industry = String(report?.industry || '').trim().toLowerCase();
  const sector = String(report?.sector || '').trim().toLowerCase();
  if (includeRealEstate && /reit|real estate/.test(sector + ' ' + industry)) return 'reit';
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
