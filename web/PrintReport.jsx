// SPDX-License-Identifier: AGPL-3.0-only
import {AI_PROVIDERS,recordText} from './aic.mjs';
import {archiveDateTime,statusLabel,dateLabel} from './presentation.mjs';
import {swotFields} from './reviewReminders.mjs';
import {selectAIPrint} from './aiArchive.mjs';
import {calculateValuation,changeLens} from './valuation.mjs';
import {ValuationFlag} from './ValuationNotes.jsx';

const title=a=>`${a.symbols.join(' / ')} · ${a.period||'—'} · ${a.language.toUpperCase()} · ${AI_PROVIDERS[a.provider].name} · ${a.model} · ${a.createdAt?archiveDateTime(a.createdAt):'—'}`;
export function AppendixChoices({items,excluded,t}){
 if(!items.length)return null;
 return <details className="appendix-choices no-print"><summary>{t('AI appendices')} · {items.length}</summary>
  <p>{t('Newest first. Selected AI answers are included when saving or printing their company analysis.')}</p>
  {items.map(a=><label key={a.id}><input type="checkbox" checked={!excluded.includes(a.id)} onChange={e=>selectAIPrint(a.id,e.target.checked)}/>{title(a)}</label>)}
 </details>;
}
const keyFigures = [
 ['revenue','Revenue'], ['income','Net income'], ['cfo','Operating cash flow'],
 ['fcf','Free cash flow'], ['equity','Book value / equity'], ['debt','Total debt']
];

export function ReportAppendices({notes,items,quickNotes,report,inputs,method,t,number,percent}){
 const years=report.years.slice(-3).reverse();
 const lenses=['buffett','academic'].map(lens=>({name:lens==='buffett'?'Buffett / Munger':'CFA / Academic',
  value:calculateValuation(report,changeLens(report,inputs,lens),'dcf')}));
 if(method==='gordon')lenses.push({name:'Gordon Growth',value:calculateValuation(report,inputs,'gordon')});
 return <div id="report-appendices" hidden>
  <div data-paper="heading"><h1>{report.name} · {report.symbol}</h1>
   <p>{report.source} · {t('Retrieved')} {dateLabel(report.fetchedAt,t.language)} · {t('Statement currency')} {report.currency}</p></div>
  <div data-paper="financials"><h2>{t('Value and price')}</h2>
   <table><thead><tr>{['Valuation lens','Model value per share','Current price','Discount rate (%)','Margin of safety','Valuation flag'].map(key=><th key={key}>{t(key)}</th>)}</tr></thead>
   <tbody>{lenses.map(({name,value})=><tr key={name}><th scope="row">{name}</th><td>{number(value.perShare)}</td><td>{number(value.price)}</td><td>{percent(value.rate)}</td><td>{percent(value.margin)}</td><td><ValuationFlag value={value} t={t}/>{!Number.isFinite(value.perShare)||!Number.isFinite(value.price)||value.price<=0?'—':''}</td></tr>)}</tbody></table>
   {lenses.filter(row=>row.value.error).map(row=><p key={row.name}>{row.name} · {t(row.value.error)}</p>)}
   <h2>{t('Annual figures')}</h2><table><caption>{t('million')} {report.currency}</caption><thead><tr><th>{t('Metric')}</th>{years.map(y=><th key={y.end}>{dateLabel(y.end,t.language)}</th>)}</tr></thead>
   <tbody>{keyFigures.map(([key,label])=><tr key={key}><th scope="row">{t.term(label)}</th>{years.map(y=><td key={y.end}>{Number.isFinite(y[key])?number(y[key]/1e6):'—'}</td>)}</tr>)}</tbody></table>
   {report.warnings?.map((message,i)=><p key={i}>{t(message)}</p>)}
   {report.stale&&<p>{t('The latest available fiscal year ended more than 18 months ago.')}</p>}
  </div>
  <div data-paper="thesis"><h2>{t('My investment thesis')}</h2>
   <p>{t('Research status')} · {notes?statusLabel(notes.status,t):'—'}{notes?.reviewDate&&' · '+t('Review date')+' '+dateLabel(notes.reviewDate,t.language)+(notes.reviewDate.slice(11)?' · '+notes.reviewDate.slice(11):'')}</p>
   {swotFields.map(([key,label])=><div key={key}><h3>{t(label)}</h3><pre>{notes?.[key]||'—'}</pre></div>)}
   <h3>{t('Important notes')}</h3><pre>{quickNotes||'—'}</pre><h3>{t('Conclusion')}</h3><pre>{notes?.conclusion||'—'}</pre>
  </div>
  <div data-paper="ai">{items.map(a=><section key={a.id}><h2>{t('AI appendix')}</h2><h3>{title(a)}</h3><pre>{recordText({language:a.language,result:{sections:a.sections,assessments:a.assessments}})}</pre></section>)}</div>
 </div>;
}
