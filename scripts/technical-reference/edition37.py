"""Additional technical pages shared by the Dutch and English references."""
import json
from xml.sax.saxutils import escape


def add_pages(doc, language):
    en = language == 'en'
    field = json.loads((doc.REPO/'scripts/manuals/field-guide.json').read_text())[language]
    doc.start(27, 'DCF / 1.2.0', field['lenses'])
    for key in ('classic', 'academic'):
        name, text = field[key].split(' · ', 1)
        doc.head(name)
        doc.para(escape(text))
    doc.para(escape(field['discount']))
    doc.head('TotalDebt / MinorityInterest')
    doc.para('On one closing date, subtract CashCashEquivalentsAndShortTermInvestments when available. Otherwise add CashAndCashEquivalents and OtherShortTermInvestments (alias ShortTermInvestments), finally cash alone. For enterprise equity deduct the positive part of MinorityInterest (alias NoncontrollingInterest), treating an absent value as zero. Direct equity uses neither deduction.' if en else 'Gebruik op één balansdatum eerst CashCashEquivalentsAndShortTermInvestments. Tel anders CashAndCashEquivalents en OtherShortTermInvestments (alias ShortTermInvestments) op, met als laatste terugval kas alleen. Trek bij de ondernemingsroute het positieve deel van MinorityInterest (alias NoncontrollingInterest) af. Een ontbrekende post is nul. Bij directe aandelenwaarde vervallen beide aftrekken.')
    doc.head('OrdinarySharesNumber / ShareIssued')
    doc.para('Use two to four consecutive annual balances, 330–400 days apart, with a consistent share basis. Annual change = (latest / oldest)^(1 / elapsed years) − 1. The shortcut takes its negative, bounded to ±3%. Use base shares × (1 − b)^10 as the per-share denominator. New analyses default to b = 0.' if en else 'Gebruik twee tot vier opeenvolgende jaarbalansen, 330–400 dagen uiteen, met een vergelijkbare aandelenbasis. Jaarmutatie = (laatst / eerst)^(1 / verstreken jaren) − 1. De knop neemt het tegengestelde teken, begrensd op ±3%. De noemer wordt basisaantal × (1 − b)^10. Nieuwe analyses starten met b = 0.')
    doc.end([doc.gl('DCF','web/valuation.mjs'),doc.gl('Python','engine/valuation_data.py')])
    doc.start(28, 'DCF / 1.2.0', 'Reproducing the reference values' if en else 'De referentiewaarden narekenen')
    doc.para(escape(field['sample']))
    doc.para('All amounts and share counts below are in billions, prices in currency units per share. Use h = 2%, year-end discounting and two-stage growth. In the academic examples switch off mid-year to reproduce the anchors. Intermediate cash flows are unrounded.' if en else 'Alle bedragen en aantallen hieronder zijn in miljarden, koersen in valuta-eenheden per aandeel. Gebruik h = 2%, eindejaarsdiscontering en tweetrapsgroei. Zet bij de academische lens middenjaar uit om de ankers te reproduceren. Rond tussentijdse kasstromen niet af.')
    def number(x): return x if en else x.replace('.', ',')
    rows=[('NVDA · BM','64.700','10 / 7','6.00','0 / 1','119.74 / 132.40'),('NVDA · CFA','64.700','10 / 7','14.97','1','38.01'),('AAPL · BM','105.000','8 / 5.6','6.00','2.5','341.11'),('AAPL · CFA','105.000','8 / 5.6','9.20','2.5','182.26'),('KBC.BR · Re','2.3192','5 / 3.5','8.26','0','113.96'),('O · REIT','3.600','4 / 2.8','7.50','0','55.67')]
    doc.table(['Case' if en else 'Geval','OE / AFFO','g₁ / g₂ (%)','r (%)','b (%)','USD / EUR'],[[number(v) if i else v for i,v in enumerate(row)] for row in rows],[.21,.15,.17,.13,.12,.22],9.5)
    doc.para('NVDA: net cash = 22.440 + 68.425 − 38.350 = 52.515. Add it to enterprise value. Base shares 24.186. At 1% annual buybacks the projected count is 21.8734. AAPL: deduct 11.500 net debt; 15.100 shares at 2.5% annual buybacks become 11.7226. Both are enterprise routes.' if en else 'NVDA: netto kas = 22,440 + 68,425 − 38,350 = 52,515. Tel dit bij de ondernemingswaarde. Start met 24,186 aandelen. Bij 1% inkoop is het geprojecteerde aantal 21,8734. AAPL: trek 11,500 nettoschuld af. 15,100 aandelen worden bij 2,5% inkoop 11,7226. Beide volgen de ondernemingsroute.')
    doc.para('KBC.BR: 65% × 3.568 = 2.3192. With 0.39668 shares, equity of 45.2053 gives EUR 113.96, without debt subtraction. O: in USD, 74.9296 enterprise value less 26.500 debt gives 48.4296 equity; divide by 0.870 shares for USD 55.67. Minority interest is zero in all four cases.' if en else 'KBC.BR: 65% × 3,568 = 2,3192. Bij 0,39668 aandelen geeft 45,2053 eigen vermogen 113,96 EUR, zonder schuldaftrek. O: in USD geeft 74,9296 ondernemingswaarde min 26,500 schuld een eigen vermogen van 48,4296. Deel door 0,870 aandelen voor 55,67 USD. Het minderheidsbelang is nul in alle vier de voorbeelden.')
    doc.para('The O reference case supplies a personal starting AFFO. For the automatic route and its data sources see page 30.' if en else 'In het O-anker is de start-AFFO handmatig ingevoerd. Pagina 30 beschrijft de automatische route en de bijbehorende bronnen.')
    doc.call('P / M',escape(field['price']))
    doc.end()
    doc.start(29, 'Research' if en else 'Onderzoek', 'Scoring and research workflow' if en else 'Score en onderzoeksdossier')
    doc.para(escape(field['legacy']))
    doc.head(field['newScoreTitle']);doc.para(escape(field['newScore']))
    doc.para('With a positive payout and operating cash flow ≤ 0 the payout is uncovered. Score = 2 × qualifying periods / evaluable periods. The personal multiplier scales both earned and available points. Coverage counts evaluable criteria, independently of their weight. Compare like snapshots and assumptions before interpreting a change in score.' if en else 'Een positieve uitkering met operationele kasstroom ≤ 0 geldt als ongedekt. Score = 2 × geslaagde periodes / beoordeelbare periodes. De persoonlijke factor weegt behaalde en haalbare punten. Dekking telt de beoordeelbare criteria los van hun gewicht. Vergelijk gelijkwaardige datasets en aannames voordat je een scoreverschil duidt.')
    doc.head(field['work']);doc.para(escape(field['sidebar']));doc.para(escape(field['quickNotes']));doc.para(escape(field['reminders']));doc.para(escape(field['arch']));doc.para(escape(field['print']));doc.call('Privacy',escape(field['privacy']))
    doc.end()

    doc.start(30, 'REIT / AFFO', 'Read the annual cash-flow statement on the same fiscal closing date as net income and depreciation.' if en else 'Lees het kasstroomoverzicht voor hetzelfde boekjaareinde als de nettowinst en de afschrijvingen.')
    doc.para('This rule applies only to companies whose Yahoo sector or industry identifies real estate or a REIT. The model estimates AFFO as net income + depreciation and amortization (D&amp;A) − maintenance capex. The REIT projection excludes working capital.' if en else 'Deze regel geldt alleen wanneer Yahoo de sector of bedrijfstak als vastgoed of REIT aanduidt. Het model schat AFFO als nettowinst + afschrijvingen (D&amp;A) − onderhoudsinvesteringen. De REIT-projectie laat werkkapitaal buiten beschouwing.')
    doc.head('Selecting a maintenance amount' if en else 'Het onderhoudsbedrag kiezen')
    doc.table(['Order' if en else 'Volgorde', 'Cash-flow input' if en else 'Kasstroomgegeven', 'Method' if en else 'Verwerking'], [
        ('1', 'CapitalExpenditure', 'Use the absolute reported amount.' if en else 'Neem de absolute gerapporteerde waarde.'),
        ('2', 'PurchaseOfInvestmentProperties<br/>AdditionsToRealEstate<br/>NetInvestmentPropertiesPurchaseAndSale<br/>CapitalExpenditureReported', 'Try in order. Take the absolute amount of the first finite field.' if en else 'Probeer in deze volgorde. Neem de absolute waarde van de eerste eindige post.'),
        ('3', 'No reported investment amount' if en else 'Geen gerapporteerde investering', 'Estimate 35% of positive D&amp;A if net income is present.' if en else 'Schat 35% van de positieve afschrijvingen als de nettowinst bekend is.'),
    ], [.12,.51,.37],9.5)
    doc.para('At steps 1 and 2, maintenance is capped at half of positive D&amp;A. A finite reported zero is valid. If D&amp;A is reported as zero or negative, use the absolute investment amount without the cap. A missing income or D&amp;A prevents automatic AFFO. Without an investment amount the estimate requires positive D&amp;A.' if en else 'In stap 1 en 2 is onderhoud maximaal de helft van de positieve afschrijvingen. Een gemelde nul is geldig. Zijn de gerapporteerde afschrijvingen nul of negatief, gebruik dan de absolute investering zonder plafond. Bij ontbrekende winst of afschrijvingen is automatische AFFO niet mogelijk. Zonder investeringsbedrag vereist de schatting positieve afschrijvingen.')
    doc.head('Worked example in billions' if en else 'Rekenvoorbeeld in miljarden')
    doc.para('Net income of 3.33 and D&amp;A of 2.67 are available. All five investment fields are empty. Estimated maintenance is 0.35 × 2.67 = 0.9345. Starting AFFO is 3.33 + 2.67 − 0.9345 = 5.0655.' if en else 'De nettowinst is 3,33 en de afschrijvingen bedragen 2,67. Alle vijf investeringsvelden zijn leeg. Geschat onderhoud = 0,35 × 2,67 = 0,9345. Start-AFFO = 3,33 + 2,67 − 0,9345 = 5,0655.')
    doc.call('Sources and assumptions' if en else 'Bronnen en aannames', 'Look here for the reported field or the 35% model estimate. A company’s own maintenance capex or published AFFO may differ. You can enter a personal starting AFFO and restore the model defaults.' if en else 'Hier vind je de gerapporteerde post of de modelschatting van 35%. De werkelijke onderhoudskosten of de AFFO die het bedrijf rapporteert, kunnen afwijken. Je kunt zelf een start-AFFO invoeren en de beginwaarden herstellen.')
    doc.end([doc.gl('DCF','web/valuation.mjs'),doc.gl('Python','engine/valuation_data.py')])
