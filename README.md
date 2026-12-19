# JD Studio 285 · Visual Plug-in Suite

Een zelfstandig, offline werkend ontwerpbestand voor de **62 gevraagde effecten**, elk met een **2D meetgrafiek** en een **interactieve 3D scène**. Dit is een prototype van de bediening en beeldtaal, geen uitbreiding van de live DAW en geen echte DSP of modeluitvoer.

## Openen
1. Pak de ZIP uit.
2. Open **index.html** in een gewone browser zoals Chrome, Edge, Firefox of Safari. Start geen server en installeer geen pakketten. Een ingebouwde bestandsvoorvertoning die JavaScript blokkeert is niet voldoende.
3. Kies een categorie, klik een effect, of zoek op naam. Op een smal scherm staat de effectkiezer naast het zoekveld.

## Bediening
- **2D**: grafiek, signaalvorm, meters, vergelijkingslagen of een modulair signaalpad. Klik, tik of gebruik de pijlen op het canvas voor een meetpunt; Home wist dat punt.
- **3D**: draai met horizontaal slepen of de cameraknoppen. De pijlen bewegen de camera wanneer het canvas focus heeft. Home of de resetknop herstelt het perspectief. Bij beperkte beweging start de showcase in gepauzeerde 2D.
- **Inspector**: drie effectgerichte regelaars per ontwerp. De waarden zijn demonstratief en blijven in de geopende pagina behouden als je van effect of modus wisselt. Reset herstelt het geselecteerde effect.
- **Bron vergelijken**, **Pauzeer** en **Demosignaal** helpen bij het bekijken van de gesimuleerde grafieken. Niet alle gereedschappen hebben een muzikaal betekenisvol verschil tussen bron en resultaat; analysers kunnen dezelfde bron op twee manieren tonen.

## Voor integratie
De scène gebruikt softwareprojectie van driedimensionale objecten op Canvas; WebGL, microfoon, AI modellen, CDN en backend zijn niet nodig. De regelwaarden zijn **geen specificatie van de uiteindelijke AudioWorklet processor**. Gebruik voor productie per effect de actuele DSP parameters, meetwaarden en validering. Sluit een weergave aan op bestaande Studio 285 telemetrie; plaats allocaties en tekenwerk niet op de audiothread. Voeg echte keyboard-, touch-, browser- en audiotests toe bij integratie. De showcase vraagt niet om aanmelding, neemt niet op en stuurt geen gegevens weg.

### Inhoud
- `index.html`: volledige gebruiksklare showcase.
- `src/`: catalogus, demonstratiemodellen, renderer, bediening en stijl.
- `catalogus.json`: overzicht van de effecten, scènes, assen en demoregelaars.
- `build.py`: bouwt het zelfstandige HTML bestand opnieuw met Python 3.
- `tests/`: modeltests en optionele browsertest voor ontwikkelaars. De browsertest gebruikt Playwright en een geïnstalleerde browser; de showcase zelf heeft dit niet nodig.

### Ontwerpbron
Gebaseerd op Jamals eerdere Studio 285 showcase: donkere glazen panelen, lichtgevende frequentiecontouren en een werkvlak naast de Inspector. Richtlijnen: [JD Adaptive UI Engineering](https://github.com/JamalDrenthe/agent-skills-jd/tree/a96058325ff9c14520c356b0f21bcc1b572a3410/skills/adaptive-ui-engineering) en [Investbotiq 3D Effects](https://github.com/JamalDrenthe/agent-skills-jd/tree/a96058325ff9c14520c356b0f21bcc1b572a3410/skills/investbotiq-3d-effects). De namen volgen het register van het Studio 285 masterplan.
