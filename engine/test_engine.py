import pandas as pd
from tickertwister import FinAnalysis, ALIASES, ANALYSIS_METHODS
from engine import convert
DATES = pd.to_datetime(['2025-09-30','2024-09-30','2023-09-30','2022-09-30'])
class Provider:
    def get_info(self):
        return dict(longName='<script>alert(1)</script>',currency='USD',financialCurrency='USD',sharesOutstanding=10,currentPrice=20,returnOnEquity=None,returnOnAssets=None,debtToEquity=40,revenueGrowth=.1,priceToBook=.8,trailingPE=15,forwardPE=12,trailingPegRatio=2,pegRatio=1,enterpriseToEbitda=3)
    def frame(self):
        data={names[0]:[100.,100.,100.,100.] for names in ALIASES.values()}
        data.update(NetIncome=[20,18,16,14],TotalRevenue=[100]*4,GrossProfit=[45]*4,CostOfRevenue=[55]*4,
            StockholdersEquity=[100]*4,TotalAssets=[200]*4,CurrentAssets=[60]*4,CurrentLiabilities=[30]*4,
            CashAndCashEquivalents=[40,30,20,10],OtherShortTermInvestments=[0]*4,Receivables=[10]*4,
            TotalDebt=[40,30,20,10],TotalLiabilitiesNetMinorityInterest=[70,60,50,40],
            OperatingCashFlow=[30,28,26,24],CapitalExpenditure=[-10]*4,NetIssuancePaymentsOfDebt=[-5]*4,
            InterestExpense=[2]*4,TaxProvision=[5]*4,PretaxIncome=[25]*4,OperatingIncome=[25]*4,
            DilutedEPS=[2,1.8,1.6,1.4],CashDividendsPaid=[-1]*4,RepurchaseOfCapitalStock=[-1]*4)
        return pd.DataFrame(data,index=DATES).T
    def get_income_stmt(self, **kw): return self.frame()
    def get_balance_sheet(self, **kw): return self.frame()
    def get_cashflow(self, **kw): return self.frame()
    def get_dividends(self):
        return pd.Series([1.,1.2,1.4,1.6,1.8],index=pd.DatetimeIndex(pd.to_datetime(['2022-06-01','2023-06-01','2024-06-01','2025-06-01','2026-06-01']),name='Date'),name='Dividends')

def analysis(**kwargs): return FinAnalysis('TEST',provider=Provider(),**kwargs)

def test_company_profile_supplies_the_dcf_share_count_and_domicile_erp():
    class DualClass(Provider):
        def get_info(self):
            return {**super().get_info(), 'marketCap': 400, 'country': 'Belgium'}

    report = convert(FinAnalysis('TEST', provider=DualClass()))
    assert report['reportedShares'] == 10
    assert report['valuationShares'] == 20
    assert report['shareBasis'] == 'marketCap/currentPrice'
    assert report['quote']['marketCap'] == 400
    # A USD quote and statements do not change the Belgian equity premium.
    assert report['equityRiskPremium'] == {
        'country': 'Belgium', 'percent': 5.01, 'fallback': False, 'updated': '2026-01-05'
    }


def test_exact_original_score_and_contributions():
    a=analysis();raw=a.report();mapped=convert(a)
    assert len(ANALYSIS_METHODS)==39
    assert mapped['score']['total']==44
    assert mapped['score']['value']==raw['score']
    assert mapped['score']['points']==raw['points']
    assert mapped['score']['weight']==raw['weight']
    for section,criterion in zip(raw['sections'],mapped['score']['criteria']):
        assert section['name']==criterion['key']
        assert section['weight']==criterion['weight']
        assert section['available']==criterion['available']
        if section['available']:assert section['points']==criterion['points']

def test_missing_fields_excluded_and_histories_preserved():
    a=analysis();a.pal_t=a.pal_t.drop(columns='Net Income')
    raw=a.report();mapped=convert(a)
    assert mapped['score']['available']==raw['available']<44
    assert len(mapped['originalHistories'])==len(raw['histories'])

def test_cashflow_signs_and_euro_currency():
    a=analysis();a.data['financialCurrency']='EUR';a.data['currency']='EUR'
    mapped=convert(a);y=mapped['years'][-1]
    assert mapped['currency']=='EUR'
    assert mapped['quote']['currency']=='EUR'
    assert y['capex']==10 and y['fcf']==20 and y['fcfe']==15
    assert mapped['valuationShares']==10


def test_quarter_alignment_with_52_week_years():
    from period_data import quarter_key
    assert quarter_key('2026-09-26') == '2026-Q3'
    assert quarter_key('2027-01-02') == '2026-Q4'
    assert quarter_key('2026-02-28') is None


def test_duplicate_line_items_never_fabricate_financial_values():
    from period_data import matrix
    frame=pd.DataFrame([[1.],[2.]],index=['NetIncome','NetIncome'],columns=pd.to_datetime(['2026-09-30']))
    assert matrix(frame)=={}

def test_fiscal_dps_uses_actual_events_and_not_current_shares():
    from engine import fiscal_dividends
    requests = []
    class History:
        def history(self,**kwargs):
            requests.append(kwargs)
            idx=pd.date_range('2022-09-25','2025-10-01',tz='America/New_York')
            h=pd.DataFrame({'Dividends':0.0},index=idx)
            for date,value in [('2023-09-30',.2),('2023-10-01',.3),('2024-02-01',.4),('2024-09-30',.5),('2024-10-01',.6)]:h.loc[date,'Dividends']=value
            return h.loc[(h.index >= kwargs['start']) & (h.index < kwargs['end'])]
    rows=[{'end':'2023-09-30','dps':None},{'end':'2024-09-30','dps':None},{'end':'2025-09-30','dps':None}]
    fiscal_dividends(History(),rows)
    assert requests == [dict(start='2022-09-23', end='2025-10-08', auto_adjust=False, actions=True)]
    assert [round(y['dps'],2) for y in rows]==[.2,1.2,.6]
    missing=[{'end':'2021-09-30','dps':None}];fiscal_dividends(History(),missing);assert missing[0]['dps'] is None
    currency=[{'end':'2024-09-30','dps':None}];fiscal_dividends(History(),currency,False);assert currency[0]['dps'] is None
    fiscal_dividends(History(),[])
    assert len(requests) == 2

def test_unavailable_dividend_history_is_not_zero():
    from engine import fiscal_dividends
    rows=[{'end':'2025-09-30','dps':None}]
    fiscal_dividends(object(),rows)
    assert rows[0]['dps'] is None


def test_fiscal_dividends_reuse_only_complete_daily_history_from_yfinance(monkeypatch):
    from copy import deepcopy
    import yfinance as yf
    from yfinance.scrapers.history import PriceHistory
    from engine import fiscal_dividends

    ticker = yf.Ticker('TEST')
    scraper = PriceHistory(None, 'TEST', 'America/New_York')
    monkeypatch.setattr(ticker, '_price_history', scraper)
    days = pd.bdate_range('2020-01-01', '2025-12-01', tz='America/New_York')
    daily = pd.DataFrame({'Dividends': 0.0, 'Stock Splits': 0.0}, index=days)
    daily.loc['2022-09-30', 'Dividends'] = .2
    daily.loc['2022-10-03', 'Dividends'] = .4
    daily.loc['2023-02-01', 'Stock Splits'] = 2.
    # One full dividendless fiscal year follows these two distributions.
    tagged = daily.loc[daily['Dividends'] > 0, ['Dividends']].assign(currency='USD')
    calls = []
    def history(**kwargs):
        calls.append(kwargs)
        if kwargs.get('period') == 'max':
            scraper._dividends = tagged
            return daily
        return daily.loc[kwargs['start']:kwargs['end']]
    monkeypatch.setattr(scraper, 'history', history)
    years = [{'end': f'{y}-09-30', 'dps': None} for y in (2022, 2023, 2024)]
    reference = deepcopy(years)
    fiscal_dividends(ticker, reference)
    assert [row['dps'] for row in reference] == [.2, .4, 0.]

    calls.clear()
    pd.testing.assert_frame_equal(ticker.get_dividends(), tagged)
    fiscal_dividends(ticker, years)
    assert years == reference and len(calls) == 1
    assert 'period' in calls[0]
    cached = scraper._history_cache[('1d', 'max', False)]
    cached['prices'] = daily.loc['2023':]
    result = [{'end': '2022-09-30', 'dps': None}]
    fiscal_dividends(ticker, result)
    assert result == reference[:1] and len(calls) == 2 and 'start' in calls[1]


def test_dividend_trend_accepts_same_currency_events_only_in_the_scored_years():
    from datetime import date

    current = date.today().year
    dates = pd.to_datetime([f'{year}-06-01' for year in range(current-5, current+1)])
    events = pd.Series([1., 2., 3., 4., 5., 6.], index=dates, name='Dividends')
    class Tagged(Provider):
        def __init__(self, series):
            self.events = series
        def get_dividends(self):
            return self.events
    def assess(series):
        analysis = FinAnalysis('TEST', provider=Tagged(series))
        analysis.dividendsHistory()
        return analysis.contributions['dividendsHistory'], analysis.fundamentals.get('dividendsPerShareHistory')
    original = assess(events)
    assert original[1][1] == [2., 3., 4., 5.]
    tagged = events.to_frame().assign(currency=['EUR', 'USD', 'USD', 'USD', 'USD', 'GBP'])
    assert assess(tagged) == original
    for other in ('EUR', None):
        mixed = tagged.copy()
        mixed.loc[dates[2], 'currency'] = other
        contribution, trend = assess(mixed)
        assert trend is None and 0 < contribution['weight'] < original[0]['weight']


def test_currency_snapshot_and_missing_fx():
    from currency_data import supplement_currency
    from datetime import datetime, timezone
    import pandas as pd
    class Provider:
        def history(self, **kwargs):
            return pd.DataFrame({'Close': [150.]}, index=pd.to_datetime(['2026-11-06'], utc=True))
    report = {'symbol': 'SONY', 'currency': 'JPY', 'quote': {'currency': 'USD'}}
    supplement_currency(report, lambda symbol: Provider(), datetime(2026, 11, 6, tzinfo=timezone.utc))
    assert report['fx']['rate'] == 150
    assert report['fx']['from'] == 'USD' and report['fx']['to'] == 'JPY'
    assert report['quoteBasis']['ordinaryPerQuote'] == 1
    unknown = {'symbol': 'UNKNOWN', 'currency': 'JPY', 'quote': {'currency': 'USD'}}
    supplement_currency(unknown, lambda symbol: Provider(), datetime(2026, 11, 6, tzinfo=timezone.utc))
    assert 'quoteBasis' not in unknown
    stale = {'symbol': 'SONY', 'currency': 'JPY', 'quote': {'currency': 'USD'}}
    supplement_currency(stale, lambda symbol: Provider(), datetime(2026, 12, 6, tzinfo=timezone.utc))
    assert 'fx' not in stale
    future = {'symbol': 'SONY', 'currency': 'JPY', 'quote': {'currency': 'USD'}}
    supplement_currency(future, lambda symbol: Provider(), datetime(2026, 11, 5, tzinfo=timezone.utc))
    assert 'fx' not in future


def test_valuation_defaults_to_fcfe_cagr_without_changing_the_score():
    import math
    expected=(15/9)**(365.25/(DATES[0]-DATES[-1]).days)-1
    for revenue_growth in (.271, -.074, 1.2, None):
        a=analysis();a.data['revenueGrowth']=revenue_growth
        result=a.valuation()
        assert math.isclose(result['growth'],expected)
        assert result['growthSource']=='historical-fcfe-cagr'
        assert not a.points_list and not a.weights_list
        mapped=convert(a)
        assert mapped['revenueGrowth']==revenue_growth
        first,last=mapped['years'][0],mapped['years'][-1]
        assert math.isclose(result['growth'],(last['fcfe']/first['fcfe'])**(365.25/(DATES[0]-DATES[-1]).days)-1)
    for last_cash in (100, 16):
        a=analysis();a.cfs_t.iloc[0,a.cfs_t.columns.get_loc('Total Cash From Operating Activities')]=last_cash
        growth=a.valuation()['growth']
        assert growth > .15 if last_cash==100 else growth < 0


def test_invalid_fcfe_history_uses_zero_assumption_and_manual_growth_is_preserved():
    for old_cash in (None, 0, 10):
        a=analysis();a.cfs_t.iloc[-1,a.cfs_t.columns.get_loc('Total Cash From Operating Activities')]=old_cash
        result=a.valuation()
        assert result['growth']==0 and result['growthSource']=='unavailable-zero-assumption'
    a=analysis(CAGR=.37)
    assert a.valuation()['growth']==.37 and a.valuation()['growthSource']=='manual'
    a=analysis();a.data['financialCurrency']='EUR'
    assert 'error' in a.valuation()


def test_extreme_growth_does_not_produce_infinite_model_values():
    assert 'error' in analysis(CAGR=1e50).valuation()
