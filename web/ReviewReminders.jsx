// SPDX-License-Identifier: AGPL-3.0-only
import {useEffect,useState} from 'react';
import {dueReviews} from './reviewReminders.mjs';
import {dateLabel} from './presentation.mjs';

export default function ReviewReminders({entries,onOpen,onAcknowledge,disabled,t}) {
 const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{
  const check=()=>setNow(new Date());
  const timer=window.setInterval(check,15000);
  window.addEventListener('focus',check); document.addEventListener('visibilitychange',check);
  return ()=>{clearInterval(timer);window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check);};
 },[]);
 const due=dueReviews(entries,now,window.__ttTimeZone);
 const [error,setError]=useState(false);
 async function handleReminder(symbol,date,open) {
  setError(false);
  if(open)onOpen(symbol);
  try{await onAcknowledge(symbol,date);}catch{setError(true);}
 }
 if(!due.length)return null;
 return <aside className="review-reminders" aria-label={t('Research reminders')}><h2>{t('Research reminders')}</h2>
  <div role="status">{due.map(({saved:{report},notes})=><div key={report.symbol}>
   <button type="button" className="review-open" disabled={disabled} onClick={()=>handleReminder(report.symbol,notes.reviewDate,true)}>
    <strong>{report.symbol}</strong> · {report.name}<small>{dateLabel(notes.reviewDate,t.language)} · {notes.reviewDate.slice(11)||'09:00'}</small>
    <span>{t('Open research dossier')}</span>
   </button>
   <button type="button" disabled={disabled} aria-label={t('Dismiss reminder')+' · '+report.symbol} onClick={()=>handleReminder(report.symbol,notes.reviewDate,false)}>{t('Dismiss reminder')}</button>
  </div>)}</div>
  {error&&<p role="alert">{t('The reminder could not be saved. Reopen the dossier to check for changes.')}</p>}
 </aside>;
}
