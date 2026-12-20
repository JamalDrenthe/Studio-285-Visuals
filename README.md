# JD Studio 285 Visuals

Zelfstandige browserpreview voor 63 effecten met een **Studio Booth**, **Cymatic Engine** en **Audio Node Matrix**. Kies tussen 2D, 3D en 4D. De zes regelaars per effect sturen de demoweergave; dit is geen uitbreiding van de live DAW en is geen bewijs dat een productieprocessor audio verwerkt.

## Openen en bedienen

Download of kloon de repository en open `index.html`. Houd de map `assets/brand/` naast het HTML bestand voor logo en iconen. De interface heeft geen CDN, account of API sleutel nodig. Voor lokaal gebruik via HTTP: `npm install` en `npm run dev`.

- **Studio Booth**: kies een categorie, zoek op effect of gebruik de compacte kiezer. Stel regelaars in en vergelijk het demosignaal met Raw vs Wet.
- **2D, 3D en 4D**: wissel van weergave zonder de instelling van je effect kwijt te raken. Ruimtelijke knoppen staan onder het canvas, met een apart blok voor de camera. Hover is niet nodig. Focus het canvas als je met het muiswiel wilt zoomen.
- **Cymatic Engine**: pas plaat, medium en projectie aan. Feed is de standaardbron. Synth is optioneel; de microfoon wordt alleen aangevraagd als je zelf Mic kiest in een geschikte browsercontext.
- **Node Matrix**: zoek en filter effecten, wissel tussen Flow, Radial en Mesh en open het geselecteerde effect terug in de Booth.
- **Toegankelijkheid**: de showcase start in gepauzeerde 2D bij voorkeur voor minder beweging. Native knoppen en sliders blijven bedienbaar met het toetsenbord.

## Ontwikkeling

| Opdracht | Doel |
| --- | --- |
| `npm run build` of `python3 build.py` | Bouw `index.html` uit `src/`. Commit het gegenereerde bestand mee. |
| `npm run lint` | Controleer de JavaScript syntax. |
| `npm test` | Test de effecten, nodegraaf, metadata en assets. |
| `npm run test:browser` | Browserregressies. Installeer voor deze test Playwright en de gewenste browser; de showcase heeft die niet nodig. |
| `python3 scripts/build-brand.py` | Genereer favicon, appiconen, sociaal beeld en avatar opnieuw vanuit het officiële JD logo (Pillow vereist). |

Het witte beeldmerk komt ongewijzigd uit `public/jdlogo-dark-transparent.png` in [Studio 285](https://github.com/JamalDrenthe/Studio-285/blob/624a9aeea318355ea56daadd1c28bf73341be226/public/jdlogo-dark-transparent.png). De donkere variant gebruikt dezelfde uitsnede en is beschikbaar voor een toekomstige lichte interface. De showcase zelf heeft een donkere interface. De webmanifest is geen belofte van offline installatie als PWA. Voor betrouwbare linkpreviews bij publieke hosting: stel de sociale afbeelding daar in als absolute publieke URL; gebruik niet het productiedomein van de DAW als canonieke URL voor deze aparte showcase.

Ontwerpreferenties uit de oorspronkelijke export staan in `docs/design-references/` en maken geen deel uit van de interface. Zie [QA en beslissingen](docs/visuals-qa.md) voor de toegepaste JD richtlijnen en testdekking.
