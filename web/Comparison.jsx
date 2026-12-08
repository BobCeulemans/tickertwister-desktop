// SPDX-License-Identifier: AGPL-3.0-only
// Copyright ©2026 Bob Ceulemans
import {useMemo,useState} from 'react';
import {dateLabel} from './presentation.mjs';
import AIComparison from './AIComparison.jsx';
import {commonPeriods,metrics,formulaText} from './comparison.mjs';
import {finite} from './finance.mjs';

const sections=[
 ['core','Compare financial ratios'],
 ['income','Compare income statements'],
 ['balance','Compare balance sheets'],
 ['cash','Compare cash flow statements']
];

export default function Comparison({reports,t,number,percent,afterFinancials}){
 const [key,setKey]=useState(''),[aiVisible,setAiVisible]=useState(false);
 const available=useMemo(()=>commonPeriods(reports),[reports]);
 const period=available.find(p=>p.key===key)||available[0];
 const label=k=>k.startsWith('LONG:')?t("Maximum history · ")+k.slice(5)+t(" fiscal years (max. 5)"):k.startsWith('TTM:')?t("Four quarters through ")+k.slice(4):k.startsWith('Q:')?t("Calendar quarter ")+k.slice(2):t("Fiscal year ending ")+k.slice(3);
 function table(list){
  const long=period.key.startsWith('LONG:');
  return <div className="table-scroll"><table>
   <caption>{list.some(m=>m.unit==='money')?t('Amounts in millions, per-share amounts in units. Two decimal places.'):t('Ratios in percent, multiples or days.')}</caption>
   <thead><tr><th>{t('Metric · click for formula')}</th>{reports.map((r,i)=><th key={r.symbol}>{r.symbol}<br/><small>{r.currency} · {long?dateLabel(period.rows[i].periodStart,t.language)+' → ':''}{dateLabel(period.rows[i].end,t.language)}<br/>{r.sector||'—'}</small></th>)}</tr></thead>
   <tbody>{list.map(m=><tr key={m.key}><th scope="row"><details className="metric-formula">
    <summary>{t.term(long?m.label.replace('year-on-year growth','annualised growth (CAGR)'):m.label)}</summary>
    <p>{m.describe?m.describe(t.term,period.rows[0]):long&&m.key.endsWith('YoY')?'(Xₙ / X₀)^(1/n) − 1':t.prose(formulaText(m))}
     {m.chapter!=null&&<><br/><small>{t('Related chapter')} · Buffett / Clark · {m.chapter}</small></>}
    </p></details></th>{period.rows.map((y,i)=>{
     const v=m.value(y);
     return <td key={reports[i].symbol}>{m.unit==='%'?percent(v):number(m.unit==='money'&&finite(v)?v/1e6:v)+(finite(v)&&m.unit==='×'?' ×':finite(v)&&m.unit==='d'?' '+t('days'):'')}</td>;
    })}</tr>)}</tbody>
  </table></div>;
 }
 return <><details className="comparison" id="comparison"><summary>{t('Compare financial research data')}</summary>
  <p>{t('Select two to four companies to compare, preferably in the same sector. Select one to inspect it individually.')}</p>
  {reports.length>0&&(!period?<p className="error">{t("No common period available. Refresh the selected companies to retrieve quarterly statements. Different fiscal years will not be compared side by side.")}</p>:<>
   <label className="period-select">{t("Comparison period")}<select value={period.key} onChange={e=>setKey(e.target.value)}>{available.map(p=><option key={p.key} value={p.key}>{label(p.key)}</option>)}</select></label>
   {!period.key.startsWith('LONG:')&&<p className="method-note">{t("Quarters are matched to calendar quarters; 52/53-week fiscal years may differ by up to seven days. Actual end dates appear above each column. TTM sums four consecutive quarterly flows and uses the closing balance sheet. Quarterly returns are not annualised. ROA and ROE use closing balances.")}</p>}
   {period.key.startsWith('TTM:')&&<p className="small muted">{t("First quarter ends on: ")+period.rows.map((y,i)=>reports[i].symbol+' '+y.periodStart).join(' · ')}</p>}
   {period.key.startsWith('LONG:')&&<p className="method-note">{t("Mean annual figures across ")+period.observations+t(" available fiscal years. Up to 190 days difference at either end; actual fiscal year ends appear above the columns. Amounts and balances are annual means; ratios divide those means. Growth = CAGR from first to last observation, spanning one fewer interval than fiscal-year observations. Missing items are not averaged across a shorter window. Five years is a maximum, not guaranteed data availability.")}</p>}
   {sections.map(([key,title])=>{
    const rows=metrics.filter(m=>m.group===key);
    return <details key={key} className="book-group"><summary>{t(title)} · {rows.length}</summary>{table(rows)}</details>;
   })}
   <details><summary>{t("Definitions, source and limits of this comparison")}</summary><p>{t("Based on financial topics in Warren Buffett and the Interpretation of Financial Statements (Mary Buffett & David Clark), chapters 7–57. Formulas are explained in our own words. Data comes from Yahoo Finance; the book’s authors are not assessing these companies.")}</p>
    <p>{t("SG&A = selling, general and administrative expenses; D&A = depreciation and amortisation, sourced from the cash flow statement. Debt means interest-bearing debt; the book’s definition uses all liabilities. Treasury stock is added back only when its carrying amount is reported; retired shares cannot be reconstructed from annual buybacks. Non-positive denominators produce no ratio.")}</p>
    <p>{t("The book also considers ten-year earnings, EPS, retained-earnings and capex trends. This short quarterly history cannot establish them; capex/net income here covers only the selected period. The weighted score remains a separate multi-year snapshot, not a score for this quarter. The equity-bond approach, yield on cost and buy/sell decisions also require a purchase price, bond yield and future assumptions. Use the valuation lab for scenario analysis.")}</p></details>
  </>)}
 </details>{afterFinancials&&<div className="desk-editor-layout">{afterFinancials}</div>}{period&&<section className="interpretation-studio">
  <button className="primary" data-action="ai-toggle" aria-expanded={aiVisible} onClick={()=>setAiVisible(v=>!v)}>{t("AI interpretation and conclusion · API")}</button>
  <div className="ai-only-column"><AIComparison reports={reports} period={period} t={t} visible={aiVisible}/></div>
 </section>}</>;
}
