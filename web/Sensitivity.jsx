// SPDX-License-Identifier: AGPL-3.0-only
// Copyright ©2026 Bob Ceulemans
import {calculateValuation,valuationSensitivity} from './valuation.mjs';
import {finite} from './finance.mjs';
import {directEquityModel} from './valuationSector.mjs';
import {comparablePrice} from './currency.mjs';
import {decimalInput} from './presentation.mjs';

export default function Sensitivity({report,inputs,onInputs,t,number,method='dcf'}) {
 const equityOnly=directEquityModel(report),gordon=method==='gordon';
 const base=calculateValuation(report,inputs,method),grid=base.error?null:valuationSensitivity(report,inputs,method);
 const quote=comparablePrice(report);
 function apply(row,rate) {
  const newRate=!equityOnly && rate!==Number(inputs.rate);
  onInputs({...inputs,...(newRate?{personalDiscountRate:true}:{}),rate:String(rate),[gordon?'terminal':'growth']:decimalInput(row.growth)});
 }
 return <details className="valuation-disclosure"><summary>{t('Sensitivity matrix')}</summary>
  <p className="matrix-live" aria-live="polite">{t('Current model value: ')}<strong>{number(base.perShare)} {report.currency}</strong> / {t('share')}</p>
  <p>{gordon?t('Each cell values the current dividend at a different perpetual growth rate and required return. Select a value to apply its assumptions.'):t(equityOnly?'Select a growth assumption. The discount rate equals the cost of equity.':'Each cell is a value per share. Starting cash flow, net debt and perpetual growth remain fixed at the main model values. Click a cell to apply its growth and return to the main model. Green: model value above price; amber: below. Not a return forecast.')}</p>
  {grid?<div className="table-scroll"><table className="heatmap"><caption>{report.currency} / {t('share · columns: required return; rows: growth')}</caption>
   <thead><tr><th>{gordon?t.term('Perpetual growth (%)'):t('Growth')}</th>{grid.rates.map(rate=><th key={rate}>{number(rate)}%</th>)}</tr></thead>
   <tbody>{grid.rows.map(row=><tr key={row.growth}><th scope="row">{number(row.growth)}%</th>{row.cells.map((cell,i)=>{
    const selected=row.growth===Number(inputs[gordon?'terminal':'growth'])&&grid.rates[i]===Number(inputs.rate);
    const color=finite(quote)&&finite(cell.perShare)?(cell.perShare>=quote?'above':'below'):'';
    return <td key={grid.rates[i]}><button disabled={!!cell.error} className={selected?'selected':color} onClick={()=>apply(row,grid.rates[i])} title={cell.error?t(cell.error):t('Apply these assumptions')}>{number(cell.perShare)}</button></td>;
   })}</tr>)}</tbody></table></div>:<p className="muted">{t('First enter valid assumptions in the main model.')}</p>}
 </details>;
}
