// SPDX-License-Identifier: AGPL-3.0-only
import {AI_PROVIDERS,recordText} from './aic.mjs';
import {archiveDateTime,statusLabel,dateLabel} from './presentation.mjs';
import {swotFields} from './reviewReminders.mjs';
import {selectAIPrint} from './aiArchive.mjs';
import {metrics,groups,periods} from './comparison.mjs';

const title=a=>`${a.symbols.join(' / ')} · ${a.period||'—'} · ${a.language.toUpperCase()} · ${AI_PROVIDERS[a.provider].name} · ${a.model} · ${a.createdAt?archiveDateTime(a.createdAt):'—'}`;
export function AppendixChoices({items,excluded,t}){
 if(!items.length)return null;
 return <details className="appendix-choices no-print"><summary>{t('AI appendices')} · {items.length}</summary>
  <p>{t('Newest first. Selected AI answers are included when saving or printing their company analysis.')}</p>
  {items.map(a=><label key={a.id}><input type="checkbox" checked={!excluded.includes(a.id)} onChange={e=>selectAIPrint(a.id,e.target.checked)}/>{title(a)}</label>)}
 </details>;
}
export function ReportAppendices({notes,items,quickNotes,report,t,number,percent}){
 const annual=periods(report), years=report.years.map(y=>annual.get('FY:'+y.end)).filter(Boolean).reverse();
 return <div id="report-appendices" hidden>
 {quickNotes&&<section><h2>{t('Quick notes')}</h2><pre>{quickNotes}</pre></section>}
 <section><h2>{t('Financial research data')}</h2>{groups.map(([group,nl,en])=><table key={group}><caption>{t(nl,en)} · {report.currency} · {t('amounts in millions; ratios in % or ×')}</caption><thead><tr><th>{t('Metric')}</th>{years.map(y=><th key={y.end}>{dateLabel(y.end,t.language)}</th>)}</tr></thead><tbody>{metrics.filter(m=>m.group===group).map(m=><tr key={m.key}><th>{t.term(m.label)}</th>{years.map(y=>{const v=m.value(y);return <td key={y.end}>{m.unit==='%'?percent(v):number(Number.isFinite(v)&&m.unit==='money'?v/1e6:v)}{Number.isFinite(v)&&m.unit==='×'?' ×':''}</td>;})}</tr>)}</tbody></table>)}</section>
 {notes&&<section><h2>{t('My investment thesis')}</h2><p>{statusLabel(notes.status,t)}{notes.reviewDate&&' · '+t('Review date')+' '+dateLabel(notes.reviewDate,t.language)+(notes.reviewDate.slice(11)?' · '+notes.reviewDate.slice(11):'')}</p>{swotFields.map(([key,label])=>notes[key]&&<div key={key}><h3>{t(label)}</h3><pre>{notes[key]}</pre></div>)}</section>}
 {items.map(a=><section className="ai-appendix" key={a.id}><h2>{t('AI appendix')}</h2><h3>{title(a)}</h3><pre>{recordText({language:a.language,result:{sections:a.sections}})}</pre></section>)}
 </div>;
}
