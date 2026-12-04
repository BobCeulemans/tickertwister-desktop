import test from 'node:test';import assert from 'node:assert/strict';
import {normalizeFacts} from '../web/finance.mjs';import {makeSaved,parseSaved} from '../web/saved.mjs';
const annual={val:100,start:'2025-01-01',end:'2025-12-31',filed:'2026-02-01',form:'10-K',accn:'0000000000-26-000001'};
const r={...normalizeFacts({entityName:'Test',cik:1,facts:{'us-gaap':{Revenues:{units:{USD:[annual]}}}}},'TEST'),quote:null};
const options={method:'dcf',rate:'10',growth:'5',terminal:'2.5',price:'',cashFlow:''};
test('saved reports preserve assumptions, dates and missing fields',()=>{const s=parseSaved(JSON.stringify(makeSaved(r,options)));assert.equal(s.report.symbol,'TEST');assert.equal(s.options.rate,'10');assert.equal(s.report.years[0].income,null);assert.ok(s.report.savedAt);});
test('unknown formats and corrupted fields are rejected',()=>{assert.throws(()=>parseSaved('{}'),/INVALID_SAVED/);const s=makeSaved(r,options);assert.throws(()=>parseSaved({...s,version:2}));assert.throws(()=>parseSaved({...s,report:{...r,cik:'<script>'}}));assert.throws(()=>parseSaved({...s,report:{...r,years:[{...r.years[0],income:'text'}]}}));});
test('quality score is recomputed rather than trusting a saved score',()=>{const s=makeSaved({...r,score:{value:100}},options);assert.notEqual(parseSaved(s).report.score.value,100);});
import ORIGINAL_METHODS from '../web/original-methods.mjs';
test('Yahoo reports preserve 39 criteria and currencies and recompute original weighted contributions',()=>{
 const criteria=ORIGINAL_METHODS.map((key,i)=>({key,label:key,heading:key,formula:'test',threshold:'test',available:i!==0,weight:2,points:i===0?null:1}));
 const report={...r,schema:'yahoo39-v1',currency:'EUR',years:r.years.map(y=>({...y,fcfe:null})),originalHistories:[],score:{criteria,value:100}};
 const saved=makeSaved(report,options), restored=parseSaved(JSON.stringify(saved));
 assert.equal(restored.report.score.value,50);assert.equal(restored.report.score.total,39);assert.equal(restored.report.score.available,38);assert.equal(restored.report.currency,'EUR');
 const broken=structuredClone(saved);broken.report.score.criteria.pop();assert.throws(()=>parseSaved(broken),/INVALID_SAVED/);
});
test('multiple model assumptions survive saving and malformed fields are rejected',()=>{
 const multipleInputs={rate:'12',growth:'8',multiple:'17',cashFlow:'1200'};
 const saved=makeSaved(r,{...options,multipleInputs});assert.deepEqual(parseSaved(JSON.stringify(saved)).options.multipleInputs,multipleInputs);
 assert.throws(()=>parseSaved({...saved,options:{...saved.options,multipleInputs:{...multipleInputs,rate:null}}}),/INVALID_SAVED/);
});
test('optional comparison periods survive saving and reject date/key mismatches',()=>{
 const quarters=[{end:'2026-09-26',periodKey:'2026-Q3',periodType:'quarter',income:10,revenue:100,rd:null}];
 const saved=makeSaved({...r,quarters},options);assert.deepEqual(parseSaved(saved).report.quarters,quarters);
 assert.throws(()=>parseSaved({...saved,report:{...saved.report,quarters:[{...quarters[0],periodKey:'2026-Q1'}]}}),/INVALID_SAVED/);
 assert.throws(()=>parseSaved({...saved,report:{...saved.report,quarters:[{...quarters[0],income:'10'}]}}),/INVALID_SAVED/);
});
test('personal weights roundtrip and malformed configurations are rejected',()=>{
 const saved=makeSaved(r,{...options,scoreWeights:{returnOnEquityHistory:2,grossProfitMarginHistory:0}});
 assert.deepEqual(parseSaved(JSON.stringify(saved)).options.scoreWeights,saved.options.scoreWeights);
 assert.throws(()=>parseSaved({...saved,options:{...options,scoreWeights:{returnOnEquityHistory:-2}}}),/INVALID_SAVED/);
 assert.throws(()=>parseSaved({...saved,options:{...options,scoreWeights:{typo:3}}}),/INVALID_SAVED/);
});
test('FX snapshot survives export and malformed conversion metadata is rejected',()=>{
 const fx={from:'USD',to:'JPY',rate:150,at:'2026-11-06T00:00:00Z'},quoteBasis={verified:true,ordinaryPerQuote:1,source:'https://www.sony.com/'};
 const saved=makeSaved({...r,fx,quoteBasis},options);assert.deepEqual(parseSaved(JSON.stringify(saved)).report.fx,fx);
 for(const invalid of [{...fx,rate:0},{...fx,at:'invalid'},{...fx,to:'invalid'}])assert.throws(()=>parseSaved({...saved,report:{...saved.report,fx:invalid}}),/INVALID_SAVED/);
 assert.throws(()=>parseSaved({...saved,report:{...saved.report,quoteBasis:{...quoteBasis,ordinaryPerQuote:0}}}),/INVALID_SAVED/);
});

import {defaultValuation,valuationScenarios} from '../web/valuation.mjs';
import {restoreValuation,refreshedValuationOptions} from '../web/saved.mjs';
test('owner earnings inputs, share overrides and all three scenarios round-trip independently',()=>{
 const inputs={...defaultValuation(r),ownerEarnings:'200',netDebt:'115.4',shares:'812838',growth:'9',rate:'6.88'};
 const scenarios=valuationScenarios(inputs);
 scenarios[1]={...scenarios[1],growth:'7.5'};
 const snapshot=makeSaved(r,{method:'dcf',valuationInputs:inputs,valuationScenarios:scenarios});
 const saved=parseSaved(JSON.stringify(snapshot));
 assert.deepEqual(restoreValuation(saved.report,saved.options),{inputs,scenarios,legacy:false});
 assert.throws(()=>parseSaved({...saved,options:{...saved.options,valuationInputs:{...inputs,ownerEarnings:'invalid'}}}),/INVALID_SAVED/);
});
test('legacy free cash flow and growth do not turn into owner earnings assumptions',()=>{
 const legacy={basis:'enterprise',cashFlow:'500',expansionCapex:'25',interestAdjustment:'2',
  rate:'4.8',growth:'40',terminal:'1',netDebt:'115.4',years:'12',dividend:'1'};
 const saved=parseSaved(makeSaved(r,{...options,valuationInputs:legacy}));
 const restored=restoreValuation(saved.report,saved.options);
 assert.equal(restored.legacy,true);assert.equal(restored.inputs.ownerEarnings,'');assert.equal(restored.inputs.growth,'');
 assert.equal(restored.inputs.rate,'4.8');assert.equal(restored.inputs.personalDiscountRate,true);assert.equal(restored.inputs.terminal,'1');assert.equal(restored.inputs.netDebt,'115.4');
 assert.equal(restored.inputs.years,'10');assert.deepEqual(saved.options.valuationInputs,legacy);
});
test('refresh updates sourced defaults and retains explicit main and scenario edits',()=>{
 const original={...r,valuationShares:80,valuationData:{netDebt:4e6}};
 const inputs={...defaultValuation(original),rate:'4.88',growth:'9',ownerEarnings:'200'};
 const scenarios=valuationScenarios(inputs);
 scenarios[2]={...scenarios[2],growth:'15'};
 const saved=makeSaved(original,{method:'dcf',valuationInputs:inputs,valuationScenarios:scenarios});
 const refreshed=refreshedValuationOptions(saved,{...original,valuationShares:90,valuationData:{netDebt:6e6}});
 assert.equal(refreshed.valuationInputs.netDebt,'6');assert.equal(refreshed.valuationInputs.shares,'90');
 assert.equal(refreshed.valuationInputs.rate,'6');assert.equal(refreshed.valuationScenarios[2].growth,'15');
 assert.equal(refreshed.valuationScenarios[0].netDebt,'6');
});

test('review 2 snapshots keep their saved 15% scenario while review 3 defaults use the 10% cap',()=>{
 const report={...r,valuationShares:100,years:[
  {...r.years[0],end:'2021-12-31',income:100,da:5,capex:10,workingCapitalCashEffect:0},
  {...r.years[0],end:'2025-12-31',income:250,da:5,capex:10,workingCapitalCashEffect:0}]};
 const current=defaultValuation(report),previous={...current,growth:'15'};
 const snapshot=parseSaved(makeSaved(report,{method:'dcf',valuationInputs:previous,valuationScenarios:valuationScenarios(previous)}));
 const restored=restoreValuation(snapshot.report,snapshot.options);
 assert.equal(current.growth,'10');assert.equal(restored.inputs.growth,'15');assert.equal(restored.scenarios[1].growth,'15');
});

test('a Buffett preset explicitly marked automatic respects its floor in the working copy only',()=>{
 const last={...r,fetchedAt:'2026-11-21',treasury:{yield:7.1,date:'2026-11-20'}};
 const old={...defaultValuation(last),rate:'4.88'};
 const options={valuationInputs:old,valuationScenarios:valuationScenarios(old)};
 const restored=restoreValuation(last,options);
 assert.equal(restored.inputs.rate,'7.1');assert.ok(restored.legacy);
 assert.ok(restored.scenarios.every(s=>Number(s.rate)>=7.1));
 assert.equal(options.valuationInputs.rate,'4.88');
});

test('a scratchpad is optional, bounded, and retained in a refreshed snapshot',()=>{
 const old=makeSaved(r,{...options});
 assert.equal(parseSaved(old).options.scratchpad,undefined);
 const snapshot=makeSaved(r,{method:'dcf',valuationInputs:defaultValuation(r),scratchpad:'Check next report.',scratchpadHeight:212});
 assert.equal(parseSaved(JSON.stringify(snapshot)).options.scratchpad,'Check next report.');
 assert.equal(refreshedValuationOptions(snapshot,r).scratchpad,'Check next report.');
 assert.equal(parseSaved(JSON.stringify(snapshot)).options.scratchpadHeight,212);
 assert.equal(refreshedValuationOptions(snapshot,r).scratchpadHeight,212);
 for(const height of ['300',0,48.5,4097])assert.throws(()=>parseSaved({...snapshot,options:{...snapshot.options,scratchpadHeight:height}}),/INVALID_SAVED/);
 for(const invalid of [{text:'test'},'x'.repeat(12001)])assert.throws(()=>parseSaved({...snapshot,options:{...snapshot.options,scratchpad:invalid}}),/INVALID_SAVED/);
});

test('an optional damaged premium is recovered from the offline table without mutating the imported dossier',()=>{
 const broken={country:{label:'Belgium'},percent:4.7,updated:'2026-01-05',fallback:false};
 const original=makeSaved({...r,country:'Belgium',equityRiskPremium:broken},options);
 const parsed=parseSaved(original);
 assert.equal(parsed.report.equityRiskPremium.percent,5.01);
 assert.deepEqual(original.report.equityRiskPremium,broken);
 assert.equal(parseSaved({...original,report:{...original.report,country:{}}}).report.equityRiskPremium.percent,5);
});

test('exported version-three credit dossiers accept old and migrated valuation fields on disk',()=>{
 const report={...r,sector:'Financial Services',industry:'Credit Services'};
 for(const earningsMethod of ['damodaran-sector-v3','sector-revenue-v3']){
  const defaults=defaultValuation(report),old={...defaults,earningsMethod,rate:'7.25',personalEquityRate:true,netDebt:''};
  const scenarios=valuationScenarios(old,report,true);
  scenarios[0]={...scenarios[0],independentEquityRate:true,rate:'7.8'};
  const saved=parseSaved(JSON.stringify(makeSaved(report,{method:'dcf',valuationInputs:old,valuationScenarios:scenarios})));
  const {inputs,scenarios:migrated}=restoreValuation(saved.report,saved.options);
  const reopened=parseSaved(JSON.stringify(makeSaved(report,{method:'dcf',valuationInputs:inputs,valuationScenarios:migrated})));
  assert.equal(reopened.options.valuationInputs.personalDiscountRate,true);
  assert.equal(reopened.options.valuationScenarios[0].rate,'7.8');
  assert.equal(reopened.options.valuationScenarios[0].independentDiscountRate,true);
 }
});

test('exported build 34 and provisional build 35 dossiers preserve raw statements while moving to the FCF cross-check',()=>{
 const report={...r,years:r.years.map(y=>({...y,income:100e6,capex:0,da:0,workingCapitalCashEffect:-65e6})),sector:'Industrials'};
 for(const [earningsMethod,expectedOld] of [['damodaran-sector-v4','35'],['damodaran-sector-v5','100']]){
  const old={...defaultValuation(report),earningsMethod,ownerEarnings:expectedOld};
  const options={method:'dcf',valuationInputs:old,valuationScenarios:valuationScenarios(old,report)};
  const saved=makeSaved(report,options),original=structuredClone(saved),parsed=parseSaved(JSON.stringify(saved));
  const {inputs,scenarios}=restoreValuation(parsed.report,parsed.options);
  assert.equal(inputs.ownerEarnings,'35');
  assert.deepEqual(scenarios.map(s=>s.ownerEarnings),['29.75','35','40.25']);
  assert.equal(parsed.report.years[0].workingCapitalCashEffect,-65e6);
  assert.equal(parseSaved(JSON.stringify(makeSaved(report,{method:'dcf',valuationInputs:inputs,valuationScenarios:scenarios}))).options.valuationInputs.ownerEarnings,'35');
  assert.deepEqual(saved,original);
 }
});

test('all 44 weighted criteria survive a round trip, while the 39-criterion snapshot above remains valid',async()=>{
 const {scoreMethods}=await import('../web/original-methods.mjs');
 const {personalScore}=await import('../web/weights.mjs');
 const criteria=scoreMethods.map((key,i)=>({key,label:key,heading:key,formula:'test',threshold:'test',available:true,weight:2,points:i<39?0:2}));
 const report={...r,schema:'yahoo39-v1',currency:'EUR',years:r.years.map(y=>({...y,fcfe:null})),originalHistories:[],score:{criteria}};
 const saved=parseSaved(makeSaved(report,options)).report;
 assert.equal(saved.score.total,44);assert.equal(saved.score.value,100*5/44);
 assert.equal(personalScore(saved,{inventoryHistory:0}).value,100*4/43);
});
