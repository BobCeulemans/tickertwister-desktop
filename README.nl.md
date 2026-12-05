# Tickertwister Desktop - Financial Research Studio

**The Value Investor’s Notebook · v1.2.0 · build 38**

Een Mac-app voor financiële screening, waarderingsscenario’s en je eigen onderzoeksdossier. Met 44 gewogen analyseonderdelen, aanpasbare gewichten, zeven talen en optionele AI-interpretatie.

[Support](https://support.tickertwister.com/support/) · [Privacybeleid](https://support.tickertwister.com/privacy/) · [Sponsor](https://github.com/sponsors/BobCeulemans)

De volledige projectinformatie en bouwinstructies staan in de [Engelstalige README](README.md). Lees de [Nederlandse handleiding](User-Guide-NL.pdf) of kies een van de zes andere edities via die startpagina. Elke taal bevat dezelfde rekenreferentie van broncijfer tot waarde per aandeel, de uitzonderingen, de scenario’s en alle 44 kwaliteitscriteria.

De [vier pagina’s tellende veldgids](docs/quick-guide/Quick-Guide-NL.pdf) volgt één bedrijf van jaarrekening tot waardering. De andere zes talen staan in het [documentatieoverzicht](README.md#user-guides).

## Wat is nieuw in v1.2.0?

- Voor een REIT zie je welke kasstroompost is gebruikt voor de onderhoudsinvesteringen. Ontbreken zowel CapEx als de vastgoedposten, dan kan het model 35% van de positieve afschrijvingen als onderhoud schatten. Klik op een geplande revisiemelding om het bijbehorende bedrijfsdossier te openen.
- Kies tussen Buffett / Munger en CFA / Academic. Controleer de groei in jaren 1–5 en 6–10, het discontomoment en het verwachte aantal aandelen. Bij de ondernemingsroute tellen kortlopende beleggingen mee in de nettoschuld en worden positieve minderheidsbelangen afzonderlijk afgetrokken. REIT’s hebben een eigen kasstroombasis en groeigrenzen.
- De kwaliteitsscore weegt ook de ontwikkeling van voorraad tegenover omzet, winstretentie, dekking van inkoop en dividend, en dividend per aandeel. Een oud rapport behoudt de oorspronkelijke score tot je het ververst.
- Snelle notities met tekst openen bij terugkeer naar het bedrijf. Lange notities scrollen binnen het veld. De Mac onthoudt de hoogte per bedrijf en profiel. Versleep de rand van de zijbalk, doorzoek het AI-archief en schrijf je these in de vier SWOT-velden. Een bewaarde herbeoordelingsdatum geeft een herinnering terwijl de app openstaat. Druk in Analyse het volledige rapport af met tabellen, grafieken en de geselecteerde AI-bijlagen.

- Onder de vier kerncijfers staat Waarde en koers in een groen kader. De vlag direct links van de rechts uitgelijnde ticker vergelijkt de beurskoers met de modelwaarde. Boven 115% van de modelwaarde verschijnt Overgewaardeerd (rood), onder 85% Ondergewaardeerd (groen) en daartussen Redelijk gewaardeerd (oranje), beide grenzen inbegrepen. Open Bronnen en aannames voor de berekening. Vernieuw de geopende ticker in Analyse of de geselecteerde bedrijven in het dossier. Tickerletters verschijnen ook offline. Klap Mijn bedrijven in de zijbalk in om meer ruimte te maken voor de onderdelen van je geopende rapport.
- Bij Credit Services, waaronder Visa en American Express, gebruikt de DCF 100% van de gewone Owner Earnings. De groei heeft grenzen van 10% en 12%. De WACC gebruikt de gerapporteerde of persoonlijk ingevoerde bèta. Echte banken starten op 65% van de recentste nettowinst. Voor verzekeraars en financiële holdings gelden aparte aannames. De groeitoelichting toont het historische percentage, de strikte en gematigde uitkomst en de groei waarmee jouw DCF rekent.
- Bij een werkkapitaaluitstroom boven 25% van de positieve jaarwinst gebruikt de DCF de gemiddelde werkkapitaalmutatie en vergelijkt die berekening zo nodig met drie jaar directe vrije kasstroom. Het sterretje bij de prognose verklaart de aanname. Je kunt de startwaarde zelf aanpassen.
- Kies voor een optionele AI-analyse of vertaling OpenAI, Google Gemini of Anthropic Claude. De voorvertoning toont de gekozen dienst, het model en de gegevens of tekst die de Mac zal versturen. Elke aanbieder heeft zijn eigen API-sleutel. Opgeslagen antwoorden vermelden de aanbieder en het model.

## Technische fiche

Deze fiche voor ontwikkelaars en support volgt een ticker van de Yahoo-aanvraag tot de score en de waardering. Het voorbeeld van KBC.BR laat zien hoe je een ontbrekende bèta onderzoekt wanneer de app wel een koers toont.

[Nederlandse technische fiche (PDF)](docs/technical-reference/Tickertwister-Desktop-v1.2.0-NL.pdf) · [Engelse technische fiche (PDF)](docs/technical-reference/Tickertwister-Desktop-v1.2.0-EN.pdf)

## Evaluatie en diploma voor build 37/38

| Taal | Evaluatieverslag (PDF) | Diploma (PDF) |
|---|---|---|
| Nederlands | [Lees het evaluatieverslag](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Evaluatieverslag-NL.pdf) | [Bekijk het diploma](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Diploma-NL.pdf) |
| Engels | [Lees het evaluatieverslag](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Evaluation-Report-EN.pdf) | [Bekijk het diploma](docs/evaluation/Tickertwister-v1.2.0-build-37-38-Diploma-EN.pdf) |

## Evaluatie en diploma van build 37

De projecteigenaar leverde deze originele PDF’s aan na een stresstest met zes bedrijven en beide waarderingslenzen in build 37. Het verslag beschrijft de testgevallen en uitkomsten. Het diploma is een ludiek aandenken.

| Taal | Evaluatie | Diploma |
|---|---|---|
| Nederlands | [Evaluatieverslag](docs/evaluation/Tickertwister-v1.2.0-Evaluatieverslag-NL.pdf) | [Diploma](docs/evaluation/Tickertwister-v1.2.0-Diploma-NL.pdf) |
| English | [Evaluation report](docs/evaluation/Tickertwister-v1.2.0-Evaluation-Report-EN.pdf) | [Diploma](docs/evaluation/Tickertwister-v1.2.0-Diploma-EN.pdf) |

## Installatie

Download [de laatst gepubliceerde Tickertwister Desktop-release](https://github.com/BobCeulemans/tickertwister-desktop/releases/latest) voor **Apple Silicon en macOS 14 of nieuwer**. Open de genotariseerde DMG en sleep **Tickertwister Desktop.app** naar Programma’s. De map **Documentatie** van build 38 bevat zeven handleidingen, zeven veldgidsen, beide technische fiches, licenties en de bijbehorende broncode. Op de releasepagina vind je de SHA-256-controlesom van het installatiebestand.

Vrije software onder [AGPLv3-only](LICENSE). Externe bibliotheken en financiële gegevens behouden hun eigen licenties en gebruiksvoorwaarden. Een eerste screening is geen beleggingsadvies.

Copyright ©2026 Bob Ceulemans  
All Rights Reserved.

<a name="steun-dit-project"></a>

## Sponsor dit project

Vind je Tickertwister nuttig? [Sponsor Bob Ceulemans via GitHub Sponsors](https://github.com/sponsors/BobCeulemans) en help mee aan het onderhoud en toekomstige open-sourceprojecten.

Voorgestelde bijdrage: **$5, $10 of $25**, eenmalig of maandelijks. Kies je bedrag en frequentie op GitHub Sponsors.

Sponsoring is volledig vrijwillig. De apps blijven voor iedereen beschikbaar; je bijdrage koopt geen exclusieve functies, beleggingsadvies of voorrang bij ondersteuning.
