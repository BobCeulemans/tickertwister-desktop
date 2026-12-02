// SPDX-License-Identifier: AGPL-3.0-only
export default function ValuationFormulas({t,dcf,sector,earningsBasis,adjustment}) {
 const term=t.term;
 const directEquity=sector==='bank'||sector==='insurance';
 const formulas=dcf?[
  [term('Owner earnings'),earningsBasis==='bank'||earningsBasis==='insurance'?term('Net income'):earningsBasis==='financial'
   ?term('Net income')+' + '+term('Depreciation & amortisation')+' − |'+term('Capital expenditure')+'|'
   :term('Net income')+' + '+term('Depreciation & amortisation')+' − '+term('Maintenance capex estimate')+' + '+term('Working capital cash effect')],
  ...(sector==='bank'?[[term('Starting owner earnings'),'0.65 × '+term('Net income')]]:[]),
  ...earningsBasis==='other'?[[term('Maintenance capex estimate'),'min('+term('Depreciation & amortisation')+', |'+term('Capital expenditure')+'|)']]:[],
  ...(adjustment?[
   [term('Owner earnings on the balance basis'),term('Owner earnings')+' − '+term('Working capital cash effect')+' + '+term('Average cash effect')],
   [term('Model starting owner earnings'),term(adjustment.useFcf?'Three-year average free cash flow':'Owner earnings on the balance basis')]
  ]:[]),
  [term('Historical owner earnings growth')+' / '+term('Revenue CAGR')+' / '+term('Net income CAGR'),'CAGR = (X(n) / X(0))^(1/n) − 1'],
  [term('Cash flow projection'),'OE(t) = OE(0) × (1 + g)^t'],
  [term('Present value · years 1–10'),'PV(1…10) = OE(1) / (1 + r) + … + OE(10) / (1 + r)^10'],
  [term('Terminal value · year 10'),'TV(10) = OE(10) × (1 + g∞) / (r − g∞)'],
  [term('Present value · terminal value'),'PV(TV) = TV(10) / (1 + r)^10'],
  ...directEquity?[[term('Model equity value'),'PV(1…10) + PV(TV)']]:[[term('Enterprise value'),'EV = PV(1…10) + PV(TV)'],
  [term('Net debt'),term('Total debt')+' − '+term('Cash and cash equivalents')],
  [term('Model equity value'),'EV − '+term('Net debt')]],
  [term('Model value per share'),term('Model equity value')+' / '+term('Outstanding shares')]
 ]:[
  [term('Next annual dividend · D1'),'D(1) = D(0) × (1 + g∞)'],
  [term('Model value per share'),'D(1) / (r − g∞)'],
  [term('Model equity value'),term('Model value per share')+' × '+term('Outstanding shares')]
 ];
 formulas.push([term('Margin of safety'),'1 − '+term('Current price')+' / '+term('Model value per share')],
  [term('Upside potential'),term('Model value per share')+' / '+term('Current price')+' − 1']);
 return <details className="valuation-formulas"><summary>{t('Calculation formulas')}</summary>
  <p>{t('r = discount rate. g = annual growth. g∞ = perpetual growth. t and n are years.')}</p>
  <dl>{formulas.map(([title,expression])=><div key={title}><dt>{title}</dt><dd>{expression}</dd></div>)}</dl>
 </details>;
}
