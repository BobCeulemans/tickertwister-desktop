# Tickertwister Desktop - Financial Research Studio

**The Value Investor’s Notebook · v1.1.1 · build 36**

Een Mac-app voor financiële screening, waarderingsscenario’s en je eigen onderzoeksdossier. Met 39 transparante analyseonderdelen, aanpasbare gewichten, zeven talen en optionele AI-interpretatie.

[Support](https://support.tickertwister.com/support/) · [Privacybeleid](https://support.tickertwister.com/privacy/) · [Sponsor](https://github.com/sponsors/BobCeulemans)

De volledige projectinformatie en bouwinstructies staan in de [Engelstalige README](README.md). Lees de [Nederlandse handleiding](Handleiding.pdf) of kies een van de zes andere edities via die startpagina. Elke taal bevat dezelfde rekenreferentie van broncijfer tot waarde per aandeel, de uitzonderingen, de scenario’s en alle 39 kwaliteitscriteria.

## Wat is nieuw in v1.1.1?

- Onder de vier kerncijfers staat Waarde en koers in een groen kader. De vlag direct links van de rechts uitgelijnde ticker vergelijkt de beurskoers met de modelwaarde. Boven 115% van de modelwaarde verschijnt Overgewaardeerd (rood), onder 85% Ondergewaardeerd (groen) en daartussen Redelijk gewaardeerd (oranje), beide grenzen inbegrepen. Open Bronnen en aannames voor de berekening. Vernieuw de geopende ticker in Analyse of de geselecteerde bedrijven in het dossier. Tickerletters verschijnen ook offline. Klap Mijn bedrijven in de zijbalk in om meer ruimte te maken voor de onderdelen van je geopende rapport.
- Bij Credit Services, waaronder Visa en American Express, gebruikt de DCF 100% van de gewone Owner Earnings. De groei heeft grenzen van 10% en 12%. De WACC gebruikt de gerapporteerde of persoonlijk ingevoerde bèta. Echte banken starten op 65% van de recentste nettowinst. Voor verzekeraars en financiële holdings gelden aparte aannames. De groeitoelichting toont het historische percentage, de strikte en gematigde uitkomst en de groei waarmee jouw DCF rekent.
- Bij een werkkapitaaluitstroom boven 25% van de positieve jaarwinst gebruikt de DCF de gemiddelde werkkapitaalmutatie en vergelijkt die berekening zo nodig met drie jaar directe vrije kasstroom. Het sterretje bij de prognose verklaart de aanname. Je kunt de startwaarde zelf aanpassen.
- Kies voor een optionele AI-analyse of vertaling OpenAI, Google Gemini of Anthropic Claude. De voorvertoning toont de gekozen dienst, het model en de gegevens of tekst die de Mac zal versturen. Elke aanbieder heeft zijn eigen API-sleutel. Opgeslagen antwoorden vermelden de aanbieder en het model.

## Technische fiche

Deze fiche voor ontwikkelaars en support volgt een ticker van de Yahoo-aanvraag tot de score en de waardering. Het voorbeeld van KBC.BR laat zien hoe je een ontbrekende bèta onderzoekt wanneer de app wel een koers toont.

[Nederlandse technische fiche (PDF)](docs/technical-reference/Tickertwister-Desktop-v1.1.1-NL.pdf) · [Engelse technische fiche (PDF)](docs/technical-reference/Tickertwister-Desktop-v1.1.1-EN.pdf)

## Installatie

Download [Tickertwister Desktop v1.1.1](https://github.com/BobCeulemans/tickertwister-desktop/releases/tag/v1.1.1) voor **Apple Silicon en macOS 14 of nieuwer**. Open de genotariseerde DMG en sleep **Tickertwister Desktop.app** naar Programma’s. De map **Documentatie** bevat de zeven handleidingen, beide technische fiches, licenties en de bijbehorende broncode. Op de releasepagina vind je de SHA-256-controlesom van het installatiebestand.

Vrije software onder [AGPLv3-only](LICENSE). Externe bibliotheken en financiële gegevens behouden hun eigen licenties en gebruiksvoorwaarden. Een eerste screening is geen beleggingsadvies.

Copyright ©2026 Bob Ceulemans  
All Rights Reserved.

<a name="steun-dit-project"></a>

## Sponsor dit project

Vind je Tickertwister nuttig? [Sponsor Bob Ceulemans via GitHub Sponsors](https://github.com/sponsors/BobCeulemans) en help mee aan het onderhoud en toekomstige open-sourceprojecten.

Voorgestelde bijdrage: **$5, $10 of $25**, eenmalig of maandelijks. Kies je bedrag en frequentie op GitHub Sponsors.

Sponsoring is volledig vrijwillig. De apps blijven voor iedereen beschikbaar; je bijdrage koopt geen exclusieve functies, beleggingsadvies of voorrang bij ondersteuning.
