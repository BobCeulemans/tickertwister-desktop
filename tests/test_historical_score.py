"""Regression cases for the five extra quality signals in build 37."""
from types import SimpleNamespace
import pandas as pd
import pytest
from historical_score import RULES, sections


def reports(inventory=(20, 20, 30), sales=(100, 100, 120), cfo=(10, 10, 10), buybacks=(2, 0, 15), dividends=(2, 5, 15)):
    dates = pd.to_datetime(['2023-12-31','2024-12-31','2025-12-31'])
    def table(rows): return pd.DataFrame.from_dict(rows, orient='index', columns=dates)
    analysis = SimpleNamespace(dates=list(dates), bs=table({'Inventory':inventory}),
        pal=table({'Total Revenue': sales,'Net Income': (10,10,10)}),
        cfs=table({'Dividends Paid':dividends,'Repurchase Of Stock':buybacks,'Total Cash From Operating Activities':cfo}),
        fundamentals={'dividendsPerShareHistory':(['2023','2024','2025'],[1,2,1])})
    return {entry['name']:entry for entry in sections(analysis)}, analysis.fundamentals


def test_five_separate_signals_and_percent_units():
    signals, history = reports()
    assert list(signals) == list(RULES)
    assert [s['weight'] for s in signals.values()] == [2] * 5
    assert [s['points'] for s in signals.values()] == pytest.approx([1,4/3,4/3,4/3,1])
    assert history['retentionRatioHistory'][1] == pytest.approx([80,50,-50])
    assert history['dividendsToCFOHistory'][1] == pytest.approx([20,50,150])


def test_missing_observations_and_unfunded_distributions():
    signals,_ = reports(inventory=(None,None,None), cfo=(0,-1,None), buybacks=(0,0,0))
    assert signals['inventoryHistory']['weight'] == 0
    assert not signals['buyBacksToCFOHistory']['available']
    assert signals['dividendsToCFOHistory']['available'] and signals['dividendsToCFOHistory']['points'] == 0
    assert not reports(inventory=(20,None,20))[0]['inventoryHistory']['available']
