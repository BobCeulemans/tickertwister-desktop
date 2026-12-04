// SPDX-License-Identifier: AGPL-3.0-only
import {finite} from './finance.mjs';

export function savedStatementValue(table, name, end) {
  const column = table?.dates?.indexOf(end) ?? -1;
  if (column < 0) return null;
  const values = table.rows?.find(row => row[0] === name)?.[1];
  return finite(values?.[column]) ? values[column] : null;
}

// Reconstruct the same balance from earlier snapshots that predate the new engine fields.
export function valuationBalance(report, balances) {
  const data = report.valuationData || {};
  if (finite(data.netDebt) && finite(data.totalCashForNetDebt) && typeof data.minorityInterestReported==='boolean') return data;
  const table = report.originalTables?.find(item => item.title === 'Balans');
  const end = finite(data.netDebt) && data.balanceDate;
  const candidates = end ? [balances.find(row=>row.end===end) ?? {end}] : balances;
  for (const row of candidates) {
    const cell = (...keys) => keys.map(k=>savedStatementValue(table,k,row.end)).find(finite);
    const debt = (end ? data.grossDebt : null) ?? row.debt ?? cell('TotalDebt');
    const longDebt=row.longDebtAndLeases ?? cell('LongTermDebtAndCapitalLeaseObligation');
    const shortDebt=row.currentDebtAndLeases ?? cell('CurrentDebtAndCapitalLeaseObligation');
    const grossDebt=finite(debt) ? debt : finite(longDebt) && finite(shortDebt) ? longDebt+shortDebt
      : end && finite(data.cash) ? data.netDebt+data.cash : null;
    const cash = (end ? data.cash : null) ?? row.cash ?? cell('CashAndCashEquivalents','Cash');
    const combined = row.cashAndShortTermInvestments ?? cell('CashCashEquivalentsAndShortTermInvestments');
    const investments = row.investments ?? cell('OtherShortTermInvestments','ShortTermInvestments');
    const totalCash = finite(combined) ? combined : finite(cash) ? cash + (finite(investments) ? investments : 0) : null;
    const minority = (end ? data.minorityInterest : null) ?? row.minorityInterest ?? cell('MinorityInterest','NoncontrollingInterest');
    if (end && finite(data.totalCashForNetDebt) && finite(data.netDebt)) {
      return {...data, minorityInterest:finite(minority)?minority:0,
        minorityInterestReported:data.minorityInterestReported??finite(minority)};
    }
    const canRebuild=finite(totalCash) && finite(grossDebt);
    if (!canRebuild && !end) continue;
    const cashBasis=canRebuild ? finite(combined) ? 'combined' : finite(investments) ? 'separate' : 'cash' : 'legacy';
    return {...data, balanceDate:row.end, grossDebt, netDebt:canRebuild?grossDebt-totalCash:data.netDebt,
      cashBasis,totalCashForNetDebt:canRebuild?totalCash:null,
      minorityInterest:finite(minority)?minority:0, minorityInterestReported:data.minorityInterestReported??finite(minority)};
  }
  return {...data, netDebt:finite(data.netDebt)?data.netDebt:null, cashBasis:'legacy', totalCashForNetDebt:null,
    minorityInterest:finite(data.minorityInterest)?data.minorityInterest:0,
    minorityInterestReported:data.minorityInterestReported??finite(data.minorityInterest)};
}

export function historicalShares(report) {
  if (report.valuationData && Object.hasOwn(report.valuationData,'shareHistory')) return report.valuationData.shareHistory;
  const rows=[...(report.years || [])].sort((a,b)=>b.end.localeCompare(a.end)).slice(0,4);
  const table=report.originalTables?.find(item=>item.title==='Balans');
  const keys=['OrdinarySharesNumber','ShareIssued'].filter(key=>table?.rows?.some(row=>row[0]===key));
  for (const key of keys.length ? keys : [null]) {
    const samples=[];
    for(const row of rows) {
      const count=key ? savedStatementValue(table,key,row.end) : row.shares;
      const day=Date.parse(row.end)/864e5, gap=samples.length?samples.at(-1).day-day:null;
      if(!finite(count)||count<=0||!finite(day)||(gap!==null && (gap<330||gap>400)))break;
      samples.push({day,count,end:row.end});
    }
    if(samples.length>=2) {
      const latest=samples[0], oldest=samples.at(-1);
      const shareCagr=(latest.count/oldest.count)**(365.25/(latest.day-oldest.day))-1;
      return {start:oldest.end,end:latest.end,observations:samples.length,shareCagr,netBuybackRate:Math.max(-.03,Math.min(.03,-shareCagr))};
    }
  }
  return null;
}
