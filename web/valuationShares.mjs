// SPDX-License-Identifier: AGPL-3.0-only
import {decimalRatio} from './finance.mjs';
export function majorQuoteUnit(currency) {
  return /^[A-Z]{3}$/.test(currency) && !['GBX', 'ZAC', 'ILA'].includes(currency);
}

// Keep the decimal threshold and whole-share rounding identical to the Python
// engine. Binary division can turn an exactly 15% decimal difference into a correction.
function impliedShareCorrection(cap, price, reported) {
  const {numerator,denominator} = decimalRatio(cap,price);
  const expected = BigInt(reported) * denominator;
  const difference = numerator > expected ? numerator - expected : expected - numerator;
  if (100n * difference <= 15n * expected) return null;
  const rounded = Number((2n * numerator + denominator) / (2n * denominator));
  return Number.isSafeInteger(rounded) && rounded > 0 ? rounded : null;
}

// A fresh analysis or a pre-v3 dossier can lack both the reported and the
// corrected fields. Persisted v3 snapshots keep their original price basis.
export function modelShares(report) {
  const price = report.quote?.price;
  if (Object.hasOwn(report,'reportedShares')) {
    return {reportedShares:report.reportedShares, valuationShares:report.valuationShares, shareBasis:report.shareBasis};
  }
  const reported = report.valuationShares;
  const reportedShares = Number.isSafeInteger(reported) && reported > 0 ? reported : null;
  const unchanged = {reportedShares, valuationShares:reportedShares, shareBasis:report.shareBasis ?? 'Yahoo sharesOutstanding'};
  const quote = report.quote;
  if (!reportedShares || !Number.isFinite(quote?.marketCap) || quote.marketCap <= 0 ||
      !Number.isFinite(price) || price <= 0 || !majorQuoteUnit(quote.currency)) return unchanged;
  // Both market-cap and price are in listing units. Cash-flow currency
  // and ADR/FX verification apply separately to a DCF price comparison.
  const implied = impliedShareCorrection(quote.marketCap,price,reportedShares);
  return implied === null ? unchanged : {reportedShares, valuationShares:implied, shareBasis:'marketCap/currentPrice'};
}
