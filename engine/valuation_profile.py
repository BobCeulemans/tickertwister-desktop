"""Dated country equity premiums and the share count used for current valuations."""
import json
import re
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path

ERP_DATA = json.loads((Path(__file__).parent / 'data' / 'damodaran_erp_2026.json').read_text(encoding='utf-8'))
COUNTRY_KEYS = {country.casefold(): country for country in ERP_DATA['countries']}


def equity_risk_premium(country):
    country = country.strip() if isinstance(country, str) else ''
    key = COUNTRY_KEYS.get(country.casefold())
    metadata = ERP_DATA['metadata']
    percent = metadata['default_fallback_erp'] if key is None else ERP_DATA['countries'][key]['erp']
    return {'country': key or country, 'percent': percent, 'fallback': key is None, 'updated': metadata['updated']}


def positive(value):
    try:
        value = Decimal(str(value))
    except (ValueError, InvalidOperation):
        return None
    return value if value.is_finite() and value > 0 else None


def valuation_share_count(info):
    reported = positive(info.get('sharesOutstanding'))
    # A model share count must survive the round trip through JSON and JavaScript.
    max_count = 2 ** 53 - 1
    shares = int(reported) if reported and reported == reported.to_integral_value() and reported <= max_count else None
    result = {'reportedShares': shares, 'valuationShares': shares, 'shareBasis': 'Yahoo sharesOutstanding'}
    currency = info.get('currency')
    if not shares or not isinstance(currency, str) or not re.fullmatch('[A-Z]{3}', currency) or currency in ('GBX', 'ILA', 'ZAC'):
        # A penny/agora quote does not establish the units of Yahoo's market cap.
        return result
    cap, price = positive(info.get('marketCap')), positive(info.get('currentPrice'))
    if cap is None or price is None:
        return result
    # Compare before rounding. Cross multiplication keeps exactly +/-15% unchanged.
    quoted_value = reported * price
    if abs(cap - quoted_value) * 100 > quoted_value * 15:
        implied = (cap / price).to_integral_value(rounding=ROUND_HALF_UP)
        if 1 <= implied <= max_count:
            result.update(valuationShares=int(implied), shareBasis='marketCap/currentPrice')
    return result
