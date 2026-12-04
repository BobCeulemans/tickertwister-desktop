// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateValuation, defaultValuation, historicalOwnerEarnings, valuationScenarios, valuationSources} from '../web/valuation.mjs';
import {restoreValuation, refreshedValuationOptions} from '../web/saved.mjs';

const start = '2024-12-31', end = '2025-12-31';
const year = {end, income:3.33e9, da:2.67e9, capex:NaN};
const alternatives = ['PurchaseOfInvestmentProperties', 'AdditionsToRealEstate', 'NetInvestmentPropertiesPurchaseAndSale', 'CapitalExpenditureReported'];
function reit(rows=[], years=[year]) {
  return {sector:'Real Estate', currency:'USD', valuationShares:1e9, valuationData:{netDebt:0},
    years, originalTables:[{title:'Kasstromen', dates:[end,start], rows}]};
}

test('35% estimate supplies 934.5 million maintenance CapEx and 5,065.5 million AFFO only for real estate',()=>{
  const report=reit(), data=valuationSources(report);
  assert.equal(data.maintenanceCapex,934.5e6);
  assert.equal(data.starting,5065.5e6);
  assert.equal(defaultValuation(report).ownerEarnings,'5065.5');
  assert.equal(data.reitCapex.field,null);
  assert.equal(data.directFcf,null);
  assert.deepEqual(data.missingAffoInputs,[]);
  assert.deepEqual(data.assumedZero,[]);
  assert.equal(calculateValuation(report,{...defaultValuation(report),growth:'2'}).error,undefined);
  const industrial={...report,sector:'Industrials',industry:'Machinery'};
  assert.equal(valuationSources(industrial).maintenanceCapex,null);
  assert.equal(valuationSources(industrial).reitCapex,null);
  assert.equal(valuationSources({...report,sector:'',industry:'REIT - Retail'}).starting,data.starting);
});

test('reported standard CapEx (including zero) precedes every alternative and uses the 50% ceiling',()=>{
  const rows=alternatives.map(field=>[field,[-1e9,null]]);
  for(const [capex,expected] of [[0,0],[-1e9,1e9],[2e9,1.335e9]]) {
    const data=valuationSources(reit(rows,[{...year,capex}]));
    assert.deepEqual(data.reitCapex,{field:'CapitalExpenditure',investment:Math.abs(capex),amount:expected});
  }
  const saved=valuationSources(reit([...rows,['CapitalExpenditure',[-20,null]]]));
  assert.deepEqual(saved.reitCapex,{field:'CapitalExpenditure',investment:20,amount:20});
});

test('alternative fields are prioritised, finite and from exactly the same fiscal year',()=>{
  for(const [i,field] of alternatives.entries()){
    const rows=alternatives.map((key,j)=>[key,[j<i?NaN:j===i?-2e9:100,123]]);
    const data=valuationSources(reit(rows));
    assert.deepEqual(data.reitCapex,{field,investment:2e9,amount:1.335e9});
    assert.equal(data.capex,null);
    assert.equal(data.directFcf,null);
  }
  const rows=alternatives.map(key=>[key,[Infinity,456]]);
  const [prior,current]=historicalOwnerEarnings(reit(rows,[year,{...year,end:start}]));
  assert.equal(prior.maintenanceCapex,456);assert.equal(current.maintenanceCapex,934.5e6);
  assert.equal(valuationSources(reit([[alternatives[0],[0,20]],[alternatives[1],[-100,99]]])).maintenanceCapex,0);
});

test('a reported investment remains measurable without positive depreciation; missing inputs cannot invent AFFO',()=>{
  for(const da of [0,null]){
    const report=reit([['PurchaseOfInvestmentProperties',[-100,null]]],[{...year,da}]);
    const data=valuationSources(report);assert.equal(data.maintenanceCapex,100);
    assert.equal(data.starting,da===0?year.income-100:null);
  }
  for(const changes of [{income:null},{da:0},{da:-1},{da:null}]){
    const data=valuationSources(reit([],[{...year,...changes}]));
    assert.equal(data.maintenanceCapex,null);assert.equal(data.starting,null);
    assert.deepEqual(data.assumedZero,[]);
  }
});

test('a reopened build 37 REIT adopts the fallback and preserves manual AFFO, growth and independent scenarios',()=>{
  const report=reit([],[{...year,end:start,income:3.1e9,revenue:4e9},{...year,revenue:4.2e9}]);
  const current=defaultValuation(report), old={...current,ownerEarnings:'',growth:'4'};
  delete old.reitCapexFallback;
  const scenarios=valuationScenarios(old,report);
  scenarios[2].ownerEarnings='6100';
  const options={method:'dcf',valuationInputs:old,valuationScenarios:scenarios};
  const result=restoreValuation(report,options);
  assert.equal(result.inputs.ownerEarnings,'5065.5');assert.equal(result.scenarios[1].ownerEarnings,'5065.5');
  assert.equal(result.scenarios[2].ownerEarnings,'6100');
  const personal={...options,valuationInputs:{...old,ownerEarnings:'3600',growth:'3.8'}};
  const saved={report,options:personal};
  assert.equal(restoreValuation(report,personal).inputs.ownerEarnings,'3600');
  assert.equal(refreshedValuationOptions(saved,report).valuationInputs.growth,'3.8');
  assert.equal(refreshedValuationOptions(saved,report).valuationInputs.ownerEarnings,'3600');
  assert.equal(old.ownerEarnings,'');
});
