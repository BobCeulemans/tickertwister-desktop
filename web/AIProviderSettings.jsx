// SPDX-License-Identifier: AGPL-3.0-only
import {useState,useSyncExternalStore} from 'react';
import {aiProviders,chooseAIProvider,currentAIProvider,subscribeAIProvider} from './aiProviders.mjs';
import {nativeCall} from './native.mjs';

export default function AIProviderSettings({t}){
 const provider=useSyncExternalStore(subscribeAIProvider,currentAIProvider), name=aiProviders[provider].name;
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 async function credential(action){
  setBusy(true);setStatus('');
  try{
   const result=await nativeCall(action,{provider,uiLanguage:t.language});
   if(action==='ai-clear')setStatus(t('API key removed from memory and Keychain.'));
   else if(result.done)setStatus(t('API key ready.'));
  }catch(error){setStatus(error.message);}
  finally{setBusy(false);}
 }
 return <fieldset className="ai-provider-settings"><legend>AI</legend>
  <label><span>{t('AI provider')}</span><select value={provider} disabled={busy} onChange={event=>{chooseAIProvider(event.target.value);setStatus('');}}>
   {Object.entries(aiProviders).map(([id,service])=><option key={id} value={id}>{service.name}</option>)}
  </select></label>
  <div className="provider-key-actions" role="group" aria-label={name}><button disabled={busy} onClick={()=>credential('ai-configure-key')}>{t('Enter API key')}</button>
   <button disabled={busy} onClick={()=>credential('ai-clear')}>{t('Forget API key')}</button></div>
  {status&&<p role="status">{status}</p>}
 </fieldset>;
}
