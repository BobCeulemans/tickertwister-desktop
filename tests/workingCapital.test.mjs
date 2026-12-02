// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultValuation, historicalGrowthBand, historicalOwnerEarnings, previousEarningsDefaults,
 valuationGrowthBand, valuationScenarios, valuationSources} from '../web/valuation.mjs';
import {restoreValuation,refreshedValuationOptions} from '../web/saved.mjs';

const million=1e6;
const report={symbol:'CARD',sector:'Financial Services',industry:'Credit Services',currency:'USD',
 fetchedAt:'2026-03-19',beta:1.2,country:'United States',valuationShares:10e6,valuationData:{netDebt:8e6},
 quote:{currency:'USD',marketCap:2e9,price:200},waccAccounts:{debt:0},
 treasury:{yield:4.5,date:'2026-03-18',currency:'USD',sourceID:'treasury'}};
function snapshot(effects, incomes=effects.map(()=>100)) {
 return {...report,years:effects.map((effect,i)=>({end:(2021+i)+'-12-31',income:incomes[i]*million,revenue:(300+i*45)*million,
  capex:8*million,da:12*million,workingCapitalCashEffect:effect===null?null:effect*million}))};
}
const v4='damodaran-sector-v4';

test('a shock changes the starting year cash component without changing recorded cash effects, growth, or other components',()=>{
 const r=snapshot([-500,0,-10,-60],[300,200,190,100]), original=structuredClone(r), data=valuationSources(r);
 const raw=historicalOwnerEarnings(r), old=previousEarningsDefaults(r,v4);
 assert.equal(raw.at(-1).ownerEarnings,44e6);
 assert.equal(data.ownerEarnings,44e6);
 assert.deepEqual(data.workingCapitalAdjustment.years,['2022-12-31','2023-12-31','2024-12-31']);
 assert.equal(data.workingCapitalAdjustment.mean,(-70/3)*million);
 assert.equal(data.starting,104e6+(-70e6/3));
 assert.notEqual(Number(old.ownerEarnings)*million,data.starting);
 assert.equal(data.average,null); assert.equal(data.normalized,false);
 assert.equal(defaultValuation(r).growth,old.growth);
 assert.equal(historicalGrowthBand(r).strict,old.growth);
 assert.equal(valuationGrowthBand(r,defaultValuation(r)).strict,old.growth);
 assert.deepEqual(r,original);
 assert.equal(valuationSources({...r,industry:'Machinery',sector:'Industrials'}).starting,data.starting);
 for(const industry of ['Banks - Regional','Insurance - Diversified','Asset Management','Capital Markets']){
  assert.equal(valuationSources({...r,industry}).workingCapitalAdjustment,null);
 }
});

test('both thresholds are strict and only positive net income qualifies; signed positive means are kept',()=>{
 for(const [effects,incomes,mode,applied] of [
  [[0,0,-25],[100,100,100],null,null],
  [[0,0,-25.000001],[100,100,100],'mean',-25.000001/3],
  [[-5,-10,-60],[100,100,100],'mean',-25],
  [[-5.01,-10,-60],[100,100,100],'mean',-75.01/3],
  [[200,100,-60],[100,100,100],'mean',80],
  [[0,0,50],[100,100,100],null,null],
  [[0,0,-60],[100,100,0],null,null],
  [[0,0,-60],[100,100,-100],null,null],
  [[0,0,null],[100,100,100],null,null]
 ]){
  const adj=valuationSources(snapshot(effects,incomes)).workingCapitalAdjustment;
  if(mode===null){assert.equal(adj,null);continue;}
  assert.equal(adj.useFcf,false); assert.ok(Math.abs(adj.mean-applied*million)<.001);
  assert.equal(adj.starting,adj.balanceEstimate);
 }
});

test('use available annual cash values within the last three fiscal observations and disregard quarter or missing figures',()=>{
 const r=snapshot([400,10,null,-60]);
 r.quarters=[{end:'2025-03-31',workingCapitalCashEffect:900e6}];
 r.years.reverse();
 let adj=valuationSources(r).workingCapitalAdjustment;
 assert.deepEqual(adj.years,['2022-12-31','2024-12-31']); assert.equal(adj.mean,-25e6);
 // A genuine zero is a valid observation, including from the original financial statement of an older dossier.
 r.originalTables=[{title:'Kasstromen',dates:['2023-12-31'],rows:[['ChangeInWorkingCapital',[0]]]}];
 adj=valuationSources(r).workingCapitalAdjustment;
 assert.equal(adj.years.length,3); assert.ok(Math.abs(adj.mean-(-50e6/3))<1e-8);
 assert.equal(valuationSources(snapshot([-60])).workingCapitalAdjustment.starting,44e6);
 const unknown=snapshot([0,-75]); unknown.years[1].da=-1;
 assert.equal(valuationSources(unknown).workingCapitalAdjustment,null); assert.equal(valuationSources(unknown).starting,null);
});

test('build 34 migration changes only the automatic main and scenario earnings; preserving independent assumptions is idempotent',()=>{
 const r=snapshot([0,-10,-60],[220,160,100]), defaults=defaultValuation(r);
 const old={...defaults,...previousEarningsDefaults(r,v4),earningsMethod:v4,shares:'92811',waccBeta:'.94',rate:'7.25',personalDiscountRate:true};
 assert.notEqual(old.ownerEarnings,defaults.ownerEarnings);
 const prior=valuationScenarios(old,r);
 prior[0]={...prior[0],growth:'-4',independentDiscountRate:true,rate:'6.5'};
 prior[2]={...prior[2],ownerEarnings:'901.75',growth:'16.234',shares:'40000'};
 const options={valuationInputs:old,valuationScenarios:prior}, original=structuredClone(options);
 const next=restoreValuation(r,options), expected=valuationScenarios({...old,ownerEarnings:defaults.ownerEarnings},r);
 assert.equal(next.inputs.ownerEarnings,defaults.ownerEarnings);
 for(const key of ['waccBeta','rate','personalDiscountRate','shares'])assert.equal(next.inputs[key],old[key]);
 assert.deepEqual(next.scenarios.map(s=>s.ownerEarnings),[expected[0].ownerEarnings,expected[1].ownerEarnings,'901.75']);
 assert.equal(next.scenarios[0].growth,'-4'); assert.equal(next.scenarios[0].rate,'6.5');
 assert.equal(next.scenarios[2].growth,'16.234'); assert.equal(next.scenarios[2].shares,'40000');
 const again=restoreValuation(r,{valuationInputs:next.inputs,valuationScenarios:next.scenarios});
 assert.equal(again.legacy,false); assert.deepEqual(again.inputs,next.inputs); assert.deepEqual(again.scenarios,next.scenarios);
 assert.deepEqual(options,original);
 const manual={...old,ownerEarnings:'91.75'};
 const manualScenarios=valuationScenarios(manual,r); manualScenarios[1].ownerEarnings='88';
 const kept=restoreValuation(r,{valuationInputs:manual,valuationScenarios:manualScenarios});
 assert.equal(kept.inputs.ownerEarnings,'91.75'); assert.deepEqual(kept.scenarios.map(s=>s.ownerEarnings),manualScenarios.map(s=>s.ownerEarnings));
 assert.equal(defaultValuation(r).ownerEarnings,defaults.ownerEarnings);
 const refresh=refreshedValuationOptions({report:r,options:{method:'dcf',valuationInputs:kept.inputs,valuationScenarios:kept.scenarios}},snapshot([0,-7,-45]));
 assert.equal(refresh.valuationInputs.ownerEarnings,'91.75'); assert.equal(refresh.valuationScenarios[1].ownerEarnings,'88');
});

function withFcf(effects,flows) {
 const result=snapshot(effects);
 result.years.forEach((y,i)=>{y.cfo=(flows[i]+8)*million;y.capex=-8*million;});
 return result;
}

test('direct FCF cross-check uses only signed cash-flow observations and strict thresholds',()=>{
 const r=withFcf([-37,-35,-61],[80,90,100]);r.years.forEach(y=>{y.fcf=900e6;});
 const data=valuationSources(r),a=data.workingCapitalAdjustment;
 assert.equal(a.useFcf,true);
 assert.deepEqual(a.fcfHistory.map(r=>r.fcf),[80e6,90e6,100e6]);
 assert.equal(a.fcfThreshold,60e6); assert.ok(a.balanceEstimate<a.fcfThreshold);
 assert.equal(a.starting,90e6); assert.equal(data.starting,90e6);
 assert.notEqual(a.balanceEstimate,90e6); assert.equal(data.average,null);
 const equal=valuationSources(withFcf([-37,-35,-60],[80,90,100])).workingCapitalAdjustment;
 assert.equal(equal.balanceEstimate,60e6); assert.equal(equal.useFcf,false); assert.equal(equal.starting,60e6);
 const reversed=valuationSources(withFcf([-40,-40,-60],[-200,-150,100])).workingCapitalAdjustment;
 assert.equal(reversed.useFcf,true); assert.equal(reversed.starting,(-250/3)*million);
 const matchAt25=valuationSources(withFcf([-5,-10,-60],[800,900,1000])).workingCapitalAdjustment;
 assert.equal(matchAt25.mean,matchAt25.threshold); assert.equal(matchAt25.useFcf,false);
 const lastAt25=valuationSources(withFcf([-65,-60,-25],[800,900,1000]));
 assert.equal(lastAt25.workingCapitalAdjustment,null);
});

test('missing cash flow or capex, nonpositive latest FCF or incomplete fiscal windows retain the balance estimate',()=>{
 for(const change of [
  r=>{r.years[1].cfo=null;},r=>{r.years[1].capex=null;},
  r=>{r.years[2].cfo=null;},r=>{r.years[2].capex=null;},
  r=>{r.years[2].cfo=8e6;},r=>{r.years[2].cfo=7e6;},
  r=>{r.years[0].end='2019-12-31';},r=>{r.years.shift();}
 ]){
  const r=withFcf([-37,-35,-61],[80,90,100]);change(r);
  const a=valuationSources(r).workingCapitalAdjustment;
  assert.equal(a.useFcf,false); assert.equal(a.starting,a.balanceEstimate);
  assert.equal(a.balanceEstimate,valuationSources(r).ownerEarnings - a.raw + a.mean);
 }
 const history=withFcf([-37,-35,-61],[0,0,100]);history.years[1].capex=0;history.years[1].cfo=0;
 const a=valuationSources(history).workingCapitalAdjustment;
 assert.equal(a.useFcf,true); assert.equal(a.meanFcf,100e6/3);
});

test('version 5 provisional zero assumption migrates by field; explicit and scenario assumptions survive export, refresh and reset',()=>{
 const version='damodaran-sector-v5',r=withFcf([-37,-35,-61],[80,90,100]),d=defaultValuation(r);
 const old={...d,...previousEarningsDefaults(r,version),earningsMethod:version,rate:'6.923',personalDiscountRate:true};
 assert.equal(old.ownerEarnings,'104'); assert.equal(d.ownerEarnings,'90');
 const before=valuationScenarios(old,r); before[2].ownerEarnings='300'; before[1].terminal='3.9';
 const result=restoreValuation(r,{valuationInputs:old,valuationScenarios:before});
 assert.equal(result.inputs.ownerEarnings,'90'); assert.equal(result.inputs.rate,'6.923');
 assert.deepEqual(result.scenarios.map(v=>v.ownerEarnings),['76.5','90','300']);
 assert.equal(result.scenarios[1].terminal,'3.9');
 const unchanged={...old,ownerEarnings:'34.60'};
 const own=restoreValuation(r,{valuationInputs:unchanged,valuationScenarios:valuationScenarios(unchanged,r)});
 assert.equal(own.inputs.ownerEarnings,'34.60');
 const resaved=restoreValuation(r,{valuationInputs:own.inputs,valuationScenarios:own.scenarios});
 assert.deepEqual(resaved.inputs,own.inputs);assert.deepEqual(resaved.scenarios,own.scenarios);
 assert.equal(refreshedValuationOptions({report:r,options:{method:'dcf',valuationInputs:own.inputs,valuationScenarios:own.scenarios}},r).valuationInputs.ownerEarnings,'34.60');
 assert.equal(defaultValuation(r).ownerEarnings,'90');
 const noZero=withFcf([-10,-10,-90],[0,0,0]);
 assert.equal(previousEarningsDefaults(noZero,version).ownerEarnings,'104');
 assert.equal(defaultValuation(noZero).ownerEarnings,'67.3333333333');
 const ordinaryMean=withFcf([10,-10,-60],[80,90,100]);
 assert.equal(previousEarningsDefaults(ordinaryMean,version).ownerEarnings,'84');
 assert.equal(defaultValuation(ordinaryMean).ownerEarnings,'84');
});
