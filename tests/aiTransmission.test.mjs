// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareTransmission,authorizeTransmission} from '../web/aiTransmission.mjs';

const data={companies:[{symbol:'TEST'}],language:'nl',period:'FY:2025',asOf:'2026-11-28'};
const sections={
 comparability:'Vergelijking',profitability:'Rendement',balance_sheet:'Balans',cash_flow:'Kasstroom',
 conclusion:'Conclusie',follow_up:'Vervolgvragen',limitations:'Beperkingen'
};
const record={id:'saved-response',input:data,result:{sections}};

test('each preview shows exactly the input delivered to OpenAI for its own operation',()=>{
 const analysis=prepareTransmission({data,language:'nl'});
 const translation=prepareTransmission({data,record,language:'fr',translate:true});
 for(const tx of [analysis,translation]){
  assert.equal(tx.recipient,'OpenAI');
  assert.deepEqual(JSON.parse(tx.preview),JSON.parse(tx.request.input));
 }
 assert.deepEqual(JSON.parse(analysis.preview),data);
 assert.deepEqual(JSON.parse(translation.preview),{language:'fr',sections});
 assert.equal(translation.translationOf,record.id);
 assert.equal(translation.request.store,false);
 assert.equal(prepareTransmission({data,language:'de',translate:true}),null);
});

test('authorizing the displayed analysis cannot authorize another model, language, input or translation',()=>{
 const original=prepareTransmission({data,language:'nl'});
 const approval=authorizeTransmission(original);
 const changes=[
  {settings:{model:'gpt-6-astra'}},
  {settings:{provider:'gemini'}},
  {settings:{provider:'claude'}},
  {settings:{effort:'high'}},
  {settings:{limit:16384}},
  {language:'en',data:{...data,language:'en'}},
  {data:{...data,companies:[{symbol:'DIFFERENT'}]}},
  {record,language:'fr',translate:true}
 ];
 for(const change of changes){
  const changed=prepareTransmission({data,language:'nl',...change});
  assert.equal(approval.matches(changed),false);
  assert.equal(approval.take(changed),null);
 }
});

test('both passing and failing attempts spend consent before the asynchronous response',async()=>{
 for(const translate of [false,true]){
  for(const fail of [false,true]){
   const tx=prepareTransmission({data,record,language:'en',translate});
   const approval=authorizeTransmission(tx);
   let count=0;
   const send=async()=>{
    const granted=approval.take(tx);
    if(!granted)return;
    count++;
    await Promise.resolve();
    if(fail)throw Error('Mock transport failure');
   };
   const first=send();
   assert.equal(approval.matches(tx),false);
   await send();
   if(fail)await assert.rejects(first,/Mock transport failure/);else await first;
   await send();
   assert.equal(count,1);
   assert.equal(authorizeTransmission(tx).take(tx),tx);
  }
 }
});

test('all providers request assessments for new analyses and preserve the original format for translations',()=>{
 const options=[['openai','OpenAI','gpt-6-luna'],['gemini','Google Gemini','gemini-3.5-flash-lite'],['claude','Anthropic Claude','claude-sonnet-5-5']];
 for(const [provider,name,model] of options){
  for(const translate of [false,true]){
   const tx=prepareTransmission({data,record,language:'en',settings:{provider},translate});
   assert.equal(tx.recipient,name);
   assert.equal(tx.request.model,model);
   assert.deepEqual(JSON.parse(tx.preview),translate?{language:'en',sections}:data);
   assert.deepEqual(Object.keys(tx.request.text.format.schema.properties),translate?Object.keys(sections):[...Object.keys(sections),'assessments']);
  }
 }
});
