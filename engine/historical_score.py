"""Five additional quality signals. Each has two available points by default."""
from market_data import number

RULES = {
    'inventoryHistory': 'Inventory relative to sales held steady or fell.',
    'retentionRatioHistory': 'Earnings retained after dividends were between 0% and 100%.',
    'buyBacksToCFOHistory': 'Repurchases were covered by operating cash flow.',
    'dividendsToCFOHistory': 'Dividends were covered by operating cash flow.',
    'dividendsPerShareHistory': 'Dividends per share held steady or rose.',
}


def _cell(table, key, date):
    return number(table.at[key, date]) if key in table.index and date in table.columns else None


def _adjacent(values):
    return [(v, w) for (a, v), (b, w) in zip(values, values[1:])
            if 330 <= (b - a).days <= 400 and v is not None and w is not None]


def sections(analysis):
    import pandas as pd
    series = {key: [] for key in RULES}
    checks = {key: [] for key in RULES}
    inventory_intensity = []
    observed_distributions = set()
    for date in sorted(analysis.dates):
        inventory = _cell(analysis.bs, 'Inventory', date)
        sales = _cell(analysis.pal, 'Total Revenue', date)
        income = _cell(analysis.pal, 'Net Income', date)
        dividends = _cell(analysis.cfs, 'Dividends Paid', date)
        buybacks = _cell(analysis.cfs, 'Repurchase Of Stock', date)
        operating_cash = _cell(analysis.cfs, 'Total Cash From Operating Activities', date)
        label = date.date().isoformat()
        intensity = None
        if inventory is not None and inventory >= 0:
            series['inventoryHistory'].append((label, inventory / 1e6))
            if sales is not None and sales > 0:
                intensity = inventory / sales
        inventory_intensity.append((date, intensity))
        if income is not None and income > 0 and dividends is not None:
            retention = 100 * (1 - abs(dividends) / income)
            series['retentionRatioHistory'].append((label, retention))
            checks['retentionRatioHistory'].append(0 <= retention <= 100)
        for key, outflow in [('buyBacksToCFOHistory', buybacks), ('dividendsToCFOHistory', dividends)]:
            if outflow is None or operating_cash is None:
                continue
            if outflow != 0:
                observed_distributions.add(key)
            if operating_cash > 0:
                ratio = 100 * abs(outflow) / operating_cash
                series[key].append((label, ratio))
                checks[key].append(ratio <= 100)
            elif outflow != 0:
                series[key].append((label, None))
                checks[key].append(False)
    checks['inventoryHistory'] = [b <= a for a, b in _adjacent(inventory_intensity) if a > 0 or b > 0]
    for key in ('buyBacksToCFOHistory', 'dividendsToCFOHistory'):
        if key not in observed_distributions:
            checks[key] = []
    labels, amounts = analysis.fundamentals.get('dividendsPerShareHistory', ([], []))
    years = [(pd.Timestamp(int(label), 12, 31), number(amount)) for label, amount in zip(labels, amounts) if str(label).isdigit() and len(str(label)) == 4]
    series['dividendsPerShareHistory'] = [(str(date.year), value) for date, value in years]
    checks['dividendsPerShareHistory'] = [b >= a for a, b in _adjacent(years) if a > 0 or b > 0]

    for key, description in RULES.items():
        pairs = series[key]
        # Replace legacy display-only series, including a retained-earnings unit mismatch.
        analysis.fundamentals[key] = ([d for d, _ in pairs], [v for _, v in pairs])
        observations = checks[key]
        trend = key in ('inventoryHistory', 'dividendsPerShareHistory')
        available = len(observations) >= (1 if trend else 2)
        weight = 2 if available else 0
        points = weight * sum(observations) / len(observations) if available else 0
        yield dict(name=key, label=description, text=description, available=available, weight=weight, points=points)
