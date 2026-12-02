import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'engine'))
from valuation_profile import equity_risk_premium, valuation_share_count


class ValuationProfileTests(unittest.TestCase):
    quote = dict(sharesOutstanding=100, currentPrice=2, currency='USD')

    def test_strict_share_threshold_in_both_directions_before_rounding(self):
        for cap, shares, adjusted in [(230, 100, False), (170, 100, False), (230.01, 115, True),
                                       (169.99, 85, True), (281, 141, True)]:
            with self.subTest(cap=cap):
                result = valuation_share_count(dict(self.quote, marketCap=cap))
                self.assertEqual(result['reportedShares'], 100)
                self.assertEqual(result['valuationShares'], shares)
                self.assertEqual(result['shareBasis'] == 'marketCap/currentPrice', adjusted)

    def test_incomplete_values_and_unknown_market_cap_units_do_not_force_an_estimate(self):
        for override in [dict(currentPrice=None), dict(currentPrice=0), dict(marketCap=float('inf')),
                         dict(marketCap=False), dict(currency='GBp'), dict(currency='GBX'), dict(currency=None)]:
            result = valuation_share_count({**self.quote, 'marketCap': 10_000, **override})
            self.assertEqual(result['valuationShares'], 100)
            self.assertEqual(result['shareBasis'], 'Yahoo sharesOutstanding')
        missing = valuation_share_count(dict(self.quote, sharesOutstanding=None, marketCap=10_000))
        self.assertIsNone(missing['valuationShares'])

    def test_domicile_selects_total_erp_in_percentage_points(self):
        for country, expected in [(' belgium ', 5.01), ('Germany', 4.23), ('Netherlands', 4.23),
                                  ('Switzerland', 4.23), ('United States', 4.46), ('USA', 4.46)]:
            erp = equity_risk_premium(country)
            self.assertEqual((erp['percent'], erp['fallback'], erp['updated']), (expected, False, '2026-01-05'))
        for country in ['', 'Unlisted country', None]:
            erp = equity_risk_premium(country)
            self.assertEqual((erp['country'], erp['percent'], erp['fallback']), (country or '', 5.0, True))
