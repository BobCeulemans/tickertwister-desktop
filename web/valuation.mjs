// SPDX-License-Identifier: AGPL-3.0-only
import {finite, cagr, decimalRatio} from './finance.mjs';
import {sectorModel, previousSectorModel, sectorEarningsBasis, directEquityModel, isBuild33Method, reitMaintenanceCapex} from './valuationSector.mjs';
import erpTable from '../engine/data/damodaran_erp_2026.json' with {type:'json'};
import {marketValue} from './presentation.mjs';
import {modelShares,majorQuoteUnit} from './valuationShares.mjs';
import {historicalShares, savedStatementValue, valuationBalance} from './valuationBalance.mjs';
import {waccAccounts} from './waccAccounts.mjs';
import {taxReference} from './statutoryTax.mjs';
import {comparablePrice, dividendInStatementCurrency, fxRate} from './currency.mjs';

const million = 1e6;
const projectionYears = 10;

// Compare the market price with 85–115% of the model value per ordinary share.
export function valuationRating(value) {
  if (!finite(value?.perShare) || !finite(value.price) || value.price <= 0 || value.error) return null;
  if (value.perShare <= 0) return 'overvalued';
  const {numerator, denominator} = decimalRatio(value.price, value.perShare);
  const market = 100n * numerator;
  if (market > 115n * denominator) return 'overvalued';
  if (market < 85n * denominator) return 'undervalued';
  return 'fair';
}

export const currentEarningsMethod = 'damodaran-sector-v6';
const text = value => finite(value) ? String(Number(value.toPrecision(12))) : '';
const percentInput = value => finite(value) ? String(Number(value.toFixed(4))) : '';
const numeric = value => (typeof value === 'number' || typeof value === 'string' && value.trim()) ? Number(value) : NaN;

export {riskFreeObservation, treasuryReference} from './riskFree.mjs';
import {riskFreeObservation} from './riskFree.mjs';

export function currentTreasury(report) {
  return riskFreeObservation(report,'cashFlow') !== null;
}

export function minimumDiscountRate(report) {
  return Math.max(6, riskFreeObservation(report,'cashFlow')?.yield ?? 0);
}

export function historicalOwnerEarnings(report, sector=sectorModel(report)) {
  const basis = sectorEarningsBasis(report,sector);
  const equityProxy = basis === 'bank' || basis === 'insurance';
  const cashFlows = report.originalTables?.find(table => table.title === 'Kasstromen');
  const years = [...(report.years || [])].sort((a,b) => a.end.localeCompare(b.end));
  return years.map(year => {
    const {income: netIncome} = year;
    const depreciation = finite(year.da) ? year.da : null;
    const capex = finite(year.capex) ? Math.abs(year.capex) : null;
    const workingCapitalCashEffect = year.workingCapitalCashEffect ??
      savedStatementValue(cashFlows, 'ChangeInWorkingCapital', year.end);
    const reitCapex = basis === 'reit' ? reitMaintenanceCapex(year,cashFlows) : null;
    const maintenanceCapex = basis === 'reit' ? reitCapex?.amount ?? null
      : finite(capex) && finite(depreciation) && depreciation >= 0 ? Math.min(capex, depreciation) : null;
    // Missing source cells stay missing. Zero assumptions apply only to components in this model.
    const assumedZero = [];
    const investment = basis === 'financial' ? capex : maintenanceCapex;
    if (!equityProxy && basis !== 'reit' && depreciation === null) assumedZero.push('Depreciation & amortisation');
    if (!equityProxy && basis !== 'reit' && investment === null) assumedZero.push(basis === 'financial' ? 'Capital expenditure' : 'Maintenance capex estimate');
    if (basis === 'other' && !finite(workingCapitalCashEffect)) assumedZero.push('Working capital cash effect');
    let ownerEarnings = null;
    if (finite(netIncome)) {
      if (basis === 'reit') {
        if (finite(depreciation) && finite(maintenanceCapex)) ownerEarnings = netIncome + depreciation - maintenanceCapex;
      } else if (equityProxy) ownerEarnings = netIncome;
      else if ((depreciation ?? 0) >= 0) ownerEarnings = netIncome + (depreciation ?? 0) - (investment ?? 0)
        + (basis === 'other' && finite(workingCapitalCashEffect) ? workingCapitalCashEffect : 0);
    }
    const directFcf = finite(year.cfo) && finite(capex) ? year.cfo - capex : null;
    return {end: year.end, revenue:year.revenue, netIncome, depreciation, capex, directFcf, maintenanceCapex, reitCapex, workingCapitalCashEffect, ownerEarnings, assumedZero};
  });
}

function growthHistory(rows, key) {
  const sample = rows.filter(row => finite(row[key]));
  const ends = sample.length > 1 ? [sample[0], sample.at(-1)] : [];
  return {growth:cagr(ends,key), period:ends.length ? ends.map(row=>row.end.slice(0,4)).join('–') : null, ends};
}

function earningsGrowthBand(rows, sector, revenuePolicy, [strictCap, moderateCap]) {
  const earnings = growthHistory(rows, 'ownerEarnings');
  const income = growthHistory(rows, 'netIncome');
  const revenue = growthHistory(rows, 'revenue');
  // All inputs to the blend must cover the same fiscal endpoints.
  const useRevenue = revenuePolicy && !['other','credit','reit'].includes(sector);
  const available = useRevenue ? [revenue, income, earnings] : [earnings, income, revenue];
  const anchor = available.find(series => finite(series.growth));
  const ends = anchor?.ends || [];
  const oe = cagr(ends, 'ownerEarnings'), ni = cagr(ends, 'netIncome'), sales = cagr(ends, 'revenue');
  const signals = [ni, sales].filter(finite);
  if (sector !== 'bank' && sector !== 'insurance' && finite(oe)) signals.push(oe);
  const diverges = !useRevenue && [oe,ni,sales].every(finite) && (oe < Math.min(ni,sales)-.10 || oe > Math.max(ni,sales)+.10);
  let suggested, method;
  if (useRevenue) {
    suggested = anchor?.growth ?? null;
    method = anchor === revenue ? 'Revenue growth before caps' :
      anchor === income ? 'Net income growth fallback' : 'Owner earnings growth fallback';
  } else {
    const mean = signals.length ? signals.reduce((a,b)=>a+b,0) / signals.length : null;
    suggested = diverges ? ni : mean;
    method = diverges ? 'Net income growth fallback' : 'Growth estimate before caps';
  }
  const floor = -20;
  const limit = cap => finite(suggested) ? percentInput(Math.max(floor, Math.min(cap, suggested*100))) : '';
  return {historical:earnings.growth, period:earnings.period, incomeGrowth:income.growth, incomePeriod:income.period,
    revenueGrowth:revenue.growth, revenuePeriod:revenue.period, suggested, suggestedPeriod:anchor?.period||null,
    method, diverges, comparable:{oe, ni, sales}, floor, strictCap, moderateCap, strict:limit(strictCap), moderate:limit(moderateCap)};
}

export function historicalGrowthBand(report) {
  const sector = sectorModel(report);
  return sectorGrowthBand(historicalOwnerEarnings(report,sector),sector);
}

// Build 37 used only reported standard CapEx and required positive depreciation.
// Recover its defaults when reopening a dossier, leaving personal inputs intact.
export function build37ReitDefaults(report) {
  const rows = historicalOwnerEarnings(report, 'reit').map(row => {
    const reported = finite(row.netIncome) && finite(row.depreciation) && row.depreciation > 0 && finite(row.capex);
    return {...row, ownerEarnings:reported ? row.netIncome + row.depreciation - Math.min(row.capex, .50 * row.depreciation) : null};
  });
  const {starting} = startingEarnings(rows);
  return {ownerEarnings:text(finite(starting) ? starting / million : null), growth:sectorGrowthBand(rows, 'reit').strict};
}

function sectorGrowthBand(rows, sector) {
  const caps = sector === 'bank' ? [5,6] : sector === 'insurance' ? [6,8] : sector === 'reit' ? [4,6] : [10,12];
  return earningsGrowthBand(rows,sector,true,caps);
}

function threeYearAverage(rows, key) {
  const lastThree = rows.slice(-3);
  const consistent = lastThree.length === 3 && lastThree.every((row,index) => {
    if (!finite(row[key])) return false;
    if (!index) return true;
    const days = (Date.parse(row.end)-Date.parse(lastThree[index-1].end))/864e5;
    return days >= 330 && days <= 400;
  });
  return consistent ? lastThree.reduce((sum,row)=>sum+row[key],0)/3 : null;
}

function startingEarnings(rows) {
  const latest = rows.at(-1)?.ownerEarnings ?? null;
  const average = threeYearAverage(rows,'ownerEarnings');
  const normalized = finite(average) && Math.abs(latest-average) > .30*Math.abs(average);
  return {average, normalized, starting:normalized ? average : latest};
}

function sectorStartingEarnings(rows, sector) {
  if (sector !== 'bank') return startingEarnings(rows);
  const latest = rows.findLast(row => finite(row.netIncome));
  return {starting:latest ? latest.netIncome * .65 : null, average:null, normalized:false};
}

// Only the projection base changes. The annual rows and their historical growth
// continue to use the signed cash effects actually reported for those years.
function workingCapitalAdjustment(rows, earningsBasis) {
  const latest = rows.at(-1);
  if (earningsBasis !== 'other' || !finite(latest?.netIncome) || latest.netIncome <= 0 ||
      !finite(latest.ownerEarnings) || !finite(latest.workingCapitalCashEffect)) return null;
  const threshold = -.25 * latest.netIncome;
  if (latest.workingCapitalCashEffect >= threshold) return null;
  const lastThree = rows.slice(-3);
  const sample = lastThree.filter(row => finite(row.workingCapitalCashEffect));
  const mean = sample.reduce((sum,row) => sum + row.workingCapitalCashEffect, 0) / sample.length;
  const balanceEstimate = latest.ownerEarnings - latest.workingCapitalCashEffect + mean;
  const latestFcf = latest.directFcf;
  const fcfThreshold = finite(latestFcf) && latestFcf > 0 ? .60 * latestFcf : null;
  const meanFcf = threeYearAverage(lastThree,'directFcf');
  const useFcf = mean < threshold && fcfThreshold !== null && balanceEstimate < fcfThreshold && finite(meanFcf);
  return {raw:latest.workingCapitalCashEffect, mean, threshold, balanceEstimate, latestFcf, fcfThreshold, meanFcf,
    useFcf, starting:useFcf ? meanFcf : balanceEstimate, years:sample.map(row => row.end),
    fcfHistory:lastThree.map(row=>({end:row.end, fcf:row.directFcf}))};
}

// Reconstruct the default offered when a dossier was saved so personal edits survive a model update.
export function previousEarningsDefaults(report, method) {
  const sector = previousSectorModel(report,method);
  const rows = historicalOwnerEarnings(report,sector);
  if (isBuild33Method(method) || ['damodaran-sector-v4','damodaran-sector-v5','damodaran-sector-v6'].includes(method)) {
    let {starting} = sectorStartingEarnings(rows, sector);
    if (method === 'damodaran-sector-v5') {
      // Identify automatic amounts from the provisional model when opening old dossiers.
      const adjustment = workingCapitalAdjustment(rows, sectorEarningsBasis(report,sector));
      if (adjustment) starting = adjustment.mean < adjustment.threshold
        ? rows.at(-1).ownerEarnings - adjustment.raw : adjustment.balanceEstimate;
    }
    if (method === 'damodaran-sector-v6') {
      const adjustment = workingCapitalAdjustment(rows, sectorEarningsBasis(report,sector));
      if (adjustment) starting = adjustment.starting;
    }
    return {growth:sectorGrowthBand(rows,sector).strict, ownerEarnings:text(finite(starting) ? starting/million : null)};
  }
  if (method === 'sector-blend-v1' || method === 'sector-revenue-v2') {
    const {starting} = startingEarnings(rows);
    return {growth:earningsGrowthBand(rows,sector,method === 'sector-revenue-v2',[10,12]).strict,
      ownerEarnings:text(finite(starting) ? starting/million : null)};
  }
  const last = rows.at(-1)?.ownerEarnings;
  const cagr = growthHistory(rows,'ownerEarnings').growth;
  return {ownerEarnings:text(finite(last) ? last/million : null),
    growth:finite(cagr) ? percentInput(Math.max(-20,Math.min(10,cagr*100))) : ''};
}

export function historicalOwnerEarningsGrowth(report) {
  return historicalGrowthBand(report).historical;
}

// Both prices use the same earnings, rate, perpetual growth, debt and shares as the active DCF.
export function valuationGrowthBand(report,inputs) {
  const band = historicalGrowthBand(report);
  if (band.suggested === null) return {...band, strictValue:null, moderateValue:null};
  const priceAt = growth => calculateValuation(report,{...inputs,growth}).perShare ?? null;
  const strictValue = priceAt(band.strict);
  return {...band, strictValue, moderateValue:band.strict===band.moderate ? strictValue : priceAt(band.moderate)};
}

export function valuationSources(report) {
  const sector = sectorModel(report);
  const rows = historicalOwnerEarnings(report,sector);
  const latestIncome = sector === 'bank' ? rows.findLast(row => finite(row.netIncome)) : null;
  const latest = latestIncome || rows.at(-1) || {};
  const data = report.valuationData || {};
  const balances = [...(report.quarters || []), ...(report.years || [])].sort((a,b) => b.end.localeCompare(a.end));
  const balance = valuationBalance(report,balances);
  // Older normalized 'shares' can refer to ShareIssued including treasury
  // stock. Use reported outstanding shares or an identified ordinary count.
  let shares = modelShares(report).valuationShares;
  // Legacy SEC dossiers use CommonStockSharesOutstanding for the annual count.
  if ((!finite(shares) || shares <= 0) && report.schema !== 'yahoo39-v1' && report.cik) {
    shares = balances.find(row => finite(row.shares) && row.shares > 0)?.shares;
  }
  if (!(finite(shares) && shares > 0)) {
    const table = report.originalTables?.find(item => item.title === 'Balans');
    for (const end of [...(table?.dates || [])].sort().reverse()) {
      shares = savedStatementValue(table, 'OrdinarySharesNumber', end);
      if (finite(shares) && shares > 0) break;
      const issued = savedStatementValue(table, 'ShareIssued', end);
      const treasury = savedStatementValue(table, 'TreasurySharesNumber', end);
      shares = finite(issued) && finite(treasury) && treasury >= 0 ? issued - treasury : null;
      if (finite(shares) && shares > 0) break;
    }
  }
  const earningsBasis = sectorEarningsBasis(report,sector);
  const adjustment = workingCapitalAdjustment(rows, earningsBasis);
  const base = adjustment
    ? {starting:adjustment.starting, average:null, normalized:false}
    : sectorStartingEarnings(rows, sector);
  const missingAffoInputs = earningsBasis==='reit' ? [
    ...(!finite(latest.netIncome)?['Net income']:[]),
    ...(!finite(latest.depreciation)?['Depreciation & amortisation']:[]),
    ...(finite(latest.depreciation) && latest.depreciation<=0 && !latest.reitCapex ? ['Capital expenditure']:[])
  ] : [];
  const reitCapexYears = sector === 'reit' ? rows.slice(base.normalized ? -3 : -1) : [];
  return {...data, ...latest, ...base, sector, earningsBasis, missingAffoInputs, reitCapexYears, workingCapitalAdjustment:adjustment,
    ownerEarningsDate:latest.end, ...balance, shareHistory:historicalShares(report), shares};
}

// Yahoo supplies the quote and market capitalisation in market units. The model
// and the conversion used for its safety margin stay in statement currency.
export function valuationMarket(report) {
  const quote = report.quote;
  const currency = quote?.currency;
  if (!currency) return {currency:null, price:null, capitalisation:null};
  const price = finite(quote.price) && quote.price > 0 ? quote.price : null;
  // A subunit quote (e.g. GBp) does not establish the unit of Yahoo's market cap.
  const capitalisation = majorQuoteUnit(currency) ? marketValue(report) : null;
  return {currency, price, capitalisation};
}


// Annualized historical revenue from the dated Yahoo statements, distinct from Yahoo's recent YoY growth.
export function revenueHistory(report) {
  const sample = [...(report.years || [])].filter(y=>finite(y.revenue)).sort((a,b)=>a.end.localeCompare(b.end));
  return {growth:cagr(sample,'revenue'), period:sample.length > 1 ? sample[0].end.slice(0,4)+'–'+sample.at(-1).end.slice(0,4) : null};
}

const countryRows = new Map(Object.entries(erpTable.countries).map(([name, row]) =>
  [name.toLowerCase(), {country:name, percent:row.erp}]));

export function valuationCountry(value) {
  return typeof value === 'string' && value.length <= 2000 ? value.trim() : '';
}

export function countryPremium(report) {
  const snapshot = report.equityRiskPremium;
  if (snapshot && typeof snapshot.country === 'string' && snapshot.country.length <= 2000 &&
      typeof snapshot.fallback === 'boolean' && (snapshot.fallback || snapshot.country.trim()) &&
      finite(snapshot.percent) && snapshot.percent >= 0 && snapshot.percent <= 100 &&
      typeof snapshot.updated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(snapshot.updated)) {
    const timestamp = Date.parse(snapshot.updated);
    if (Number.isFinite(timestamp) && new Date(timestamp).toISOString().startsWith(snapshot.updated)) {
      return {country:snapshot.country.trim(), fallback:snapshot.fallback, percent:snapshot.percent, updated:snapshot.updated};
    }
  }
  // Old dossiers and incomplete premium metadata can use the offline table.
  const country = valuationCountry(report.country);
  const row = countryRows.get(country.toLowerCase());
  return {...(row || {country, percent:erpTable.metadata.default_fallback_erp}),
    updated:erpTable.metadata.updated, fallback:!row};
}

// During migration only, reproduce a formerly automatic WACC to recognise personal edits.
function capitalEstimate(report, betaInput, basis, equityOnly, legacy = false) {
  const riskObservation = riskFreeObservation(report,basis);
  const riskFree = riskObservation ? riskObservation.yield / 100 : null;
  const personalBeta = betaInput !== '' && betaInput != null;
  const reportedBeta = finite(report.beta) ? report.beta : null;
  const betaFloored = !legacy && equityOnly && !personalBeta && reportedBeta !== null && reportedBeta < 1;
  const beta = personalBeta ? numeric(betaInput) : betaFloored ? 1 : reportedBeta;
  const erp = countryPremium(report);
  const premium = legacy ? .05 : erp.percent / 100;
  const equityCost = finite(beta) && riskFree !== null ? riskFree + beta * premium : null;
  const reference = {equityOnly, riskFree, riskObservation, beta:finite(beta)?beta:null, reportedBeta, betaFloored, personalBeta, erp, premium, equityCost,
    useYahoo:riskObservation?.sourceID==='tnx'};
  if (equityOnly) return {...reference, rate:equityCost};

  const market = valuationMarket(report);
  const {debt,balanceDate,flows,flowBasis} = waccAccounts(report);
  const fx = market.currency === report.currency ? 1 : fxRate(report);
  const equity = finite(market.capitalisation) && finite(fx) ? market.capitalisation * fx : null;
  const total = finite(equity) && equity > 0 && finite(debt) ? equity + debt : null;
  const equityWeight = debt === 0 ? 1 : total ? equity / total : null;
  const debtWeight = debt === 0 ? 0 : total ? debt / total : null;

  const taxAssumed = !(finite(flows.tax) && finite(flows.pretax) && flows.pretax > 0);
  const country = valuationCountry(report.country);
  const taxBenchmark = taxAssumed ? taxReference(country) : null;
  const rawTax = taxAssumed ? taxBenchmark.rate : flows.tax / flows.pretax;
  const tax = Math.max(0,Math.min(.35,rawTax));
  const interest = finite(flows.interest) ? Math.abs(flows.interest) : null;
  const debtCostAssumed = debt > 0 && interest === null;
  const rawDebtCost = debt > 0 && interest !== null ? interest / debt : null;
  let debtCost = null;
  if (debt === 0) debtCost = 0;
  else if (debt > 0 && riskFree !== null) {
    debtCost = Math.max(riskFree,Math.min(riskFree + .10,rawDebtCost ?? riskFree + .015));
  }
  // Debt costs are inferred from reporting-currency financials. Spot FX can
  // align capital weights, but it cannot convert a borrowing rate into a foreign currency.
  const sameRateCurrency = basis === 'cashFlow' || !market.currency || market.currency === report.currency;
  const rate = debt === 0 ? equityCost : sameRateCurrency && [equityWeight,debtWeight,equityCost,debtCost].every(finite)
    ? equityWeight * equityCost + debtWeight * debtCost * (1-tax) : null;
  return {...reference, rate:finite(rate)?rate:null, equity, debt, total, equityWeight, debtWeight,
    interest,debtCost,rawDebtCost,debtCostAssumed,tax,rawTax,taxAssumed,taxBenchmark,country,
    incomeTax:flows.tax,pretax:flows.pretax,flowBasis,fiscalDate:flowBasis?balanceDate:null,balanceDate};
}

export function waccEstimate(report,betaInput='',basis='quote') {
  return capitalEstimate(report,betaInput,basis,directEquityModel(report));
}

export function previousFinancialDiscount(report,betaInput) {
  const rate = capitalEstimate(report,betaInput,'cashFlow',false,true).rate;
  return discountInputWithMinimum(report,rate);
}

// A bank or insurer's DCF is an equity model. Its discount rate follows the
// reporting-currency CAPM unless the user enters a personal cost of equity.
export function equityDiscountInput(report,beta) {
  const rate = waccEstimate(report,beta,'cashFlow').equityCost;
  return finite(rate) ? text(rate * 100) : '';
}

// Preserve the ordinary DCF floor when a capital-cost estimate is unavailable
// or below the floor. The discount benchmark must match the projected currency.
export function financialDiscountInput(report,beta='') {
  return discountInputWithMinimum(report,waccEstimate(report,beta,'cashFlow').rate);
}

function discountInputWithMinimum(report,estimate) {
  const minimum = minimumDiscountRate(report);
  return finite(estimate) && estimate > 0 && estimate <= 1 ? String(Math.max(minimum,estimate*100)) : String(minimum);
}

export function lensRate(report,lens,beta='') {
  if (directEquityModel(report)) return equityDiscountInput(report,beta);
  if (lens !== 'academic') return String(minimumDiscountRate(report));
  const estimate = waccEstimate(report,beta,'cashFlow');
  const rate = finite(estimate.rate) ? estimate.rate : estimate.equityCost;
  return finite(rate) ? text(rate * 100) : '';
}

export function changeLens(report,inputs,lens) {
  if (inputs.lens === lens) return inputs;
  const rate = inputs.personalDiscountRate || inputs.personalEquityRate ? inputs.rate : lensRate(report,lens,inputs.waccBeta);
  return {...inputs,lens,rate,midYear:lens === 'academic'};
}

export function growthPhases(growth,terminal,constantGrowth) {
  const later = constantGrowth || growth <= terminal ? growth : Math.max(terminal,growth * .70);
  return [growth,later];
}

export function defaultValuation(report) {
  const data = valuationSources(report);
  const years = [...(report.years || [])].sort((a,b) => a.end.localeCompare(b.end));
  const growth = historicalGrowthBand(report).strict;
  const equityOnly = directEquityModel(report);
  const rate = lensRate(report,'buffett');
  const dividend = finite(report.dividendPerShare) ? dividendInStatementCurrency(report, report.dividendPerShare) : years.at(-1)?.dps;
  return {
    model: 'dcf', lens:'buffett', midYear:false, constantGrowth:false, netBuybackRate:'0', personalDiscountRate:false, earningsMethod:currentEarningsMethod, ownerEarnings: text(finite(data.starting) ? data.starting / million : null),
    ...(equityOnly ? {personalEquityRate:false} : {}),
    ...(data.earningsBasis === 'reit' ? {reitCapexFallback:true} : {}),
    growth,
    rate: String(rate), terminal: '2', waccBeta:'', years: String(projectionYears),
    netDebt: text(!directEquityModel(report) && finite(data.netDebt) ? data.netDebt / million : null),
    shares: finite(data.shares) && data.shares > 0 ? String(data.shares) : '', dividend: text(dividend)
  };
}

export function calculateValuation(report, inputs, method = 'dcf') {
  const equityOnly = directEquityModel(report);
  const autoEquity = equityOnly && !inputs.personalEquityRate;
  const rate = autoEquity ? waccEstimate(report,inputs.waccBeta,'cashFlow').equityCost : numeric(inputs.rate) / 100;
  const terminal = numeric(inputs.terminal) / 100;
  const growth = numeric(inputs.growth) / 100;
  const shares = numeric(inputs.shares);
  const price = comparablePrice(report);
  const currency = report.currency;
  const fail = error => ({error, price, shares, currency});
  if (autoEquity && !finite(rate)) return fail('Enter a personal cost of equity or supply a current currency-matched yield and beta.');
  if (equityOnly && !finite(rate)) return fail('Enter a personal cost of equity.');
  if (!finite(rate) && inputs.lens === 'academic') return fail('Enter a discount rate or supply the inputs for WACC or cost of equity.');
  if (!finite(rate) || (!equityOnly && inputs.lens !== 'academic' && !inputs.personalDiscountRate && !inputs.independentDiscountRate && rate < minimumDiscountRate(report) / 100)) {
    return fail('Enter a discount rate at or above the model minimum.');
  }
  if (!finite(terminal) || rate <= 0 || terminal <= -1 || terminal > .1 || rate <= terminal) {
    return fail('Use a positive discount rate above perpetual growth (above −100% and at most 10%).');
  }
  if (!Number.isSafeInteger(shares) || shares <= 0) {
    return fail('Enter the number of outstanding shares in Sources and assumptions.');
  }
  let base, projectionPV = 0, terminalValue, terminalPV, total, enterpriseValue = null, equityValue, perShare;
  const rows = [];
  const [,growthLater]=growthPhases(growth,terminal,inputs.constantGrowth===true);
  const midYear=inputs.lens==='academic' && inputs.midYear!==false;
  const buyback=method==='dcf' ? numeric(inputs.netBuybackRate ?? '0')/100 : 0;
  let projectedShares=shares, minorityInterest=0;
  const netDebt = method === 'dcf' && !equityOnly ? numeric(inputs.netDebt) * million : null;
  if (method === 'gordon') {
    base = numeric(inputs.dividend);
    if (!finite(base) || base <= 0) return fail('Enter a positive annual dividend per share to use Gordon Growth.');
    perShare = base * (1 + terminal) / (rate - terminal);
    equityValue = total = terminalValue = terminalPV = perShare * shares;
  } else {
    base = numeric(inputs.ownerEarnings) * million;
    if (!finite(base) || base <= 0) return fail('Enter positive starting Owner Earnings.');
    if (!finite(growth) || growth <= -1 || growth > 2) return fail('Enter annual Owner Earnings growth above −100% and at most 200%.');
    if (!equityOnly && !finite(netDebt)) return fail('Enter net debt in Sources and assumptions. Use zero only when verified.');
    if (!finite(buyback) || buyback >= 1) return fail('Enter a net buyback rate below 100%.');
    projectedShares = shares * (1 - buyback) ** projectionYears;
    if (!finite(projectedShares) || projectedShares <= 0) return fail('These assumptions produce a value outside the supported range.');
    let flow = base;
    for (let year = 1; year <= projectionYears; year++) {
      const annualGrowth = year <= 5 ? growth : growthLater;
      flow *= 1 + annualGrowth;
      const pv = flow / (1 + rate) ** (midYear ? year - .5 : year);
      rows.push({year, growth:annualGrowth, flow, pv});
      projectionPV += pv;
    }
    terminalValue = rows.at(-1).flow * (1 + terminal) / (rate - terminal);
    terminalPV = terminalValue / (1 + rate) ** projectionYears;
    total = projectionPV + terminalPV;
    enterpriseValue = equityOnly ? null : total;
    if (!equityOnly) {
      const data=report.valuationData;
      const balance=data && finite(data.minorityInterest) ? data : valuationBalance(report,
        [...(report.years || []), ...(report.quarters || [])].sort((a,b)=>b.end.localeCompare(a.end)));
      minorityInterest=Math.max(0,balance.minorityInterest ?? 0);
    }
    equityValue = equityOnly ? total : enterpriseValue - netDebt - minorityInterest;
    perShare = equityValue / projectedShares;
  }
  if (![total, equityValue, perShare, terminalPV, terminalValue].every(finite)) {
    return fail('These assumptions produce a value outside the supported range.');
  }
  return {price, shares, currency, base, rate, growth, terminal, years: projectionYears, rows, projectionPV, terminalValue, growthLater, midYear, projectedShares, minorityInterest, buyback,
    terminalPV, total, enterpriseValue, equityValue, directEquity:equityOnly, netDebt, perShare, terminalWeight: terminalPV / total,
    margin: finite(price) && perShare > 0 ? 1 - price / perShare : null,
    upside: finite(price) && price > 0 ? perShare / price - 1 : null,
    dividendNext: method === 'gordon' ? base * (1 + terminal) : null};
}

export function valuationScenarios(inputs, report, equityOnly = directEquityModel(report)) {
  const floorApplies = inputs.lens !== 'academic' && !inputs.personalDiscountRate;
  const minimum = floorApplies ? minimumDiscountRate(report) : 0;
  const rate = numeric(inputs.rate);
  const equityRate = equityOnly && !inputs.personalEquityRate ? equityDiscountInput(report,inputs.waccBeta) : inputs.rate;
  return [-1, 0, 1].map((direction, index) => ({
    ...inputs, name: ['Bear', 'Base', 'Bull'][index],
    growth: percentInput(numeric(inputs.growth) + direction * 5),
    rate: equityOnly ? equityRate : direction === 0 || !finite(rate) || rate < minimum ? inputs.rate : text(Math.max(minimum, rate - direction * 2)),
    ownerEarnings: text(numeric(inputs.ownerEarnings) * (1 + direction * .15))
  }));
}

export function valuationSensitivity(report, inputs, method = 'dcf') {
  const base = calculateValuation(report, inputs, method);
  if (base.error) return null;
  const gordon = method === 'gordon';
  const minimum = inputs.lens==='academic'||inputs.personalDiscountRate ? 0 : minimumDiscountRate(report);
  const rates = directEquityModel(report)
    ? [inputs.personalEquityRate ? numeric(inputs.rate) : Number(equityDiscountInput(report,inputs.waccBeta))]
    : [-2, -1, 0, 1, 2].map(offset => numeric(inputs.rate) + offset)
      .filter(rate => rate >= minimum && rate > 0 && (gordon || rate > numeric(inputs.terminal)));
  const growthKey = gordon ? 'terminal' : 'growth';
  const growths = [-4, -2, 0, 2, 4].map(offset => numeric(inputs[growthKey]) + offset);
  return {rates, growths, rows: growths.map(growth => ({growth,
    cells: rates.map(rate => calculateValuation(report, {...inputs, [growthKey]:growth, rate}, method))}))};
}

export function reverseGrowth(report, inputs, target) {
  if (!finite(target) || target <= 0) return null;
  let lo = -.99, hi = 2;
  const value = growth => calculateValuation(report, {...inputs, growth: growth * 100});
  const lower = value(lo), upper = value(hi);
  if (lower.error || upper.error || target < lower.perShare || target > upper.perShare) return null;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (value(mid).perShare < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
