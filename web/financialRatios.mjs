// SPDX-License-Identifier: AGPL-3.0-only
import {div,finite} from './finance.mjs';

// The chapter numbers refer to the related topics in Buffett and Clark.
// Ratios without an established chapter reference retain their formula alone.
const definitions = [
 ['roe','Return on Equity','%', 'income','equity','47–48'],
 ['roa','Return on Assets','%', 'income','assets','34'],
 ['grossMargin','Gross Profit Margin','%', 'gross','revenue','10'],
 ['netMargin','Net Profit Margin','%', 'income','revenue','19'],
 ['fcfMargin','Free Cash Flow Margin','%', 'fcf','revenue'],
 ['currentRatio','Current Ratio','×','currentAssets','currentLiabilities','28, 39'],
 ['quickRatio','Quick Ratio','×',['cash','investments','receivables'],'currentLiabilities'],
 ['debtEquity','Debt / Equity','%','debt','equity','42'],
 ['liabilitiesEquity','Liabilities / Equity','%','liabilities','equity','42'],
 ['interestCoverage','Interest Coverage','×','operating','interest'],
 ['cashConversion','Cash Conversion','×','cfo','income','50'],
 ['assetTurnover','Asset Turnover','×','revenue','assets'],
 ['capexIncome','Capital Expenditure / Net Income','%','capex','income','51'],
 ['dividendCoverage','Dividend Coverage','×','fcf','dividends'],
 ['dio','Days Inventory Outstanding','d','inventory','cost'],
 ['dso','Days Sales Outstanding','d','receivables','revenue'],
 ['dpo','Days Payable Outstanding','d','payables','cost'],
 ['ccc','Cash Conversion Cycle','d']
];

const labelFor = {
 income:'Net income',equity:'Book value / equity',assets:'Total assets',gross:'Gross profit',revenue:'Revenue',
 fcf:'Free cash flow',currentAssets:'Total current assets',currentLiabilities:'Total current liabilities',
 cash:'Cash & equivalents',investments:'Short-term investments',receivables:'Receivables',debt:'Total debt',
 liabilities:'Total liabilities',operating:'Operating income',interest:'Interest expense',cfo:'Operating cash flow',
 capex:'Capital expenditure',dividends:'Dividends paid',inventory:'Inventory',cost:'Cost of revenue',payables:'Accounts payable'
};

// Quarterly flows cover a single quarter. TTM and annual mean flows cover a year.
function daysInPeriod(row) {
 if (row?.periodType !== 'quarter') return 365;
 const match=/^(\d{4})-Q([1-4])$/.exec(row.periodKey);
 if (!match) return null;
 const year=Number(match[1]),quarter=Number(match[2]);
 return (Date.UTC(year,quarter*3,1) - Date.UTC(year,(quarter-1)*3,1)) / 86400000;
}

export const financialRatios = definitions.map(([key,label,unit,numerator,denominator,chapter]) => {
 const components = Array.isArray(numerator) ? numerator : [numerator];
 function describe(term,period) {
  if (key === 'ccc') return 'DIO + DSO − DPO';
  const names = components.map(field => term(labelFor[field]));
  const top = names.length > 1 ? '(' + names.join(' + ') + ')' : names[0];
  return top + ' ÷ ' + term(labelFor[denominator]) + (unit === '%' ? ' × 100' : unit === 'd' ? ' × ' + (daysInPeriod(period) ?? '—') : '');
 }
 function value(row) {
  if (key === 'ccc') {
   const days = ['dio','dso','dpo'].map(id => financialRatios.find(metric => metric.key === id).value(row));
   return days.every(finite) ? days[0] + days[1] - days[2] : null;
  }
  const numbers = components.map(field => row[field]);
  if (!numbers.every(finite)) return null;
  const quotient = div(numbers.reduce((a,b) => a+b,0),row[denominator]);
  if (unit!=='d') return quotient;
  const days=daysInPeriod(row);
  return finite(quotient) && finite(days) ? quotient*days : null;
 }
 return {group:'core',key,label,unit,chapter,value,describe,formula:describe(text => text)};
});
