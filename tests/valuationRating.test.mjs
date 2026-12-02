import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateValuation, defaultValuation, valuationRating} from '../web/valuation.mjs';
import {comparablePrice} from '../web/currency.mjs';

const rating=(perShare,price)=>valuationRating({perShare,price});

test('model value is the denominator and both 15% boundaries are inclusive at full precision',()=>{
 for (const [model,lower,upper] of [[100,85,115],[.3,.255,.345],[33.33,28.3305,38.3295],
   [1e-307,8.5e-308,1.15e-307],[1e308,8.5e307,1.15e308]]) {
  for (const price of [lower,model,upper]) assert.equal(rating(model,price),'fair');
 }
 assert.equal(rating(100,84.99999999999999),'undervalued');
 assert.equal(rating(100,85.00000000000001),'fair');
 assert.equal(rating(100,114.99999999999999),'fair');
 assert.equal(rating(100,115.00000000000001),'overvalued');
 assert.equal(rating(115.5,100),'fair');
 assert.equal(rating(345.10880678185475,424.97),'overvalued');
 assert.equal(rating(367.38993274398,424.97),'overvalued');
});

test('a valid nonpositive valuation is overvalued; invalid inputs yield no verdict',()=>{
 for (const value of [0,-5,-.001]) assert.equal(rating(value,10),'overvalued');
 for (const value of [null,undefined,NaN,Infinity,'10']) assert.equal(rating(value,10),null);
 for (const price of [0,-1,null,undefined,NaN,Infinity,'10']) assert.equal(rating(10,price),null);
 assert.equal(valuationRating(),null);
 assert.equal(valuationRating({perShare:0,price:10,error:'Invalid model'}),null);
});

const report={currency:'JPY',quote:{price:10,currency:'USD'},fetchedAt:'2026-11-06T18:00:00Z',
 valuationShares:1e6,valuationData:{netDebt:0},years:[{end:'2025-12-31',income:100e6,da:0,capex:0,workingCapitalCashEffect:0}],
 fx:{from:'USD',to:'JPY',rate:200,at:'2026-11-06'},quoteBasis:{verified:true,ordinaryPerQuote:2}};
const defaults={...defaultValuation(report),rate:'10',growth:'0',terminal:'0',dividend:'85'};

test('DCF and Gordon compare model and market in one currency and share unit on each recalculation',()=>{
 assert.equal(valuationRating(calculateValuation(report,defaults)),'fair');
 assert.equal(valuationRating(calculateValuation(report,defaults,'gordon')),'overvalued');
 assert.equal(valuationRating(calculateValuation(report,{...defaults,growth:'10'})),'undervalued');
 assert.equal(valuationRating(calculateValuation(report,{...defaults,netDebt:'2000'})),'overvalued');
 assert.equal(valuationRating(calculateValuation(report,{...defaults,ownerEarnings:''})),null);
 assert.equal(valuationRating(calculateValuation(report,defaults)),'fair');
 assert.equal(valuationRating(calculateValuation({...report,quoteBasis:undefined},defaults)),null);
 assert.equal(valuationRating(calculateValuation({...report,fx:{...report.fx,at:'2026-01-01'}},defaults)),null);
});

test('currency, verified share basis and explicit subunit conversion constrain the verdict',()=>{
 const same={...report,currency:'USD'};
 assert.equal(comparablePrice(same),5);
 assert.equal(comparablePrice({...same,quoteBasis:undefined}),10);
 assert.equal(comparablePrice({...same,quoteBasis:{verified:false,ordinaryPerQuote:2}}),null);
 assert.equal(comparablePrice({...same,currency:undefined}),null);
 const pence={...report,currency:'GBP',quote:{price:250,currency:'GBp'},quoteBasis:{verified:true,ordinaryPerQuote:1}};
 assert.equal(comparablePrice(pence),null);
 assert.equal(comparablePrice({...pence,fx:{...report.fx,from:'GBp',to:'GBP',rate:.01}}),2.5);
});
