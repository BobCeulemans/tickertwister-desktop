// SPDX-License-Identifier: AGPL-3.0-only
import {minimumDiscountRate, valuationMarket, valuationSources, waccEstimate} from './valuation.mjs';
import {EquityPremiumNote,SectorAssumptions,ReitCapexNotes,ValuationFlag,WorkingCapitalNote,usesCorrectedShares,shareCorrectionNote} from './ValuationNotes.jsx';
import {sectorModel,sectorEarningsBasis} from './valuationSector.mjs';
import {capitalPercent,capitalPrecision} from './WaccDetails.jsx';
import {ProjectionAssumptions,ProjectionTable} from './ValuationProjection.jsx';
import GrowthComparison from './GrowthComparison.jsx';
import {shortAmount} from './presentation.mjs';

export default function ValuationPrint({report,method,inputs,value,t,number,percent}){
 const dcf=method==='dcf', adjustedShares=usesCorrectedShares(report,inputs);
 const sector=sectorModel(report);
 const data=dcf?valuationSources(report):null;
 const entered=n=>n==null||n===''?'—':number(Number(n));
 const amount=(n,currency=report.currency)=>Number.isFinite(n)?shortAmount(n,number,t.term)+' '+currency:'—';
 const market=valuationMarket(report), wacc=waccEstimate(report,inputs.waccBeta,'cashFlow');
 return <div className="print-valuation">
  <div>{dcf?t.term('Owner earnings · DCF'):'Gordon Growth'}</div>
  <strong className="print-valuation-headline">{number(value.perShare)} {report.currency} {t('per share')} <ValuationFlag value={value} t={t}/></strong>
  <p>{t.term('Current price')}: {number(market.price)} {market.currency} · {t.term('Market capitalisation')}: {amount(market.capitalisation,market.currency)} · {t.term('Margin of safety')}: {percent(value.margin)} · {t.term('Upside potential')}: {percent(value.upside)}<br/>
   {wacc.equityOnly?t.term('Cost of equity (Re)'):t.term('Discount rate (%)')}: {wacc.equityOnly&&inputs.personalEquityRate?t('Personal assumption')+' · ':''}{wacc.equityOnly&&inputs.rate!==''?capitalPrecision(Number(inputs.rate),t.language)+'%':entered(inputs.rate)} · {t.term('Perpetual growth (%)')}: {entered(inputs.terminal)} · {wacc.equityOnly?'CAPM':'WACC'}: {wacc.equityOnly&&Number.isFinite(wacc.rate)?capitalPrecision(wacc.rate*100,t.language)+'%':capitalPercent(wacc.rate,t.language)}</p>
  <p><EquityPremiumNote erp={wacc.erp} t={t}/></p>
  {dcf&&<><b>{t('Valuation lens')} · {inputs.lens==='academic'?'CFA / Academic':'Buffett / Munger'}</b>
   <ProjectionAssumptions inputs={inputs} t={t} percent={percent}/></>}
  {dcf?<p>{t.term('Starting owner earnings')}: {entered(inputs.ownerEarnings)} {t.term('million')} {report.currency} · {t.term('Annual owner earnings growth (%)')}: {entered(inputs.growth)}<br/>
   {t.term('Present value · years 1–10')}: {amount(value.projectionPV)} · {t.term('Terminal value · year 10')}: {amount(value.terminalValue)} · {t.term('Present value · terminal value')}: {amount(value.terminalPV)}<br/>
   {!wacc.equityOnly&&<>{t.term('Enterprise value')}: {amount(value.enterpriseValue)} · {t.term('Net debt')}: {amount(value.netDebt)} · {t('Minority interest deducted')}: {amount(value.minorityInterest)}{data?.netDebt<0?' · '+t('Net cash position'):''}</>}<br/>
   {t.term('Model equity value')}: {amount(value.equityValue)} · {t.term('Outstanding shares')}: {number(value.shares,0)}{adjustedShares?' *':''}<br/>{t('Annual net share buyback (+) / dilution (−) %')} · {entered(inputs.netBuybackRate)} · {t('Projected shares in year 10')} · {number(value.projectedShares,0)}</p>:
   <p>{t.term('Annual dividend per share (D₀)')}: {entered(inputs.dividend)} · {t.term('Next annual dividend · D1')}: {number(value.dividendNext)} {report.currency}</p>}
  {data?.workingCapitalAdjustment&&<>
   <div className="print-cash-flow-values">
    <span>{t.term('Working capital cash effect')} · {amount(data.workingCapitalCashEffect)}</span>
    <span>{t.term('Working capital cash effect in the balance estimate')} * · {amount(data.workingCapitalAdjustment.mean)}</span>
    <span>{t.term('Owner earnings on the balance basis')} · {amount(data.workingCapitalAdjustment.balanceEstimate)}</span>
    <span>{t.term('Model starting owner earnings')} · {amount(data.starting)}</span>
   </div>
   <WorkingCapitalNote adjustment={data.workingCapitalAdjustment} t={t} amount={amount}/>
  </>}
  {dcf&&adjustedShares&&<p>* {t(shareCorrectionNote)}</p>}
  {dcf&&sector==='insurance'&&sectorEarningsBasis(report,sector)==='financial'&&<p>{t.term('Owner earnings')} = {t.term('Net income')} + {t.term('Depreciation & amortisation')} − |{t.term('Capital expenditure')}|</p>}
  {dcf&&<SectorAssumptions sector={sector} t={t}/>}
  {dcf&&<ReitCapexNotes years={data.reitCapexYears} t={t} amount={amount}/>}
  {dcf&&<GrowthComparison print report={report} inputs={inputs} t={t} number={number} percent={percent}/>}
  {dcf&&!value.error&&<ProjectionTable value={value} currency={report.currency} t={t} number={number} percent={percent}/>}
  {value.error&&<p>{t(value.error)} {value.error==='Enter a discount rate at or above the model minimum.'&&number(minimumDiscountRate(report))+'%'}</p>}
 </div>;
}
