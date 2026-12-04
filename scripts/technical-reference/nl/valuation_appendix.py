"""Waarderingsbijlage voor build 36. Datums, valuta en eenheden uit het bewaarde rapport."""
from layout import start, head, para, call, table, end


def render():
    start(20, 'Waardering  /  1 van 7', 'Bepaal eerst de winstbasis en wie de geprojecteerde kasstroom ontvangt. De bedrijfsactiviteit in het bewaarde rapport bepaalt beide.')
    table(['Bedrijfsindeling', 'Startwaarde Owner Earnings (OE)', 'DCF en groeiplafond¹'], [
        ('Operationeel bedrijf', 'Nettowinst + afschrijvingen − onderhoudsinvesteringen + het werkkapitaaleffect met zijn oorspronkelijk teken.', 'Ondernemingswaarde. Twee lenzen. 10% / 12%.'),
        ('Credit Services', '100% van dezelfde operationele formule. Voorbeelden bij deze branchecode zijn V, MA, PYPL en AXP.', 'Ondernemingswaarde. Twee lenzen. 10% / 12%.'),
        ('Bank', '65% van de recentste beschikbare jaarwinst. De overige 35% vertegenwoordigt de kapitaalbehoefte.', 'Eigen vermogen. Rendementseis eigen vermogen. 5% / 6%.'),
        ('Verzekeraar of financiële holding', '100% van de nettowinst voor een verzekeraar. Een holding die eerst als overig financieel bedrijf gold, behoudt nettowinst + afschrijvingen − volledige |CapEx|.', 'Eigen vermogen. Rendementseis eigen vermogen. 6% / 8%.'),
        ('Overig financieel bedrijf', 'Nettowinst + afschrijvingen − volledige |CapEx|. Geen werkkapitaalcomponent.', 'Ondernemingswaarde. Twee lenzen. 10% / 12%.'),
        ('REIT', 'Winst + afschrijvingen − onderhoud. Neem eerst CapEx, dan vastgoedinvesteringen, begrensd op 50% van positieve afschrijvingen. Ontbreken beide, schat dan 35% van de positieve afschrijvingen. Zie p. 30.', 'Ondernemingsroute. 4% / 6%.'),
    ], [.23,.47,.30], 9.1)
    para('¹ Strikt / gematigd. Het brancheveld onderscheidt banken, Credit Services en verzekeringen/holdings. Financial Conglomerates en Asset Management volgen de verzekeringsroute binnen de financiële sector.')
    head('Onderhoud en werkkapitaal')
    para('Onderhoud = min(|CapEx|, D&amp;A). Een werkkapitaaluitstroom verlaagt OE. Ontbrekende winst of negatieve D&amp;A verhindert een operationele OE. Een ontbrekende correctie kan als nulaanname worden getoond. De broncel blijft leeg.')
    call('Nader onderzoek', 'American Express heeft ook kredietrisico. Bij verzekeraars en holdings kunnen ongerealiseerde winsten de nettowinst vertekenen. De DCF telt hun kas of beleggingsportefeuille niet apart op.')
    end()

    start(21, 'Waardering  /  2 van 7', 'Deze beslissing geldt voor de operationele winstbasis, inclusief Credit Services. Alleen de startwaarde van de prognose wijzigt. De gerapporteerde jaarcijfers behouden hun bronwaarden.')
    table(['Toets in volgorde', 'Uitkomst'], [
        ('1 · Is het laatste jaar bruikbaar?', 'Vereist zijn een positieve nettowinst, een gekend werkkapitaaleffect (WC) en een berekenbare OE voor dat jaar. Grens T = −25% × recentste nettowinst. Bij WC ≥ T of ontbrekende invoer geldt de gewone startregel hieronder.'),
        ('2 · Vervang het laatste effect door het gemiddelde', 'Bij WC &lt; T neemt de app het gemiddelde van de waargenomen effecten in de laatste drie boekjaarrijen, inclusief de laatste. Eén tot drie waarden kunnen meetellen. Aangepaste OE = laatste ruwe OE − laatste ruwe WC + gemiddelde WC.'),
        ('3 · Controleer de directe vrije kasstroom', 'Per jaar is directe FCF = operationele kasstroom (OCF) − |investeringsuitgaven|. Beide broncijfers moeten bekend zijn. De extra toets vereist gemiddelde WC &lt; T, laatste directe FCF &gt; 0 én aangepaste OE &lt; 60% × laatste directe FCF.'),
        ('4 · Kies de startwaarde', 'Neem de gemiddelde directe FCF als alle extra toetsen slagen én de laatste drie opeenvolgende volledige boekjaren geldige OCF/CapEx-paren hebben, met 330–400 dagen tussen hun einddatums. Behoud anders de aangepaste OE met het gemiddelde WC. Ook bij exact 60% of een WC-gemiddelde gelijk aan T blijft die schatting gelden.'),
    ], [.28,.72], 9.3)
    head('Gewone startregel zonder werkkapitaalaanpassing')
    para('Buiten de banksector vertrekt het model van de laatste jaarlijkse OE. Bij drie geldige opeenvolgende jaarwaarden (330–400 dagen tussen de einddatums) kiest het hun rekenkundig gemiddelde als |laatste − gemiddelde| groter is dan 30% van |gemiddelde|. Bij precies 30% blijft de laatste waarde staan. Een bank gebruikt 65% van haar recentste beschikbare jaarwinst.')
    call('Eén aanpassing van de prognose', 'Na stap 2 vervalt de 30%-middeling van de totale OE. Een aanhoudende uitstroom bewijst geen eenmalige gebeurtenis. Wanneer de kasstroomgegevens de overstap niet staven, blijft het gemiddelde zijn teken behouden. Een niet-positieve startwaarde levert geen DCF op volgens dit model.')
    para('Voorbeeld met blijvende voorraadopbouw. Nettowinst is 100, D&amp;A en onderhoudsinvesteringen vallen tegen elkaar weg en WC is drie jaren −40. De aangepaste OE is 60. Bij directe FCF van 50 is de 60%-grens 30. De start-OE blijft 60, inclusief structurele uitstroom. Het sterretje in het OE-detail maakt de gebruikte gemiddelde WC of FCF herkenbaar naast de jaarcijfers.')
    end()

    start(22, 'Waardering  /  3 van 7', 'Visa Inc. (V), Credit Services · build 35. De tabel toont de drie recentste septemberafsluitingen uit de analyse van 2 december 2026. De tabellen gebruiken miljarden USD, tenzij anders vermeld.')
    table(['Boekjaar', 'Nettowinst', 'WC-effect', 'OCF', '|CapEx|', 'Directe FCF'], [
        ('2024','19,743','−15,432','19,950','1,257','18,693'),('2025','20,058','−15,172','23,059','1,482','21,577'),('2026','23,504','−19,859','23,728','1,671','22,057'),
    ], [.17,.18,.17,.15,.15,.18], 9.7)
    head('Werkkapitaaleffect en onafhankelijke kasstroomcontrole')
    para('In 2026 waren de afschrijvingen van 1,403 gelijk aan de geschatte onderhoudsinvesteringen. De oorspronkelijke OE is dan 23,504 − 19,859 = 3,645. Zowel het laatste WC-effect als het gemiddelde (−16,821) ligt onder −5,876, of −25% van 23,504. Met het gemiddelde effect wordt de aangepaste OE 6,683.')
    para('De directe FCF in 2026 is 22,057. De 60%-grens bedraagt 13,2342 en ligt boven de aangepaste OE van 6,683. De drie jaarlijkse OCF/CapEx-paren zijn aanwezig. De gemiddelde directe FCF wordt (18,693 + 21,577 + 22,057) / 3 = 20,775667. Dat is de startkasstroom van de prognose.')
    table(['Controle van de DCF', 'Uitkomst'], [
        ('Tienjaarsgroei / disconto / eeuwigdurende groei', '10% / 8,442265812% / 2%'),
        ('Contante waarde jaren 1–10 + contante eindwaarde', '224,899 + 379,365 = 604,264 ondernemingswaarde'),
        ('Eigen vermogen / aantal aandelen','(604,264 − 9,133 nettoschuld) miljard / 1.724.473.215'),
        ('Modelwaarde / opgeslagen beurskoers','USD 345,11 / USD 424,97 per aandeel'),
    ], [.51,.49],9.5)
    para('Bij USD 424,97 noteert Visa 23,14% boven de strikte modelwaarde van USD 345,11 en 15,67% boven de gematigde waarde van USD 367,39. Beide krijgen rood Overgewaardeerd. De bovengrens bij Gematigd is USD 422,50, berekend vóór afronding. Build 34 gaf in Strikt USD 56,18 op dezelfde broncijfers.')
    head('Mastercard (MA) binnen dezelfde sector')
    para('In de afzonderlijke analyse van 2 december had Mastercard geen WC-aanpassing. De start-OE was USD 13,526 miljard bij een koers van USD 661,42. De koers lag 47,14% boven de strikte modelwaarde van USD 449,51 en 25,70% boven de gematigde waarde van USD 526,20. Beide vlaggen waren rood.')
    end()

    start(23, 'Waardering  /  4 van 7', 'De historische groei bepaalt de startinvoer voor de prognose. De discontovoet en de eindgroei bepalen de bijdrage van toekomstige kasstromen aan de waarde vandaag.')
    head('Groei op jaarbasis bij dezelfde begin- en einddatum')
    para('CAGR = (eindwaarde / beginwaarde) tot de macht (1 / verstreken jaren), min 1. Beide eindpunten moeten positief zijn. Verstreken jaren = dagen / 365,25. Bij operationele bedrijven en Credit Services gebruikt het model het gemiddelde van de beschikbare groei in OE, nettowinst en omzet over dezelfde boekjaareindes. Wanneer alle drie bestaan en de OE-groei meer dan 10 procentpunten buiten het bereik tussen de andere twee ligt, geldt alleen de nettowinstgroei.')
    para('Voor banken, verzekeraars, holdings en overige financiële bedrijven heeft de omzetgroei voorrang, daarna nettowinstgroei en daarna OE-groei. De automatische ondergrens is −20%. Bij BRK-A geeft 20,58% omzetgroei in het voorbeeld 6% strikt of 8% gematigd. Bij KBC.BR geeft 8,04% respectievelijk 5% of 6%. De voetnoot toont beide uitkomsten en de toegepaste DCF-invoer. Strikt is de beginwaarde. Eigen groei heeft voorrang. Zonder schatting blijft het veld leeg.')
    head('Valutarente en landspecifieke aandelenrisicopremie')
    para('Rendementseis eigen vermogen Re = risicovrije rente Rf + bèta × landenpremie ERP. Neem één tienjaarsrente die bij de valuta past, zoals de Bund voor EUR of de Treasury voor USD. Vereist zijn een erkende bron, juiste valuta en een waarneming van 0–7 dagen oud bij het ophalen. Het bedrijfsland bepaalt de ERP uit de offline Damodarantabel van 5 januari 2026. Zonder landmatch geldt 5%. Rf telt één keer mee.')
    para('Bij banken, verzekeraars en holdings is Re de discontovoet. Een gerapporteerde bèta lager dan 1,0 wordt automatisch 1,0. Een persoonlijke bèta gaat voor. Een ontbrekende bèta blijft onbekend. Een eigen rendementseis is mogelijk. Credit Services en overige financiële bedrijven gebruiken hun oorspronkelijke bèta voor de WACC.')
    head('Gewogen gemiddelde kapitaalkosten')
    para('WACC = E/(D+E) × Re + D/(D+E) × Rd × (1−belasting). E is de beurswaarde in de rapportagevaluta. D is de niet-negatieve brutoschuld op de balansdatum. Bij D = 0 geldt WACC = Re. Rente en belasting komen uit de twaalf maanden tot die balansdatum, eventueel uit een jaarrekening die dan afsluit.')
    para('Rd = |rentelast| / D, begrensd tot [Rf, Rf + 10 procentpunten]. Zonder rentelast geldt Rf + 1,5 punt vóór begrenzing. Bij positieve winst vóór belasting deel je de belastinglast door die winst. Begrens het resultaat op 0–35%. Zie p. 27 voor beide lenzen.')
    end()

    start(24, 'Waardering  /  5 van 7', 'Controleer de valuta, het aantal gewone aandelen per genoteerde eenheid en de balansdatum voordat je een modelwaarde met de beurskoers vergelijkt.')
    head('Jaarrekeningvaluta en noteringsvaluta')
    para('De prognose, de beginkasstroom en de nettoschuld staan in de valuta van de jaarrekening. De afzonderlijke weergave van kapitaalkosten kan de noteringsvaluta gebruiken. Bij schuld kan een spotwisselkoers een leenrente in rapportagevaluta niet naar een buitenlandse leenrente omzetten. Voor de DCF wordt de WACC afzonderlijk in de kasstroomvaluta berekend.')
    para('Bij verschillende valuta zijn een positieve wisselkoers van noterings- naar rapportagevaluta, een ouderdom van nul tot zeven dagen en een geverifieerd aantal gewone aandelen per genoteerde eenheid vereist. Vergelijkbare prijs = beurskoers × wisselkoers / gewone aandelen per eenheid. De omgekeerde omzetting gebruikt het omgekeerde verband. Zonder koers of omrekenverhouding kan de modelwaarde zichtbaar zijn terwijl de koersvergelijking ontbreekt.')
    head('Welke aandelen vormen de noemer?')
    para('Vertrek van de opgeslagen aandelenbasis of de positieve uitstaande aandelen van Yahoo. Bij positieve beurswaarde en beurskoers in dezelfde hoofdvaluta is het afgeleide aantal gelijk aan beurswaarde / koers. Als |afgeleid − gerapporteerd| / gerapporteerd meer dan 15% bedraagt, rondt het model het afgeleide aantal af op hele klasse-equivalenten en toont het een *. Bij precies 15% blijft het gerapporteerde aantal gelden. Bij koerssubeenheden moet de eenheid van de beurswaarde vaststaan.')
    para('Bij aandelenklassen zoals BRK-A drukt de uitkomst de totale beurswaarde uit in eenheden van die ene notering. Zonder primair aantal zoekt de app gewone uitstaande aandelen uit de balans of uitgegeven aandelen min gerapporteerde eigen aandelen. De noemer moet een positief, exact voorstelbaar geheel getal zijn. Oudere aantallen worden alleen gebruikt wanneer hun grondslag gekend is.')
    head('Nettoschuld en financieringsgewichten')
    para('Voor ondernemingswaarde trekt de app nettoschuld en positieve minderheidsbelangen af. Nettoschuld = brutoschuld min kas en gerapporteerde kortlopende beleggingen op dezelfde balansdatum. Negatieve nettoschuld voegt waarde toe. WACC weegt altijd brutoschuld.')
    end()

    start(25, 'Waardering  /  6 van 7', 'De formules gebruiken rentevoeten als fracties. Kasstroom en schuld worden van miljoenen naar eenheden omgerekend vóór de deling door het aantal hele aandelen.')
    table(['Berekening', 'Formule of voorwaarde'], [
        ('1 · CF(t)', 'Jaar 1–5: g. Jaar 6–10: max(h, 0,7 × g) als g > h; anders g. Constante groei houdt g tien jaar vast. CF(t) = CF(t−1) × (1 + g van dat jaar).'),
        ('2 · PV(t)', 'Eindejaar: CF(t) / (1 + r)^t. Middenjaar: CF(t) / (1 + r)^(t − 0,5). Tel de tien contante kasstromen op.'),
        ('3 · Eindwaarde toevoegen', 'Eindwaarde in jaar 10 = CF(10) × (1 + g∞) / (r − g∞). Maak deze waarde tien jaar contant en tel op bij de projectiewaarde. De automatische eeuwigdurende groei g∞ is 2%.'),
        ('4 · Equity / N₁₀', 'Ondernemingswaarde: eigen vermogen = EV − nettoschuld − max(0, minderheidsbelang). Direct eigen vermogen: som van verdisconteerde kasstromen inclusief eindwaarde. Deel door basisaantal × (1 − netto-inkoop)^10.'),
        ('Gordon Growth (dividenden)', 'Neem het positieve jaardividend per aandeel D0 in rapportagevaluta. D1 = D0 × (1 + g∞). Waarde per aandeel = D1 / (r − g∞). Het aantal aandelen schaalt de totale aandelenwaarde. Er volgt geen OE-projectie of schuldcorrectie.'),
    ], [.3,.7], 9.4)
    head('Ontbrekende invoer en wiskundige grenzen')
    para('Beide modellen vereisen een positief geheel aantal aandelen, een eindige positieve discontovoet, −100% &lt; g∞ ≤ 10%, en r &gt; g∞. De gekozen lens bepaalt de rente, tenzij de gebruiker zelf een rente invoert. DCF vereist positieve start-OE en −100% &lt; g ≤ 200%. Bij ondernemingswaardering is gekende nettoschuld vereist. Gordon gebruikt het gemelde jaardividend, zo nodig omgerekend, of het laatste fiscale dividend per aandeel als het actuele ontbreekt. Zonder positief dividend levert Gordon geen waarde.')
    head('Waarderingsvlag links, ticker uiterst rechts')
    para('Bij positieve modelwaarde M en positieve vergelijkbare koers P geeft P &gt; 1,15 × M de vlag Overgewaardeerd (rood). Bij P &lt; 0,85 × M verschijnt Ondergewaardeerd (groen). Van 0,85 × M tot en met 1,15 × M is de vlag Redelijk gewaardeerd (oranje). Bij M = 100 zijn koersen van 85 en 115 oranje, 84,99 groen en 115,01 rood.')
    para('Bij M &gt; 0 is de koersafwijking (P/M − 1) × 100 en de veiligheidsmarge 1 − P/M. Bij M ≤ 0 en P &gt; 0 verschijnt rood zonder percentage. Zonder vergelijkbare prijs of geldige waarde ontbreekt de vlag. Bij P &gt; 0 is het potentieel M/P − 1.')
    end()

    start(26, 'Waardering  /  7 van 7', 'Onderscheid de vastgelegde broncijfers, de automatische aannames en de persoonlijke invoer wanneer je een dossier herberekent of twee toestellen vergelijkt.')
    table(['Bediening', 'Rekengevolg'], [
        ('Strikte / gematigde groei','Met groeiverval werkt een wijziging van de begingroei door in jaar 6–10. De andere aannames blijven gelijk.'),
        ('Bear / base / bull', 'De startkasstroom wijzigt met −15% / 0 / +15%. De jaargroei verschuift −5 / 0 / +5 procentpunten. Bij ondernemingswaardering verschuift het disconto +2 / 0 / −2 punten, met de modelvloer als ondergrens. Directe aandelenmodellen beginnen telkens met dezelfde rendementseis. Elk scenario is afzonderlijk bewerkbaar.'),
        ('Gevoeligheidstabel', 'Herbereken voor groei op −4, −2, 0, +2, +4 punten en disconto op −2, −1, 0, +1, +2 punten. Bij directe aandelenwaardering is er één rentekolom. Ongeldige combinaties hebben geen waarde.'),
        ('Omgekeerde DCF', 'Bij de overige vaste aannames zoekt het model de groei die een positieve doelkoers oplevert. Het halveert het interval van −99% tot +200% maximaal 60 keer. Buiten de haalbare band of bij ongeldige invoer ontbreekt de impliciete groei.'),
    ], [.27,.73], 9.3)
    head('Bewaarde aannames en migratie')
    para('De modelcode in het dossier identificeert de vroegere automatische aannames. Bij openen van build 34 of een voorlopige build 35 reconstrueert de app de vroegere automatische startkasstroom en vervangt een overeenstemmend bedrag in de hoofdinvoer of elk scenario door het nieuwe standaardbedrag van v6. Afwijkende persoonlijke invoer blijft staan. Oudere migraties controleren ook de vroegere sectorindeling, aandelenbasis en discontokeuze.')
    para('Stond een oud automatisch aantal op 1.000 bij een gecorrigeerd aantal van 1.500, dan gaat het automatische veld naar 1.500. Een persoonlijke 1.100 en een afzonderlijk ingevoerde scenario-invoer van 1.180 blijven staan. Herkenning gebeurt door vergelijking met de toenmalige beginwaarde. Herstel beginwaarden laadt de huidige automatisch berekende aannames.')
    call('Een resultaat herhalen voor support', 'Noteer rapporttijdstip, boekjaren, modelcode, sector en valuta. Vergelijk gerapporteerde en toegepaste kasstroom, aandelen, bèta en disconto. Bekijk de eigen hoofdinvoer en de scenario’s afzonderlijk vóór je scherm en afdruk vergelijkt. De uitkomst blijft afhankelijk van onder meer het toekomstige werkkapitaal en de veronderstelde groei.')
    end()
