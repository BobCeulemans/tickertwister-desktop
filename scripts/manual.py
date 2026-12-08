#!/usr/bin/env python3
"""Rebuild the seven illustrated PDF guides using ReportLab and local app assets."""
from pathlib import Path
import sys, json, argparse, subprocess, plistlib
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from manuals.pdf_artwork import cover_artwork
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description='Build all seven illustrated guides, or one selected language.')
parser.add_argument('output',nargs='?')
parser.add_argument('--lang',choices=['nl','en','fr','de','es','it','pt'])
args=parser.parse_args()
if not args.lang and not args.output:
    for language in ('nl','en','fr','de','es','it','pt'):
        subprocess.run([sys.executable,__file__,'--lang',language],check=True)
    raise SystemExit(0)
LANG=args.lang or 'nl'
TOTAL_PAGES=26 if LANG in ('nl','en') else 22
app_info=plistlib.loads((ROOT/'Info.plist').read_bytes())
VERSION=app_info['CFBundleShortVersionString']
BUILD=app_info['CFBundleVersion']
OUT=Path(args.output) if args.output else ROOT/('User-Guide-'+LANG.upper()+'.pdf')
OUT.parent.mkdir(parents=True,exist_ok=True)
FONT=Path('/System/Library/Fonts/Supplemental')
for name,file in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf'),('Book','Georgia.ttf'),('BookBold','Georgia Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(FONT/file)))
GREEN=HexColor('#244437');GOLD=HexColor('#aa8040');INK=HexColor('#303d31');MUTED=HexColor('#6b7061');PAPER=HexColor('#f4efe2');LINE=HexColor('#d9d0ba')
W,H=595.276,841.89;M=48;CW=W-2*M
c=canvas.Canvas(str(OUT),pagesize=(W,H));c.setTitle(f'Tickertwister Desktop {VERSION} - '+('User Guide' if LANG=='en' else 'Gebruikershandleiding'));c.setAuthor('Bob Ceulemans');c.setSubject('Installation, financial screening and private research' if LANG=='en' else 'Installatie, financiële screening en persoonlijk onderzoeksdossier')
body=ParagraphStyle('body',fontName='Body',fontSize=10.5,leading=16,textColor=INK,spaceAfter=10)
bold=ParagraphStyle('bold',parent=body,fontName='Bold',fontSize=12,leading=17)
small=ParagraphStyle('small',parent=body,fontSize=8.5,leading=13,textColor=MUTED)
# ReportLab's markup bold family mapping.
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
y=0;page=0

def para(text,style=body,x=M,width=CW,gap=10):
    global y
    p=Paragraph(text,style);_,height=p.wrap(width,H)
    if y-height<76:raise ValueError(f'Page {page} overflows at {text[:70]}')
    p.drawOn(c,x,y-height);y-=height+gap

def heading(text):
    global y
    y-=7;para(text,bold,gap=8)

def box(title,text):
    global y
    p=Paragraph(text,body);_,h=p.wrap(CW-30,H);height=h+53
    if y-height<76:raise ValueError(f'Page {page} box overflows')
    c.setFillColor(HexColor('#e7eadc'));c.roundRect(M,y-height,CW,height,7,fill=1,stroke=0)
    c.setFillColor(GREEN);c.setFont('Bold',11);c.drawString(M+15,y-22,title)
    p.drawOn(c,M+15,y-36-h);y-=height+16

def start(title,kicker,subtitle=''):
    global y,page
    if page:c.showPage()
    page+=1;c.setFillColor(PAPER);c.rect(0,0,W,H,fill=1,stroke=0)
    c.setStrokeColor(LINE);c.setLineWidth(.6);c.line(M,58,W-M,58)
    c.setFillColor(MUTED);c.setFont('Body',7.5);c.drawString(M,43,'Copyright ©2026 Bob Ceulemans');c.drawString(M,32,'All Rights Reserved.')
    c.drawRightString(W-M,43,f'Tickertwister Desktop · v{VERSION} ({BUILD})');c.drawRightString(W-M,32,f'{page:02d} / {TOTAL_PAGES:02d}')
    c.drawImage(str(ROOT/'web/app-icon.png'),M,H-74,28,28,mask='auto')
    c.setFillColor(MUTED);c.setFont('Bold',8);c.drawString(M+34,H-61,'THE VALUE INVESTOR’S NOTEBOOK')
    c.setFillColor(GOLD);c.setFont('Bold',9);c.drawString(M,H-108,kicker.upper())
    y=H-129
    titleStyle=ParagraphStyle('title',fontName='Book',fontSize=29,leading=34,textColor=GREEN)
    para(title,titleStyle,gap=14)
    if subtitle:para(subtitle,ParagraphStyle('intro',parent=body,fontSize=12,leading=18,textColor=MUTED),gap=20)

def row(left,right):
    global y
    a=Paragraph(left,bold);b=Paragraph(right,body);_,ha=a.wrap(135,H);_,hb=b.wrap(CW-156,H);h=max(ha,hb)
    if y-h<76:raise ValueError('row overflow')
    a.drawOn(c,M,y-ha);b.drawOn(c,M+156,y-hb);y-=h+12;c.setStrokeColor(LINE);c.line(M,y+4,W-M,y+4);y-=9


def valuation_inputs_page():
    guide = json.loads((ROOT/'scripts/manuals/valuation.json').read_text())[LANG]
    for chapter in (guide, guide['sector']):
        start(chapter['title'], 'CAPM · DCF')
        for label, text in chapter['sections']:
            heading(label)
            para(text)


field=json.loads((ROOT/'scripts/manuals/field-guide.json').read_text())[LANG]
if LANG in ('nl','en'):
    content=ROOT/'scripts'/'manuals'/f'{LANG}.py'
    exec(compile(content.read_text(),str(content),'exec'))
else:
    edition=json.loads((ROOT/'scripts/manuals/international.json').read_text())[LANG]
    c.setTitle(f'Tickertwister Desktop {VERSION} - '+edition['title'])
    start('Tickertwister<br/>Desktop',edition['title']+' · '+VERSION,edition['tagline'])
    img=cover_artwork(ROOT/'web/buffett-munger.png');iw,ih=img.getSize();height=355;width=height*iw/ih
    c.saveState();path=c.beginPath();path.roundRect(M,132,CW,355,10);c.clipPath(path,stroke=0);c.drawImage(img,M+(CW-width)/2,132,width,height,mask='auto');c.restoreState()
    c.setFillColor(GREEN);c.setFont('Body',11);c.drawString(M,111,edition['cover'])
    c.setFillColor(MUTED);c.setFont('Body',8.5);c.drawString(M,92,'Mac · 44 · ROE · ROA · DCF · CAGR · AI-AIC')
    for index,(title,kicker,sections) in enumerate(edition['pages'],1):
        start(title,f'{index:02d} / '+kicker)
        for label,text in sections:
            heading(label);para(text)
        if index == 2:
            valuation_inputs_page()

workspace=json.loads((ROOT/'scripts/manuals/mac-workspace.json').read_text())[LANG]
start(workspace['title'],workspace['kicker'])
for label,text in workspace['sections']:
    heading(label);para(text)
# Two routes through the workspace, drawn from the actual localized control labels.
locale=json.loads((ROOT/'web/locales'/f'{LANG}.json').read_text())
def ui(label):
    return locale.get(label,label)
column=(CW-14)/2
top=y
for index,(title,items) in enumerate([
    ('Analysis',['Value and price','Sources and assumptions','Price history']),
    ('Research dossier',['My companies','Compare financial research data','AI archive'])
]):
    x=M+index*(column+14)
    c.setFillColor(HexColor('#e5e9dd'));c.roundRect(x,top-125,column,125,7,fill=1,stroke=0)
    c.setFillColor(GREEN);c.setFont('Bold',12);c.drawString(x+13,top-22,ui(title))
    for pos,label in enumerate(items):
        yy=top-46-pos*26
        c.setStrokeColor(LINE);c.line(x+13,yy+12,x+column-13,yy+12)
        c.setFillColor(INK);c.setFont('Body',10);c.drawString(x+13,yy,ui(label))
y=top-145
workflow = field['researchWorkflow']
start(workflow['title'], field['label'])
for title, text in workflow['sections']:
    heading(escape(title));para(escape(text))
transfer=workspace['transfer']
start(transfer['title'],f'Tickertwister Desktop · v{VERSION}')
for label,text in transfer['sections']:
    heading(label);para(text)
reference = json.loads((ROOT/'scripts/manuals/model-reference.json').read_text())[LANG]
for chapter in reference['chapters']:
    start(chapter['title'], reference['label'])
    for title, text in chapter['sections']:
        heading(title)
        para(escape(text))
rule_script = ROOT/'scripts/manuals/score-reference.mjs'
scoring = json.loads(subprocess.check_output(['node', str(rule_script), LANG], text=True))
if len(scoring) != 44:
    raise ValueError(f'Expected 44 score rules, found {len(scoring)}')
rule_heading = ParagraphStyle('rule_heading', parent=bold, fontSize=10.6, leading=14)
rule_body = ParagraphStyle('rule_body', parent=body, fontSize=9.4, leading=13)
for first in range(0, len(scoring), 10):
    last = min(first+10, len(scoring))
    start(f"{reference['criteria']} · {first+1}–{last}", reference['label'])
    for index, rule in enumerate(scoring[first:last], first+1):
        para(f"{index}. {escape(rule['label'])}", rule_heading, gap=3)
        para(escape(rule['formula']), rule_body, gap=10)
flag = json.loads((ROOT/'scripts/manuals/valuation-flag.json').read_text())[LANG]
start(flag['title'], reference['label'])
para(flag['intro'])
# A numeric example makes the inclusive boundaries reproducible in every language.
top=y-12
lo=M+CW*.34; hi=M+CW*.66
for left,right,color in [(M,lo,'#4e8d69'),(lo,hi,'#bf7b2e'),(hi,M+CW,'#b85c52')]:
    c.setFillColor(HexColor(color));c.rect(left,top-22,right-left,12,fill=1,stroke=0)
c.setFillColor(INK);c.setFont('Bold',11)
for x,text in ((lo,'85%'),(M+CW/2,'100%'),(hi,'115%')):
    c.drawCentredString(x,top-44,text)
c.setStrokeColor(INK);c.line(M+CW/2,top-25,M+CW/2,top-6)
y=top-66
heading(flag['subtitle'])
for label, text in flag['legend']:
    para(f'<b>{escape(label)}</b> · {escape(text)}', gap=6)
heading(flag['case_title'])
para(escape(flag['case']))
start(field['lenses'], 'DCF')
for key in ('classic','academic'):
    title,description=field[key].split(' · ',1)
    heading(title);para(escape(description))
heading('DCF · 1–5 / 6–10');para(escape(field['growth']));para(escape(field['terminal']))
heading(ui('Annual net share buyback (+) / dilution (−) %'));para(escape(field['buyback']));para(escape(field['discount']),small)
start(field['work'], field['label'])
for key in ('reminders','quickNotes','arch','print','privacy'):
    para(escape(field[key]))
heading(field['newScoreTitle']);para(escape(field['newScore']));para(escape(field['legacy']),small)
if page != TOTAL_PAGES:
    raise ValueError(f'Expected {TOTAL_PAGES} pages, wrote {page}')
c.save();print(OUT)
