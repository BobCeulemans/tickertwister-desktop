// SPDX-License-Identifier: AGPL-3.0-only
import {useAIActivity,dismissAIActivity} from './aiActivity.mjs';
import './ai-activity.css';

const errors={
 AI_INCOMPLETE:'AI response incomplete. Costs may already have been incurred; no automatic retry.',
 AI_REFUSAL:'The model declined this request.',
 AI_INVALID_OUTPUT:'The AI response does not match the required format.',
 INVALID_ARCHIVE:'The AI response does not match the required format.',
 TIMEOUT:'Network error or timeout. No automatic retry; this request may already have incurred costs.'
};
export default function AIActivityStatus({records,t,onOpen}){
 const activity=useAIActivity();
 const record=activity?.phase==='ready'&&records.find(item=>item.id===activity.id);
 const running=activity?.phase==='running',failed=activity?.phase==='error';
 const shown=running||failed||!!record;
 let title=t('AI request failed.');
 if(running)title=activity.translation?t('AI is translating…'):t('AI is analysing…');
 if(record)title=activity.translation?t('AI translation ready.'):t('AI analysis ready.');
 return <aside className={'ai-activity'+(shown?' ai-activity-visible':'')} data-phase={activity?.phase} aria-label={t('AI request status')}>
  <div role="status" aria-live="polite" aria-atomic="true">
   {shown&&<><strong>{title}</strong><span>{activity.recipient} · {activity.symbols.join(' / ')}</span></>}
   {record&&!record.persisted&&<span>{t('Local save failed. Open the analysis to retry saving.')}</span>}
  </div>
  <div role="alert" aria-atomic="true">{failed&&t(errors[activity.error]||activity.error)}</div>
  {running&&<progress aria-label={title}/>}
  {record&&<button type="button" className="primary" onClick={()=>onOpen(record.id)}>{t('Open analysis')}</button>}
  {shown&&!running&&<button type="button" onClick={()=>dismissAIActivity()}>OK</button>}
 </aside>;
}
