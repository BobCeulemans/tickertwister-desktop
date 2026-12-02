import {LANGUAGES,languageCodes,outputLanguage} from './i18n.mjs';
import {profileStorage as localStorage} from './profileStorage.mjs';
import {dateLabel} from './presentation.mjs';
// SPDX-License-Identifier: AGPL-3.0-only
import {useState,useRef,useEffect,useMemo,useId,useSyncExternalStore} from 'react';
import {aiProviders,currentAIProvider,subscribeAIProvider} from './aiProviders.mjs';
import {nativeCall} from './native.mjs';
import {prepareTransmission,authorizeTransmission} from './aiTransmission.mjs';
import {financialInput,parseResponse,aiSettings} from './aic.mjs';
import {useAIArchive,archiveKey,rememberRecord,retrySave} from './aiArchive.mjs';
export default function AIComparison(props){
 const provider=useSyncExternalStore(subscribeAIProvider,currentAIProvider);
 return <ProviderComparison key={provider} provider={provider} {...props}/>;
}
function ProviderComparison({provider,reports,period,t,visible}){
 const service=aiProviders[provider], settingsKey=provider==='openai'?'tt-ai-settings':'tt-ai-settings-'+provider;
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[consent,setConsent]=useState(null);
 const operationGroup=useId();
 const [operation,setOperation]=useState('analysis');
 const archive=useAIArchive();
 const [settings,setSettings]=useState(()=>{try{return aiSettings({...JSON.parse(localStorage.getItem(settingsKey)||'{}'),provider});}catch{return aiSettings({provider});}});
 function configure(change){const next=aiSettings({...settings,...change});setSettings(next);setConsent(null);try{localStorage.setItem(settingsKey,JSON.stringify(next));}catch{}}
 const [fontSize,setFontSize]=useState(()=>{try{return Math.max(12,Math.min(24,Number(localStorage.getItem('tt-ai-font-size'))||18));}catch{return 18;}});
 useEffect(()=>{document.documentElement.style.setProperty('--ai-font-size',fontSize+'px');try{localStorage.setItem('tt-ai-font-size',String(fontSize));}catch{}},[fontSize]);
 const [languageChoice,setLanguage]=useState(()=>{const l=localStorage.getItem('tt-ai-output-language');return languageCodes.includes(l)?l:'auto';});
 const language=outputLanguage(languageChoice,t.language);
 const generation=useRef(0),lock=useRef(false);
 function chooseLanguage(l){setLanguage(l);setConsent(null);localStorage.setItem('tt-ai-output-language',l);}
 const data=useMemo(()=>{
  try{return financialInput(reports,period,language);}catch{return null;}
 },[reports,period,language]);
 const signature=useMemo(()=>data?archiveKey(data):'invalid',[data]);
 const matches=useMemo(()=>archive.records.filter(r=>archiveKey(r.input)===signature),[archive.records,signature]);
 const record=matches.find(r=>r.language===language)||matches[0],result=record?.result;
 const canTranslate=!!record&&!!language&&record.language!==language;
 const translate=canTranslate&&operation==='translation';
 const translationRecord=translate?record:null;
 const transmission=useMemo(()=>prepareTransmission({data,record:translationRecord,language,settings,translate}),[data,translationRecord,language,settings,translate]);
 const approved=consent?.matches(transmission)===true;
 // Closing the controls or changing the preview always requires a fresh choice.
 useEffect(()=>{generation.current++;setError('');setConsent(null);},[transmission,visible]);
 function chooseOperation(next){setOperation(next);setConsent(null);}

 useEffect(()=>()=>{generation.current++;},[]);
 async function run(){
  if(lock.current||!visible)return;
  const granted=consent?.take(transmission);
  if(!granted)return;
  setConsent(null);
  lock.current=true;setBusy(true);setError('');
  const token=generation.current;
  try{const response=await nativeCall('ai-interpret',{provider:granted.provider,request:granted.request,language:granted.language,uiLanguage:t.language,context:granted.context,translationOf:granted.translationOf});parseResponse(response);rememberRecord(response._archiveRecord,response._archiveError||'');if(response._archiveError&&token===generation.current)setError(t("Automatic save failed. Keep the app open and retry saving below; no new API call is needed."));}
  catch(e){if(token===generation.current)setError(({AI_INCOMPLETE:t("AI response incomplete. Costs may already have been incurred; no automatic retry."),AI_REFUSAL:t("The model declined this request."),AI_INVALID_OUTPUT:t("The AI response does not match the required format.")}[e.message])||String(e.message));}finally{lock.current=false;setBusy(false);}}
 if(!data)return <p className="error">{t("Financial input is unavailable or exceeds the limit. Select fewer companies for AI analysis.")}</p>;
 const labels={comparability:t("Comparability"),profitability:t("Profitability"),balance_sheet:t("Balance sheet and debt"),cash_flow:t("Cash flow"),conclusion:t("Conclusion for further research"),follow_up:t("Follow-up questions"),limitations:t("Limitations")};
 return <div className="ai-aic">{visible&&<><div className="method-note ai-controls"><h4>AI-AIC · {service.name} · {settings.model}</h4><p className="small">{t('AI provider')} · {service.name}</p><p className="small">{t("A more capable model costs more. Your choice is remembered; no paid request or switch to another model happens automatically.")}</p><label>{t("Analysis profile")}<select disabled={busy} value={settings.model} onChange={e=>configure({model:e.target.value})}>{provider==='openai'?<><option value="gpt-6-luna">{t("Luna · economical screening (default)")}</option><option value="gpt-6.1-sol">{t("Sol · deeper analysis, higher cost")}</option><option value="gpt-6-astra">{t("Astra · in-depth analysis, highest cost")}</option></>:service.models.map(id=><option key={id} value={id}>{id}</option>)}</select></label><div className="ai-settings">{provider==='openai'&&<label>{t("Reasoning effort")}<select disabled={busy} value={settings.effort} onChange={e=>configure({effort:e.target.value})}><option value="low">{t("Low")}</option><option value="medium">{t("Medium (default)")}</option><option value="high">{t("High")}</option></select></label>}<label>{t("Token limit including reasoning")}<select disabled={busy} value={settings.limit} onChange={e=>configure({limit:Number(e.target.value)})}>{[4096,8192,16384].map(n=><option key={n} value={n}>{n}</option>)}</select></label><p className="ai-token-help">{t("The report remains about 350–500 words. A higher limit allows more reasoning and can cost more. 8192 is a starting limit, not a guarantee of a complete response.")}</p></div><label>{t("AI output language")}<select value={languageChoice} disabled={busy} onChange={e=>chooseLanguage(e.target.value)}><option value="auto">{t("Follow app language")}</option>{LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label><details className="ai-disclaimer"><summary>{t("Disclaimer")}</summary><p>{t("Business quality comes first. Your valuation and share price are excluded. Included: each selected dossier company’s quality score, weights and criteria, financial ratios and annual history. The score remains a screening model, not a guarantee.")}</p><p>{t('Only the previewed input is sent to the selected provider. Notes and dossier files stay on this Mac. The response is archived locally.')}</p><p>{t('Recipient')} · {service.name}. {t('The provider’s data terms apply to your API account.')}</p><p>{t("Paid API · your own API account and key required.")} <a href={service.pricing} target="_blank" rel="noopener noreferrer">{t("Current API pricing")}</a>. {t("At most 64 kB financial input, at most ")}{settings.limit}{provider==='openai'?t(' tokens for reasoning and response combined; seven fixed sections. Input tokens vary by comparison. No automatic retry. store:false prevents storage as a Responses object; OpenAI’s data policy still applies.'):t(' output tokens. Seven report sections.')}</p></details>
 {canTranslate&&<fieldset className="ai-operation">
  <legend>{t('Recipient')} · {service.name}</legend>
  <label><input type="radio" name={operationGroup} checked={!translate} disabled={busy} onChange={()=>chooseOperation('analysis')}/>{t('Generate AI interpretation and conclusion')}</label>
  <label><input type="radio" name={operationGroup} checked={translate} disabled={busy} onChange={()=>chooseOperation('translation')}/>{t('Translation of saved analysis')}</label>
 </fieldset>}
 {transmission&&<>
  {translate?<section className="ai-translation-preview">
   <h4>{t('Text sent for translation')} · {transmission.recipient}</h4>
   <pre className="ai-input">{transmission.preview}</pre>
  </section>:<details><summary>{t('Preview exact financial input')} · {transmission.recipient}</summary><pre className="ai-input">{transmission.preview}</pre></details>}
  <label className="ai-consent"><input type="checkbox" checked={approved} disabled={busy} onChange={e=>setConsent(e.target.checked?authorizeTransmission(transmission):null)}/>{transmission.recipient} · {t("I agree to transmission and API costs for this request.")}</label>
  <button className="primary" aria-busy={busy} disabled={!approved||busy} onClick={run}>{busy?t("AI is analysing…"):translate?t('Translate to selected language · paid API'):t("Generate AI interpretation and conclusion")}</button>
 </>}
 <button disabled={busy} onClick={()=>nativeCall('ai-clear',{provider}).then(()=>setError(t("API key removed from memory and Keychain."))).catch(e=>setError(e.message))}>{t("Forget API key")}</button>
 {error&&<p role="alert">{error}</p>}{record&&!record.persisted&&<button onClick={()=>retrySave(record).then(()=>setError('')).catch(()=>setError('ARCHIVE_SAVE_FAILED'))}>{t("Retry local save · no API costs")}</button>}</div>{result&&<details className="ai-result"><summary>{t("AI analysis and conclusion*")}</summary><div className="ai-reading"><span>{t("Text size")}</span> <button aria-label={t("Smaller text")} disabled={fontSize<=12} onClick={()=>setFontSize(v=>Math.max(12,v-1))}>A−</button> <button aria-label={t("Larger text")} disabled={fontSize>=24} onClick={()=>setFontSize(v=>Math.min(24,v+1))}>A+</button></div>{Object.entries(labels).map(([k,label])=><section key={k}><h4>{label}</h4><p>{result.sections[k]}</p></section>)}<small>{record.persisted?t("Saved locally"):t("Not saved — retry")} · {record.language.toUpperCase()} · {record.settings?.provider||'OpenAI'} · {result.model} · {record.settings?.effort||'—'} · {dateLabel(record.createdAt,t.language)} · Input: {result.usage.input_tokens??'—'} · Output: {result.usage.output_tokens??'—'} tokens · {t("Including reasoning")}: {result.usage.output_tokens_details?.reasoning_tokens??'—'} · {t("Cached input")}: {result.usage.input_tokens_details?.cached_tokens??'—'}<br/>{t("* Initial comparison, not investment advice. Verify AI statements against sources. Automatically saved in your local AI archive; included in the dossier and print report.")}</small></details>}</>}</div>;
}
