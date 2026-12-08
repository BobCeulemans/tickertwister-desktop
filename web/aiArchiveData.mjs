import {languageCodes} from './i18n.mjs';
// SPDX-License-Identifier: AGPL-3.0-only
import {AI_PROVIDERS,parseResponse,outputSchema,validAssessments} from './aic.mjs';
export function archiveKey(input){const {language,asOf,...rest}=input;const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;return JSON.stringify(canonical(rest));}
export function readRecord(raw){
 if(!raw||typeof raw.id!=='string'||!languageCodes.includes(raw.language)||!raw.input?.companies?.length||!raw.input.companies.every(c=>typeof c.symbol==='string'))throw Error('INVALID_ARCHIVE');
 const provider=raw.settings?.provider??'OpenAI';
 const id=Object.keys(AI_PROVIDERS).find(key=>AI_PROVIDERS[key].name===provider||key===provider);
 if(!id)throw Error('INVALID_ARCHIVE');
 return {...raw,provider:id,persisted:true,result:parseResponse(raw.response,raw.input.companies.map(c=>c.symbol))};
}
export const relevantRecords=(records,symbols)=>records.filter(r=>r.input.companies.some(c=>symbols.includes(c.symbol)));

export const printRecords=(records,symbols,ids)=>relevantRecords(records,symbols).filter(r=>ids.includes(r.id));

// Standalone files retain the rendered answer and its provenance, without duplicating
// the comparison's entire API request, private archive or token accounting.
export function answerAppendix(record) {
 return {id:record.id, symbols:record.input.companies.map(c=>c.symbol), period:record.input.period,
  language:record.language, provider:record.provider, model:record.result.model, createdAt:record.createdAt,
  sections:record.result.sections,...(record.result.assessments?{assessments:record.result.assessments}:{})};
}
export function validAppendices(list,symbol) {
 const seen=new Set(),short=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;
 const keys=outputSchema.required;
 return Array.isArray(list)&&list.every(a=>{
  if(!a||seen.has(a.id)||!short(a.id,120)||!Array.isArray(a.symbols)||!a.symbols.includes(symbol)||a.symbols.length>4||!a.symbols.every(s=>short(s,32))||
    !Object.hasOwn(AI_PROVIDERS,a.provider)||!languageCodes.includes(a.language)||!short(a.model,180)||(a.period!=null&&!short(a.period,100))||(a.createdAt!=null&&(!short(a.createdAt,50)||!Number.isFinite(Date.parse(a.createdAt))))||
    !a.sections||Object.keys(a.sections).length!==keys.length||keys.some(k=>typeof a.sections[k]!=='string'||a.sections[k].length>1300))return false;
  if(Object.hasOwn(a,'assessments')&&!validAssessments(a.assessments,a.symbols))return false;
  seen.add(a.id);return true;
 });
}
export function companyAppendices(symbol,embedded,records) {
 const items=new Map(embedded.map(a=>[a.id,a]));
 for(const row of relevantRecords(records,[symbol]))items.set(row.id,answerAppendix(row));
 return [...items.values()].sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)||a.id.localeCompare(b.id));
}
export function findArchive(records,query){
 const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const words=clean(query).trim().split(/\s+/).filter(Boolean);
 return records.filter(r=>{
  const title=clean([r.input.period,r.language,r.createdAt,AI_PROVIDERS[r.provider].name,r.result.model,...r.input.companies.flatMap(c=>[c.symbol,c.name])].filter(Boolean).join(' '));
  return words.every(w=>title.includes(w));
 }).sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)||a.id.localeCompare(b.id));
}
