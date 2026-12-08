// SPDX-License-Identifier: AGPL-3.0-only
import {useSyncExternalStore} from 'react';
import {nativeCall} from './native.mjs';
import {rememberRecord} from './aiArchive.mjs';

let activity=null;
const listeners=new Set();
function update(next){
 activity=next;
 for(const notify of listeners)notify();
}
function subscribe(notify){listeners.add(notify);return ()=>listeners.delete(notify);}
export function useAIActivity(){return useSyncExternalStore(subscribe,()=>activity);}
export function dismissAIActivity(id){
 if(activity?.phase!=='running'&&(!id||activity?.id===id))update(null);
}
export const aiArchiveAnchor=id=>'ai-archive-answer-'+id;

// Own the paid request outside the provider and dossier views. Only a fresh
// grant for this exact preview may reach the native bridge.
export async function submitAIRequest(consent,transmission,uiLanguage){
 if(activity?.phase==='running')return;
 const granted=consent?.take(transmission);
 if(!granted)return;
 const {provider,request,language,context,translationOf,recipient}=granted;
 const description={recipient,translation:!!translationOf,symbols:context.companies.map(company=>company.symbol)};
 update({...description,phase:'running'});
 try{
  const response=await nativeCall('ai-interpret',{provider,request,language,uiLanguage,context,translationOf});
  const record=rememberRecord(response._archiveRecord,response._archiveError||'');
  update({...description,phase:'ready',id:record.id});
 }catch(error){
  update({...description,phase:'error',error:error.message});
 }
}
