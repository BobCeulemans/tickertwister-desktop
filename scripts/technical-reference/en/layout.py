import json, math, re
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, Color, white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from PIL import Image
REPO = Path(__file__).resolve().parents[3]
OUT = REPO / 'docs/technical-reference/Tickertwister-Desktop-v1.3.0-EN.pdf'
FONT=Path('/System/Library/Fonts/Supplemental')
for n,f in [('Sans','Arial.ttf'),('SansB','Arial Bold.ttf'),('Serif','Georgia.ttf'),('Mono','Andale Mono.ttf')]:
    pdfmetrics.registerFont(TTFont(n,str(FONT/f)))
pdfmetrics.registerFontFamily('Sans',normal='Sans',bold='SansB',italic='Sans',boldItalic='SansB')
W,H=A4
L,R=47,W-47
CW=R-L
ink='#172F2A'; green='#155D4B'; muted='#465E59'; gold='#DFBA71'; paper='#FAF9F4'; line='#CBDAD4'
c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1)
c.setTitle('Tickertwister Desktop 1.3.0 (39) | Technical reference for support')
c.setCreator('Tickertwister documentation')
c.setAuthor('Tickertwister · Technical documentation')
c.setSubject('The Mac app, yfinance, data quality, valuation and support for v1.3.0')
c.setViewerPreference('DisplayDocTitle','true')
def col(s): return HexColor(s)
def rect(x,y,w,h,fill):
    c.setFillColor(col(fill)); c.rect(x,y,w,h,stroke=0,fill=1)
def rule(x,y,x1,fill=line):
    c.setStrokeColor(col(fill));c.setLineWidth(.65);c.line(x,y,x1,y)
def txt(x,y,s,font='Sans',size=10,color=ink):
    c.setFillColor(col(color));c.setFont(font,size);c.drawString(x,y,s)
def right(x,y,s,font='Sans',size=10,color=ink):
    c.setFillColor(col(color));c.setFont(font,size);c.drawRightString(x,y,s)
def pg(text,width,sz=10.5,lead=15.0,face='Sans',color=ink):
    p=Paragraph(text,ParagraphStyle('q',fontName=face,fontSize=sz,leading=lead,textColor=col(color),splitLongWords=1,spaceAfter=0,spaceBefore=0))
    _,h=p.wrap(width,999);return p,h
def paint(p,h,x,top):p.drawOn(c,x,top-h)
def jump(x,y,w,h,page):c.linkRect('',f'p{page}',(x,y,x+w,y+h),relative=0,thickness=0)
def gh(path):
    return 'https://github.com/BobCeulemans/tickertwister-desktop/blob/main/'+path
pages=[('Technical reference', ''), ('Contents', 'Where can I find an answer?'), ('Architecture', 'What runs on the Mac?'), ('From ticker to report', 'What happens after pressing Return?'), ('Yahoo data requests', 'Which action requests which data?'), ('The data contract', 'How does a Yahoo field reach the screen?'), ('Fiscal years and dividends', 'Which reporting period counts?'), ('Currencies and benchmark rates', 'Which amounts are comparable?'), ('How the 44 criteria are scored', 'How do missing inputs affect the score?'), ('Owner Earnings and DCF', 'How is the model value calculated?'), ('Cost of capital and Gordon Growth', 'Which discount rate does the model use?'), ('KBC.BR case study', 'How does beta affect this valuation?'), ('An incomplete Yahoo response', 'Which part of the request failed?'), ('Local research and file transfer', 'What happens when a user saves?'), ('AI, translation and printing', 'When does data leave the Mac?'), ('Builds and response times', 'Which changes does the user have?'), ('Answering support emails', 'What should support ask first?'), ('Index of all 44 criteria', 'Which method implements each criterion?'), ('Sources and verification', 'How can I verify a technical answer?')]
pages.extend([('Sector and earnings basis', 'Which cash flows are projected?'), ('Working capital and direct FCF', 'When can cash flow replace the estimate?'), ('Visa from source to share', 'Which figures reproduce USD 345.11?'), ('Growth and cost of capital', 'Which rate belongs to each cash flow?'), ('Currencies, shares and debt', 'Which balance and units are used?'), ('Projection and dividend model', 'How do the two models produce a price?'), ('Scenarios and saved assumptions', 'Which edits survive a model change?')])
pages.extend([('Two valuation lenses','Which rate and discount timing apply?'),('Four arithmetic anchors','What should fixed inputs produce?'),('Coverage, printing and research','What happens to earlier dossiers?')])
pages.append(("Maintenance capex for REITs", "How is each year’s AFFO determined?"))
pages.extend([('Research workflow', 'Where are comparison, notes and the AI response?'), ('The 18 financial ratios', 'Which definitions belong to each reporting period?')])
N=len(pages);num=0;y=0
def start(n,tag,sub=''):
    global num,y
    num=n;c.bookmarkPage(f'p{n}');c.addOutlineEntry(pages[n-1][0],f'p{n}',level=0,closed=False)
    rect(0,0,W,H,paper)
    if n==1:return
    rect(0,H-7,W,7,green)
    txt(L,H-32,'TICKERTWISTER  /  DESKTOP', 'SansB',9,green)
    right(R,H-32,'TECHNICAL REFERENCE     ·     V1.3.0 (39)',size=8.3,color=muted)
    txt(L,H-73,tag.upper(),'SansB',9,green)
    title=pages[n-1][0]
    size=min(28, CW/pdfmetrics.stringWidth(title,'Serif',1))
    txt(L,H-111,title,'Serif',size)
    q,h=pg(sub or pages[n-1][1],CW,11.5,16,color=muted);paint(q,h,L,H-124)
    y=H-124-h-19
def para(s):
    global y
    a,h=pg(s,CW);paint(a,h,L,y);y-=h+9
def head(s):
    global y
    y-=5;txt(L,y-14,s,'SansB',13.5,green);y-=23
def table(headers,rows,widths,sz=9.3):
    global y
    widths=[CW*i for i in widths]
    for idx,row in enumerate([headers]+rows):
        hdr=idx==0
        cells=[pg(t,w-16,sz if not hdr else 8.9,sz*1.38,'SansB' if hdr else 'Sans','#FFFFFF' if hdr else ink) for t,w in zip(row,widths)]
        hh=max(h for _,h in cells)+13
        rect(L,y-hh,CW,hh,green if hdr else ('#EBF1ED' if idx%2==1 else '#F8F8F2'))
        x=L
        for (a,h),w in zip(cells,widths):paint(a,h,x+8,y-6);x+=w
        y-=hh
    y-=13
def call(label,s):
    global y
    a,h=pg(s,CW-28,10.3,14.8)
    tall=h+38
    rect(L,y-tall,CW,tall,'#E6F0E9');rect(L,y-tall,3,tall,green)
    txt(L+14,y-15,label,'SansB',9.1,green)
    paint(a,h,L+14,y-23)
    y-=tall+12
def code(lines):
    global y
    size=9
    if any(pdfmetrics.stringWidth(t,'Mono',size)>CW-28 for t in lines):raise RuntimeError(lines)
    hh=20+len(lines)*13
    rect(L,y-hh,CW,hh,'#203C35')
    for i,t in enumerate(lines):txt(L+12,y-16-i*13,t,'Mono',size,'#FBF7E8')
    y-=hh+11
verified=[]
def end(refs=()):
    if num!=1:
        if y<88:raise RuntimeError(f'Overflow p {num} y={y}')
        rule(L,72,R)
        x=L
        if refs:
            txt(x,56,'SOURCE', 'SansB',7.6,muted); x+=42
            for label,link in refs:
                txt(x,56,label,'Sans',8.3,green);ww=pdfmetrics.stringWidth(label,'Sans',8.3)
                if x+ww>R:raise RuntimeError('Verwijzingen te breed')
                c.linkURL(link,(x,53,x+ww,66),relative=0,thickness=0)
                x+=ww+16
        txt(L,30,'Contents', 'SansB',8,green);jump(L,26,60,18,2)
        right(R,30,f'{num:02} / {N:02}', 'SansB',8,green)
        verified.append((num,round(y)))
    c.showPage()
def gl(label,path):return (label,gh(path))
