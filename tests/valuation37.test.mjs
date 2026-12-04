// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import anchors from './fixtures/valuation-37.json' with {type:'json'};
import {calculateValuation,changeLens,defaultValuation,historicalGrowthBand,historicalOwnerEarnings,lensRate,valuationSources,waccEstimate} from '../web/valuation.mjs';
import {historicalShares} from '../web/valuationBalance.mjs';
import {sectorModel} from '../web/valuationSector.mjs';
import {restoreValuation,refreshedValuationOptions} from '../web/saved.mjs';

const near=(actual,expected,tol=1e-10)=>assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<=tol,`${actual} ≠ ${expected}`);
const standard={currency:'USD',industry:'Software',sector:'Technology',country:'United States',valuationShares:10e6,beta:1.1,
 fetchedAt:'2026-12-01',riskFreeRates:{USD:{currency:'USD',sourceID:'tnx',yield:4.5,date:'2026-12-01'}},
 valuationData:{netDebt:0,minorityInterest:0},years:[{end:'2025-12-31',income:100e6,capex:30e6,da:20e6,workingCapitalCashEffect:0},
  {end:'2026-12-31',income:120e6,capex:30e6,da:20e6,workingCapitalCashEffect:0}]};
for(const a of anchors){
 test(`reference ${a.symbol} · ${a.lens}, ${a.buyback}% buyback · end-year`,()=>{
  const report={...standard,symbol:a.symbol,sector:a.sector,industry:a.industry||'Semiconductors',currency:a.symbol==='KBC.BR'?'EUR':'USD',
   valuationShares:Math.round(a.shares*1e9),valuationData:{netDebt:a.netDebt*1e9,minorityInterest:0}};
  const inputs={...changeLens(report,defaultValuation(report),a.lens),rate:String(a.rate),personalDiscountRate:true,personalEquityRate:true,
   ownerEarnings:String(a.start*1000),growth:String(a.growth),netBuybackRate:String(a.buyback),midYear:false};
  const result=calculateValuation(report,inputs);
  assert.equal(result.error,undefined);
  near(result.perShare,a.perShare,.005);
  near(result.rows[5].growth,a.growth*.007); near(result.rows[4].growth,a.growth/100);
  near(result.projectedShares/1e9,a.shares*(1-a.buyback/100)**10);
  if(a.projectionPV)near(result.projectionPV/1e9,a.projectionPV,.00051);
  if(a.terminalPV)near(result.terminalPV/1e9,a.terminalPV,.00051);
 });
}
test('opening a new enterprise report defaults to strict opportunity cost, declining growth and neutral buyback',()=>{
 const inputs=defaultValuation(standard);
 assert.deepEqual([inputs.lens,inputs.rate,inputs.growth,inputs.midYear,inputs.constantGrowth,inputs.netBuybackRate],['buffett','6','10',false,false,'0']);
 const original=calculateValuation(standard,inputs);
 assert.ok(original.margin===null && original.perShare>0);
 const priced={...standard,quote:{price:1,currency:'USD'}};
 assert.equal(calculateValuation(priced,inputs).perShare,original.perShare);
 assert.equal(calculateValuation({...priced,quote:{price:10000,currency:'USD'}},inputs).perShare,original.perShare);
});
test('academic selection uses WACC or Re, including a positive yield below 6%; only annual flows shift half a year',()=>{
 const report={...standard,beta:0,quote:{price:10,marketCap:100e6,currency:'USD'},waccAccounts:{debt:0,balanceDate:'2025-12-31'}};
 const original=defaultValuation(report), academic=changeLens(report,original,'academic');
 assert.equal(academic.rate,'4.5'); assert.equal(academic.midYear,true);
 const start=calculateValuation(report,academic), end=calculateValuation(report,{...academic,midYear:false});
 near(start.projectionPV/end.projectionPV,Math.sqrt(1.045)); near(end.terminalPV/start.terminalPV,1);
 const missingDebt={...report,waccAccounts:undefined,years:report.years.map(x=>({...x,debt:null}))};
 assert.equal(waccEstimate(missingDebt,'','cashFlow').rate,null);
 assert.equal(lensRate(missingDebt,'academic'),'4.5');
 assert.equal(lensRate({...missingDebt,beta:null},'academic'),'');
 const manual=changeLens(report,{...academic,rate:'3.5',personalDiscountRate:true},'buffett');
 assert.equal(manual.rate,'3.5'); assert.equal(calculateValuation(report,manual).rate,.035);
 assert.ok(calculateValuation(report,{...manual,terminal:'3.5'}).error);
});
test('constant growth, growth equal to or below perpetual growth, dilution and invalid buyback inputs',()=>{
 const input=defaultValuation(standard);
 assert.equal(calculateValuation(standard,{...input,constantGrowth:true}).rows[9].growth,.1);
 for(const growth of ['2','1','-5'])near(calculateValuation(standard,{...input,growth}).rows[9].growth,Number(growth)/100);
 near(calculateValuation(standard,{...input,growth:'2.25'}).rows[6].growth,.02);
 const diluted=calculateValuation(standard,{...input,netBuybackRate:'-2.5'});
 near(diluted.projectedShares,10e6*1.025**10);assert.ok(diluted.perShare<calculateValuation(standard,input).perShare);
 for(const netBuybackRate of ['100','Infinity',''])assert.ok(calculateValuation(standard,{...input,netBuybackRate}).error);
});
test('minorities are subtracted only on enterprise route, net cash added, negative minorities never add value',()=>{
 const enterprise=minorityInterest=>({...standard,valuationData:{netDebt:-100e6,minorityInterest}});
 for(const [minority,deduction] of [[-5e6,0],[0,0],[20e6,20e6]]){
  const r=enterprise(minority),v=calculateValuation(r,defaultValuation(r));
  assert.equal(v.equityValue,v.enterpriseValue+100e6-deduction);
 }
 const bank={...enterprise(500e6),sector:'Financial Services',industry:'Banks - Regional'};
 const base=defaultValuation(bank);assert.equal(base.ownerEarnings,'78');
 const value=calculateValuation(bank,base);
 assert.equal(value.enterpriseValue,null); assert.equal(value.equityValue,value.total); assert.equal(value.minorityInterest,0);
});
test('REIT AFFO uses half D&A maintenance cap and no working capital, remains enterprise and uses 4/6 caps',()=>{
 const r={...standard,sector:'Real Estate',industry:'REIT - Retail',
  years:standard.years.map((x,i)=>({...x,capex:50e6,da:20e6,workingCapitalCashEffect:-100e6,revenue:100e6*(1+i)}))};
 assert.equal(sectorModel(r),'reit'); assert.equal(sectorModel({...r,sector:'',industry:'Real Estate Services'}),'reit');
 assert.deepEqual(historicalOwnerEarnings(r).map(x=>x.ownerEarnings),[110e6,130e6]);
 assert.equal(historicalOwnerEarnings({...r,years:[{...r.years[0],capex:3e6}]} )[0].ownerEarnings,117e6);
 assert.equal(historicalOwnerEarnings({...r,years:[{...r.years[0],capex:null}]} )[0].ownerEarnings,113e6);
 const band=historicalGrowthBand(r);assert.deepEqual([band.strict,band.moderate],['4','6']);
 assert.equal(calculateValuation(r,defaultValuation(r)).directEquity,false);
});
test('legacy balance and consecutive share history reconstruct exactly without modifying the saved snapshot',()=>{
 const years=[2023,2024,2025,2026].map((year,i)=>({end:year+'-09-30',shares:10e6*(1.04**i),debt:35e6,cash:20e6,investments:40e6,minorityInterest:15e6,income:100e6,da:15e6,capex:15e6,workingCapitalCashEffect:0}));
 const r={...standard,years,valuationData:{netDebt:15e6,grossDebt:35e6,cash:20e6,balanceDate:'2026-09-30'}};
 assert.equal(valuationSources(r).netDebt,-25e6); assert.equal(valuationSources(r).minorityInterest,15e6);
 assert.equal(historicalShares(r).netBuybackRate,-.03); assert.equal(historicalShares({...r,years:[years[0],years[2]]}),null);
 const old={...defaultValuation(r),netDebt:'15'};delete old.lens;delete old.midYear;delete old.constantGrowth;delete old.netBuybackRate;
 const next=restoreValuation(r,{valuationInputs:old});
 assert.equal(next.inputs.netDebt,'-25');assert.equal(next.inputs.lens,'buffett'); assert.equal(old.netDebt,'15');
 const authored=restoreValuation(r,{valuationInputs:{...old,netDebt:'12',rate:'7.25'}});
 assert.equal(authored.inputs.netDebt,'12');assert.ok(authored.inputs.personalDiscountRate);
 const saved={...changeLens(r,authored.inputs,'academic'),constantGrowth:true,midYear:false,netBuybackRate:'-2.5'};
 assert.deepEqual(restoreValuation(r,{valuationInputs:saved}).inputs,saved);
 const fresh=refreshedValuationOptions({report:r,options:{method:'dcf',valuationInputs:saved}},r).valuationInputs;
 for(const k of ['lens','constantGrowth','midYear','netBuybackRate','rate','netDebt'])assert.equal(fresh[k],saved[k]);
});
test('a share trend never combines ordinary outstanding shares and shares issued on different dates',()=>{
 const r={years:[{end:'2024-12-31',shares:250},{end:'2025-12-31',shares:100}],
  originalTables:[{title:'Balans',dates:['2024-12-31','2025-12-31'],rows:[['OrdinarySharesNumber',[null,100]],['ShareIssued',[250,250]]]}]};
 near(historicalShares(r).netBuybackRate,0);
 r.originalTables[0].rows[1][1][1]=null;
 assert.equal(historicalShares(r),null);
});
test('academic rate has no 6% minimum or 100% maximum; mathematical bounds and source disclosure remain explicit',()=>{
 const r={...standard,currency:'USD'};
 const inputs=changeLens(r,defaultValuation(r),'academic');
 for(const rate of ['0.0001','3','101','250']) {
  const v=calculateValuation(r,{...inputs,rate,terminal:'0',personalDiscountRate:true});
  assert.equal(v.error,undefined);
  near(v.rate,Number(rate)/100);
 }
 for(const rate of ['0','-0.1','2'])assert.ok(calculateValuation(r,{...inputs,rate,terminal:'2',personalDiscountRate:true}).error);
});
test('old unlabeled personal rates below the original floor survive lens migration, refresh and independent scenarios',()=>{
 const r=standard, old={...defaultValuation(r),rate:'4.75'};
 delete old.lens;delete old.personalDiscountRate;
 const scenarios=[0,1,2].map(()=>({...old}));scenarios[2].rate='3.75';
 const options={method:'dcf',valuationInputs:old,valuationScenarios:scenarios};
 const out=restoreValuation(r,options);
 assert.equal(out.inputs.rate,'4.75');assert.equal(out.inputs.personalDiscountRate,true);
 assert.equal(changeLens(r,out.inputs,'academic').rate,'4.75');
 assert.equal(calculateValuation(r,out.inputs).rate,.0475);
 assert.equal(out.scenarios[2].independentDiscountRate,true);
 assert.equal(calculateValuation(r,out.scenarios[2]).rate,.0375);
 assert.equal(refreshedValuationOptions({report:r,options},r).valuationInputs.rate,'4.75');
 assert.equal(old.lens,undefined);
});
test('legacy incomplete balances disclose unknown cash composition and retain only same-date minority interests',()=>{
 const end='2025-09-30', current='2025-12-31';
 const r={...standard,valuationData:{netDebt:11,balanceDate:current},
  years:[{end, investments:300,cash:400,debt:500,minorityInterest:12}]};
 const result=valuationSources(r);
 assert.equal(result.netDebt,11);assert.equal(result.cashBasis,'legacy');assert.equal(result.totalCashForNetDebt,null);
 assert.equal(result.minorityInterestReported,false);
 const augmented={...r,years:[...r.years,{end:current,cash:50,investments:3,minorityInterest:7}],originalTables:[{
  title:'Balans',dates:[end,current],rows:[['CashCashEquivalentsAndShortTermInvestments',[900,0]],['TotalDebt',[500,20]]]}]};
 const rebuilt=valuationSources(augmented);
 assert.equal(rebuilt.cashBasis,'combined');assert.equal(rebuilt.totalCashForNetDebt,0); assert.equal(rebuilt.netDebt,20);assert.equal(rebuilt.minorityInterest,7);
});
test('REIT names each unavailable AFFO input and allows documented personal starting owner earnings',()=>{
 const r={...standard,sector:'Real Estate',years:[{end:'2025-12-31',income:null,da:0,capex:null}]};
 const defaults=defaultValuation(r);
 assert.deepEqual(valuationSources(r).missingAffoInputs,['Net income','Capital expenditure']);
 assert.equal(defaults.ownerEarnings,'');
 const observed={...r,years:[{...r.years[0],income:100e6,da:25e6}]};
 assert.deepEqual(valuationSources(observed).missingAffoInputs,[]);
 assert.ok(calculateValuation(observed,{...defaults,growth:'4',ownerEarnings:'110'}).perShare>0);
});
