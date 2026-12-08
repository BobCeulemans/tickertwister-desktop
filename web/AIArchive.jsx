import {useState,useEffect} from 'react';
import {aiArchiveAnchor,dismissAIActivity} from './aiActivity.mjs';
import {findArchive} from './aiArchiveData.mjs';
import {archiveDateTime} from './presentation.mjs';
// SPDX-License-Identifier: AGPL-3.0-only
import {useAIArchive,relevantRecords,retrySave,selectAIPrint,deleteRecord} from './aiArchive.mjs';
import {AI_PROVIDERS,recordText} from './aic.mjs';
export default function AIArchive({symbols,t,all=false,openId,onOpened}){
 const {records,error,excludedIds}=useAIArchive();
 const [query,setQuery]=useState('');
 const [saveError,setSaveError]=useState(null);
 const items=findArchive(all?records:relevantRecords(records,symbols),query);
 const [fontSize,setFontSize]=useState(16),[confirm,setConfirm]=useState(''),[removing,setRemoving]=useState(false),[failure,setFailure]=useState('');
 useEffect(()=>{
  if(!openId)return;
  if(query){setQuery('');return;}
  const summary=document.getElementById(aiArchiveAnchor(openId));
  if(!summary)return;
  summary.closest('.ai-archive').open=true;
  summary.parentElement.open=true;
  summary.focus({preventScroll:true});
  summary.scrollIntoView({block:'center'});
  onOpened();
  dismissAIActivity(openId);
 },[openId,query,records,onOpened]);
 async function saveAgain(record){
  setSaveError(null);
  try{await retrySave(record);}catch{setSaveError(record.id);}
 }
 async function remove(id){setRemoving(true);setFailure('');try{await deleteRecord(id);setConfirm('');}catch{setFailure(id);}finally{setRemoving(false);}}
 return <details className="ai-archive" open={all||undefined}><summary>{t("Saved AI analyses")} · {items.length}</summary><p>{t('Newest first. Selected AI answers are included when saving or printing their company analysis.')}</p><label className="archive-search">{t('Search AI analyses')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Company, ticker, period or provider')}/></label>{!items.length&&<p role="status">{t('No matching AI analyses.')}</p>}{error&&<p role="alert">{t("Check AI storage: ")}{error}</p>}<div className="ai-reading"><span>{t("Text size")}</span><button onClick={()=>setFontSize(n=>Math.max(12,n-2))} disabled={fontSize<=12} aria-label={t("Smaller text")}>A−</button><button onClick={()=>setFontSize(n=>Math.min(28,n+2))} disabled={fontSize>=28} aria-label={t("Larger text")}>A+</button></div>{items.map(r=><article key={r.id}><label className="ai-print-choice" title={t("Include in print report")}><input type="checkbox" checked={!excludedIds.includes(r.id)} onChange={e=>selectAIPrint(r.id,e.target.checked)} aria-label={t("Include in print report")}/></label><details><summary id={all?aiArchiveAnchor(r.id):undefined}>{r.input.companies.map(c=>c.symbol).join(' / ')} · {r.input.period} · {r.language.toUpperCase()} · {archiveDateTime(r.createdAt)} · {AI_PROVIDERS[r.provider].name} · {r.result.model}</summary><p>{r.result.model} · {r.settings?.effort||'—'} · {r.settings?.limit||'—'} tokens · {r.translationOf?t("Translation of saved analysis"):t("Original AI analysis")}</p>{confirm===r.id?<div className="archive-delete-confirm" role="group"><span>{t('Permanently delete this saved AI analysis?')}</span><button disabled={removing} onClick={()=>setConfirm('')}>{t('Cancel')}</button><button disabled={removing} onClick={()=>remove(r.id)}>{t('Delete')}</button></div>:<button className="archive-delete" onClick={()=>{setConfirm(r.id);setFailure('');}}>{t('Delete AI analysis')}</button>}{failure===r.id&&<p role="alert">{t('The AI analysis could not be deleted.')}</p>}<pre className="ai-archive-text" style={{fontSize}}>{recordText(r)}</pre><details><summary>{t("Saved source data and assumptions")}</summary><pre>{JSON.stringify(r.input,null,2)}</pre></details>{!r.persisted&&<><button onClick={()=>saveAgain(r)}>{t("Retry saving without API costs")}</button>{saveError===r.id&&<p role="alert">{t("Not saved — retry")}</p>}</>}</details></article>)}</details>;
}
