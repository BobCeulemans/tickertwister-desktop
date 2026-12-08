// SPDX-License-Identifier: AGPL-3.0-only
import {metrics,periods} from './comparison.mjs';
import {dateLabel} from './presentation.mjs';
import {finite} from './finance.mjs';

const sections = [
 ['income','Income statement','Resultatenrekening'],
 ['balance','Balance sheet','Balans'],
 ['cash','Cash flow statement and distributions','Kasstromen']
];

function OriginalRows({source,t,number}) {
 if (!Array.isArray(source?.dates) || !Array.isArray(source.rows)) return null;
 const rows = source.rows.filter(row=>Array.isArray(row) && typeof row[0]==='string' && Array.isArray(row[1]) && row[1].some(finite));
 const dates = source.dates.map((date,index)=>({date,index})).filter(col=>typeof col.date==='string' && rows.some(([,values])=>finite(values[col.index])))
  .sort((a,b)=>b.date.localeCompare(a.date));
 if (!dates.length) return null;
 return <details className="statement-original"><summary>{t('Original Yahoo Finance line items')}</summary>
  <div className="table-scroll"><table className="statement-table">
   <caption>{t('Source labels and units as reported, without scaling.')}</caption>
   <thead><tr><th scope="col">{t('Metric')}</th>{dates.map(({date})=><th key={date} scope="col">{dateLabel(date,t.language)}</th>)}</tr></thead>
   <tbody>{rows.map(([key,values])=><tr key={key}><th scope="row">{key.replace(/([a-z0-9])([A-Z])/g,'$1 $2')}</th>{dates.map(({date,index})=><td key={date}>{finite(values[index])?number(values[index],Number.isInteger(values[index])?0:4):'—'}</td>)}</tr>)}</tbody>
  </table></div>
 </details>;
}

export default function AnnualStatements({report,t,number,percent}) {
 const annual=periods({years:report.years});
 const years=report.years.slice().reverse().map(year=>annual.get('FY:'+year.end));
 const extraRows = [
  {group:'income',label:'Gross profit margin',unit:'%',value:y=>y.grossMargin},
  {group:'income',label:'Net profit margin',unit:'%',value:y=>y.netMargin},
  {group:'cash',label:'Dividends per share *',unit:'perShare',value:y=>y.dps}
 ];
 function format(value,unit) {
  if (!finite(value)) return '—';
  if (unit==='%') return percent(value);
  return number(unit==='money'?value/1e6:value)+(unit==='×'?' ×':'');
 }
 return <section className="card statements">
  {sections.map(([key,label,rawTitle])=><details key={key} className="book-group">
   <summary>{t(label)}</summary>
   <div className="table-scroll"><table className="statement-table">
    <caption>{report.currency} · {t('Amounts in millions, per-share amounts in units. Two decimal places.')}</caption>
    <thead><tr><th scope="col">{t('Metric')}</th>{years.map(year=><th key={year.end} scope="col">{dateLabel(year.end,t.language)}</th>)}</tr></thead>
    <tbody>{metrics.concat(extraRows).filter(metric=>metric.group===key).map(metric=><tr key={metric.key||metric.label}>
     <th scope="row">{t.term(metric.label)}</th>{years.map(year=><td key={year.end}>{format(metric.value(year),metric.unit)}</td>)}
    </tr>)}</tbody>
   </table></div>
   {key==='cash'&&<p className="small muted">{t('* DPS: sum of per-share dividend events by ex-dividend date within the fiscal year, on a split-adjusted share basis. Refresh saved analyses to retrieve these data.')}</p>}
   <OriginalRows source={Array.isArray(report.originalTables)?report.originalTables.find(table=>table?.title===rawTitle):null} t={t} number={number}/>
  </details>)}
 </section>;
}
