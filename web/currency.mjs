// SPDX-License-Identifier: AGPL-3.0-only
// Values remain in statement currency; FX translates only the comparison price.
const positive=v=>Number.isFinite(v)&&v>0;
export function fxRate(report) {
 const fx = report?.fx;
 if (!fx || fx.from !== report.quote?.currency || fx.to !== report.currency || !positive(fx.rate)) return null;
 const age = Date.parse(report.fetchedAt) - Date.parse(fx.at);
 return age >= 0 && age <= 7 * 86400000 ? fx.rate : null;
}
export function comparablePrice(report) {
 const quote=report?.quote;
 if (!positive(quote?.price) || !quote.currency || !report.currency) return null;
 const sameCurrency=quote.currency===report.currency;
 const basis=report.quoteBasis;
 if (sameCurrency && !basis) return quote.price;
 if (basis?.verified!==true || !positive(basis.ordinaryPerQuote)) return null;
 const rate=sameCurrency?1:fxRate(report);
 if (!rate) return null;
 const price=quote.price*rate/basis.ordinaryPerQuote;
 return positive(price)?price:null;
}
export function quotedModelValue(report,value){const rate=fxRate(report),basis=report.quoteBasis;return positive(value)&&rate&&basis?.verified===true&&positive(basis.ordinaryPerQuote)?value*basis.ordinaryPerQuote/rate:null;}
export function dividendInStatementCurrency(report,value){if(!report.dividendCurrency||report.dividendCurrency===report.currency)return value;const rate=fxRate(report),basis=report.quoteBasis;return report.dividendCurrency===report.quote?.currency&&positive(value)&&rate&&basis?.verified===true&&positive(basis.ordinaryPerQuote)?value*rate/basis.ordinaryPerQuote:null;}
