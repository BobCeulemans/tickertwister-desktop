"""Traceable valuation inputs. Missing disclosures never become fabricated zeroes."""
import csv
import fcntl
import io
import json
import math
import os
import ssl
import tempfile
from concurrent.futures import ThreadPoolExecutor, wait
from datetime import date, datetime, timezone, timedelta
from http.client import HTTPException
from pathlib import Path
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

TREASURY_BASE = 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates'
FRED_SERIES = 'https://fred.stlouisfed.org/series/DGS10'
CACHE_TTL = timedelta(minutes=15)


def observation(source, observed, value, today):
    """Build an attributed observation only for a valid published date and rate."""
    try:
        if not isinstance(observed, str) or isinstance(value, bool):
            return None
        when = date.fromisoformat(observed)
        rate = float(value)
        if when > today or not -100 < rate < 100:
            return None
    except (TypeError, ValueError, OverflowError):
        return None
    if source == 'treasury':
        url = (f'{TREASURY_BASE}/TextView?type=daily_treasury_yield_curve'
               f'&field_tdr_date_value_month={when:%Y%m}')
        label = 'U.S. Treasury / 10-Year CMT'
    elif source == 'fred':
        url, label = FRED_SERIES, 'FRED / Federal Reserve DGS10'
    else:
        return None
    return {'yield': rate, 'date': when.isoformat(), 'sourceID': source, 'source': label, 'url': url}


def download_csv(url, encoding='utf-8-sig', accept='text/csv'):
    import certifi
    request = Request(url, headers={'User-Agent': 'Tickertwister/1.1', 'Accept': accept})
    with urlopen(request, timeout=5, context=ssl.create_default_context(cafile=certifi.where())) as response:
        return response.read(100000).decode(encoding)


def latest_csv(source, url, today, fetch):
    result = None
    try:
        for row in csv.DictReader(io.StringIO(fetch(url))):
            if source == 'treasury':
                try:
                    observed = datetime.strptime(row['Date'], '%m/%d/%Y').date().isoformat()
                except (KeyError, ValueError, TypeError):
                    continue
                value = row.get('10 Yr')
            else:
                observed = row.get('observation_date') or row.get('DATE') or row.get('date')
                value = row.get('DGS10')
            item = observation(source, observed, value, today)
            if item and (not result or item['date'] > result['date']):
                result = item
    except (OSError, ValueError, csv.Error, HTTPException):
        return None
    return result


def read_cached(path, today):
    if path:
        try:
            raw = json.loads(path.read_text())
            source = raw.get('sourceID')
            # Review 2 only used FRED. Its daily cache must be rechecked against Treasury.
            legacy = not source and raw.get('source') == 'FRED / Federal Reserve DGS10'
            item = observation('fred' if legacy else source, raw['date'], raw['yield'], today)
            if item:
                item['retrievedAt'] = raw['retrievedAt'] if isinstance(raw.get('retrievedAt'), str) else ''
                if not legacy:
                    item['checkedAt'] = raw.get('checkedAt', '')
                return item
        except (OSError, AttributeError, KeyError, TypeError, ValueError):
            pass
    return None


def cache_is_recent(cached, now):
    try:
        age = now - datetime.fromisoformat(cached['checkedAt'])
        return timedelta(0) <= age < CACHE_TTL
    except (KeyError, TypeError, ValueError):
        return False


def observation_order(item):
    # On the same observation date, favour Treasury, then the newest retrieval (revisions).
    return item['date'], item['sourceID'] == 'treasury', item.get('retrievedAt', '')


def treasury_yield(fetch=download_csv, cache_dir=None, now=None):
    now = now or datetime.now(timezone.utc)
    today = now.date()
    cache_dir = cache_dir or os.environ.get('TICKERTWISTER_CACHE')
    path = Path(cache_dir) / 'treasury-dgs10.json' if cache_dir else None
    cached = read_cached(path, today)
    if cached and cache_is_recent(cached, now):
        return cached

    years = {today.year, (today - timedelta(days=7)).year}
    feeds = [('treasury', f'{TREASURY_BASE}/daily-treasury-rate-archives/par-yield-curve-rates-{year}.csv')
             for year in sorted(years)]
    fred_url = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS10&cosd=' + str(today - timedelta(days=30))
    # Treasury observes closing quotes in New York. In the morning the last
    # weekday's close is current. From noon, conservatively allow a new rate
    # (including shortened trading days), and consult FRED if Treasury lags.
    eastern = now.astimezone(ZoneInfo('America/New_York'))
    latest_close = eastern.date() - timedelta(days=int(eastern.hour < 12))
    latest_weekday = latest_close - timedelta(days=max(0, latest_close.weekday() - 4))
    with ThreadPoolExecutor(max_workers=len(feeds) + 1) as pool:
        jobs = [pool.submit(latest_csv, source, url, today, fetch) for source, url in feeds]
        # Give Treasury a short head start. If it is slow or behind, query FRED
        # concurrently instead of stacking two full network timeouts.
        done, _ = wait(jobs, timeout=1)
        if not any(obs and obs['date'] >= latest_weekday.isoformat()
                   for obs in (job.result() for job in done)):
            jobs.append(pool.submit(latest_csv, 'fred', fred_url, today, fetch))
        observations = [item for job in jobs if (item := job.result())]
    if not observations:
        return cached
    for item in observations:
        item['retrievedAt'] = now.isoformat()
    if cached:
        observations.append(cached)
    result = max(observations, key=observation_order).copy()
    result['checkedAt'] = now.isoformat()
    if path:
        try:
            path.parent.mkdir(parents=True, exist_ok=True)
            # Two company analyses can finish out of order. Never replace a later
            # observation (or a correction) with an older concurrent result.
            with path.with_suffix('.lock').open('a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX)
                other = read_cached(path, today)
                if other and observation_order(other) > observation_order(result):
                    return other
                with tempfile.NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as tmp:
                    json.dump(result, tmp)
                os.replace(tmp.name, path)
        except OSError:
            pass
    return result


def finite_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def share_count_history(years, balance_table=None):
    """Use one share basis across up to four consecutive annual balances."""
    latest_rows = sorted(years, key=lambda row: row['end'], reverse=True)[:4]
    available = dict((balance_table or {}).get('rows', []))
    dates = (balance_table or {}).get('dates', [])
    series = [dict(zip(dates, available[name])) for name in ('OrdinarySharesNumber', 'ShareIssued') if name in available]
    if not series:
        series = [{row['end']: row.get('shares') for row in latest_rows}]
    for counts in series:
        samples = []
        for row in latest_rows:
            count = counts.get(row['end'])
            if not finite_number(count) or count <= 0:
                break
            end = date.fromisoformat(row['end'])
            if samples and not 330 <= (samples[-1][0] - end).days <= 400:
                break
            samples.append((end, count))
        if len(samples) >= 2:
            latest, oldest = samples[0], samples[-1]
            elapsed = (latest[0] - oldest[0]).days / 365.25
            cagr = (latest[1] / oldest[1]) ** (1 / elapsed) - 1
            return {'start': oldest[0].isoformat(), 'end': latest[0].isoformat(),
                    'observations': len(samples), 'shareCagr': cagr,
                    'netBuybackRate': min(.03, max(-.03, -cagr))}
    return None


def valuation_inputs(report, fiscal_quarters=None):
    years = report.get('years', [])
    table = next((t for t in report.get('originalTables', []) if t['title'] == 'Balans'), None)
    trend = share_count_history(years, table)
    # A non-calendar reporting date may have no comparison quarter, but still supplies a complete balance.
    quarters = report.get('quarters', []) if fiscal_quarters is None else fiscal_quarters
    balances = sorted([*years, *quarters], key=lambda row: row['end'], reverse=True)
    for row in balances:
        debt = row.get('debt')
        source = 'TotalDebt'
        if not finite_number(debt):
            long_debt = row.get('longDebtAndLeases')
            short_debt = row.get('currentDebtAndLeases')
            if not all(map(finite_number, (long_debt, short_debt))):
                continue
            debt = long_debt + short_debt
            source = 'LongTermDebtAndCapitalLeaseObligation + CurrentDebtAndCapitalLeaseObligation'
        cash = row.get('cash')
        investments = row.get('investments')
        combined = row.get('cashAndShortTermInvestments')
        if finite_number(combined):
            total_cash, cash_basis = combined, 'combined'
        elif finite_number(cash):
            total_cash = cash + investments if finite_number(investments) else cash
            cash_basis = 'separate' if finite_number(investments) else 'cash'
        else:
            continue
        minority = row.get('minorityInterest')
        return {'grossDebt': debt, 'cash': cash if finite_number(cash) else None,
                'totalCashForNetDebt': total_cash, 'cashBasis': cash_basis, 'netDebt': debt - total_cash,
                'minorityInterest': minority if finite_number(minority) else 0,
                'minorityInterestReported': finite_number(minority),
                'balanceDate': row['end'], 'debtSource': source, 'shareHistory': trend}
    return {'netDebt': None, 'balanceDate': None, 'shareHistory': trend}


def yahoo_ten_year_quote(cache_dir=None, now=None):
    """Last ^TNX close in percentage points. Reuse the benchmark during batch runs."""
    import yfinance as yf
    now = now or datetime.now(timezone.utc)
    cache_dir = cache_dir or os.environ.get('TICKERTWISTER_CACHE')
    path = Path(cache_dir) / 'wacc-tnx.json' if cache_dir else None
    if path:
        try:
            cached = json.loads(path.read_text())
            if (isinstance(cached, dict) and cache_is_recent(cached, now)
                    and isinstance(cached.get('yield'), (float, int))
                    and -100 < cached['yield'] < 100
                    and date.fromisoformat(cached['date']) <= now.date()):
                return {'date': cached['date'], 'yield': cached['yield']}
        except (KeyError, ValueError, OSError, TypeError):
            pass
    try:
        history = yf.Ticker('^TNX').history(period='5d', interval='1d', auto_adjust=False,
                                            actions=False, timeout=5)
        closing = history['Close'].dropna().sort_index()
        if closing.empty:
            return None
        rate, day = float(closing.iloc[-1]), closing.index[-1].date()
        if not -100 < rate < 100 or day > now.date():
            return None
    except (OSError, ValueError, KeyError, TypeError, RuntimeError):
        return None
    result = {'date': day.isoformat(), 'yield': rate}
    if path:
        try:
            path.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as tmp:
                json.dump({**result, 'checkedAt': now.isoformat()}, tmp)
            os.replace(tmp.name, path)
        except OSError:
            pass
    return result
