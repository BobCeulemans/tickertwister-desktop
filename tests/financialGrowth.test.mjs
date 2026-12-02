// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import {previousSectorModel,sectorModel} from '../web/valuationSector.mjs';
import {calculateValuation,currentEarningsMethod,defaultValuation, valuationSources, financialDiscountInput, previousFinancialDiscount, historicalGrowthBand, previousEarningsDefaults, valuationGrowthBand, valuationScenarios, waccEstimate} from '../web/valuation.mjs';
import {refreshedValuationOptions, restoreValuation} from '../web/saved.mjs';

const year = (end, income, revenue) => ({end,income,revenue,da:20e6,capex:20e6,workingCapitalCashEffect:0});
const report = {symbol:'PYPL',name:'PayPal Holdings, Inc.',sector:'Financial Services',industry:'Capital Markets',
 currency:'USD',fetchedAt:'2026-11-27',riskFreeRates:{USD:{currency:'USD',sourceID:'tnx',yield:4.848,date:'2026-11-25'}},
 quote:{currency:'USD',marketCap:48e9,price:58},country:'United States',beta:1.4,valuationShares:830e6,valuationData:{netDebt:3e9},
 waccAccounts:{debt:9e9,balanceDate:'2026-09-30',flowDate:'2026-09-30',flowBasis:'TTM',interest:540e6,pretax:9e9,tax:2e9},
 years:[year('2021-12-31',100e6,500e6),year('2025-12-31',100e6*1.2082**4,500e6*1.0643**4)]};

test('credit services use full ordinary owner earnings, comparable growth and WACC with the actual beta',()=>{
 const years=report.years.map((row,i)=>({...row,da:7e6,capex:35e6,workingCapitalCashEffect:-5e6*(1+i)}));
 const ordinary={...report,sector:'Industrials',industry:'Machinery',years};
 for(const [symbol,name] of [['AXP','American Express Company'],['V','Visa Inc.'],['MA','Mastercard Incorporated'],['PYPL','PayPal Holdings, Inc.']]){
  const r={...report,symbol,name,sector:'Financial Services',industry:'Credit Services',beta:.684,years};
  if(symbol==='AXP')r.cik='0000004962';
  const data=valuationSources(r), defaults=defaultValuation(r), band=valuationGrowthBand(r,defaults);
  assert.equal(sectorModel(r),'credit'); assert.equal(data.earningsBasis,'other');
  assert.equal(data.starting,years.at(-1).income-10e6); assert.equal(data.starting,valuationSources(ordinary).starting);
  assert.deepEqual(historicalGrowthBand(r),historicalGrowthBand(ordinary));
  assert.deepEqual([band.strict,band.moderate],['10','12']);
  const wacc=waccEstimate(r,'','cashFlow');
  assert.equal(wacc.equityOnly,false); assert.equal(wacc.beta,.684); assert.equal(wacc.betaFloored,false);
  const expectedWacc=48/57*(.04848+.684*.0446) + 9/57*.06*(1-2/9);
  assert.ok(Math.abs(wacc.rate-expectedWacc)<1e-12);
  assert.ok(Math.abs(Number(defaults.rate)-expectedWacc*100)<1e-10);
  const result=calculateValuation(r,defaults);
  assert.equal(result.netDebt,3e9); assert.equal(result.equityValue,result.enterpriseValue-3e9);
  assert.ok(band.moderateValue>band.strictValue);
 }
 // Classification follows the reported industry, not an issuer name, symbol, or former bank override.
 for(const fields of [{symbol:'AXP'},{symbol:'AXP',cik:'0000004962'},{symbol:'AXP',name:'American Express Company'}])
  assert.equal(sectorModel({...report,...fields}),'financial');
});

test('banks and insurers still anchor growth on revenue with equity-capital discounting',()=>{
 for(const [symbol,industry,sector,strict,moderate] of [
  ['KBC.BR','Banks - Diversified','bank','5','6'],['BRK-A','Insurance - Diversified','insurance','6','6.43']]){
  const r={...report,symbol,industry}, inputs=defaultValuation(r), band=valuationGrowthBand(r,inputs);
  assert.equal(sectorModel(r),sector); assert.equal(band.method,'Revenue growth before caps');
  assert.deepEqual([inputs.growth,band.strict,band.moderate],[strict,strict,moderate]);
  assert.ok(band.moderateValue>band.strictValue && band.strictValue>0);
  assert.ok(Math.abs(Number(inputs.rate)-11.092)<1e-10);
 }
});

test('financial growth prefers the full available revenue history and discloses fallback and caps',()=>{
 const evaluate=years=>historicalGrowthBand({...report,years});
 const r=structuredClone(report.years); r[0].income=null;
 assert.equal(evaluate(r).strict,'6.43');
 r[0].revenue=1; assert.equal(evaluate(r).strict,'10'); assert.equal(evaluate(r).moderate,'12');
 r[1].revenue=.1; assert.equal(evaluate(r).strict,'-20');
 const missing=structuredClone(report.years); missing[1].revenue=null;
 assert.equal(evaluate(missing).method,'Net income growth fallback');
 assert.equal(evaluate(missing).strict,'10'); assert.equal(evaluate(missing).moderate,'12');
 missing[0].income=-1; missing[0].da=150e6;
 assert.equal(evaluate(missing).method,'Owner earnings growth fallback');
 missing[0].da=0; assert.equal(evaluate(missing).suggested,null);
 const noWacc={...report,beta:null}; assert.equal(defaultValuation(noWacc).rate,'6');
 const belowMinimum={...report,beta:0}; assert.equal(defaultValuation(belowMinimum).rate,'6');
});

test('opening Preview 6 payments preserves authored assumptions and updates automatic main and scenario rates and growth',()=>{
 const old={...defaultValuation(report),...previousEarningsDefaults(report,'sector-blend-v1'),earningsMethod:'sector-blend-v1',rate:'6'};
 assert.equal(old.growth,'10');
 const scenarios=valuationScenarios(old,report); scenarios[0].rate='16.873'; scenarios[2].growth='17.75';
 const options={method:'dcf',valuationInputs:old,valuationScenarios:scenarios}, pristine=structuredClone(options);
 const next=restoreValuation(report,options), defaults=defaultValuation(report);
 assert.equal(next.inputs.growth,'6.43'); assert.equal(next.inputs.rate,defaults.rate);
 assert.equal(next.scenarios[1].rate,defaults.rate); assert.equal(next.scenarios[2].growth,'17.75');
 assert.equal(next.scenarios[0].growth,'1.43'); assert.equal(next.scenarios[0].rate,'16.873');
 assert.deepEqual(pristine,options);
 const edited=restoreValuation(report,{...options,valuationInputs:{...old,rate:'7.75',growth:'4'}});
 assert.equal(edited.inputs.rate,'7.75'); assert.equal(edited.inputs.growth,'4');
 const personal={...defaults,waccBeta:'1.25',rate:financialDiscountInput(report,'1.25')};
 const revised={...report,riskFreeRates:{USD:{...report.riskFreeRates.USD,yield:4.735}}};
 const refresh=input=>refreshedValuationOptions({report,options:{method:'dcf',valuationInputs:input}},revised).valuationInputs;
 assert.equal(refresh(personal).rate,financialDiscountInput(revised,'1.25'));
 assert.equal(refresh({...personal,rate:'7.9'}).rate,'7.9');
 const sixWacc={...old,waccBeta:'1.25',rate:String(Number(Number(previousFinancialDiscount(report,'1.25')).toPrecision(12)))};
 assert.equal(refresh(sixWacc).rate,financialDiscountInput(revised,'1.25'));
});

test('an earlier financial scenario preserves its authored rate when the issuer is now valued directly as equity',()=>{
 const holding={...report,symbol:'HLDS',name:'Holdings',industry:'Financial Conglomerates'};
 const old={...defaultValuation(report),...previousEarningsDefaults(holding,'sector-blend-v1'),earningsMethod:'sector-blend-v1',rate:'6'};
 const scenarios=valuationScenarios(old,holding,false);
 scenarios[0].rate='14.987';
 const options={method:'dcf',valuationInputs:old,valuationScenarios:scenarios};
 const restored=restoreValuation(holding,options);
 assert.equal(restored.inputs.rate,'11.092'); assert.equal(restored.inputs.netDebt,'');
 assert.equal(restored.scenarios[0].rate,'14.987');
 assert.equal(restored.scenarios[0].independentEquityRate,true); assert.equal(restored.scenarios[0].personalEquityRate,true);
 assert.equal(restored.scenarios[2].rate,restored.inputs.rate);
 const withNewBeta=refreshedValuationOptions({report:holding,options},{...holding,beta:.5});
 assert.equal(withNewBeta.valuationScenarios[0].rate,'14.987');
 assert.equal(withNewBeta.valuationScenarios[2].rate,'9.308');
});

test('the bank default uses 65% of latest net income, even when a three-year average would otherwise replace it',()=>{
 const years=[year('2023-12-31',100e6,100e6),year('2024-12-31',100e6,170e6),year('2025-12-31',40e6,260e6)];
 for(const industry of ['Banks - Diversified','Insurance - Diversified','Financial Conglomerates','Asset Management']){
  const r={...report,industry,years};
  const bank=sectorModel(r)==='bank';
  assert.equal(defaultValuation(r).ownerEarnings,bank?'26':'80');
  const band=historicalGrowthBand(r);
  assert.deepEqual([band.strict,band.moderate],bank?['5','6']:['6','8']);
  assert.equal(defaultValuation(r).growth,band.strict);
 }
 const operatingYears=[year('2025-12-31',100e6,240e6)].map(row=>({...row,capex:35e6,da:7e6}));
 for(const industry of ['Asset Management','Financial Conglomerates','Insurance Brokers','Insurance - Diversified']){
  const r={...report,industry,years:operatingYears};
  assert.equal(valuationSources(r).earningsBasis,industry==='Insurance - Diversified'?'insurance':'financial');
  assert.equal(defaultValuation(r).ownerEarnings,industry==='Insurance - Diversified'?'100':'72');
  assert.equal(defaultValuation(r).netDebt,'');
 }
 const available={...report,industry:'Banks - Diversified',years:[...years,year('2026-12-31',null,260e6)]};
 assert.equal(valuationSources(available).ownerEarningsDate,'2025-12-31');
 assert.equal(defaultValuation(available).ownerEarnings,'26');
});

test('missing source beta remains unavailable; a personal beta including zero overrides the model floor',()=>{
 const r={...report,industry:'Banks - Regional',country:'Belgium',beta:.684};
 const source=waccEstimate(r);
 assert.equal(source.reportedBeta,.684); assert.equal(source.beta,1);
 assert.equal(source.erp.country,'Belgium'); assert.equal(source.erp.percent,5.01);
 assert.equal(source.betaFloored,true);
 for(const manual of ['0','0.49','1.4']){
  const w=waccEstimate(r,manual);
  assert.equal(w.beta,Number(manual)); assert.equal(w.betaFloored,false);
  assert.ok(Math.abs(w.equityCost-(.04848+Number(manual)*.0501))<1e-12);
 }
 const missing={...r,beta:null};
 assert.equal(waccEstimate(missing).rate,null); assert.equal(defaultValuation(missing).rate,'');
 assert.ok(Number.isFinite(waccEstimate(missing,'0.5').rate)); assert.equal(waccEstimate({...r,beta:-.2}).beta,1);
 assert.equal(waccEstimate({...r,sector:'Technology',industry:'Software'}).beta,.684);
});

test('v1.1.0 Credit Services snapshots migrate former WACC and retain personalised scenarios and raw reported shares until refresh',()=>{
 const r={...report,industry:'Credit Services'}, old={...defaultValuation(r),...previousEarningsDefaults(r,'sector-revenue-v2'),
  earningsMethod:'sector-revenue-v2',rate:previousFinancialDiscount(r,''),netDebt:'3000'};
 delete old.personalEquityRate;
 const scenarios=valuationScenarios(old,r,false);
 scenarios[2].rate='17'; scenarios[2].ownerEarnings='3.7';
 const options={method:'dcf',valuationInputs:old,valuationScenarios:scenarios};
 const restored=restoreValuation(r,options);
 assert.equal(restored.inputs.ownerEarnings,defaultValuation(r).ownerEarnings);
 assert.equal(restored.inputs.rate,defaultValuation(r).rate);
 assert.equal(restored.inputs.personalEquityRate,undefined);
 assert.equal(restored.scenarios[2].rate,'17');
 assert.equal(restored.scenarios[2].independentEquityRate,undefined);
 assert.equal(restored.scenarios[2].ownerEarnings,'3.7');
 const corrected={...r,reportedShares:r.valuationShares,shareBasis:'marketCap/currentPrice',valuationShares:123456};
 assert.equal(refreshedValuationOptions({report:r,options},corrected).valuationInputs.shares,'123456');
 assert.equal(refreshedValuationOptions({report:r,options:{...options,valuationInputs:{...old,shares:'123'}}},corrected).valuationInputs.shares,'123');
});

test('build 33 credit-services dossiers replace automatic bank assumptions on open and keep hand edits across refresh',()=>{
 const r={...report,symbol:'AXP',name:'American Express Company',cik:'0000004962',industry:'Credit Services',beta:.684};
 const nextDefault=defaultValuation(r);
 for(const version of ['damodaran-sector-v3','sector-revenue-v3']){
  const old={...nextDefault,earningsMethod:version,ownerEarnings:String(Number((r.years.at(-1).income*.65/1e6).toPrecision(12))),
   growth:'5',rate:'9.308',netDebt:'',personalEquityRate:false};
  assert.equal(previousSectorModel(r,version),'bank');
  assert.equal(previousEarningsDefaults(r,version).ownerEarnings,old.ownerEarnings);
  const oldScenario=valuationScenarios({...old,personalEquityRate:true},r,true).map(s=>({...s,personalEquityRate:false}));
  oldScenario[0].growth='1.75';
  oldScenario[2]={...oldScenario[2],independentEquityRate:true,personalEquityRate:true,rate:'9.308',ownerEarnings:'219.66'};
  const options={method:'dcf',valuationInputs:old,valuationScenarios:oldScenario},before=structuredClone(options);
  const migrated=restoreValuation(r,options), normal=valuationScenarios(nextDefault,r);
  assert.deepEqual(migrated.inputs,nextDefault);
  assert.deepEqual(migrated.scenarios.map(s=>s.netDebt),['3000','3000','3000']);
  assert.deepEqual(migrated.scenarios.map(s=>s.rate),[normal[0].rate,normal[1].rate,'9.308']);
  assert.equal(migrated.scenarios[0].growth,'1.75'); assert.equal(migrated.scenarios[2].ownerEarnings,'219.66');
  assert.equal(migrated.scenarios[2].independentDiscountRate,true);
  assert.deepEqual(options,before);
  const second=restoreValuation(r,{valuationInputs:migrated.inputs,valuationScenarios:migrated.scenarios});
  assert.equal(second.legacy,false); assert.deepEqual(second.scenarios,migrated.scenarios);
  const manual={...old,waccBeta:'0.92',rate:'5.5',personalEquityRate:true,shares:'72345',growth:'1',ownerEarnings:'135'};
  const keep=restoreValuation(r,{valuationInputs:manual}).inputs;
  assert.equal(keep.rate,'5.5'); assert.equal(keep.personalDiscountRate,true);
  assert.ok(calculateValuation(r,keep).error.includes('minimum'));
  for(const key of ['waccBeta','shares','growth','ownerEarnings'])assert.equal(keep[key],manual[key]);
  const next=refreshedValuationOptions({report:r,options},{...r,beta:.88});
  assert.equal(next.valuationInputs.rate,financialDiscountInput({...r,beta:.88}));
  assert.equal(next.valuationScenarios[2].rate,'9.308');
  assert.equal(keep.earningsMethod,currentEarningsMethod);
  const editedBeta=restoreValuation(r,{valuationInputs:{...old,waccBeta:'0.92',rate:'8.9512'}}).inputs;
  assert.equal(editedBeta.waccBeta,'0.92'); assert.equal(editedBeta.rate,financialDiscountInput(r,'0.92'));
 }
});

test('build 33 already applied the dual-class rule and an explicitly restored reported count remains intact',()=>{
 const r={...report,sector:'Financial Services',industry:'Insurance - Diversified',reportedShares:1000,valuationShares:1500,shareBasis:'marketCap/currentPrice'};
 const old={...defaultValuation(r),earningsMethod:'damodaran-sector-v3',shares:'1000'};
 assert.equal(restoreValuation(r,{valuationInputs:old}).inputs.shares,'1000');
});

test('offline dossiers use their saved premium or the matching country in the supplied table, with explicit fallback',()=>{
 for(const [country,percent,fallback] of [['Belgium',5.01,false],['Switzerland',4.23,false],['United States',4.46,false],[' NetherLANDS ',4.23,false],['Atlantis',5,true],['',5,true]]){
  const w=waccEstimate({...report,country});
  assert.equal(w.erp.percent,percent); assert.equal(w.erp.fallback,fallback);
  assert.equal(w.erp.updated,'2026-01-05');
 }
 const stored={country:'Belgium',percent:4.7,updated:'2025-01-02',fallback:false};
 assert.deepEqual(waccEstimate({...report,country:'Belgium',equityRiskPremium:stored}).erp,stored);
 for(const malformed of [null,{...stored,country:{}},{...stored,updated:'2026-02-31'},
    {...stored,percent:'4.7'},{...stored,fallback:'false'}]){
  assert.equal(waccEstimate({...report,country:'Belgium',equityRiskPremium:malformed}).erp.percent,5.01);
 }
 assert.equal(waccEstimate({...report,country:{}}).erp.fallback,true);
});

test('opening a pre-v3 dossier recalculates only the automatic share count and preserves independent scenario edits',()=>{
 const r={...report, valuationShares:1000, shareBasis:'Yahoo sharesOutstanding',
   quote:{price:10,marketCap:15000,currency:'USD'}};
 const old={...defaultValuation(r), earningsMethod:'sector-revenue-v2', shares:'1000'};
 const scenarios=valuationScenarios(old,r);
 scenarios[2].shares='1180';
 const options={valuationInputs:old, valuationScenarios:scenarios};
 const original=structuredClone(options), restored=restoreValuation(r,options);
 assert.equal(restored.inputs.shares,'1500');
 assert.deepEqual(restored.scenarios.map(s=>s.shares),['1500','1500','1180']);
 assert.equal(restoreValuation(r,{valuationInputs:{...old,shares:'1100'}}).inputs.shares,'1100');
 assert.deepEqual(options,original);
 assert.equal(restoreValuation(r,{valuationInputs:restored.inputs}).inputs.shares,'1500');
 const persisted={...r,reportedShares:1000,valuationShares:1500,shareBasis:'marketCap/currentPrice',quote:{...r.quote,price:8}};
 assert.equal(defaultValuation(persisted).shares,'1500');
 assert.equal(restoreValuation(persisted,options).inputs.shares,'1500');
});

test('legacy corrections use original market inputs in confirmed units and match decimal 15% boundaries before rounding',()=>{
 const r={...report,valuationShares:100,shareBasis:'Yahoo sharesOutstanding'};
 for(const [marketCap,expected] of [[21.85,100],[16.15,100],[21.850001,115],[16.149999,85],[22.895,121],[.01,100],[null,100]]){
  assert.equal(valuationSources({...r,quote:{currency:'USD',price:.19,marketCap}}).shares,expected);
 }
 for(const currency of ['GBp','GBX','ILA','ZAC',''])assert.equal(valuationSources({...r,quote:{currency,price:1,marketCap:150}}).shares,100);
});
