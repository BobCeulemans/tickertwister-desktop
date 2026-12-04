// SPDX-License-Identifier: AGPL-3.0-only
import {modelShares} from './valuationShares.mjs';
import {dateLabel} from './presentation.mjs';
import {valuationRating} from './valuation.mjs';

const ratingLabels = {overvalued:'Overvalued', fair:'Fairly valued', undervalued:'Undervalued'};
export function ValuationFlag({value,t}) {
 const rating=valuationRating(value);
 return rating && <span className="valuation-flag" data-valuation={rating}>{t(ratingLabels[rating])}</span>;
}

export const shareCorrectionNote = 'Calculated from total market capitalisation divided by the share price to account for multiple share classes (dual-class shares).';
export function usesCorrectedShares(report,inputs) {
 const shares=modelShares(report);
 return shares.shareBasis==='marketCap/currentPrice' && Number(inputs.shares)===shares.valuationShares;
}

export function EquityPremiumNote({erp,t}) {
 const percent=new Intl.NumberFormat(t.language,{minimumFractionDigits:2,maximumFractionDigits:2}).format(erp.percent);
 return <><strong>ERP · {erp.country||t('Unknown country')} · {percent}%</strong>{' · '}
  {erp.fallback?t('Default premium for a country without a table entry.'):t('Current equity risk premium (including country risk) according to Prof. A. Damodaran (NYU Stern).')}
  {' · '}{dateLabel(erp.updated,t.language)}</>;
}

export function EquityGrowthNote({band, growth, hasValuation, t, percent, number}) {
 const rate = value => number(Number(value))+'%';
 let history = t('Insufficient history for a growth estimate.');
 if (Number.isFinite(band.suggested)) {
  const raw = band.suggested * 100;
  let limits = t('The historical rate is within both sector limits.');
  if (raw > band.strictCap) {
   limits = t('The sector limits give {strict} in the strict scenario and {moderate} in the moderate scenario.')
    .replace('{strict}',rate(band.strict)).replace('{moderate}',rate(band.moderate));
  } else if (raw < band.floor) {
   limits = t('Both scenarios use the growth floor of {rate}.').replace('{rate}',rate(band.floor));
  }
  history = t(band.method)+' · '+percent(band.suggested)+'. '+limits;
 }
 const isDefault = band.strict !== '' && Number(growth) === Number(band.strict);
 const applied = isDefault ? t('The DCF uses {rate}.') : t('Your growth assumption for this DCF is {rate}.');
 return <>{history}{hasValuation && ' '+applied.replace('{rate}',rate(growth))}</>;
}

export function SectorAssumptions({sector,t}) {
 if(sector==='reit')return <p>{t('reitAffoBasis')} {t('Real estate uses a 4% strict cap and a 6% moderate cap.')}</p>;
 if(sector==='bank')return <p>{t('Banks start at 65% of the latest net income to allow for regulatory capital buffers (Basel III / CET1). The growth caps are 5% (strict) and 6% (moderate), with a −20% floor. The automatic beta floor is 1.0.')}</p>;
 if(sector==='credit')return <p>{t('Card issuers with their own loan portfolios, such as American Express, may face different capital requirements from payment networks such as Visa and Mastercard.')}</p>;
 if(sector==='insurance')return <>
  <p>{t('Insurers and financial holdings use earnings without an additional retention factor. The growth caps are 6% (strict) and 8% (moderate), with a −20% floor. The automatic beta floor is 1.0.')}</p>
  <p>{t('For insurers and holdings, accounting rules such as GAAP ASU 2016-01 can include unrealised investment gains or losses in net income. The DCF also excludes excess cash and equity portfolios. If needed, enter operating earnings as starting owner earnings.')}</p></>;
 return null;
}

export function ReitCapexNotes({years,t,amount}) {
 return years.map(({end, reitCapex}) => {
  if (!reitCapex) return null;
  const description = reitCapex.field
    ? t('reitCapexReportedSource').replace('{field}', reitCapex.field).replace('{amount}', amount(reitCapex.investment))
    : t('reitCapexEstimate');
  return <p key={end}>{dateLabel(end,t.language)} · {description} {t.term('Maintenance capex estimate')} · {amount(reitCapex.amount)}.</p>;
 });
}

export function WorkingCapitalNote({adjustment,t,amount}) {
 if(!adjustment)return null;
 return <div className="valuation-footnote">
  <p>* {t('Tickertwister model assumption. When the latest working capital outflow exceeds 25% of positive net income, the model averages the available cash effects in the last three fiscal years.')}
   {' '}{adjustment.years.map(end=>end.slice(0,4)).join(', ')} · {t('Average cash effect')} {amount(adjustment.mean)}.</p>
  <p>{t('Direct free cash flow equals operating cash flow less absolute capital expenditure.')}
   {' '}{adjustment.fcfHistory.map(({end,fcf})=>end.slice(0,4)+' · '+amount(fcf)).join(' / ')}.<br/>
   {t('60% of the latest fiscal year’s free cash flow, if positive')} · {amount(adjustment.fcfThreshold)}.<br/>
   {t('Three-year average free cash flow')} · {amount(adjustment.meanFcf)}.</p>
  <p>{t('When the average working capital outflow still exceeds 25% of the latest positive net income, the model checks whether the balance estimate falls below 60% of that same year’s free cash flow, provided it is positive. Switching requires three consecutive fiscal years of operating cash flow and capital expenditure.')}
   {' '}<strong>{adjustment.useFcf?t('The default starting value is the three-year average free cash flow.'):t('The default starting value is the balance estimate with average working capital.')}</strong></p>
 </div>;
}
