// SPDX-License-Identifier: AGPL-3.0-only
import {useLayoutEffect,useRef,useState} from 'react';
import {MacIcon} from './MacShell.jsx';
import {dossierConflictMessage} from './research.mjs';
export default function AnalysisActions({t,notes,onNotes,active,fileNote,onUseFileNote,noteHeight,onNoteResize,onPin,onRefresh,notesBusy,errors}) {
 const [saving,setSaving]=useState(false),[message,setMessage]=useState('');
 const inFlight=useRef(false);
 const disclosure=useRef(null), editor=useRef(null);
 const hasNote=Boolean(notes.trim());
 useLayoutEffect(()=>{
  if(active && (hasNote||fileNote))disclosure.current.open=true;
 },[active,hasNote,fileNote]);
 useLayoutEffect(()=>{
  const field=editor.current;
  // Native textarea resizing sets an inline height. Typing and line wrapping do not.
  const observer=new ResizeObserver(()=>{
   if(!field.style.height.endsWith('px')||!field.getClientRects().length)return;
   const height=Math.round(field.getBoundingClientRect().height);
   if(height>=48 && height<=4096 && height!==noteHeight)onNoteResize(height);
  });
  observer.observe(field);
  return ()=>observer.disconnect();
 },[noteHeight,onNoteResize]);
 const [refreshing,setRefreshing]=useState(false),[refreshMessage,setRefreshMessage]=useState('');
 async function refresh(){
  setRefreshing(true);setRefreshMessage('');
  try{if(await onRefresh())setRefreshMessage('Company data refreshed.');}
  catch(error){setRefreshMessage(error.message||'DATA_UNAVAILABLE');}
  finally{setRefreshing(false);}
 }
 async function pin(){
  if(inFlight.current)return;
  inFlight.current=true;setSaving(true);setMessage('');
  try{await onPin();setMessage('Saved to research dossier');}
  catch(error){
   const messages={DOSSIER_CHANGED:dossierConflictMessage,DOSSIER_FULL:'The research dossier already has 30 companies.',DOSSIER_NOT_READY:'The dossier is unavailable or busy. Try again.',DOSSIER_DIRTY:'Save or undo the pending removal in the dossier first.'};
   setMessage(messages[error.message]||'The file could not be saved.');
  }finally{inFlight.current=false;setSaving(false);}
 }
 return <div className="analysis-notes-actions">
  <div className="pin-action"><button className="primary" data-action="desk-pin" onClick={pin} disabled={saving}><MacIcon name="save"/>{t(saving?'Saving…':'Save to research dossier')}</button>{message&&<span role="status">{t(message)}</span>}</div>
  <button data-action="refresh-analysis" aria-busy={refreshing} disabled={refreshing} onClick={refresh}>{t(refreshing?'Refreshing data…':'Refresh company data')}</button>
  {refreshMessage&&<span className="refresh-status" role="status">{refreshMessage==='Company data refreshed.'?t(refreshMessage):(errors[refreshMessage]||errors.DATA_UNAVAILABLE)}</span>}
  <details className="analysis-notes" ref={disclosure}><summary>{window.__ttNoteSymbol ? <span aria-hidden="true" className="native-note-icon" style={{maskImage:'url('+window.__ttNoteSymbol+')'}}/> : <MacIcon name="note"/>}<span>{t('Important notes')}</span>{hasNote&&<i aria-label={t('Contains notes')} title={t('Contains notes')}>•</i>}</summary>
  <label><span>{t('Notes for this analysis')}</span><textarea disabled={notesBusy} ref={editor} style={noteHeight===undefined?undefined:{height:noteHeight}} rows={4} maxLength={12000} value={notes} onChange={e=>{onNotes(e.target.value);setMessage('');}}/></label>
  {fileNote&&<details><summary>{t('Note in the opened file')}</summary><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{fileNote}</p><button disabled={notesBusy} onClick={onUseFileNote}>{t('Use this note in the dossier')}</button></details>}
  <p>{t('Save the analysis or add it to your dossier to keep these notes.')}</p>
  </details>
 </div>;
}
