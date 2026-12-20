# Toegepaste JD richtlijnen

Skillbron: [JD Agent Skills op a960583](https://github.com/JamalDrenthe/agent-skills-jd/tree/a96058325ff9c14520c356b0f21bcc1b572a3410/skills).

| Richtlijn | Beslissing |
| --- | --- |
| AI Studio Export | Alleen exportsporen opgeschoond. Ontwerpmateriaal is van het assetpad naar documentatie verplaatst, niet inhoudelijk gewijzigd. De repository is niet opnieuw geïnitialiseerd en er is geen AI dienst gewijzigd. |
| Adaptive UI Engineering | Camera en acties staan buiten de visualisatie. Knoppen lopen door naar een volgende rij op basis van de beschikbare paneelbreedte. Dezelfde selectie en knoppen blijven bestaan bij draaien of resizen. Het muiswiel zoomt op het canvas alleen met focus; browserzoom wordt niet onderschept. |
| JD Logo | Officiële transparante varianten uit de DAW, beide 256 × 162. Eén bron voor kop en voet, zonder kader of uitrekken. De donkere variant is beschikbaar voor toekomstig gebruik op lichte oppervlakken. |
| LogoAnywhere | Lokale browsericonen, touch icon, appiconen, maskable variant, social avatar en Open Graph-afbeelding zijn van datzelfde beeldmerk afgeleid. Voor publieke sharing moet de host een absolute URL voor de sociale afbeelding publiceren. |
| Sparks Remover | Geen actief Sparkles-icoon gevonden in de app. Oorspronkelijke ontwerptekst is behouden als referentie; bestaande functionele pictogrammen bleven staan. |
| Uiverse Buttons | De geselecteerde bibliotheekvoorbeelden zijn beoordeeld; geen externe component overgenomen. De huidige native knoppen lenen zich beter voor deze compacte werkvlakken. Aangescherpt met een consistente metalen rand, actieve onderlijn, zichtbare focus en aanraakdoelen voor de kernbediening. |

De voorheen vastgelegde `index.html` liep achter op de broncode: de nieuwe 4D interface en Node Matrix kwamen niet uit dat oude bestand. De bijgewerkte HTML is opnieuw opgebouwd uit de huidige bronbestanden; Python en Node leveren hetzelfde bestand.

## QA

`npm run lint`, `npm run build` en `npm test`: geslaagd. Modeltest: 63 cataloguseffecten met elk zes gekoppelde regelaars, plus regressies voor Node Matrix en merkassets. Dit valideert de showcase en geen productieaudio.

Chromium 131: 567 uitgevoerde effectweergaven (63 effecten × 3 modi × 3 breedtes). De Booth en Matrix zijn gecontroleerd op 23 breedtes van 320 tot 3840 CSS pixels, ook 600 × 350 landschap. De test controleert aanraakbediening via emulatie, focus en toetsenbord, filteren, gewijzigde waarden behouden tussen modi en tussen de Booth en Matrix, Cymatic Feed en plaatwissel, Fit en handmatige zoom, logo's zonder netwerkverzoeken en zichtbare kernknoppen zonder canvasoverlap. Desktop en mobiele screenshots zijn visueel gecontroleerd. Geen fysieke apparaten, Firefox, WebKit of schermlezer getest; de Playwright browservendor downloads waren in deze omgeving niet beschikbaar. De microfoon of geluidskwaliteit valt buiten deze brandingwijziging.
