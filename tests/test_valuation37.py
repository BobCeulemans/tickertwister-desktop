"""Independent closed-form, decimal DCF reference and Python input-contract tests."""
import json
from decimal import Decimal
from pathlib import Path

import pytest
from valuation_data import share_count_history, valuation_inputs


D = Decimal
ANCHORS = json.loads((Path(__file__).parent / 'fixtures' / 'valuation-37.json').read_text(),
                     parse_float=D, parse_int=D)


@pytest.mark.parametrize('a', ANCHORS, ids=[f"{a['symbol']}-{a['lens']}-{a['buyback']}" for a in ANCHORS])
def test_value_reference_to_the_cent(a):
    # Test-only benchmark. Unlike the app's annual iteration this uses closed-form
    # growing annuities; all amounts are in billions so the final units cancel.
    g, r, h = a['growth'] / 100, a['rate'] / 100, D('.02')
    later = max(h, g * D('.70')) if g > h else g
    def annuity(initial, growth):
        q = (1 + growth) / (1 + r)
        return initial * (5 if q == 1 else q * (1 - q**5) / (1 - q))
    phase_one_end = a['start'] * (1 + g)**5
    projection = annuity(a['start'], g) + annuity(phase_one_end, later) / (1 + r)**5
    terminal = phase_one_end * (1 + later)**5 * (1 + h) / (r - h) / (1 + r)**10
    equity = projection + terminal - (0 if a['symbol'] == 'KBC.BR' else a['netDebt'])
    projected_shares = a['shares'] * (1 - a['buyback'] / 100)**10
    assert (equity / projected_shares).quantize(D('.01')) == a['perShare']
    if 'projectionPV' in a:
        assert projection.quantize(D('.001')) == a['projectionPV']
        assert terminal.quantize(D('.001')) == a['terminalPV']


@pytest.mark.parametrize(('row', 'cash', 'basis', 'minority', 'reported'), [
    ({'cashAndShortTermInvestments': 90.865, 'cash': 22.44, 'investments': 68.425, 'minorityInterest': 4}, 90.865, 'combined', 4, True),
    ({'cashAndShortTermInvestments': 0, 'cash': 90, 'minorityInterest': float('nan')}, 0, 'combined', 0, False),
    ({'cashAndShortTermInvestments': float('inf'), 'cash': 22.44, 'investments': 68.425}, 90.865, 'separate', 0, False),
    ({'cash': 22.44, 'minorityInterest': -4}, 22.44, 'cash', -4, True),
])
def test_cash_priority_and_dated_minority(row, cash, basis, minority, reported):
    older = {'end': '2025-09-30', 'cash': 80, 'debt': 200, 'minorityInterest': 20}
    latest = {'end': '2026-03-31', 'debt': 38.350, **row}
    report = {'years': [older], 'quarters': [latest], 'waccAccounts': {'debt': 38.350}}
    result = valuation_inputs(report)
    assert result['balanceDate'] == latest['end']
    assert result['totalCashForNetDebt'] == pytest.approx(cash)
    assert result['netDebt'] == pytest.approx(38.350 - cash)
    assert result['cashBasis'] == basis
    assert (result['minorityInterest'], result['minorityInterestReported']) == (minority, reported)
    assert report['waccAccounts']['debt'] == 38.350


def test_share_trend_sign_cap_and_contiguous_period():
    rows = [{'end': f'{year}-09-30', 'shares': count} for year, count in zip(range(2023, 2027), (100, 95, 90, 85))]
    trend = share_count_history(rows[::-1])
    assert trend['observations'] == 4 and trend['netBuybackRate'] == .03
    assert trend['shareCagr'] == pytest.approx((85/100)**(365.25 / 1096) - 1)
    assert share_count_history([{**r, 'shares': 1/r['shares']} for r in rows])['netBuybackRate'] == -.03
    assert share_count_history([rows[0], rows[2]]) is None
    assert share_count_history([*rows[:-1], {**rows[-1], 'shares': float('nan')}]) is None


def test_share_trend_never_mixes_outstanding_and_issued_shares_in_one_series():
    rows = [{'end': '2024-12-31', 'shares': 250}, {'end': '2025-12-31', 'shares': 100}]
    table = {'dates': ['2024-12-31', '2025-12-31'],
             'rows': [['OrdinarySharesNumber', [None, 100]], ['ShareIssued', [250, 250]]]}
    assert share_count_history(rows, table)['netBuybackRate'] == 0
    table['rows'][1][1][1] = None
    assert share_count_history(rows, table) is None
