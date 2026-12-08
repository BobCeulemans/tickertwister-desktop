// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react';
import {riskFreeObservation, defaultValuation, minimumDiscountRate, treasuryReference, valuationMarket, valuationSources, historicalGrowthBand, historicalOwnerEarnings, changeLens, lensRate, waccEstimate} from './valuation.mjs';
import './valuation.css';
import {dateLabel,shortAmount} from './presentation.mjs';
import {finite} from './finance.mjs';
import GrowthComparison from './GrowthComparison.jsx';
import Sensitivity from './Sensitivity.jsx';
import DiscountRateInput from './DiscountRateInput.jsx';
import WaccDetails,{capitalPercent,capitalPrecision} from './WaccDetails.jsx';
import {ProjectionAssumptions,ProjectionTable} from './ValuationProjection.jsx';
import {EquityGrowthNote,EquityPremiumNote,SectorAssumptions,ReitCapexNotes,ValuationFlag,WorkingCapitalNote,usesCorrectedShares,shareCorrectionNote} from './ValuationNotes.jsx';
import ValuationFormulas from './ValuationFormulas.jsx';

export default function ValuationPanel({legacy,report,inputs,value,onInputs,method,onMethod,t,number,percent}){
 const dcf=method==='dcf', data=valuationSources(report);
 const benchmark=riskFreeObservation(report,'cashFlow'), treasury=treasuryReference(benchmark), minimum=minimumDiscountRate(report);
 const market=valuationMarket(report);
 const listedYield=market.currency!==report.currency?riskFreeObservation(report):null;
 const listedSource=treasuryReference(listedYield);
 const term=t.term;
 const wacc=waccEstimate(report,inputs.waccBeta,'cashFlow');
 const waccPercent=finite(wacc.rate)?wacc.rate*100:null;
 const estimates=dcf?historicalOwnerEarnings(report).filter(y=>finite(y.ownerEarnings)&&y.assumedZero.length):[];
 const amount=(n,currency=report.currency)=>finite(n)?shortAmount(n,number,term)+' '+currency:'—';
 const money=(n,currency=report.currency)=>finite(n)?number(n)+' '+currency:'—';
 const field=(key,label,step='any')=>{
  const Input=key==='rate'&&!wacc.equityOnly?DiscountRateInput:'input';
  return <label>{label}<Input type="number" step={step}
   value={inputs[key]??''} onChange={e=>{
    const next={...inputs,[key]:e.target.value};
    if(key==='rate'){
     if(wacc.equityOnly)next.personalEquityRate=true;
     else next.personalDiscountRate=true;
    }
    if(key==='waccBeta' && !inputs.personalEquityRate && !inputs.personalDiscountRate)next.rate=lensRate(report,inputs.lens,next.waccBeta);
    onInputs(next);
   }}/></label>;
 };
 const inMillions=' ('+term('million')+' '+report.currency+')';
 const row=(label,text)=><React.Fragment key={label}><dt>{term(label)}</dt><dd>{text}</dd></React.Fragment>;
 const directEquity=wacc.equityOnly;
 const academic=inputs.lens==='academic';
 const adjustedShares=usesCorrectedShares(report,inputs);
 const band=dcf?historicalGrowthBand(report):null;
 const operatingProxy=['financial','other','reit'].includes(data.earningsBasis);
 const manualAffo=dcf && data.earningsBasis==='reit' && inputs.ownerEarnings!=='' && Number.isFinite(Number(inputs.ownerEarnings))
  && (!finite(data.starting) || Math.abs(Number(inputs.ownerEarnings)*1e6-data.starting)>1e-10*Math.max(1,Math.abs(data.starting)));
 const earningsBreakdown=[
  ['Net income',data.netIncome],
  ...(operatingProxy?[['Depreciation & amortisation',data.depreciation],
   data.earningsBasis==='financial'?['Capital expenditure',data.capex]:['Maintenance capex estimate',data.maintenanceCapex]]:[]),
  ...(data.earningsBasis==='reit'?[['Capital expenditure',data.capex]]:[]),
  ...(data.earningsBasis==='other'?[['Working capital cash effect',data.workingCapitalCashEffect]]:[]),
  ['Owner earnings',data.ownerEarnings],
  ...(data.workingCapitalAdjustment?[
   ['Working capital cash effect in the balance estimate',data.workingCapitalAdjustment.mean,true],
   ['Owner earnings on the balance basis',data.workingCapitalAdjustment.balanceEstimate],
   ['Model starting owner earnings',data.starting]
  ]:[])
 ];
 return <section className="valuation card primary-valuation">
  <div className="section-heading"><h2>{t('What is the business worth to you?')}</h2></div>
  <div className="scenario-tabs"><button aria-pressed={dcf} onClick={()=>onMethod('dcf')}>{term('Owner earnings · DCF')}</button><button aria-pressed={!dcf} onClick={()=>onMethod('gordon')}>Gordon Growth</button></div>
  {legacy&&<p className="method-note">{t('The current model uses this earlier snapshot. Review the assumptions behind the recalculated value.')}</p>}
  <div className="valuation-grid"><div>
   {!dcf&&<p>{t('Optional dividend model for mature businesses with a sustainable, stable dividend policy. A low dividend does not imply a low total business value.')}</p>}
   <div className="input-grid">
    {dcf?<>{field('ownerEarnings',term('Starting owner earnings')+inMillions)}{field('growth',term('Annual owner earnings growth (%)'))}</>:field('dividend',term('Annual dividend per share · D0'))}
    {field('rate',term(wacc.equityOnly?'Cost of equity (Re)':'Discount rate (%)')+(wacc.equityOnly?' (%)':'')+(wacc.equityOnly&&inputs.personalEquityRate?' · '+t('Personal assumption'):''))}{field('terminal',term('Perpetual growth (%)'))}
   </div>
   {dcf&&<div className="projection-controls">
    {field('netBuybackRate',t('Annual net share buyback (+) / dilution (−) %'))}
    {data.shareHistory&&<button type="button" onClick={()=>onInputs({...inputs,netBuybackRate:String(Number((100*data.shareHistory.netBuybackRate).toPrecision(12)))})}>
     {t('Use historical rate (capped ±3%)')} · {data.shareHistory.start.slice(0,4)}–{data.shareHistory.end.slice(0,4)} · {percent(data.shareHistory.netBuybackRate)}</button>}
    <label><input type="checkbox" checked={inputs.constantGrowth===true} onChange={e=>onInputs({...inputs,constantGrowth:e.target.checked})}/>{t('Constant 10Y growth')}</label>
    {academic&&<label><input type="checkbox" checked={inputs.midYear!==false} onChange={e=>onInputs({...inputs,midYear:e.target.checked})}/>{t('Mid-year discounting')}</label>}
   </div>}
   <p className="valuation-footnote">{dcf?<>{t('Projection years')} · 10</>:t('D1 = D0 × (1 + perpetual growth). Value per share = D1 / (discount rate − perpetual growth).')} {!wacc.equityOnly&&!academic&&!inputs.personalDiscountRate&&<> · {term('Minimum discount rate')} · {number(minimum)}%</>}</p>
   <div className="wacc-reference"><span>{term(wacc.equityOnly?'Cost of equity (Re)':'Weighted average cost of capital')}{wacc.equityOnly&&' · CAPM'} <strong>{wacc.equityOnly&&waccPercent!==null?capitalPrecision(waccPercent,t.language)+'%':capitalPercent(wacc.rate,t.language)}</strong> · {report.currency}</span>
    {(inputs.personalDiscountRate||inputs.personalEquityRate)&&<button onClick={()=>onInputs({...inputs,personalDiscountRate:false,...(wacc.equityOnly?{personalEquityRate:false}:{}),rate:lensRate(report,inputs.lens,inputs.waccBeta)})}>{t('Use lens discount rate')}</button>}

   </div>
   <p className="valuation-footnote"><EquityPremiumNote erp={wacc.erp} t={t}/></p>
   {waccPercent===null&&!wacc.equityOnly&&<p className="valuation-footnote">{t('See the WACC inputs in Sources and assumptions.')}</p>}
   <button onClick={()=>onInputs(defaultValuation(report))}>{t('Restore initial values')}</button>
   {dcf&&<GrowthComparison report={report} inputs={inputs} t={t} number={number} percent={percent}/>}
  </div>
   <div className="value-box valuation-summary">
    <div className="value-label valuation-heading"><span>{term('Model value per share')}</span>
     <span className="valuation-ticker-rating" role="status"><ValuationFlag value={value} t={t}/> <strong>{report.symbol}</strong></span>
    </div>
    {dcf&&<div className="valuation-lenses" role="group" aria-label={t('Valuation lens')}>
     <button type="button" aria-pressed={!academic} onClick={()=>onInputs(changeLens(report,inputs,'buffett'))}>Buffett / Munger</button>
     <button type="button" aria-pressed={academic} onClick={()=>onInputs(changeLens(report,inputs,'academic'))}>CFA / Academic</button></div>}
    <div className="big-value">{number(value.perShare)} {finite(value.perShare)&&<small>{report.currency}</small>}</div>
    {dcf && data.missingAffoInputs.length>0&&<p>{t('Automatic AFFO requires these reported inputs. You can enter documented starting owner earnings manually.')} {data.missingAffoInputs.map(key=>term(key)).join(', ')}.</p>}
    {manualAffo&&<p>{term('Starting owner earnings')} · {t('Personal assumption')} · {amount(Number(inputs.ownerEarnings)*1e6)}</p>}
    {value.error&&<p role="alert">{t(value.error)} {value.error==='Enter a discount rate at or above the model minimum.'&&number(minimum)+'%'}</p>}
    <dl>
     {row('Current price',money(market.price,market.currency))}
     {row('Total outstanding shares',Number.isSafeInteger(value.shares)&&value.shares>0?number(value.shares,0)+(adjustedShares?' *':''):'—')}
     {row('Market capitalisation',amount(market.capitalisation,market.currency))}
     {dcf&&Number(value.buyback)!==0&&Number.isFinite(value.projectedShares)&&row('Projected shares in year 10',number(value.projectedShares,0))}
     {row('Model equity value',amount(value.equityValue))}
     {row('Margin of safety',percent(value.margin))}
     {row('Upside potential',percent(value.upside))}
    </dl>
    {adjustedShares&&<p>* {t(shareCorrectionNote)}</p>}
    <p>{dateLabel(report.quote?.at||report.fetchedAt,t.language)} · {report.quote?.source||report.source||'—'}<br/>
     {t('A model result, not a price target or a buy recommendation.')}</p>
   </div>
  </div>
   <details className="valuation-assumptions valuation-disclosure"><summary>{t('Sources and assumptions')}</summary>
    {dcf&&<ProjectionAssumptions inputs={inputs} t={t} percent={percent}/>}
    {academic&&!wacc.equityOnly&&<p>{t('WACC uses observed market capitalisation and gross debt as capital weights. The model never targets the market price.')}</p>}
    <WaccDetails wacc={wacc} field={field} t={t} currency={report.currency}/>
    <ValuationFormulas midYear={academic && inputs.midYear!==false} t={t} dcf={dcf} sector={data.sector} earningsBasis={data.earningsBasis} reitCapex={data.reitCapex} depreciation={data.depreciation} adjustment={data.workingCapitalAdjustment}/>
    {!value.error&&<dl className="valuation-steps">
     {dcf?<>{row('Present value · years 1–10',money(value.projectionPV))}
      {row('Terminal value · year 10',money(value.terminalValue))}
      {row('Present value · terminal value',money(value.terminalPV))}
      {!directEquity&&<>{row('Enterprise value',money(value.enterpriseValue))}{row('Net debt',money(value.netDebt))}{row('Minority interest deducted',money(value.minorityInterest))}</>}</>:row('Next annual dividend · D1',money(value.dividendNext))}
     {row('Model equity value',money(value.equityValue))}
     {row('Outstanding shares',number(value.shares,0))}
     {row('Model value per share',money(value.perShare))}
    </dl>}
    {dcf&&<>
     <SectorAssumptions sector={data.sector} t={t}/>
     <ReitCapexNotes years={data.reitCapexYears} t={t} amount={amount}/>
     {operatingProxy&&data.earningsBasis!=='reit'&&<p>{data.earningsBasis==='financial'?t('Financial services use net income plus depreciation and amortisation less total capital expenditure. Working capital movements are excluded.'):t('Owner earnings equal net income plus depreciation and amortisation, less maintenance capex, plus the signed cash effect of working capital.')}</p>}
     {data.earningsBasis==='other'&&<p>{t('Maintenance capex is estimated as the lower of depreciation and total capex. You can enter your own estimate of starting owner earnings.')}</p>}
     <table><caption>{term('Latest fiscal year')} · {dateLabel(data.ownerEarningsDate,t.language)} · {report.currency}</caption>
      <tbody>{earningsBreakdown.map(([key,n,adjusted])=><tr key={key}><th scope="row">{term(key)}{adjusted?' *':''}</th><td>{number(n)}</td></tr>)}</tbody></table>
     <WorkingCapitalNote adjustment={data.workingCapitalAdjustment} t={t} amount={amount}/>
     {finite(data.average)&&<p>{t('Three-year average')} · {amount(data.average)}. {data.normalized&&t('Starting earnings use the three-year average because the latest year differs by more than 30%.')}</p>}
     {estimates.length>0&&<div className="valuation-imputation"><strong>{t('Model-only zero assumptions')}</strong>
      {estimates.map(y=><p key={y.end}>{dateLabel(y.end,t.language)} · {y.assumedZero.map(termKey=>term(termKey)).join(', ')}</p>)}
     </div>}
     <p>{data.earningsBasis==='other'
       ?t('Growth uses the mean of available comparable CAGRs. When owner earnings growth is more than 10 percentage points above or below both revenue and income growth, net income growth is used. The range caps are 10% and 12%, with a −20% floor.')
       :data.sector==='reit'?t('Real estate uses a 4% strict cap and a 6% moderate cap.'):directEquity?<>{t('Growth starts with historical revenue growth. If unavailable, the model uses net income growth, then owner earnings growth.')} <EquityGrowthNote band={band} growth={inputs.growth} hasValuation={!value.error} t={t} percent={percent} number={number}/></>:t('For financial companies, historical revenue growth is the starting assumption. If unavailable, the model uses net income growth, then owner earnings growth. The caps are 10% and 12%, with a −20% floor.')}</p>
     {band.suggestedPeriod&&<p>{band.suggestedPeriod} · {term('Revenue CAGR')} {percent(band.comparable.sales)} · {term('Net income CAGR')} {percent(band.comparable.ni)}{!directEquity&&<> · {term('Historical owner earnings growth')} {percent(band.comparable.oe)}</>}</p>}
     <div className="input-grid">{!directEquity&&field('netDebt',term('Net debt')+inMillions)}{field('shares',term('Outstanding shares')+(adjustedShares?' *':''),'1')}</div>
     {!directEquity&&<><p>{term('Net debt')} · {dateLabel(data.balanceDate,t.language)} · {amount(data.netDebt)}. {data.netDebt<0&&<strong>{t('Net cash position')}. </strong>}{data.cashBasis==='legacy'?t('This snapshot cannot verify the cash and short-term investment breakdown.'):
       <>{t(['combined','separate'].includes(data.cashBasis)?'Short-term investments included in cash.':'Cash and cash equivalents')} · {amount(data.totalCashForNetDebt)}.</>} {t('Minority interest deducted')} · {amount(Math.max(0,data.minorityInterest??0))}. {!data.minorityInterestReported&&t('No minority interest disclosed. The bridge assumes zero.')}</p>
     <p>{t('This model deducts net debt from discounted owner earnings after interest. This additional deduction can count financing costs twice.')}</p></>}
    </>}
    {!dcf&&<div className="input-grid">{field('shares',term('Outstanding shares')+(adjustedShares?' *':''),'1')}</div>}
    {listedYield&&listedSource&&listedYield.currency!==report.currency&&<p>{t('Listing currency')} · <a href={listedSource.url} target="_blank" rel="noreferrer">{listedSource.label} ↗</a> · {listedYield.currency} · {number(listedYield.yield,4)}% · {dateLabel(listedYield.date,t.language)}</p>}
    {benchmark&&treasury&&<p><a href={treasury.url} target="_blank" rel="noreferrer">{treasury.label} ↗</a> · {benchmark.currency} · {number(benchmark.yield,4)}% · {dateLabel(benchmark.date,t.language)}</p>}
    <p>{!directEquity&&t(academic?'Academic discounting uses WACC, or cost of equity if WACC is unavailable.':'The standard DCF floor is the higher of 6% and the recent ten-year yield in the cash-flow currency.')} {!benchmark&&t('No recent ten-year benchmark is available in this currency.')}</p>
    <p>{t('Source')} · {report.source||'Yahoo Finance'} · {dateLabel(report.fetchedAt,t.language)}. {!dcf&&t('Dividend source: reported trailing annual dividend per share, or the latest fiscal-year dividend if unavailable. A verified currency conversion is required when quote and statement currencies differ.')}</p>
   </details>
  <details className="cashflow-projection valuation-disclosure"><summary>{term('Cash flow projection')}</summary>
   {value.error?<p>{t(value.error)}</p>:dcf?<div className="table-scroll">
    <ProjectionTable value={value} currency={report.currency} t={t} number={number} percent={percent}/>
   </div>:<dl className="valuation-steps">
    {row('Annual dividend per share · D0',money(value.base))}
    {row('Perpetual growth (%)',percent(value.terminal))}
    {row('Next annual dividend · D1',money(value.dividendNext))}
   </dl>}
  </details>
  <Sensitivity method={method} report={report} inputs={inputs} onInputs={onInputs} t={t} number={number}/>
 </section>;
}
