// SPDX-License-Identifier: AGPL-3.0-only
import {growthPhases} from './valuation.mjs';

export function ProjectionAssumptions({inputs,t,percent}) {
 const asRate=value=>value!=='' && value!=null && Number.isFinite(Number(value)) ? Number(value)/100 : NaN;
 const [early,later]=growthPhases(asRate(inputs.growth),asRate(inputs.terminal),inputs.constantGrowth===true);
 return <p>{t('Years 1–5')} · {percent(early)}　{t('Years 6–10')} · {percent(later)}<br/>
  {t(inputs.constantGrowth?'Constant 10Y growth':'Two-stage growth fade')} · {t(inputs.lens==='academic' && inputs.midYear!==false?'Mid-year discounting':'End-of-year discounting')}</p>;
}

export function ProjectionTable({value,currency,t,number,percent}) {
 if(value.error || !value.rows?.length)return null;
 return <table><thead><tr><th>{t('Year')}</th><th>{t('Growth')}</th><th>{t.term('Owner earnings')} · {currency}</th><th>{t.term('Present value')} · {currency}</th></tr></thead>
  <tbody>{value.rows.map(row=><tr key={row.year}><th scope="row">{row.year}</th><td>{percent(row.growth)}</td><td>{number(row.flow)}</td><td>{number(row.pv)}</td></tr>)}</tbody>
  <tfoot><tr><th scope="row">{t.term('Terminal value')} · {t('Year')} 10</th><td>{percent(value.terminal)}</td><td>{number(value.terminalValue)}</td><td>{number(value.terminalPV)}</td></tr></tfoot></table>;
}
