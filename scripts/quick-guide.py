#!/usr/bin/env python3
"""Render the five-page field guide in the seven supported languages."""
import argparse
import json
import plistlib
from pathlib import Path
from xml.sax.saxutils import escape

from manuals.pdf_artwork import cover_artwork
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
TEXT = json.loads((ROOT / 'scripts/manuals/field-guide.json').read_text())
INFO = plistlib.loads((ROOT / 'Info.plist').read_bytes())
VERSION = f"v{INFO['CFBundleShortVersionString']} ({INFO['CFBundleVersion']})"
W, H = A4
M = 39
WIDTH = W - 2 * M
PAPER, INK, GREEN, MUTED, LINE, GOLD = '#FAF8F1', '#152F29', '#1A5744', '#53635B', '#D6DCD1', '#BC9752'
FONTS = Path('/System/Library/Fonts/Supplemental')
for face, font in [('text', 'Arial.ttf'), ('bold', 'Arial Bold.ttf'), ('display', 'Georgia.ttf')]:
    pdfmetrics.registerFont(TTFont(face, str(FONTS / font)))


def render(lang, target):
    t = TEXT[lang]
    target.parent.mkdir(parents=True, exist_ok=True)
    c = Canvas(str(target), pagesize=A4, pageCompression=1)
    c.setTitle(f"Tickertwister Desktop · {t['title']}"); c.setAuthor('Tickertwister · Bob Ceulemans')
    c.setSubject(t['lead']); c.setViewerPreference('DisplayDocTitle', 'true')

    def fill(color): c.setFillColor(HexColor(color))
    def rule(x, y, width, color=LINE):
        c.setStrokeColor(HexColor(color)); c.setLineWidth(.7); c.line(x, y, x + width, y)
    def line(x, y, s, face='text', size=10, color=INK):
        fill(color); c.setFont(face, size); c.drawString(x, y, s)
    def paragraph(s, x, top, width, size=11.2, leading=16, face='text', color=INK):
        p = Paragraph(escape(s), ParagraphStyle('s', fontName=face, fontSize=size, leading=leading, textColor=HexColor(color)))
        _, height = p.wrap(width, H)
        if top-height < 51: raise ValueError(f'{lang} page {c.getPageNumber()} overflow: {s[:32]}')
        p.drawOn(c,x,top-height); return top-height
    def page(number, title=None):
        fill(PAPER); c.rect(0,0,W,H,fill=1,stroke=0)
        c.bookmarkPage(f'p{number}'); c.addOutlineEntry(title or t['title'],f'p{number}')
        line(M,H-38,'Tickertwister Desktop','bold',10,GREEN)
        fill(MUTED); c.setFont('text',9); c.drawRightString(W-M,H-38, t['label']+'   /   '+lang.upper())
        rule(M,H-48,WIDTH);rule(M,41,WIDTH)
        line(M,25,VERSION+'   ·   macOS','text',8,MUTED)
        fill(MUTED);c.setFont('bold',8.5);c.drawRightString(W-M,25,f'{number} / 5')
        return paragraph(title,M,H-70,WIDTH,28,33,'display',GREEN)-22 if title else H-65
    def sub(title,y): return paragraph(title,M,y,WIDTH,16,20,'bold',GREEN)-10
    def body(key,y): return paragraph(t[key],M,y,WIDTH)-10
    def row(left,right,top):
        x=M+125
        a=paragraph(left,M,top,111,12,16,'bold',GREEN)
        b=paragraph(right,x,top,W-M-x)
        bottom=min(a,b);rule(M,bottom-9,WIDTH);return bottom-20

    y=page(1)
    line(M,y-17,t['label'].upper(),'bold',10,GREEN)
    y=paragraph(t['title'],M,y-40,235,32,38,'display')-14
    paragraph(t['lead'],M,y,221,14,20,'text',MUTED)
    c.drawImage(cover_artwork(ROOT/'web/buffett-munger.png'),W-M-250,H-335,250,250)
    y=sub(t['workflow'],H-375)
    for i,k in enumerate(('ticker','score','value','saved'),1):
        line(M,y-12,str(i).zfill(2),'bold',11,GREEN)
        y=paragraph(t[k],M+37,y,WIDTH-37)-13
        rule(M,y+4,WIDTH)
    paragraph(t['price'],M,y-11,WIDTH,10.4,14,'text',MUTED)
    c.showPage()

    y=page(2,t['lenses'])
    for key in ('classic','academic'):
        name,desc=t[key].split(' · ',1)
        y=row(name,desc,y)
    y=body('discount',y)-8
    y=sub('DCF  ·  1–5  /  6–10  /  ∞',y)
    for key in ('growth','terminal','buyback'):
        y=body(key,y)-5
    # Indexed cash flow under the two-stage example on this page.
    chart_title = {
        'nl':'Kasstroom bij deze groei', 'en':'Cash flow at these growth rates',
        'fr':'Flux de trésorerie selon ces taux', 'de':'Cashflow bei diesen Wachstumsraten',
        'es':'Flujo de caja con estas tasas', 'it':'Flusso di cassa con questi tassi',
        'pt':'Fluxo de caixa com estas taxas'
    }[lang]
    base = y-158
    if base<59: raise ValueError(f'{lang}: cash flow figure overlaps footer')
    fill('#E6EEE7');c.roundRect(M,base-3,WIDTH,150,9,fill=1,stroke=0)
    line(M+13,base+125,chart_title,'bold',13,GREEN)
    values=[100]
    for year in range(1,11):
        values.append(values[-1]*(1.1 if year<=5 else 1.07))
    for year,v in enumerate(values):
        x=M+24+year*(WIDTH-57)/10
        h=v/240*76
        fill('#527B69' if year<=5 else '#B99A58');c.rect(x,base+21,13,h,fill=1,stroke=0)
        if year in (0,5,10):
            line(x-2,base+26+h,str(round(v)),'bold',9,INK)
        line(x,base+7,str(year),'text',8,MUTED)
    c.showPage()

    y=page(3,t['guard'])
    for i,k in enumerate(('base','wc','bridge'),1):
        line(M,y-11,str(i).zfill(2),'bold',10,GREEN)
        y=paragraph(t[k],M+32,y,WIDTH-32,10.6,14.4)-13
    y=sub(t['routes'],y-4)
    line(M,y-9,t['sector'],'bold',8.5,MUTED)
    c.setFont('bold',8.5);c.drawRightString(W-M,y-9,t['caps']);y-=23
    for k,rate in [('ordinary','10% / 12%'),('bank','5% / 6%'),('insurer','6% / 8%'),('reit','4% / 6%')]:
        rule(M,y+1,WIDTH); line(W-M-78,y-14,rate,'bold',11,GREEN)
        y=paragraph(t[k],M,y-5,WIDTH-92,10.4,14)-9
    paragraph(t['beta'],M,y-4,WIDTH,10.2,14,'text',MUTED)
    c.showPage()

    y=page(4,t['decide']);y=body('compare',y)
    for k,col in [('low','#227146'),('fair','#AC6417'),('high','#AB433F')]:
        fill(col);c.circle(M+5,y-7,4.2,fill=1,stroke=0)
        y=paragraph(t[k],M+19,y,WIDTH-19,11,14,'bold')-7
    y=body('example',y-4)-4;y=sub(t['work'],y)
    for k in ('reminders','arch','print','privacy'): y=body(k,y)
    support='https://support.tickertwister.com/' + ('' if lang=='nl' else 'en/')
    y=paragraph(t['contacts'],M,y-5,WIDTH,11,15,'bold',GREEN)-6
    for text,path in [('support.tickertwister.com','support/'),('Privacy','privacy/')]:
        x=M if path=='support/' else M+146;line(x,y-8,text,size=9,color=GREEN)
        c.linkURL(support+path,(x,y-12,x+pdfmetrics.stringWidth(text,'text',9),y+3),relative=0,thickness=0)
    c.showPage()
    workflow = t['researchWorkflow']
    y = page(5, workflow['title'])
    for title, text in workflow['sections']:
        y = sub(title, y)
        y = paragraph(text, M, y, WIDTH) - 15
    c.save()


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--lang',choices=TEXT)
    args=parser.parse_args()
    for lang in ([args.lang] if args.lang else TEXT):
        render(lang, ROOT/'docs/quick-guide'/f'Quick-Guide-{lang.upper()}.pdf')
