# Testresultaten
Dit verslag hoort bij de eerste versie (62 ontwerpen). Zie [de actuele QA](docs/visuals-qa.md) voor de Studio Booth en Node Matrix.

- De catalogus bevat 62 verschillende ontwerpen, verdeeld over 7 categorieën (10 / 10 / 15 / 8 / 8 / 10 / 1), elk met drie regelaars.
- 1.116 modelsituaties met de drie demosignalen, beide vergelijkingsstanden en uiterste waarden. Alle geteste geometrie was eindig. Alle 62 standaardbeelden hadden verschillende datavormen; bij elk ontwerp is ook verandering door ten minste één regelaar vastgesteld.
- Headless Chromium: alle 124 standen voor 320, 768 en 1440 CSS pixels geopend en getekend, totaal 372 renders. Nog 18 breedtes gecontroleerd van 360 tot 3840 CSS pixels, waaronder een korte landschapsweergave. Geen horizontale pagina-overflow, browserfouten of netwerkverzoeken tijdens de test.
- Getest: toetsenbord bij Tuner, camerastand wijzigen en terugzetten, 2D meetpunt, reset, zoekfilter, lege resultaten en offline openen. In de JDot browser ook Tuner en de ruimtelijke grains in Granular zichtbaar bekeken.
- Niet getest: fysieke telefoons, schermlezers op hardware en echte audioprocessing. De browsercontroles gebruiken Chromium; dit is geen WCAG certificering.
