from layout import *
import layout as doc
from decimal import Decimal
start(1,'')
rect(0,0,W,H,'#123C32')
rect(0,H-10,W,10,gold)
txt(L,H-60,'TICKERTWISTER  /  FINANCIAL RESEARCH STUDIO','SansB',10.5,'#E9CC91')
im=Image.open(REPO/'web/app-icon.png').convert('RGBA')
c.drawImage(ImageReader(im),L,H-174,77,77,mask='auto')
txt(L,H-230,'Tickertwister Desktop','Serif',36,'#FFFFFF')
txt(L,H-288,'Technische fiche','Serif',42,'#F0CB85')
for idx,s in enumerate(['Van ingevoerde ticker tot onderbouwd antwoord','op een vraag van een ontwikkelaar.']):
    txt(L,H-337-idx*24,s,'Sans',15,'#E2EDE4')
rule(L,H-393,R,'#547568')
txt(L,H-429,'REFERENTIE-UITGAVE','SansB',9,'#DEBE7F')
txt(L,H-458,'v1.3.0  ·  build 39  ·  Apple Silicon','SansB',15,'#FFFFFF')
txt(L,H-483,'Waarderingsregels, brongegevens en diagnose voor deze uitgave.','Sans',10.6,'#DCE8DE')
for i,(name,pgno) in enumerate([('Van ticker naar rapport',4),('Bèta en waardering van KBC.BR',12),('Een onvolledig Yahoo-antwoord',13),('Werken vanuit de supportmail',17)]):
    yy=H-550-i*35
    txt(L,yy,name,'Sans',12.3,'#FFFFFF');right(R,yy,f'{pgno:02}  ›','SansB',11,'#E9CC91')
    rule(L,yy-9,R,'#426B5C');jump(L,yy-8,CW,26,pgno)
txt(L,43,'Nederlandstalige supportreferentie  ·  8 december 2026','Sans',9,'#DCE8DE')
end()
start(2,'Leeswijzer','Begin bij de vraag van de gebruiker. Klik op een onderwerp of gebruik de bladwijzers in je pdf-lezer.')
for i in range(3,N+1):
    yy=doc.y
    txt(L,yy-13,f'{i:02}','SansB',10,green)
    txt(L+32,yy-13,pages[i-1][0],'SansB',10.4)
    right(R,yy-13,pages[i-1][1],size=8.65,color=muted)
    rule(L,yy-16.5,R);jump(L,yy-16.5,CW,16.5,i);doc.y-=15.9
head('Hoe lees je de bewijskracht?')
para('De voetregels verwijzen naar de openbare repository. Neem het bronarchief uit deze build voor de exacte implementatie. Pagina’s 20–30 behandelen de waardering. Pagina’s 31–32 behandelen het dossier en de financiële ratio’s.')
end([gl('Bronarchief van de release','README.md'),gl('Rekenmethode','docs/ANALYSIS.md')])
start(3,'01  /  Uitvoering','Drie talen hebben elk een eigen taak. Het venster, de gegevenstabel en het waarderingsscherm worden op dezelfde Mac uitgevoerd.')
table(['Laag','Onderdelen in v1.3.0','Verantwoordelijkheid'],[
('macOS · Swift','AppKit, WebKit, PDFKit. Sources/main.swift en CompanyTools.swift.','Venster, menu’s, bestandskiezers, toetsing van aanvragen, starten van de rekenhulp, sleutelhanger, netwerk voor grafiek en AI, printdialoog.'),
('Interface · JavaScript','React en React DOM 19.2.6, JSX en .mjs in web/. De lokale bundel wordt in WKWebView geladen.','Invoer, lijsten, dossierbediening, persoonlijke scoreweging, DCF, Gordon Growth, vergelijking, weergave en rapportopmaak.'),
('Financiële hulp · Python','CPython 3.14.10, yfinance 1.8.0, pandas 3.1.0, NumPy 2.5.4, curl_cffi 0.17.0.','Ophalen van financiële gegevens, tabellen op datum uitlijnen, 44 criteria uitvoeren, ratio’s en herkomst naar JSON omzetten.'),
('Bouwen','Node.js ≥22, esbuild 0.28.2, PyInstaller 6.22.3 en de Swift-compiler.','esbuild bundelt React. PyInstaller verpakt de Python-omgeving. De release bevat zowel webbestanden als de uitvoerbare YahooEngine.')
],[.19,.36,.45])
head('Waar zit Java in dit verhaal?')
para('De schermcode is <b>JavaScript</b>. De Desktop-app vereist geen Java Virtual Machine, afzonderlijke Node-server of lokaal geïnstalleerde Python. Java-regels in een log van Apples Transporter horen bij het uploadprogramma. De financiële analyse draait in het meegeleverde Python-proces.')
call('SNEL HERKENNEN','Een probleem vóór het verschijnen van het venster onderzoek je bij de Mac-app of het installatiepakket. Een draaiend venster met onvolledige financiële tabellen brengt je eerst bij de Python-invoer. Een fout in een koersgrafiek leidt naar de afzonderlijke Swift-code.')
head('Leesrichting van één analyse')
top=doc.y
for k,(name,line2) in enumerate([('React','ticker kiezen'),('Swift','proces starten'),('Python','Yahoo bevragen'),('React','JSON waarderen')]):
    x=L+k*(CW/4)
    rect(x,top-40,CW/4-13,40,'#E4EEE7')
    txt(x+7,top-15,name,'SansB',10.5,green);txt(x+7,top-29,line2,'Sans',9)
    if k<3:txt(x+CW/4-11,top-24,'›','SansB',14,green)
doc.y-=53
end([gl('Native app','Sources/main.swift'),gl('Webpakket','package.json'),gl('Python-versies','requirements-engine.txt'),gl('Bouwscript','scripts/build.sh')])
start(4,'02  /  Aanroepvolgorde','Dezelfde analysefunctie verwerkt één ticker en elk afzonderlijk symbool uit een lijst.')
table(['Stap','Invoer → verwerking → resultaat'],[
('1  Invoer','De interface verwijdert spaties aan de randen, zet de ticker in hoofdletters en controleert het patroon. De eerste positie is een letter, cijfer of ^. Daarna zijn ook punt, koppelteken en = toegestaan. Maximum 20 tekens. Voorbeelden zijn KBC.BR, BRK-A en ^TNX. Het compacte veld wordt leeg na een geslaagde opvraging. Bij een fout blijft het symbool staan voor correctie.'),
('2  Berichtenbrug','loadAnalysis() voegt gelijktijdige identieke aanvragen samen. nativeCall() geeft de actie analyse, de ticker en een aanvraag-ID door aan Swift. Dat ID koppelt het latere antwoord aan het juiste vensterverzoek.'),
('3  Uitvoering','Swift controleert de lokale hoofdweergave en het symbool. Het start één YahooEngine-proces met de ticker als argument. Maximaal twee hulpprocessen mogen tegelijk draaien. Swift geeft de plaats van de lokale yfinance-cache mee.'),
('4  Python','MarketData opent de ticker. FinAnalysis berekent de oorspronkelijke score. convert() maakt het rapport. Daarna volgen kwartaalgegevens, valuta-informatie, waarderingsinvoer en de toepasselijke tienjaarsrente.'),
('5  Terug naar de app','De hulp schrijft één JSON-resultaat naar standaarduitvoer. De Mac-app leest dit en koppelt het terug naar React. De interface toont de brondata en berekent de gekozen waardering en persoonlijke score lokaal.')
],[.205,.795])
head('Lijst, annuleren en tijdslimieten')
para('Een tekstlijst wordt gesplitst op witruimte, komma of puntkomma. Dubbele symbolen verdwijnen, de volgorde blijft behouden. De lijst werkt één ticker tegelijk af. Stoppen geldt na de lopende ticker. Een mislukking krijgt een eigen resultaat. Zo kan een gebruiker alleen de mislukte tickers opnieuw proberen.')
para('Swift beëindigt een nog lopende engine na 150 seconden. De interface wacht voor analyse maximaal 165 seconden. Swift verwacht minder dan 5.000.000 bytes JSON. De normale app bewaart de diagnostische standaardfoutuitvoer van de engine niet. Een generieke melding bewijst dus geen specifieke HTTP-status.')
head('Een analyse lezen')
para('Ververs het geopende bedrijf in Analyse. Bovenaan het groene kader staat de waarderingsvlag direct links van de ticker. De ticker staat uiterst rechts (p. 25). Koersverloop en Over het bedrijf staan tussen de vier kerncijfers en het standaard geopende waarderingskader. Open Bronnen en aannames onder het kader voor waarderingsinvoer en berekeningsformules. Klap 05, Scorecriteria open. De uitleg over de kwaliteitsscore staat daar boven de criteria.')
end([gl('Invoer','web/data.mjs'),gl('Lijstbewerking','web/tickerBatch.mjs'),gl('Berichtenbrug','web/native.mjs'),gl('Procesbeheer','Sources/main.swift')])
start(5,'03  /  Yahoo Finance','Dit register beschrijft bibliotheekaanroepen in Desktop-build 39. Eén functie kan meerdere HTTP-verzoeken veroorzaken of reeds beschikbare gegevens hergebruiken.')
table(['Aanleiding','Oproep of bron','Antwoord en gebruik'],[
('Start van elke nieuwe analyse','yf.Ticker(symbool), daarna get_info()','Bedrijfsprofiel en koersvelden. yfinance combineert onder meer statistieken, bedrijfsprofiel en koersinformatie. Optionele aanvullende informatie kan een extra opvraag vereisen.'),
('Vervolgens, na elkaar','get_income_stmt(), get_balance_sheet(), get_cashflow()','Voor elk: freq=yearly, pretty=False. Tabellen met rapportposten op rijen en werkelijke boekjaareinden op kolommen. De app kan de andere staten gebruiken als één tabel ontbreekt.'),
('Berekening dividenden','get_dividends() voor de dividendscore waar nodig. De fiscale tabel kan de dagreeks hergebruiken.','De score onderzoekt afgesloten kalenderjaren. De jaarlijkse tabel sommeert afzonderlijke uitkeringen binnen het boekjaar. Alleen bij onvolledige dekking vraagt history() de benodigde boekjaren apart op.'),
('Kwartaalverrijking','Dezelfde drie get-methoden, freq=quarterly, pretty=False.','Drie parallelle opvragingen. Vergelijkbare kwartalen voeden de weergave. Werkelijke fiscale kwartaaldata helpen bij de WACC-berekening.'),
('Indien toepasselijk','Yahoo-valutahistoriek en referentierente per valuta.','Valutaomrekening en disconteringsvoet. Rente kan van een centrale bank, schatkist of FRED komen. Zie p. 8.'),
('Bij openen van de koersgrafiek','Swift URLSession vraagt een Yahoo-koersreeks voor de gekozen periode.','Een afzonderlijke netwerkroute. Bij periodeverandering volgt een eigen aanvraag. Dit pad draait buiten de Python-analyse.')
],[.205,.34,.455],9.15)
call('WAAROM LEVERT YAHOO SOMS MAAR EEN DEEL?','Een koersreeks, het bedrijfsprofiel en de jaarrekeningen zijn verschillende gegevensproducten. Bij de ene reeks kan Yahoo waarden teruggeven terwijl een andere aanvraag leeg blijft of wordt geweigerd. Bibliotheekversie, velddekking en tijdstip doen ertoe. De app bepaalt Yahoo’s toegang of publicatieschema niet.')
head('Hoe komt een Yahoo-antwoord terug?')
para('get_info() combineert o.a. financialData, defaultKeyStatistics, assetProfile en summaryDetail tot één woordenboek. De rekeningfuncties zetten tijdreeksen per post en afsluitdatum om in pandas-tabellen. Daarna valideert de app de cellen.')
end([gl('MarketData','engine/market_data.py'),gl('Omzetting','engine/engine.py'),gl('Kwartalen','engine/period_data.py'),gl('Koersgrafiek','Sources/CompanyTools.swift')])
start(6,'04  /  Gegevenscontract','Het Python-rapport gebruikt het schema yahoo39-v1. Alleen geldige, eindige numerieke waarden gaan als getal naar het scherm.')
table(['Gegeven in de bron','Rapportveld / betekenis'],[
('beta · sharesOutstanding', 'beta is de bronbèta. reportedShares bewaart het gerapporteerde aantal, valuationShares is het aantal voor de waardering. De correctie en het sterretje staan uitgelegd op p. 10.'),
('financialCurrency · currency','currency van de jaarrekening en quoteCurrency van de notering. Controleer beide bij een ADR of buitenlandse notering.'),
('currentPrice · regularMarketPrice','quote.price. De huidige prijs heeft voorrang. regularMarketTime geeft het koerstijdstip indien bruikbaar, anders gebruikt het rapport de ophaaltijd als tijdsaanduiding.'),
('TotalRevenue · NetIncome · DilutedEPS','years[].revenue, income en eps. Koppeling per staat én boekjaareinde. EPS is gerapporteerde verwaterde winst per aandeel.'),
('OperatingCashFlow · CapitalExpenditure','years[].cfo en capex. Het jaaroverzicht toont capex als positief uitgavenbedrag. FCF = CFO − capex. FCFE = FCF + nettolening indien beide bekend zijn.'),
('Gewone aandelen in de balans','Waarderingsreserve: OrdinarySharesNumber, of uitgegeven aandelen minus eigen aandelen als beide bruikbaar zijn. Aantal aandelen is eenheden, nooit miljoenen aandelen in dit veld.'),
('score · years · quarters · warnings','Score bevat punten, beschikbare maxima, dekking en criteria. years en quarters bevatten gedateerde rijen. warnings en periodWarnings helpen een gedeeltelijk rapport te verklaren.')
],[.38,.62],9.2)
head('Herkenbare uitsnede uit de KBC-meting')
code(['{ "symbol": "KBC.BR", "currency": "EUR", "quoteCurrency": "EUR",','  "beta": 0.684, "latestEnd": "2025-12-31" }'])
para('Dit is een selectie van velden. In JSON is 0.684 een getal met een punt. In het Nederlandstalige venster staat 0,684. Geldbedragen in het rapport zijn doorgaans basiseenheden. Een tabelkop “miljoen EUR” past zelf de schaal toe.')
para('Andere herkenningspunten: originalTables bewaart de oorspronkelijke tabellen, originalHistories de criteriumreeksen, waccAccounts de aansluitende rentelasten en belastingposten, valuationData de nettoschuld met balansdatum en riskFreeRates de gedateerde rente per valuta.')
end([gl('Veldnamen en eenheden','engine/engine.py'),gl('Waarderingsinvoer','engine/valuation_data.py'),gl('Bronaliassen','engine/tickertwister.py')])
start(7,'05  /  Tijd en dekking','Koersdatum, publicatieperiode, boekjaareinde en ophaaltijd beantwoorden verschillende vragen.')
head('Jaarcijfers uitlijnen op afsluitdatum')
para('De engine verenigt de einddatums uit de resultatenrekening, balans en kasstroomstaat. Een kolom zonder enig cijfer in alle drie valt weg. Voor de oorspronkelijke score kiest ze hoogstens vier recente einddatums. Een datum waarop één staat gevuld is kan dus meetellen met lege velden in de twee andere. Historische vergelijkingsweergaven kunnen een eigen venster hebben.')
para('Dubbele postnamen of dubbele datums binnen een tabel zijn dubbelzinnig. De adapter sluit de betrokken rijen of kolommen uit. Voor bekende alternatieve namen kiest de veldkoppeling de passende post uit de juiste staat. Een ontbrekend bedrag blijft leeg. Waar een ratio een positieve noemer vereist, blijft die ratio leeg bij nul of een negatieve noemer.')
head('Kwartaal en voortschrijdend jaar')
para('De kwartaalvergelijking bekijkt de laatste acht werkelijk aangeleverde resultaatdatums en vereist omzet. De einddatum moet binnen zeven dagen van een kalenderkwartaaleinde vallen voor het vergelijkingslabel. Een bedrijf met gebroken boekjaar kan daarom meer WACC-invoer hebben dan vergelijkbare kwartalen op het scherm.')
para('Voor WACC volgt de engine de echte balansdatum. Vier opeenvolgende resultaatkwartalen moeten 75 tot 105 dagen uit elkaar liggen en op die datum eindigen. Een volledig boekjaar op dezelfde afsluitdatum dekt dat twaalfmaandsvenster ook. Controleer bij een ontbrekende rente- of belastingpost eerst de aansluiting tussen de twee datums.')
table(['Drie dividendbegrippen','Bron en periode'],[
('Dividendscore','Kasuitkering op de kasstroomstaat plus, indien beschikbaar, de ontwikkeling per aandeel over vier afgesloten kalenderjaren.'),
('Historisch dividend per aandeel','Uitkeringen met ex-dividenddatum ná de vorige en t/m de huidige boekjaarafsluiting. De tabel controleert de valuta, geldige bedragen en historiek tot binnen zeven dagen van beide grenzen.'),
('Startbedrag Gordon Growth','De recente trailingAnnualDividendRate uit het profiel, onder de toepasselijke valutacontrole. Zonder profielbedrag kan het laatste fiscale DPS beschikbaar zijn.')
],[.36,.64],9.1)
end([gl('Perioden','engine/period_data.py'),gl('Dividendscore','engine/tickertwister.py'),gl('Fiscale dividendtabel','engine/engine.py')])
start(8,'06  /  Vergelijkbaarheid','De onderneming kan in een andere munt rapporteren dan de beurs waarop het gekozen effect noteert.')
head('Van modelprijs naar beursprijs')
para('Het model rekent in de jaarrekeningvaluta. Voor een vergelijking controleert de app de noteringsvaluta en de eenheid van het effect. Bij verschillende valuta vraagt de engine zo nodig een Yahoo-valutapaar op uit een venster van vijf dagen. Ook een koers in pence moet naar de relevante hoofdeenheid worden herleid.')
para('Bij buitenlandse certificaten kan één genoteerd certificaat meerdere gewone aandelen vertegenwoordigen. De release heeft voor SONY een expliciete koppeling van 1 op 1. Wanneer de app de verhouding niet kan vaststellen, kunnen modelwaarde en beurskoers elk zichtbaar zijn terwijl de veiligheidsmarge leeg blijft.')
table(['Valuta kasstroom','Tienjaarsreferentie in de app'],[
('USD', 'De Amerikaanse Treasury-jaartabel levert de 10Y-rente. Vóór de middag in New York geldt de vorige weekdagslotstand als actueel. Bij een trage of achterlopende Treasury-bron volgt FRED DGS10. Yahoo ^TNX is een reservebron.'),
('EUR · GBP · CHF','Duitse Bund via de Bundesbank, Britse gilt via de Bank of England en Zwitserse staatsobligatie via de Swiss National Bank.'),
('JPY · CAD','Japanse staatsrente via het Japanse ministerie van Financiën en de Canadese benchmark via de Bank of Canada.'),
('SEK · NOK · DKK', 'Eigen tienjaarsrente per munt via Sveriges Riksbank. Bij een ontbrekende toepasselijke rente blijft de automatische CAPM leeg.')
],[.29,.71])
head('Welke balans voedt de nettoschuld?')
para('De app zoekt de meest recente volledige balans uit jaar- en kwartaalgegevens, ook bij gebroken boekjaren. Nettoschuld is schuld inclusief leases min geldmiddelen, beide op dezelfde balansdatum. Voor vergelijking met de koers telt alleen een valutakoers op of vóór de analysedatum.')
head('Wat doet de cache?')
para('Een recente rentecontrole kan ongeveer 15 minuten worden hergebruikt. Bij bronstoring kan een bewaarde waarneming worden teruggevonden. Het model toetst nog steeds de eigen valuta en de observatiedatum: een rente van 0 tot 7 dagen vóór of op de analysedatum kan meetellen. Een oud dossier behoudt zijn eigen peildatum. De yfinance-cache op schijf dient onder meer voor bibliotheekmetadata. Ze is geen garantie op een actueel of volledig onderzoeksrapport.')
end([gl('Valuta','engine/currency_data.py'),gl('Rente per munt','engine/sovereign_rates.py'),gl('Geldigheidscontrole','web/riskFree.mjs'),gl('Koers en ADR','web/currency.mjs')])
start(9,'07  /  Reproductie van de score','De Python-regels bepalen het oorspronkelijke onderzoeksresultaat. De gebruiker kan in de interface daarna zijn eigen weging toepassen.')
head('Van bronregel naar punten')
para('FinAnalysis roept de oorspronkelijke regels aan op tabellen die eerst op boekjaareinde zijn uitgelijnd. Een criterium kan vaste punten, trendpunten of een gedeeltelijke bijdrage hebben. Bij ontbrekende gegevens of een ongeldige berekening draait de controle de punten en het maximum van de mislukte regel terug. Daarom verschilt het totaal aantal haalbare punten per dossier.')
code(['score = 100 × behaalde beschikbare punten / beschikbare maxima','dekking = aantal beschikbare criteria / 44'])
para('KBC.BR in de meting op p. 12 had 19,5 punten uit een beschikbaar maximum van 57,5. De deling geeft 33,913… en de app toont 34/100. De dekking was 17/39. Bij twee bedrijven met dezelfde score maar uiteenlopende dekking steunt het oordeel op een verschillend deel van de vragenlijst.')
head('Drie controles die je zelf kunt narekenen')
table(['Post','Berekening','Wat kan ontbreken?'],[
('Quick ratio','(kas + kortetermijnbeleggingen + vorderingen) / kortlopende verplichtingen.','Eén ontbrekende tellerpost of een niet-positieve noemer maakt deze verhouding onbruikbaar.'),
('Cash conversion cycle','Voorraaddagen + debiteurendagen − crediteurendagen. De componenten gebruiken omzet of kostprijs en 365 dagen.','Bij een financiële instelling kan vooral de voorraadcomponent inhoudelijk of cijfermatig ontbreken.'),
('Historische FCF-groei','CAGR uit positieve begin- en eindwaarde. Tijd = werkelijke dagen / 365,25. Voor deze groeiregel geldt volledig bij ≥20%, half bij positieve groei onder 20%.','Twee geldige periodes en positieve eindpunten zijn nodig. Een negatieve basis heeft hier geen gewone CAGR.')
],[.20,.47,.33],9)
head('Oorspronkelijk en persoonlijk')
para('De standaardfactor per criterium is 1. De interface kan de bijdrage met een persoonlijke factor van 0 tot 100 wegen. Een persoonlijke correctie kan op een beschikbaar, positief gewogen criterium met gemiste punten. Vraag bij een gemelde scoreafwijking naar de oorspronkelijke score, de persoonlijke score én de dekking. Alle 44 regels staan op p. 18.')
end([gl('Regels','engine/analysis_rules.py'),gl('Toepassing','engine/tickertwister.py'),gl('Persoonlijke weging','web/weights.mjs')])
start(10,'08  /  De zichtbare waardering','Python levert onderbouwde invoer. De interactieve waardering op het scherm wordt berekend in web/valuation.mjs.')
table(['Yahoo-activiteit', 'Basis voor de prognose en groeigrenzen'],[
('Banken', 'Binnen Financial Services geeft “Bank” in de industrie 65% van de recentste jaarwinst als startbasis. Groeiplafonds strikt / gematigd zijn 5% / 6%. De resterende 35% modelleert kapitaalretentie.'),
('Verzekeraars en financiële holdings', '100% van de sectorbasis. De groep omvat Insurance, Financial Conglomerates en Asset Management. Verzekeraars gebruiken de nettowinst. Een voorheen algemeen financieel gewaardeerde holding gebruikt nettowinst + afschrijvingen − investeringen. Groeiplafonds 6% / 8%.'),
('Credit Services', '100% van de operationele Owner Earnings (OE), zoals bij een niet-financieel bedrijf. Groeiplafonds strikt / gematigd zijn 10% / 12%. Voorbeelden zijn V, MA, PYPL en AXP bij deze Yahoo-classificatie.'),
('Overige bedrijven', 'Overige financiële bedrijven gebruiken nettowinst + afschrijvingen − totale investeringen. Operationele bedrijven gebruiken de OE-formule hieronder. Groeiplafonds 10% / 12%.'),
],[0.29, 0.71],9.2)
head('Operationele Owner Earnings en groei')
para('Jaarlijkse OE = nettowinst + afschrijvingen − min(|investeringen|, afschrijvingen) + het kasstroomeffect van werkkapitaal met oorspronkelijk teken. Bij operationele bedrijven en Credit Services activeert een extreme uitstroom de startberekening op p. 21–22. Anders geldt buiten de bankregel de bestaande regel voor drie opeenvolgende jaren als de laatste winstbasis meer dan 30% afwijkt van het driejaarsgemiddelde.')
para('Bij Credit Services telt de gemiddelde beschikbare groei van OE, nettowinst en omzet over dezelfde jaren. Ligt de OE-groei meer dan 10 procentpunten buiten de band van de andere twee, gebruik dan de nettowinstgroei. De groeivloer is −20%. AXP verstrekt ook krediet en houdt daarvoor kapitaal aan. Beoordeel de aannames daarom afzonderlijk.')
head('Aantal aandelen en beleggingsportefeuilles')
para('Wijkt beurswaarde / koers in vergelijkbare munteenheden meer dan 15% af van het gerapporteerde aantal, dan gebruikt het model het afgeronde aantal equivalente aandelen en toont het een *. Bij precies 15% blijft het brongetal gelden.')
para('De winst van verzekeraars en holdings kan ongerealiseerde koersresultaten bevatten (GAAP ASU 2016-01). Overtollige cash- en aandelenportefeuilles worden niet apart bijgeteld. Operationele winst kan als persoonlijke startwaarde dienen.')
end()
start(11,'09  /  Disconteringsvoet','Achterhaal eerst de sectorroute. Een gevulde modelwaarde bij een industrieel bedrijf bewijst op zichzelf niets over de beschikbaarheid van de bèta.')
head('Valuta, vestigingsland en bèta')
para('Re = Rf + modelbèta × landen-ERP. De valuta van de kasstroom bepaalt de tienjaarsreferentie. Elke EUR-kasstroom gebruikt de Duitse Bund. Een afzonderlijke berekening voor een andere noteringsmunt gebruikt de passende rente in die munt. Het vestigingsland in het Yahoo-profiel bepaalt de totale aandelenrisicopremie. Voeg geen tweede landenpremie toe.')
para('Het bijgeleverde bestand damodaran_erp_2026.json is gedateerd 5 januari 2026. Het bevat 5,01% voor België, 4,46% voor de VS en 4,23% voor onder meer Duitsland. Zonder overeenkomst geldt de vermelde terugvalwaarde van 5,00%. De tabel is offline beschikbaar en gebruikt procentpunten.')
para('Voor banken, verzekeraars en financiële holdings geldt max(Yahoo-bèta, 1,0). Een persoonlijke bèta heeft voorrang, ook onder 1,0. Zonder bronbèta of persoonlijke bèta blijft de automatische CAPM leeg. Een persoonlijke discontovoet is een afzonderlijke aanname.')
head('Projectie en kapitaalkosten')
para('Buffett / Munger · Standaard kiest het model strikte groei, eindejaarsdiscontering en 0% aandeleninkoop. Voor een ondernemingswaardering is de rente de hoogste van 6% en de tienjaarsstaatsrente in de kasstroomvaluta. Banken, verzekeraars en financiële holdings gebruiken hun kostenvoet van het eigen vermogen (Re). CFA / Academic · Voor een ondernemingswaardering geldt WACC, met Re als terugval. De directe aandelenroute gebruikt Re. Er geldt geen 6%-vloer. Kasstromen vallen standaard halverwege het jaar, de eindwaarde aan het einde van jaar tien.')
head('Gordon Growth en prijsvergelijking')
para('Gordon Growth per aandeel = huidig jaarlijks dividend per aandeel × (1 + eeuwige groei) / (r − eeuwige groei). De app vereist een positief dividend, een positieve discontovoet boven de eeuwige groei en een geldig aantal aandelen. Bij een kleine afstand tussen r en groei is de uitkomst zeer gevoelig voor afronding en aannames.')
para('Bij vergelijkbare valuta en aandelenbasis geldt veiligheidsmarge = 1 − beursprijs/modelwaarde en opwaarts potentieel = modelwaarde/beursprijs − 1. De twee percentages hebben dus een verschillende noemer.')
para('<b>Afkortingen.</b> Rf = risicovrije rente. Re = kosten van eigen vermogen. Rd = kosten van schuld. WACC = gewogen gemiddelde kapitaalkosten. DCF = de contante waarde van toekomstige kasstromen. TTM = de meest recente twaalf maanden.')
end([gl('Waardering','web/valuation.mjs'),gl('WACC-rekeningen','web/waccAccounts.mjs'),gl('Belastingreferenties','web/statutoryTax.mjs')])

start(12,'10  /  Gedateerd praktijkgeval','Meting op 30 november 2026 rond 04.29 uur Belgische tijd met de publieke Desktop-build 31. De waarden hieronder horen bij die opgeslagen waarneming.')
table(['Ticker','Yahoo-bèta','Re','DCF per aandeel','Dekking'],[
('AXP','1,077','10,321%','351,34 USD','21/39'),('KBC.BR','0,684','6,710%','316,82 EUR','17/39'),('BRK-A','0,571','7,791%','4.568.022,43 USD','20/39')
],[.15,.17,.17,.32,.19],10)
head('KBC van bron tot antwoord')
para('<b>1. Bron.</b> Het rapport noemt de sector Financial Services en de bedrijfstak Banks – Diversified. De jaarrekening en notering waren allebei in EUR. De engine las 0,684 uit het profielveld beta. Daarvoor gebruikte ze geen zelfgekozen aandelenindex of eigen regressie.')
para('<b>2. Peildatums.</b> Het laatste boekjaar sloot op 31 december 2025. De koers in dit rapport was € 111,15 met koerstijdstip 27 november 2026. De Duitse tienjaarsrente van 3,29% is eveneens waargenomen op 27 november. De gebruiker startte de analyse op 30 november.')
para('<b>3. Vergelijking.</b> Build 31 gaf 3,29% + 0,684 × 5% = 6,710%. Met dezelfde gedateerde Bund en dezelfde bronbèta rekent v1.1.1 voor deze Belgische bank 3,29% + 1,0 × 5,01% = <b>8,30%</b>. Bij een persoonlijke bèta van 0,684 wordt dit 6,71684%.')
para('<b>4. Controle bij afwijking.</b> Vergelijk dezelfde peildatum, bèta, rente, startwinst, groeivoet, eeuwige groei en aandelenbasis. AXP en BRK-A tonen waarom het profiel extra telt: het toenmalige Desktop-rapport gebruikte respectievelijk 670.552.018 en 480.476 aandelen. Een balansgetal of een andere aandelenklasse kan een ander bedrag per aandeel opleveren.')
call('AFGEBAKENDE VERGELIJKING MET MOBILE','Een aparte proef met Mobile-build 7 op een fysieke iPad mini kreeg voor KBC.BR als enige ticker geen sessietoken (429) en daarna geen geldig profiel (401, Invalid Crumb). Alle zes aanvragen voor jaar- en kwartaalstaten slaagden. Dit verklaart het ontbrekende invoerveld in die proef. Yahoo’s precieze reden voor het verschil tussen de twee clients is onbekend.')
end([gl('Bronveld bèta','engine/engine.py'),gl('Toepassing CAPM','web/valuation.mjs')])
start(13,'11  /  Diagnose van de gegevensbron','Neem de fout letterlijk. Een niet ingevuld veld, een geweigerde aanvraag en een rapport dat helemaal niet opent vragen om verschillende ondersteuning.')
table(['Wat zie je?','Wat kun je daaruit afleiden?','Wat controleer je?'],[
('Koers zichtbaar, bèta leeg','Grafiek en profiel hebben een eigen gegevensroute. Een geldig antwoord kan ook een profiel zonder numerieke beta bevatten.','Zijn andere profielvelden gevuld? Gaat het om een nieuwe analyse of een oud rapport? Is er werkelijk een HTTP-code vastgelegd?'),
('401 / Invalid Crumb in een technisch verslag','De dienst aanvaardde de sessie voor die specifieke profielaanvraag niet. Een crumb is een tijdelijk token dat de bibliotheek met sessiegegevens gebruikt.','Noteer dienst, fase en tijdstip. Yahoo gebruikt een eigen sessie. Noteer problemen met de AI-aanbieder en de API-sleutel afzonderlijk.'),
('429 bij een aanvraag','De dienst begrenst aanvragen. Een openbare koerspagina kan op hetzelfde ogenblik bereikbaar zijn.','Pauzeer en respecteer een meegedeelde wachttijd. Leg vast of één ticker of een lijst werd gebruikt. Yahoo publiceert hier geen individuele reden in de app.'),
('Jaarrekening ontbreekt','NO_ANNUAL_DATA is mogelijk wanneer het profiel er is maar bruikbare jaarlijkse kolommen ontbreken. Bij geheel lege bronresultaten volgt gewoonlijk YAHOO_UNAVAILABLE.','Controleer het beurssymbool, beurssuffix en type effect. Een fonds of recent genoteerd bedrijf kan beperkte jaargegevens hebben.'),
('PRICE_UNAVAILABLE','De afzonderlijke grafiekopvraging leverde geen bruikbare reeks. Ook een time-out, onverwacht formaat of lege reeks kan deze melding geven.','Noteer de periode. Vergelijk het koerstijdstip in het rapport met wat de grafiek toont.'),
('ENGINE_BUSY of ENGINE_UNAVAILABLE','De native app heeft al twee lopende engines of kan de meegeleverde hulp niet starten.','Noteer build, kanaal en wat al liep. Bij opstartproblemen controleer je het pakket op p. 16.')
],[.255,.385,.36],9.1)
para('Een HTTP 200 betekent dat een aanvraag technisch slaagde. Controleer daarna of de tabel, de juiste datum en het gevraagde veld aanwezig zijn. Omgekeerd bundelt de gewone Desktop-interface meerdere fouten in één melding. Leid daar geen specifieke Yahoo-status of wijziging in toegangsrechten uit af.')
para('Een verouderingsmarkering (stale) duidt op de leeftijd van de laatste jaarrekening: meer dan 550 dagen sinds het meest recente beschikbare boekjaareinde. Ook een zonet opgehaald rapport kan dus als verouderd gemarkeerd zijn.')
end([gl('Fouten per bronaanroep','engine/market_data.py'),gl('Eindfout','engine/engine.py'),('HTTP 429 · RFC 6585','https://www.rfc-editor.org/rfc/rfc6585#section-4')])
start(14,'12  /  Gegevens op de Mac','Een opgeslagen analyse, het onderzoeksdossier en een versleutelde overdracht zijn drie verschillende vormen van opslag.')
table(['Vorm','Inhoud en gedrag'],[
('Los .tickertwister-bestand','Leesbare JSON-momentopname met formaatversie, rapport, bewaardatum en instellingen. Openen gebruikt de opgeslagen cijfers. Een geopende koersgrafiek kan historie opvragen. De app tekent de tickerletters lokaal.'),
('Onderzoeksdossier','Lokale bedrijvenlijst, notities, these en opgeslagen analyses. De app ondersteunt tot 30 vermeldingen en kan maximaal vier bedrijven vergelijken. Meerdere items verwijderen of herstellen kan vóór één keer bewaren.'),
('Lokaal profiel','Onder de door macOS toegewezen Application Support-map bewaart de app profielen en dossiers. Een beschermd profiel gebruikt AES-256-GCM. Het wachtwoord beschermt een willekeurige sleutel via PBKDF2-HMAC-SHA256, 600.000 rondes. De profielindex bevat ook leesbare identificerende metadata.'),
('Overdracht .ttdossier','Selectie van onderzoek en desgewenst AI-archiefitems, onder een eigen exportwachtwoord van minstens 12 tekens. Overdracht gebruikt versleuteling en authenticiteitscontrole. Persoonlijke API-sleutels gaan niet mee.'),
('AI-archief','Afgeronde antwoorden hebben eigen bestanden bij het profiel of de lokale opslag. Een bedrijf uit het dossier verwijderen ruimt een afzonderlijk gearchiveerde analyse niet automatisch op.')
],[.27,.73],9.4)
head('Bewaarde bedrijven openen en verversen')
para('Sleep de scheiding naast de zijbalk om de breedte te wijzigen. Klik op de titel Mijn bedrijven om de lijst in of uit te klappen. Schrijf sterktes, zwaktes, kansen en bedreigingen in de SWOT-velden. Plan een herbeoordeling en bewaar het dossier zodat je de herinnering kunt opvolgen. Je AI-archief toont de nieuwste analyse eerst. Zoek op een herkenbare titel of ticker om oudere antwoorden terug te vinden.')
head('Wat kan support herstellen?')
para('Bij opslaan worden dossierwijzigingen atomair geschreven. De revisiecontrole beschermt twee geopende exemplaren tegen overschrijven. Bij een conflict blijft de getypte tekst in het venster. Een volledig mislukte verversing markeert het dossier niet als gewijzigd. Bewaar een versleutelde export als je het dossier naar een andere Mac overbrengt.')
para('Vraag welk bestandstype en welk profiel de gebruiker gebruikte. Voor een vergelijking tussen twee Macs zijn de bron, peildatum en aannames uit een geredigeerde momentopname meestal voldoende. Een eigen profielmap of de inhoud van de Sleutelhanger is voor die diagnose overbodig.')
end([gl('Profielopslag','Sources/ProfileStore.swift'),gl('Overdracht','Sources/DossierTransfer.swift'),gl('Rapportformaat','web/saved.mjs')])
start(15,'13  /  Optionele functies','De normale analyse start geen betaalde AI-aanvraag. De gebruiker kiest zelf welke bewerking hij uitvoert.')
table(['Actie', 'Gegevens en bestemming'],[
('AI-aanbieder kiezen', 'OpenAI is standaard voor bestaande profielen. Kies OpenAI, Google Gemini of Anthropic Claude en een ondersteund model. De aanbiederkeuze en sleutelbediening staan samen in Voorkeuren. Elke aanbieder heeft een eigen sleutel. De toetsenbordfocus heeft een eigen markering, ook zonder de vroegere gele klikrand. Een beschermd profiel kan sleutels afzonderlijk bewaren in de macOS-sleutelhanger.'),
('Analyse bevestigen', 'Bekijk voor één tot vier bedrijven de gekozen aanbieder, het model en de exacte financiële invoer. De Mac stuurt scores, criteria, ratio’s en historie rechtstreeks via HTTPS naar deze dienst. Persoonlijke notities en waarderingsdoelen blijven buiten de aanvraag.'),
('Bericht per aanbieder', 'OpenAI gebruikt Responses met store=false, Gemini gebruikt generateContent en Claude gebruikt Messages. Elke adapter vraagt gestructureerde JSON op. De app controleert of alle zeven benoemde onderdelen tekst bevatten.'),
('Archiveren en vertalen', 'Het archief bewaart aanbieder, model, invoer, taal en antwoord. Controleer voor een vertaling de bestemming en bevestig een afzonderlijke betaalde aanvraag. De voorvertoning toont de zeven onderdelen, de doeltaal en bij nieuwe rapporten per bedrijf de ticker, statuscode en SWOT. De vertaling blijft gekoppeld aan het origineel.'),
('Bedrijfsinformatie', 'Apple Translation vertaalt bedrijfsomschrijvingen op ondersteunde Macs met macOS 15+ en kan een taalpakket downloaden. Bedrijven krijgen lokale tickerletters. Apple Aandelen openen is een aparte gebruikersactie.'),
('Afdruk en export','Het compacte bedrijfsrapport bevat beide modelwaarden met eigen vlaggen, historische grafieken, je SWOT, notities, besluit en onderzoeksstatus. Een nieuw AI-antwoord staat vooraf aangevinkt.'),
],[0.25, 0.75],9.2)
para('Een nieuw antwoord bevat naast zeven tekstdelen voor elk bedrijf een status en SWOT. Oudere archiefstukken behouden hun inhoud. Persoonlijke notities, SWOT, besluiten en dossierstatus blijven op de Mac.')
call('ALS EEN AI-AANVRAAG MISLUKT', 'Noteer aanbieder, model en melding. Een geweigerde sleutel, ontbrekende modeltoegang, opgebruikt tegoed of tijdelijke limiet vragen elk een andere actie. Na een time-out volgt geen automatische betaalde herhaling. Houd sleutels uit de supportmail.')
end([gl('AI-berichten en toestemmingsstap','web/aic.mjs'),gl('Native AI-client','Sources/main.swift'),gl('Apple Translation','Sources/CompanyTools.swift')])
start(16,'14  /  Versies en prestaties','Noteer het buildnummer en het installatiekanaal wanneer je waarderingen of responstijden vergelijkt.')
table(['Build','Wat veranderde er?'],[
('31 / 32 · v1.1.0','31 was de genotariseerde GitHub-uitgave. 32 was verpakt voor Apple’s winkelkanaal. De financiële engine en vastgelegde Python-bibliotheken waren dezelfde.'),
('33–34 · v1.1.1','Rente volgens valuta en ERP volgens land, meervoudige aandelenklassen, kasstromen per sector, gelijktijdige opslag, lokale tickerletters en drie AI-aanbieders.'),
('35','Kruiscontrole van werkkapitaal en vrije kasstroom, waarderingsvlag en aangepaste bediening van onderzoeksdossier, AI-voorkeuren en navigatie.'),
('36 / 37','Mijn bedrijven is inklapbaar in de zijbalk. Het rapport toont historische, begrensde en toegepaste groei. De engine leest de actuele Treasury-jaartabel en hergebruikt de dividendreeks bij volledige dekking. Build 37 voegt de twee lenzen, REITs, 44 gewogen criteria en het bedrijfsrapport toe.')],[.26,.74],9.5)
head('Visa van muisklik tot zichtbare modelwaarde')
para('Een Mac-proef op 2 december 2026 gebruikte de verpakte engines, dezelfde interface en per meting een lege gegevenscache. Build 35 deed er 9,05 en 9,39 seconden over. De nieuwe engine had bij de eerste start 20,96 seconden nodig, inclusief lokale macOS-controles. De tweede meting duurde 3,78 seconden. Dit zijn afzonderlijke waarnemingen.')
para('De officiële Amerikaanse tienjaarsrente voor 1 december was 5,060%. Het ophalen van de jaartabel duurde 0,41 seconde. De tweede raadpleging hergebruikte de bewaarde rente. De vorige engine koos Yahoo ^TNX met 5,054%. Bij dezelfde bedrijfsgegevens ging de strikte modelwaarde van Visa van USD 345,11 naar USD 344,74 per aandeel.')
end([gl('Referentierente','engine/valuation_data.py'),gl('Fiscale dividenden','engine/engine.py'),gl('Directe verspreiding','docs/NOTARIZATION.md')])
start(17,'15  /  Praktische support','Een goed ticket beschrijft de kleinste handeling waarmee de vraag zichtbaar wordt, liefst met één concrete ticker.')
head('Minimale gegevens om gericht te antwoorden')
para('Vraag om versie én buildnummer, macOS-versie, installatiekanaal, ticker inclusief beurssuffix, lokale datum/tijd en tijdzone. Noteer welke actie plaatsvond: nieuw analyseren, verversen, opgeslagen rapport openen, grafiek openen of AI starten. Laat de gebruiker de letterlijke fouttekst en zichtbare dekking doorgeven.')
para('Bij een waarderingsvraag horen ook sectorroute, valuta van koers en jaarrekening, bèta en herkomst, gedateerde referentierente, aandelenbasis en persoonlijke invoer. Een uitsnede van “Bronnen en aannames” helpt doorgaans meer dan het volledige dossier. Laat privénotities en sleutels buiten de e-mail.')
table(['Vraag uit de inbox','Antwoord en eerste controle'],[
('“Waarom verandert de modelwaarde van Visa?”', 'Met dezelfde brongegevens van 2 december 2026 geeft build 34 USD 56,18 per aandeel en build 35 USD 345,11. De startkasstroom wijzigt van USD 3,645 naar 20,776 miljard. Pagina 22 volgt de jaarrekeningen, de 60%-vergelijking en de uitkomst van de tienjaarsprojectie.'),
('“KBC heeft een koers. Waarom is de modelwaarde leeg?”','De grafiek kan zonder volledig bedrijfsprofiel werken. Controleer eerst bèta én passende tienjaarsrente, daarna startwinst en aandelen. Leg vast of de velden uit Yahoo of persoonlijke invoer komen. Zie p. 11–13.'),
('“Mijn score is veranderd na verversen.”','Vergelijk latestEnd, fetchedAt, dekking en persoonlijke gewichten. Een nieuw boekjaar, herzien cijfer, ontbrekend criterium of andere weging kan de teller én de noemer wijzigen. Zie p. 7 en 9.'),
('“Het duurt tien seconden. Is de app vastgelopen?”','Bepaal of de gebruiker op één analyse, een lijst, een grafiek of AI wacht. Noteer een afzonderlijke tijdmeting met build en ticker. Eén eerdere FRED-time-out is geen diagnose voor alle tickers. Zie p. 4 en 16.'),
('“Waarom zijn mijn huidige en opgeslagen cijfers verschillend?”','Vergelijk eerst het moment van ophalen. Het dossier bewaart de toenmalige gegevens en aannames. Een nieuwe analyse kan recentere cijfers, aandelen of rente krijgen. Zie p. 6–8 en 14.'),
('“Mijn API-sleutel werkt. Waarom lukt Yahoo niet?”','De gekozen AI-aanbieder en Yahoo gebruiken aparte toegangsgegevens. Vraag bij welke actie de fout optreedt en controleer het bronlabel. Zie p. 13 en 15.')
],[.33,.67],9.4)
end([('Nederlandstalige support','https://support.tickertwister.com/support/'),('Privacybeleid','https://support.tickertwister.com/privacy/'),gl('Methodiek','docs/ANALYSIS.md')])
start(18,'Bijlage A  /  Index','De Nederlandse omschrijvingen geven de betekenis. De methodenamen rechts volgen de volgorde van de gepubliceerde referentielijst.')
import subprocess
method = json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {scoreMethods} from './web/original-methods.mjs'; console.log(JSON.stringify(scoreMethods));"],cwd=REPO,text=True))
names=['Koers / boekwaarde','Koers / winst (TTM)','Koers-winst / groei (PEG)','Ondernemingswaarde / EBITDA','Rendement op eigen vermogen','Rendement op netto materiële activa','Rendement op activa','Voorraaddagen','Voorraadrotatie','Dagen handelsvorderingen','Omloopsnelheid vorderingen','Dagen handelsschulden','Omloopsnelheid handelsschulden','Kasconversiecyclus','Brutowinstmarge','Nettowinstmarge','Ingehouden winst','Winst voor gewone aandeelhouders','Verwaterde winst per aandeel','Verkoop- en beheerskosten / brutowinst','Onderzoek en ontwikkeling / brutowinst','Kapitaaluitgaven / nettowinst','Afschrijvingen / brutowinst','Rentelasten / bedrijfswinst','Vorderingen / omzet','Current ratio','Quick ratio','Kasbuffer in maanden bedrijfskosten','Schuld / eigen vermogen','Totaal verplichtingen / eigen vermogen','Netto aangetrokken leningen','Vrije kasstroom (FCF)','Groei van FCF','Vrije kasstroom voor de onderneming','Groei van FCFF','Vrije kasstroom voor aandeelhouders','Groei van FCFE','Inkoop eigen aandelen','Uitgekeerde dividenden']
names.extend(['Voorraad / omzet per jaar','Winstretentie bij positieve winst','Inkoop gedekt door operationele kasstroom','Dividend gedekt door operationele kasstroom','Dividend per aandeel over opeenvolgende jaren'])
assert len(method)==len(names)==44
hrow=12.1
for i,(nl,key) in enumerate(zip(names,method),1):
    top=doc.y
    if i%2:rect(L,top-hrow,CW,hrow,'#EAF0EB')
    txt(L+6,top-9.2,f'{i:02}','SansB',8.4,green);txt(L+29,top-9.2,nl,'Sans',8.9)
    txt(L+267,top-9.2,key,'Mono',8.0)
    doc.y-=hrow
doc.y-=9
end([gl('Volledige methodenlijst','web/original-methods.mjs'),gl('Regelcode','engine/analysis_rules.py'),gl('Criteria op het scherm','web/criterionEvidence.mjs')])
start(19,'Bijlage B  /  Naslag','Controleer de waardering met de bronnen en testen van dezelfde editie.')
head('De broncode van deze uitgave')
para('Open Contents/Resources/Source/Tickertwister-source.zip in het app-pakket. Het archief bevat web/valuationSector.mjs en web/valuation.mjs voor de sectorregels, engine/data/damodaran_erp_2026.json voor de ERP en Sources/AIProvider.swift voor aanvragen en antwoordcontrole per AI-aanbieder. De links verwijzen naar de actuele publieke repository. Het archief in de app bevat de broncode van de geïnstalleerde editie.')
head('Herhaalbare controles')
para('Test de grens van 15% voor aandelen. Gebruik bij KBC.BR de Duitse Bund en Belgische ERP. Vergelijk voor bank, verzekeraar, Credit Services en operationeel bedrijf de gerapporteerde, toegepaste en persoonlijke bèta. Controleer Herstel beginwaarden.')
code(['node --test tests/*.test.mjs','python -m pytest engine tests','node scripts/check-locales.mjs'])
head('Een waardering volgen in de broncode')
para('Begin bij de modelcode damodaran-sector-v6, de sector en het ophaaltijdstip van de analyse. Pagina’s 20–21 volgen de jaarrekening tot de startwinst. Pagina 22 toont de drie jaarlijkse kasstroomwaarnemingen van Visa en de toenmalige build 35-waarde van USD 345,11 per aandeel.')
para('Bij een afwijkende uitkomst vergelijk je de boekjaardatums, het gerapporteerde en gemiddelde werkkapitaaleffect, de operationele kasstroom en de investeringsuitgaven. Controleer vervolgens de groei, discontovaluta, aandelenbasis en persoonlijke aannames op pagina’s 23–26.')
head('Documentatie van de gegevensleveranciers')
def ext(label,url):
    a,h=pg('<link href="'+url+'" color="#155D4B"><u>'+label+'</u></link>',CW,10.2,14)
    paint(a,h,L,doc.y);doc.y-=h+4
ext('yfinance · Ticker en ondersteunde methoden','https://ranaroussi.github.io/yfinance/reference/api/yfinance.Ticker.html')
ext('yfinance · Bron van de gebruikte bibliotheekversie 1.8.0','https://github.com/ranaroussi/yfinance/tree/1.8.0')
ext('Yahoo Finance · Gegevensleveranciers en informatie over marktdata','https://help.yahoo.com/kb/SLN2310.html')
end([gl('Bouwinstructies','docs/BUILDING.md'),gl('Yahoo-adaptervalidatie','docs/YFINANCE-1.8.0.md'),gl('Financiële methodiek','docs/ANALYSIS.md')])
from valuation_appendix import render
render()
import sys
sys.path.insert(0,str(REPO/'scripts/technical-reference'))
from edition37 import add_pages
add_pages(doc,'nl')
from research_reference import render as research_reference
research_reference(doc, 'nl')
c.save()
print('Pagina’s en verticale ondergrens:',verified)
