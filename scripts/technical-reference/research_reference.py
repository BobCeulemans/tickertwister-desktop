"""Research and comparison pages shared by the two technical references."""
import json
import subprocess
from xml.sax.saxutils import escape


def render(doc, language):
    en = language == 'en'
    fields = json.loads((doc.REPO / 'scripts/manuals/field-guide.json').read_text())[language]
    workflow = fields['researchWorkflow']
    doc.start(31, '1.3.0 / 39', workflow['title'])
    for title, text in workflow['sections']:
        doc.head(title)
        doc.para(escape(text))
    doc.head('Printing a snapshot' if en else 'Een momentopname afdrukken')
    doc.para(('Printing uses the financial data already loaded. The four historical charts and two valuation lenses require no extra Yahoo request. A lens with missing inputs has no price flag. The personal dossier status and SWOT stay separate from the AI assessment.' if en else 'Een afdruk gebruikt de al geladen gegevens. De vier historische grafieken en beide waarderingslenzen vragen geen extra Yahoo-opvraging. Bij ontbrekende modelinvoer krijgt die lens geen vlag. Je eigen dossierstatus en SWOT blijven apart van het AI-oordeel.'))
    doc.end([doc.gl('AI', 'web/aic.mjs'), doc.gl('PDF', 'web/PrintReport.jsx')])
    doc.start(32, '1.3.0 / 39', 'Annual formula and chapter reference where available.' if en else 'Jaarformule en hoofdstukverwijzing waar beschikbaar.')
    script = doc.REPO / 'scripts/technical-reference/ratio-table.mjs'
    rows = json.loads(subprocess.check_output(['node', str(script), language], text=True))
    if len(rows) != 18:
        raise ValueError(f'Expected 18 financial ratios, found {len(rows)}')
    headers = ['Ratio', 'Annual formula' if en else 'Jaarformule', 'Chapter' if en else 'Hfdst.']
    doc.table(headers, [[escape(str(cell)) for cell in row] for row in rows], [.31,.59,.10], 8.6)
    doc.para('Percentages multiply a quotient by 100. DIO, DSO and DPO use 365 days for annual and trailing twelve-month data. For one quarter they use its calendar day count. Missing inputs or a nonpositive denominator leave the ratio blank. Chapter numbers refer to related topics in Mary Buffett and David Clark’s book.' if en else 'Percentages vermenigvuldigen een verhouding met 100. DIO, DSO en DPO gebruiken 365 dagen voor een jaar en voor twaalf voortschrijdende maanden. Voor één kwartaal geldt het werkelijke aantal kalenderdagen van dat kwartaal. Een ontbrekend gegeven of een niet-positieve noemer laat de ratio leeg. De hoofdstukken verwijzen naar verwante onderwerpen in het boek van Mary Buffett en David Clark.')
    doc.end([doc.gl('Financial ratios' if en else 'Financiële ratio’s','web/financialRatios.mjs'),doc.gl('Comparison' if en else 'Vergelijking','web/comparison.mjs')])
