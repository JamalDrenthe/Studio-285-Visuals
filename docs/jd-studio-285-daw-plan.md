# JD Studio 285
## DAW pariteit, ergonomie, inklapbare architectuur en gebruikersflows

**Herzien op 20 december 2026 (v8 — volledig geconsolideerd en nagelopen op consistentie).**
Bronbasis: [Studio 285, main op 624a9ae](https://github.com/JamalDrenthe/Studio-285/commit/624a9aeea318355ea56daadd1c28bf73341be226), de aangeleverde pariteitsaudit en een handmatige inspectie van de live interface in Chrome via de JDot browser. De afzonderlijke [ecosysteembranch](https://github.com/JamalDrenthe/Studio-285/tree/feature/jd-plugin-ecosystem) stond bij controle op `a1f9c3c`. De [Studio-285-Visuals repo op `1f57dae`](https://github.com/JamalDrenthe/Studio-285-Visuals/commit/1f57dae) is **publiek**, bevat **63 audio-effecten** plus `src/cymatics.js` en `src/nodes.js`, en dient als officieel visueel ontwerpsysteem (zonder bewijs van werkende productie-DSP).

**Opbouw van dit document.** 1. Browsercontrole · 2. Schermindeling, knoppenregister, rollen & verplaatsbaarheid · 3. Mappenstructuur, instrumenten & CapCut-stijl effecten · 4. UI/UX-contract & ergonomie · 5. Gebruikersflows (A–G) · 6. Conceptvisuals naar Studio-functies · 7. Geconsolideerde uitvoeringsvolgorde · 8. Volledige acceptatietests (23 checks) · 9. Concrete PR-opdrachten (PR 1–4) · 10. Toetsing Gemini Carbon · 11. Taal & cloud-back-up · 12. Ontwerpsysteem, Cymatic Engine & Node/Agent Matrix.

> [!IMPORTANT]
> **Strategische aanbeveling.** Laat de volgende sprint één doorlopende mixroute bewijzen: de lead stuurt een bestaande Room return én regelt de ducking op Music; één bestaande effectparameter is vanuit de Playlist te automatiseren; daarna heropenen, vergelijken en WAV exporteren. Koppel hieraan een strakke, inklapbare DAW-shell (menubalk, LCD-controlbar en inklapbare panelen/mappen) zodat `studio.jamaldrenthe.com` direct aanvoelt als een professionele DAW op elk schermformaat. Voeg nog geen twintig inserts of nieuwe effecten toe. De grootste winst zit in het zichtbaar, inklapbaar en betrouwbaar maken van functies die al bestaan.

**DAW-referentiekompas.** Studio 285 combineert de sterkste ergonomische patronen uit drie werelden zonder één ervan blind te kopiëren:
- **FL Studio:** razendsnelle browser met inklapbare mappen, compacte/brede mixerstanden, directe gereedschapsbalk, hint-statusregel en directe patroon/playlist-toegang.
- **Logic Pro X:** vaste top Control Bar met LCD-display, één-toets paneeltoggles (`B`, `I`, `X`, `P`, `A`), **Track Stacks** (inklapbare Folder- & Summing-mappen) en primair/secundair gereedschap.
- **Adobe Audition:** **Workspace Presets** (*Productie*, *Beat maken*, *Vocal & opname*, *Mix & master*, *Audio-edit*, *Compact*), inklapbare dock-panelen, nauwkeurige golfvorm/spectrale selectie en een overzichtelijk geschiedenispaneel (*History*).

---

### 1. Wat de browsercontrole verandert

| Onderwerp | Waargenomen of gevonden | Besluit |
|---|---|---|
| Mixer en bussen | In Productie zag ik twintig inserts, een Reverb Send en een Delay Send. Vocal Studio toont onder Routing al **Route to** en **Buses & FX returns**. Live FX laat ook Room, Delay en Post fader zien. | Geen nieuw mixerconcept. Maak bestaande routes expliciet, groepeer kanalen in inklapbare secties en breid uit met benoemde bussen, meerdere sends per bron en controle op dubbele routes. |
| Sidechain | In de code hangt Vocal ducking al aan een Lead key input; JD Tune X Harmony heeft een aparte externe gatebron. Een vrij te kiezen ingang op de Productiecompressor is daarmee nog niet bewezen. | Hergebruik de bestaande detectorpaden waar passend. Houd compressordetectie en Tune X gate als verschillende soorten verbinding zichtbaar. |
| Automatisering | De Productiepicker toont bestaande cutoff en reverb clips. De Productiecode heeft drie hardgecodeerde legacy effectdoelen; tempo wordt apart behandeld. In JD Denoise en JD PeakGuard zag ik bovendien **Automate Reduction** en **Automate Ceiling**. JD Suite bewaart eigen parameterlanes en valideert toegestane doelen. | Niet “slechts drie parameters in heel Studio”. Koppel bestaande Suite lanes aan de Playlist via één stabiel parameteradres, inklapbaar per spoor en globaal met toets `A`. Bestaande beperkingen, zoals bepaalde detectorstanden bij Ceiling, blijven gerespecteerd. |
| Piano Roll | **Ghost notes off**, een zichtbare schaalvergrendeling, velocity en een **Polyphonic Chord Suggester** zijn aanwezig. Channel Rack toont per stap een velocitybediening en een swingregelaar. | Niet opnieuw bouwen. Eerst gedrag controleren bij meerdere clips, verschillende schalen en akkoordbewerking. Probability, ratchets en slide of portamento blijven aparte, nog onbevestigde punten. |
| Ruisprint en spectraal herstel | JD Denoise toont **Learn Noise**, **Capture room · 1 s**, **Noise Only** en een 3D spectrum met ruisvloer. Learn Noise was uitgeschakeld zonder bronclip; ik heb geen productiemicrofoon geactiveerd. | Ruisprint is geen blanco functie. Ontwerp de brug: selectie uit golfvorm, bestaande Learn Noise, verschil beluisteren, toepassen of terugzetten. Een volwaardige tijd/frequentieselectie met spectral heal is in deze controle niet aangetoond. |
| Mastering | Vocal Master toont piekmeters in **dBFS** en verwijst voor gemeten gain reduction naar **JD PeakGuard**. PeakGuard toont numerieke meters en legt bij stilte uit dat er nog geen signaal is. De Production broncode noemt zijn meter expliciet sample peak. | Noem een piekmeter geen LUFS of true peak. Voeg een aparte loudnessmeting toe met gevalideerde testvectoren en maak meetmethode, reset en target zichtbaar. |
| Takes vanuit Productie | De code koppelt Production aan dezelfde Vocal sessie en gebruikt stabiele sessie en cliprelaties. In de bekeken Production demo stond geen take folder open. | Eerst testen met een project dat echt drie takes bevat. Bouw een brug naar dezelfde take data als inklapbare Take Folder, geen tweede compeditor of destructieve flatten. |
| Volgorde van effecten | Er zijn afzonderlijke plug-inslots zichtbaar. Vrij slepen of herordenen van bestaande Production inserts is niet geverifieerd. | Lever eerst **Omhoog**, **Omlaag** en **Verplaats naar positie** op. Slepen is daarna een versneller, geen vereiste. |

**Bewijsgrens.** Dit was een live navigatie en inspectie zonder accountwijzigingen, uploads of microfoontoegang. Ik heb Productie, de Playlist, Mixer, Piano Roll, Channel Rack, Vocal Routing, Master, Denoise en PeakGuard geopend. Geen audiorender, comping met meerdere takes, echte iPhone Safari of geschaalde mobiele sessie uitgevoerd tijdens deze audit. De tests hieronder zijn acceptatiecriteria voor de volgende build, geen gepasseerde tests. FL Studio, Audition en Logic dienen hier als workflowreferentie; over versies, prijzen of volledige functiepariteit doet dit rapport geen uitspraak.

---

### 2. Schermindeling: welke zone, welke knop, op welke plek

> [!IMPORTANT]
> Dit hoofdstuk is de bindende plaatsingsspecificatie. Elke knop heeft precies **één vaste thuisplek** (zone + positie). Op kleinere schermen verhuist een knop alleen naar de vooraf benoemde **uitwijkplek**, nooit naar een willekeurige plek. Wat een gebruiker leert op desktop, vindt hij op mobiel terug onder hetzelfde label en hetzelfde icoon.

#### 2.1 De acht standaardzones (verplaatsbaar, zie 2.6)

| Zone | Naam | Hoogte / breedte (desktop) | Inhoud in één zin | Huidige code → nieuwe plek |
|---|---|---|---|---|
| **Z1** | Menubalk | 30 px hoog | Tekstmenu's File t/m Help + projectnaam en opslagstatus | Nieuw. Vervangt het losse *Studio menu*-hamburgermenu in `TopTransportBar` en de `v-menu-toggle` in Vocal `Studio.tsx`. |
| **Z2** | Control Bar | 52 px hoog | Paneeltoggles · transport · LCD · modus en werkruimte | `TopTransportBar` (transport, loop, metronoom, timecode, Pattern/Song) en `v-transport`/`v-bpm` in Vocal worden één gedeelde component. |
| **Z3** | Werkruimte-tabs | 34 px hoog | Productie: Playlist · Channel Rack · Piano Roll · Mixer · **Nodes** — Vocal: Record · Takes · Vocal Chain · Master · **Nodes** | De bestaande `DAW Workspaces`-groep krijgt een eigen rij onder Z2 in plaats van tussen de transportknoppen, uitgebreid met de Node/Agent-pagina (12.3). |
| **Z4** | Editorwerkbalk | 36 px hoog, boven het canvas | Gereedschap, snap, zoom en contextacties van de actieve editor | De `Production tools`-groep uit `TopTransportBar` verhuist naar de editor zelf, zodat elke editor alleen zijn eigen tools toont. |
| **Z5** | Browser (links) | 260 px · rail 48 px · dicht | Mappenboom: project, bibliotheek, plug-ins, presets, opnames | Nieuw paneel. Bundelt nu verspreide *Splice Library*, *Private Sample Packs*, *Cloud Presets* en *Recordings* uit de footer. |
| **Z6** | Werkvlak (midden) | Flexibel | Playlist, Channel Rack, Piano Roll, Mixer of Vocal-tijdlijn | Bestaande `<main>` met de vier views en de Vocal `FolderLanes`. |
| **Z7** | Inspector (rechts) | 320 px · dicht | Eigenschappen van wat geselecteerd is, in vaste kaartvolgorde | `MixerInspector` en de Vocal `v-inspector` delen één kaartsysteem. |
| **Z8** | Onderste dock + statusregel | Dock 0–50 % · statusregel 24 px | Dock: Mixer, Piano Roll, Audio Editor naast de Playlist. Statusregel: hint, CPU, samplefrequentie, services | `BottomStatusBar` wordt een smalle statusregel; utilities verhuizen naar Z5 en Z1. |

#### 2.2 Desktop (≥ 1280 px) — exacte plaatsing

```text
┌Z1───────────────────────────────────────────────────────────────────────────────────────────────┐
│ JD 285  File  Edit  Track  Clip  Mix  View  Window  Help   │ My Beat ● Saved │ Simple⇄Pro │ 👤 │
├Z2───────────────────────────────────────────────────────────────────────────────────────────────┤
│ [B][I][X][E][A] │ ⏮ ▶ ■ ● ⟲ │  004:2:120  │ 124.0 BPM │ 4/4 │ C min │ ▮▮ L/R │ [PAT|SONG] [Production ▾] [⌘K] │
├Z3───────────────────────────────────────────────────────────────────────────────────────────────┤
│ Playlist · Channel Rack · Piano Roll · Mixer · Nodes               │ ⇄ To Vocal Studio             │
├Z5──────────┬Z4──────────────────────────────────────────────────────────────┬Z7─────────────────┤
│ 🔍 Search   │ ↖ ✎ ✂ ⌫ ↔ 🔍 │ Snap: 1/16 ▾ │ ⊟ All folders │ A Lanes │ − zoom + │ Lead Vocal · Ins 10│
│ ▸ Project   ├──────────────────────────────────────────────────────────────┤ ▾ Track           │
│ ▾ Library   │ ▾ 📁 Drums (3)        M S ▮ │▓▓▓░▓▓▓░▓▓▓░                  │ ▾ Routing         │
│   ▸ Samples │ ▸ 📁 Music (2)        M S ▮ │▓▓▓▓▓▓▓▓▓▓▓                   │ ▸ FX chain · 4    │
│   ▸ Splice  │ ▾ 📁 Vocals (Σ bus)   M S ▮ │                              │ ▸ Automation · 1  │
│ ▸ Plug-ins  │     Lead Vocal  ● M S ▮ │░▓▓▓▓Comp·3 takes▓▓░           │ ▸ Advanced        │
│ ▸ Presets   │     Doubles       M S ▮ │░░▓▓▓░░▓▓▓                     │                   │
│ ▸ Recordings│ ▸ 📁 FX Returns (2)   M S ▮ │                              │                   │
├────────────┴Z8 dock (optioneel)──────────────────────────────────────────┴───────────────────┤
│ Mixer │ Piano Roll │ Audio Editor │ Cymatics                                           [⌄ hide] │
├Z8 status──────────────────────────────────────────────────────────────────────────────────────┤
│ Hint: Room send · −12.0 dB · Shift = fine          CPU 18 % · 48 kHz · Services ● · Telemetry ▸ │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 2.3 Knoppenregister per zone (volgorde links → rechts)

Prioriteit: **P0** altijd zichtbaar op elk scherm · **P1** zichtbaar vanaf tablet, op mobiel één tik weg · **P2** in menu of paneel · **P3** alleen in Z1-menu of Command Palette.

**Z1 Menubalk**

| # | Element | Prio | Tablet (768–1279) | Mobiel (< 768) |
|---|---|---|---|---|
| 1 | JD 285-merk (klik = Help › Over) | P3 | blijft | verborgen |
| 2 | Menus File · Edit · Track · Clip · Mix · View · Window · Help | P2 | ingeklapt tot één knop **☰ Menu** links | **☰ Menu** opent schermvullend blad met dezelfde menu's als accordeons |
| 3 | Projectnaam (klik = hernoemen) + opslagstatus (●/○/⟳) | P0 | blijft | inkorten tot ●/○ + eerste 12 tekens |
| 4 | Account 👤 (inloggen, lidmaatschap, uitloggen) | P1 | blijft | in ☰ Menu › Account |

**Z2 Control Bar**

| # | Element | Sneltoets | Prio | Tablet | Mobiel |
|---|---|---|---|---|---|
| 1 | Browser **[B]** | `B` | P1 | blijft | onderste tabbalk › Library |
| 2 | Inspector **[I]** | `I` | P1 | blijft | verschijnt als ⓘ op geselecteerd spoor |
| 3 | Mixer-dock **[X]** | `X` | P1 | blijft | onderste tabbalk › Mixer |
| 4 | Audio Editor **[E]** | `E` | P2 | in View-menu | via clip › Bewerk audio |
| 5 | Automatisering **[A]** | `A` | P2 | blijft | in Z4 van Playlist |
| 6 | Naar begin ⏮ | `⏎` | P1 | blijft | blijft |
| 7 | Play/Pauze ▶ | `Space` | **P0** | blijft | blijft (groot, 48 px) |
| 8 | Stop ■ | `0` | **P0** | blijft | blijft |
| 9 | Opnemen ● | `R` | **P0** | blijft | blijft |
| 10 | Cycle/Loop ⟲ | `C` | P1 | blijft | in LCD-pop-over |
| 11 | Metronoom 𝅘𝅥 + count-in | `K` | P1 | blijft | in LCD-pop-over |
| 12 | LCD positie (maat:tel:tick ⇄ tijd) | — | **P0** | blijft | blijft, compact |
| 13 | LCD tempo (typen, slepen, Tap) | — | P1 | blijft | in LCD-pop-over |
| 14 | LCD maatsoort en toonsoort | — | P2 | in LCD-pop-over | in LCD-pop-over |
| 15 | Master-piekmeter (klik = Master) | — | P1 | blijft | in LCD-pop-over |
| 16 | Pattern/Song (alleen Productie) | `L` | P1 | blijft | in Z4 Playlist |
| 17 | Werkruimte-preset ▾ | — | P2 | blijft | in ☰ Menu › Window |
| 18 | Search / Command Palette | `⌘K` | P1 | blijft | 🔍 in Z1 |

**Z3 Werkruimte-tabs**

| Werkomgeving | Tabs (vaste volgorde) | Rechts in de rij |
|---|---|---|
| Productie | Playlist · Channel Rack · Piano Roll · Mixer · **Nodes** | **⇄ To Vocal Studio** (vervangt *Open vocal recorder*) |
| Vocal Studio | Record · Takes · Vocal Chain · Master · **Nodes** | **⇄ To Production** (vervangt de huidige produce-knop) |

Op mobiel wordt Z3 de **onderste tabbalk** (5 posities, 56 px hoog, boven de safe area): vier vaste tabs (zelf te kiezen via 2.6) + **More** (Library, Inspector, Nodes, wisselen van werkomgeving).

**Z4 Editorwerkbalk — knoppen per editor**

| Editor | Links: gereedschap | Midden: raster en weergave | Rechts: contextacties |
|---|---|---|---|
| Playlist | Selectie `1` · Potlood `2` · Schaar `4` · Dempen `5` · Stretch `6` | Snap ▾ · zoom − + · Passend `Z` | **⊟ All folders in/uit** · **A Lanes** · + Spoor ▾ · Slide · Stretch All |
| Channel Rack | Stappen ⇄ Grafisch | Swing · stappen 16/32/64 | + Kanaal · Kloon patroon · Naar Piano Roll |
| Piano Roll | Selectie · Potlood · Kwast · Schaar · Velocity | Snap ▾ · Schaal-lock · Ghost notes | Akkoordvoorsteller · Kwantiseren · Velocity-lane in/uit |
| Mixer | — | **Compact ⇄ Breed** · Secties: Inserts / Sends / EQ in/uit | + Bus/FX Return · Alle solo's uit · Alle mutes uit · Reset meters |
| Vocal Opnemen | Cycle-bereik · Count-in · Input ▾ | Zoom − + | Monitor aan/uit · Koptelefoon-waarschuwing |
| Vocal Takes | Selectie · Comp-penseel | Crossfade ▾ | Gebruik deze take · Maak losse audio · Open in Productie |
| Audio Editor | Tijdselectie · Tijd+frequentie | Golfvorm ⇄ Spectrogram · Zero-crossing | Voorbeluisteren · Toepassen · Herstellen · Leer ruis |
| Nodes | Selectie · Pan/Zoom | **Flow ⇄ Radial ⇄ Mesh** · Filter: All (63) / Active | Zoek node · Categorie ▾ · Live Stream aan/uit |

Op tablet tonen alleen de linker- en rechtergroep iconen + tekst bij selectie; de middengroep klapt in tot **View ▾**. Op mobiel blijft alleen de actieve tool + **Tools ▾** + de eerste contextactie zichtbaar.

**Z7 Inspector — vaste kaartvolgorde per selectie**

| Selectie | Kaart 1 (open) | Kaart 2 | Kaart 3 | Kaart 4 | Kaart 5 (dicht) |
|---|---|---|---|---|---|
| Spoor | Spoor (naam, kleur, input, M/S/R) | Routing (Uitgang, Sends, Sidechain) | FX-keten | Automatisering | Geavanceerd |
| Clip | Clip (naam, positie, lengte, gain) | Takes / Comp | Fades en stretch | Clip-automatisering | Bron en bestand |
| Map (Track Stack) | Map (naam, kleur, type Folder/Σ) | Kindsporen | Bus-routing (alleen Σ) | FX op bus (alleen Σ) | — |
| Mixerkanaal | Kanaal (fader, pan, fase) | Routing | Inserts | Sends | Geavanceerd |
| Plug-in | Hoofdparameters | Automatiseren | Presets | Volgorde (Omhoog/Omlaag/Positie) | Geavanceerd |
| Node / Agent | Status (`LIVE DSP` / `DESIGN PREVIEW`) & spoor/bus | Live telemetrie | Hoofdparameters | Open in Studio / Rack | Geavanceerd |
| Niets | Project (BPM, maatsoort, toonsoort, sample rate) | Master | — | — | — |

Een ingeklapte kaart toont altijd een samenvatting in de kopregel, bijvoorbeeld `Sends · 2 actief` of `FX-keten · 4 · 1 bypass`.

**Z8 Statusregel** — links de hint van het gefocuste element, rechts CPU, samplefrequentie, **Services** (huidige knop, ongewijzigd) en **Telemetrie ▸**. De huidige footer-utilities *Cloud Presets*, *Library*, *Pitch* en *Recordings* verhuizen naar Z5 (zie 3.2); in Z8 blijft alleen status.

#### 2.4 Tablet en mobiel — wat waarheen verhuist

```text
TABLET 768–1279 px                           MOBIEL 320–767 px
┌Z1──────────────────────────────────┐       ┌───────────────────────────┐
│ ☰ Menu │ My Beat ● │ 🔍 │ 👤     │       │ ☰  My Beat ●        🔍  │  Z1
├Z2──────────────────────────────────┤       ├───────────────────────────┤
│[B][I][X][A]│⏮ ▶ ■ ● ⟲│004:2│124│▮▮│       │  ▶   ■   ●   │ 004:2 124 ▾│  Z2 (LCD tik = pop-over)
├Z3──────────────────────────────────┤       ├───────────────────────────┤
│ Playlist · Rack · Piano · Mixer  ⇄ │       │ ↖ Tools ▾  │ ⊟ Mappen  ⋯ │  Z4
├Z4──────────────────────────────────┤       ├───────────────────────────┤
│ ↖ ✎ ✂ │ View ▾ │ ⊟ Mappen  A  │       │ ▸ 📁 Drums   M S │▓▓░▓▓  │
├────────────────────────────────────┤       │ ▾ 📁 Vocals  M S │       │  Z6
│ Z6 werkvlak (volle breedte)        │       │    Lead  ⓘ   M S │▓▓▓▓   │  ⓘ opent Inspector-blad
│ Browser = lade van links (B)       │       │                           │
│ Inspector = blad van rechts (I)    │       ├───────────────────────────┤
├Z8──────────────────────────────────┤       │ 🎛Play 🥁Rack 🎹Piano 🎚Mix ⋯│  Z3 als onderste tabbalk
│ Hint · CPU · Services              │       └───────────────────────────┘
└────────────────────────────────────┘
```

#### 2.5 Wie ziet welke knoppen

**Twee weergaveniveaus** (schakelaar in ☰ Menu › View en in Z1 naast de projectnaam als `Simple ⇄ Pro`). **Iedereen start in *Simple*:** gasten, nieuwe accounts en elk nieuw apparaat. De keuze voor *Pro* wordt daarna onthouden per gebruiker.

| Onderdeel | Simple | Pro |
|---|---|---|
| Z1 Menubalk | File · Edit · View · Help | Alle acht menu's |
| Z2 Control Bar | Transport, LCD positie + tempo, B/I/X | Alles, inclusief A, E, maatsoort, toonsoort, CPU |
| Z4 Gereedschap | Selectie · Potlood · Schaar | Alle zeven tools + secundair gereedschap |
| Z5 Browser | Project · Presets · Recordings | All folders inclusief Plug-ins en Splice |
| Z7 Inspector | Kaart 1 en 2 | Alle kaarten inclusief Geavanceerd |
| Mixer | Fader, pan, M/S, 2 sends | Inserts, sends, sidechain, compact/breed |
| Vocal Chain | Drie stappen: Kies bron · Vorm je stem · Luister & bewaar | Per slot bypass, numerieke waarden en volgorde |

Niets wordt in *Simple* onbereikbaar: elke verborgen actie blijft via `⌘K` vindbaar en via het menu-item **Show in Pro** één klik weg.

**Accountrollen** (bestaand model uit `STUDIO-ACCOUNT.md` en `STUDIO-MEMBERSHIPS.md`; Account staat nu linksboven en verhuist naar 👤 rechts in Z1):

| Rol | Wat verschijnt extra | Plek | Bij ontbrekend recht |
|---|---|---|---|
| Gast (niet ingelogd) | **Sign in** naast de opslagstatus; lokaal opslaan en bewerken blijft volledig | Z1 #3 | Cloudmappen tonen een slot + “Log in voor cloudopslag” |
| Lid, in afwachting / zonder pakket | Status *In afwachting* in 👤-menu | Z1 👤 | Cloud-acties zichtbaar maar uitgeschakeld met reden |
| Starter | **Save cloud session** in File en in *Recordings* | Z1 File, Z5 | *Cloud presets* toont “Beschikbaar vanaf Pro” |
| Pro / Studio | **Cloud presets** opslaan en laden | Z5 › Presets › Cloud presets, Inspector › Presets | — |
| Eigenaar (`info@jamaldrenthe.com`) | **Admin dashboard** en private Production Starter | Alleen in 👤-menu, nooit in Z2–Z4 | Andere accounts zien geen tab (server geeft 403) |

Knoppen voor rechten die iemand niet heeft blijven zichtbaar met reden (zodat het systeem leerbaar blijft), behalve het Admin dashboard: dat bestaat voor anderen niet.

AI-functies (Mix Copilot, AI Command) krijgen één vaste plek: **Mix › Mix Copilot** en `⌘K`, plus de bestaande zwevende chatknop rechtsonder. Geen AI-knoppen in Z2 of Z4.

#### 2.6 Zelf indelen: verslepen, verplaatsen en vastzetten

De indeling uit 2.2 is de **standaard**, geen keurslijf. Elke zone, elk paneel en elke knopgroep kan de gebruiker verslepen, net zoals in Audition (dockbare panelen) en FL Studio (zwevende vensters). Verplaatsen hoort bij hetzelfde systeem als inklappen: één indelingsmodel, per werkruimte opgeslagen.

**Wat kan worden verplaatst**

| Onderdeel | Hoe verslepen | Mogelijke plekken | Vast (niet verplaatsbaar) |
|---|---|---|---|
| Panelen: Browser, Inspector, Mixer, Piano Roll, Audio Editor, History | Sleep aan de **greep ⠿** in de paneelkop | Links · rechts · onder · als tab bij een ander paneel · **zwevend venster** | — |
| Knopgroepen in de Control Bar (Z2): paneeltoggles, transport, LCD, modus, werkruimte, zoeken | Sleep aan de **greep ⠿** links van de groep | Elke volgorde binnen Z2; paneeltoggles dus ook rechts zoals in Logic | Transport blijft altijd in Z2 |
| Knoppen binnen een groep (Z2 en Z4) | **View › Customize toolbar**, daarna slepen | Volgorde binnen de groep, of verbergen naar het **»**-overloopmenu | Play, Stop, Opnemen en de positie kunnen niet worden verborgen |
| Werkruimte-tabs (Z3) en de onderste tabbalk op mobiel | Tab lang indrukken of slepen | Volgorde; op mobiel kies je welke vier tabs vast staan, de rest staat onder **More** | — |
| Inspector-kaarten | Sleep aan de kaartkop | Volgorde binnen de Inspector, per selectietype onthouden | — |
| Browsermappen en favorieten | Sleep een map | Volgorde van hoofdmappen; favorieten bovenaan | *This project* staat altijd bovenaan |
| Spoormappen, sporen en mixerzones | Sleep aan spoorheader of zonekop | Zie 3.3 en 3.4 | Master staat altijd rechts in de mixer |

**Hoe slepen werkt**
- Tijdens het slepen verschijnen **dockvlakken** (links, rechts, onder, midden = als tab) met een blauwe voorvertoning van de nieuwe plek. Loslaten buiten een dockvlak = zwevend venster.
- Zwevende vensters zijn verplaatsbaar en van grootte te veranderen, blijven binnen het browservenster en hebben een knop **Return to dock**.
- **Toetsenbord en touch zonder slepen:** elk paneel heeft in het ⋯-menu van de kop **Move to ▸ Links / Rechts / Onder / Zwevend**. Op touch: lang drukken op de greep, dan de doelplek tikken.
- **View › Lock layout** voorkomt per ongeluk verslepen tijdens het spelen; de grepen worden dan verborgen.
- Verslepen raakt nooit de audio-engine, het transport, de opname of de selectie, zoals ook geldt voor inklappen.

**Opslaan en terugzetten**
- Een gewijzigde indeling wordt automatisch onthouden voor de actieve werkruimte (bijvoorbeeld *Productie*). Gewijzigde presets krijgen een stip: `Productie •`.
- **Window › Save layout as…** maakt een eigen werkruimte-preset (bijvoorbeeld *Mijn beat-setup*).
- **Window › Reset layout** zet de actieve werkruimte terug naar de standaard uit 2.2 en 3.6.
- Indelingen worden per apparaatklasse opgeslagen (desktop, tablet, mobiel), zodat een brede desktopindeling een telefoonscherm niet onbruikbaar maakt. Ingelogde gebruikers krijgen hun indeling op elk apparaat van dezelfde klasse terug.

**Grenzen per schermformaat**

| Scherm | Mogelijk | Niet mogelijk |
|---|---|---|
| Desktop (≥ 1280 px) | Alles hierboven, inclusief zwevende vensters | — |
| Tablet (768–1279 px) | Panelen links/rechts/onder, volgorde van knopgroepen en tabs | Zwevende vensters (worden een blad) |
| Mobiel (< 768 px) | Volgorde van de onderste tabbalk, Inspector-kaarten, mappen en sporen | Panelen naast elkaar of zwevend; transport is vast |

Komt een opgeslagen indeling niet op het scherm (bijvoorbeeld na verkleinen van het venster), dan klappen panelen in volgens de regels van 3.5. De gebruiker krijgt één melding *Indeling aangepast aan schermbreedte* met **Ongedaan maken**.

**Verplaatsbaarheid in Simple en Pro.** In *Simple* kun je panelen in- en uitklappen en van plek verwisselen. *Customize toolbar*, zwevende vensters en eigen presets opslaan zitten in *Pro*.

---

### 3. Mappenstructuur en inklapgedrag

> [!TIP]
> **Gouden regel:** alles wat niet nodig is voor de huidige handeling klapt met één klik, toets of tik in, en klapt terug zonder audio-onderbreking of verlies van opname, selectie of afspeelpositie. Inklappen verandert alleen presentatie; de audio-engine en projectdata leven boven de layout en worden nooit opnieuw gemount.

#### 3.1 Drie soorten mappen, drie plekken

| Soort map | Waar | Wat zit erin | Doel |
|---|---|---|---|
| **Browsermap** | Z5 links | Bestanden, presets, plug-ins, opnames | Vinden en naar het project slepen |
| **Spoormap (Track Stack)** | Z6 Playlist en Vocal-tijdlijn | Sporen | Arrangement overzichtelijk houden |
| **Mixerzone** | Z6/Z8 Mixer | Mixerkanalen | Mixer overzichtelijk houden |

Een spoormap in de Playlist en de bijbehorende mixerzone zijn **dezelfde groep**: klap je *Drums* in de Playlist in, dan klapt de mixerzone *Drums* niet automatisch mee (verschillende taken), maar hernoemen, kleur en volgorde blijven gelijk.

#### 3.2 Browser (Z5) — vaste mappenboom

```text
🔍 Search library…                          [☆ Favorites] [⊟ Collapse all]
▾ 📁 This project                            ← standaard open
    ▸ Audio in project (12)
    ▸ Patterns (4)
    ▸ Automation clips (3)
    ▸ Unused (2)                             ← opruimhulp, alleen Pro
▸ 📁 Recordings                              ← huidige "Recordings"
    ▸ Vocal sessions
    ▸ Takes per session
▸ 📁 Library
    ▸ Starter beats
    ▸ My samples (private packs)             ← huidige "Private Sample Packs"   [Lid]
    ▸ Splice (local)                         ← huidige "Splice Library"          [Pro]
    ▸ Instruments
▸ 📁 Plug-ins                                                                    [Pro]
    ▸ JD Suite (Denoise, PeakGuard, Tune X, …)
    ▸ Visual & Metering (Cymatic Engine 2D/3D/4D, LUFS)
    ▸ Dynamics · EQ & filter · Space & delay · Pitch · Restoration
▸ 📁 Presets
    ▸ Vocal Chains (Clean Lead, …)
    ▸ Mixer channels
    ▸ Plug-in presets
    ▸ Cloud presets                          ← huidige "Cloud Presets"           [Lid]
▸ 📁 Templates
    ▸ Empty beat · Vocal recording · Mix & master
```

Gedrag:
- **Auto-collapse** (standaard aan, FL Studio-stijl): openen van een hoofdmap sluit de andere hoofdmappen. Uit te zetten in het ⋯-menu van de browser.
- **Zoeken** klapt alleen mappen met treffers open en markeert de treffer; zoekveld leegmaken herstelt de vorige open/dicht-stand.
- **Rechtsklik / lang drukken op map:** Openen · Alles eronder inklappen · Toevoegen aan favorieten · Toon in project (alleen *This project*).
- **Rechtsklik op item:** Voorbeluisteren · Toevoegen aan geselecteerd spoor · Toevoegen als nieuw spoor · Favoriet.
- **Nieuwe items landen vast:** import → *This project › Audio in project*; nieuwe opname → *Recordings › Takes per sessie*; opgeslagen preset → *Presets › [type]*.

#### 3.3 Spoormappen (Track Stacks) in de Playlist

Een nieuw project start met deze vaste indeling (leeg = map verborgen tot er een spoor in komt):

```text
▾ 📁 Drums          Folder     Kick · Snare · Hats · Perc
▾ 📁 Bass           Folder     Bass · Sub
▾ 📁 Music          Σ bus      Keys · Pads · Synths · Samples     ← Music-bus = doel van de Lead-ducking
▾ 📁 Vocals         Σ bus      Lead Vocal · Doubles · Ad-libs · Harmony (Tune X)
▾ 📁 FX Returns     Folder     Room · Delay
  🎚 Master
```

| Onderdeel | Plaats en gedrag |
|---|---|
| **Mapkop** (32 px) | Van links: chevron ▸/▾ · kleurstrook · naam · aantal sporen · type-badge (Folder / Σ) · M · S · minimeter. Volume-fader alleen bij Σ. |
| **Ingeklapt** | Eén rij met samengevoegde clip-miniaturen over de tijdlijn; M/S werken op alle kindsporen. |
| **Uitgeklapt** | Kindsporen ingesprongen (16 px) met eigen header. |
| **Folder vs. Σ bus** | *Folder* is alleen visueel + gezamenlijke M/S. *Σ bus* routeert kindsporen naar één bus (fader, inserts, sends). Omzetten kan via Inspector › Map, met bevestiging en één undo. |
| **Maken** | Selecteer sporen → `⌘G` of Track › Nieuwe map › Folder / Σ bus, of rechtsklik op spoorheader. |
| **In/uitklappen** | Klik chevron · `Alt`+klik = alle mappen · Z4-knop **⊟ All folders** · View › All folders in/uit. |
| **Slepen** | Spoor naar mapkop = erin; naar boven/onder de map = eruit. Toetsenbord-alternatief: Track › Verplaats naar map ▾. |
| **Takes en automation** | Take Folders en automation-lanes zijn sublanes onder het spoor; ingeklapt tonen ze een badge (`Comp · 3 takes`, `Auto · 1`). Automation blijft hoorbaar actief als hij is ingeklapt. |
| **Mobiel** | Mappen standaard ingeklapt behalve de map van het geselecteerde spoor. Tik op mapkop = in/uit, lang drukken = mapmenu. |

#### 3.4 Mixerzones

Mixer van links naar rechts in vaste volgorde, elke zone met een eigen inklapbare kop:

```text
│ Drums ▾ │ Bass ▸ │ Music (Σ) ▾ │ Vocals (Σ) ▾ │ FX Returns ▾ │ ║ Master │
```

- **Ingeklapte zone** = één smalle strip (36 px) met naam verticaal, gezamenlijke meter en, bij Σ, de busfader.
- **Strip-secties** (verticaal, per zone of globaal in/uit via Z4): Input/Routing · Inserts · Sends · EQ-mini · Fader. *Alleen faders* is één knop in Z4.
- **Compact ⇄ Breed** in Z4 geldt voor de hele mixer.
- **Master** staat altijd rechts, kan niet inklappen en scrolt niet weg.

#### 3.5 Panelen

| Paneel | Standen | Toets | Standaard desktop | Standaard tablet | Standaard mobiel |
|---|---|---|---|---|---|
| Browser Z5 | Open (versleepbaar 200–400 px) · Rail 48 px · Dicht | `B` | Open | Dicht (lade) | Blad via tabbalk |
| Inspector Z7 | Open (280–420 px) · Dicht | `I` | Open | Dicht (blad) | Blad via ⓘ |
| Dock Z8 | Open (versleepbaar) · Dicht | `X`/`E` | Dicht | Dicht | n.v.t. (tab) |
| Editorwerkbalk Z4 | Volledig · Compact | — | Volledig | Compact | Compact |
| Statusregel Z8 | Aan · Uit | View-menu | Aan | Aan | Uit (hint in toast) |

Dubbelklik op een scheidingslijn klapt het aangrenzende paneel in of uit. Alle standen worden per werkruimte-preset onthouden; **Window › Reset layout** zet alles terug naar deze tabel.

#### 3.6 Werkruimte-presets — wat open en dicht staat

| Preset | Z3-tab | Browser | Inspector open op | Dock | Mappen |
|---|---|---|---|---|---|
| **Productie** (standaard) | Playlist | Open, *This project* | Spoor | Dicht | Alle open |
| **Beat maken** | Channel Rack | Open, *Library* | Dicht | Piano Roll | Drums open, rest dicht |
| **Vocal & opname** | Vocal › Opnemen | Rail | Clip › Takes | Dicht | Vocals open, rest dicht |
| **Mix & master** | Mixer | Dicht | Kanaal › Routing | n.v.t. | Mixerzones open, Master vast |
| **Audio-edit** | Playlist | Dicht | Clip | Audio Editor 50 % | Alleen map van de clip open |
| **Compact** | Laatst gebruikte | Dicht | Dicht | Dicht | Alles dicht behalve selectie |

Wisselen van preset verandert nooit transport, afspeelpositie, opname-arm, selectie of projectdata.

#### 3.7 Instrumenten op sporen: invoegen, vervangen, verwijderen

Elke standaardmap is een startpunt. Sporen kunnen altijd worden toegevoegd, vervangen en verwijderd, ook binnen de standaardmappen.

| Actie | Waar | Wat er gebeurt | Behouden blijft |
|---|---|---|---|
| **Spoor invoegen** | **+** onderaan elke mapkop · **+ Spoor ▾** in Z4 · Track › Nieuw · sleep een instrument uit de Browser naar de map of tussen twee sporen | Kies Instrument, Audio, Sampler of Drumkit. Het spoor komt in die map, met een eigen mixerkanaal in de bijpassende mixerzone. | Bestaande sporen, routing en mapvolgorde |
| **Replace instrument** | Klik op de instrumentnaam in de spoorheader · rechtsklik › Replace instrument · sleep een instrument uit de Browser óp een spoor | Instrumentkiezer met zoekveld en voorbeluisteren. Nieuw instrument neemt de plek over. Bouwt voort op de bestaande `switchInstrumentType` in `InstrumentWindow`. | Noten en patronen, spoornaam, kleur, mixerkanaal, effecten, sends, automatisering van volume/pan. Parameters die het nieuwe instrument niet heeft, worden als verweesde lanes getoond in plaats van gewist. |
| **Spoor verwijderen** | Rechtsklik › Verwijderen · `⌫` op geselecteerd spoor · Track › Verwijderen | Bevestiging als het spoor clips, effecten of automatisering heeft, met een samenvatting (*3 clips, 2 effecten*). Eén undo-stap. | Andere sporen. Een lege standaardmap blijft bestaan als lege kop met **+**. |
| **Spoor dupliceren** | Rechtsklik › Dupliceren · `⌘D` | Kopie met instrument, effecten en optioneel clips (keuze in het dialoogvenster) | — |
| **Verplaatsen naar map** | Slepen of rechtsklik › Verplaats naar map ▾ | Spoor verhuist; in een Σ-map gaat de uitgang automatisch naar die bus | Effecten en automatisering |
| **Mappen zelf** | Rechtsklik op mapkop | Hernoemen, kleur, nieuwe map, map verwijderen (sporen blijven, of samen verwijderen) | — |

In *Simple* zijn Invoegen, Vervangen en Verwijderen beschikbaar; Dupliceren met opties en Folder ⇄ Σ omzetten zitten in *Pro*.

#### 3.8 Effecten op sporen: één keten, vier niveaus, CapCut-stijl tijdlijn

**Eén bron van waarheid.** Elk spoor heeft één effectketen. De spoorheader, de mixer en de Inspector tonen **dezelfde** keten. Wat je op het spoor plaatst, verschijnt direct als insert in het mixerkanaal van dat spoor, en omgekeerd. Er is nooit een aparte, onzichtbare tweede keten.

```mermaid
flowchart LR
    Clip["Clip-effecten (per clip)"] --> Inst["Instrument of audiobron"]
    Inst --> Chain["Spoorketen = mixerinserts (1, 2, 3 …)"]
    Region["Effectblokken op de tijdlijn (CapCut-stijl)"] -.->|"actief tussen begin en eind"| Chain
    Chain --> Sends["Sends (Room, Delay)"]
    Chain --> Out["Uitgang: map-bus of Master"]
```

**De vier niveaus waarop een effect kan zitten**

| Niveau | Wat het doet | Waar je het plaatst | Waar je het terugziet |
|---|---|---|---|
| **1. Clip-effect** | Bewerkt alleen één clip, gaat mee bij verslepen, knippen en kopiëren. Voortbouwend op de bestaande *Clipeffecten* in de Vocal plug-incatalogus. | Sleep een effect op een clip · rechtsklik clip › Effect toevoegen · Inspector › Clip › Clip-effecten | **fx**-badge op de clip met aantal; Inspector › Clip |
| **2. Spoor-effect** | Bewerkt het hele spoor, altijd actief. | **fx**-knop in de spoorheader · sleep een effect op de spoorheader · mixer **+ Insert** · Inspector › FX-keten | Spoorheader (fx-strip) **én** mixerinsert, dezelfde keten |
| **3. Effectblok op de tijdlijn** (CapCut-stijl) | Een effect dat alleen tussen begin- en eindpunt actief is, met in- en uitfaden. Zoals een video-effect in CapCut boven je clip ligt. | Sleep een effect uit de Browser naar de **effectstrook** onder het spoor · rechtsklik op de tijdlijn › Effect block here | Gekleurd blok in de effectstrook; in de mixer als insert met een **⏱**-label (*actief op tijdlijn*) |
| **4. Bus- en send-effect** | Gedeeld effect voor meerdere sporen (Room, Delay, Σ-map). | Mixer › FX Returns of Σ-mapkop › fx | Mixerzone FX Returns of mapkanaal |

**De effectstrook (niveau 3) in detail**
- Onder elk spoor zit een smalle, inklapbare **effectstrook** (16 px ingeklapt, 32 px open), net als de effectlaag in CapCut. Ingeklapt is hij een dunne balk met gekleurde blokjes.
- Een **effectblok** heeft: naam, kleur per effecttype, sleepbare randen voor begin en eind, fade-handgrepen links en rechts, en een sterkte-schuif (*Mix %*) direct op het blok.
- **Stapelen:** meerdere blokken mogen overlappen. Ze staan dan onder elkaar in de strook; de bovenste wordt als laatste verwerkt. Volgorde wijzigen door verticaal te slepen.
- **Bewerken:** dubbelklik opent het effect; rechtsklik › Splitsen op afspeelkop, Dupliceren, Kopiëren naar ander spoor, Omzetten naar spoor-effect, Verwijderen.
- **Verplaatsen met de muziek:** blokken staan op maat en tel en volgen tempowijzigingen. Optie *Aan clip vastmaken* laat een blok meebewegen met de clip eronder.
- **Technisch:** een effectblok is een gewone insert in de spoorketen waarvan de *Mix* buiten het blok op 0 staat en binnen het blok met een ramp naar de ingestelde waarde gaat. Daardoor is er geen tweede audiograph nodig, kost het blok buiten zijn bereik geen hoorbaar verschil, en klinken preview, playback en export hetzelfde. Dit hergebruikt de automatiseringslaag uit 5B.

**Effecten toevoegen: de vijf manieren**

| Manier | Hoe | Voor wie |
|---|---|---|
| Slepen uit de Browser | Effect uit *Plug-ins* naar clip, spoorheader, effectstrook of mixerinsert | Iedereen |
| fx-knop op het spoor | **fx** in de spoorheader opent de effectkiezer met tabs *Spoor* · *Clip* · *Tijdlijnblok* | Iedereen |
| Mixer | **+** in een leeg insertslot | Iedereen |
| Inspector | FX-keten › **Add effect** | Iedereen |
| Effectkiezer met snelvoorbeelden | Zoeken, categorieën (Dynamics, EQ & filter, Ruimte & delay, Pitch, Creatief, Herstel) en **voorbeluisteren op de selectie** voordat je toepast, zoals effectpreviews in CapCut | Iedereen; categorie *Herstel* en numerieke waarden in *Pro* |

**Volgorde, aan/uit en verwijderen.** In de fx-strip van het spoor en in de mixer: verslepen om de volgorde te wijzigen, of **Omhoog**, **Omlaag** en **Verplaats naar positie** zonder slepen. Elk effect heeft aan/uit (bypass), **Kopiëren**, **Plakken op ander spoor** en **Verwijderen**. Elke wijziging is één undo-stap. Een spoor met effecten toont in de header een fx-strip met maximaal drie effectnamen en `+2` voor de rest; ingeklapt alleen het **fx 5**-badge.

**Wat in Simple zichtbaar is.** De fx-knop op het spoor, effecten op clips en effectblokken op de tijdlijn met *Mix %*. Volgorde, bypass en verwijderen werken altijd. Numerieke parameters, sidechain en Pre/Post sends staan in *Pro*.

**Grenzen.** Het aantal tegelijk actieve effecten blijft gebonden aan wat de browser stabiel kan verwerken; de CPU-meter in Z2 toont dat en waarschuwt in amber voordat er dropouts zijn. Effectblokken gebruiken alleen effecten die zonder klikken aan en uit kunnen ramp-en; effecten die dat niet kunnen (bijvoorbeeld zware pitch-verwerking) zijn alleen als clip- of spoor-effect beschikbaar en tonen die reden in de kiezer.

---

### 4. UI/UX Contract & DAW-ergonomie

**Vaste studio bovenaan.** Projectnaam, opslagstatus, transport, tijdpositie en opname blijven op hun plek. Vanuit Productie en Vocal Studio hanteert dezelfde actie dezelfde naam en toetsenbordbediening. Navigatie wisselt het actieve paneel of de workspace, niet de projectidentiteit of audiomotor. Geen permanente marketingtekst in de werkruimte.

**Kleur heeft betekenis.** Donker glas, subtiele diepte en de tokens uit `Studio-285-Visuals` (zie 12.1) vormen de visuele basis:
- **Cyaan (`#78e7ff`):** directe bediening, geselecteerde sporen, focus-rings en actieve paneeltoggles.
- **Violet (`#8b6fff`):** automatisering, curves, sidechain-detectieroutes en 4D-modus.
- **Emerald (`#7ae7cd`):** live actieve status, `LIVE DSP`-nodes en draaiende verbindingen.
- **Amber (`#ffd08a`):** waarschuwingen, bypass/solo-status en niet-opgeslagen wijzigingen.
- **Rood:** opnemen, arm-status en oversturen (clipping).
- Elke toestand krijgt ook tekst of een symbool; kleur alleen is nooit genoeg. Primaire tekst haalt **WCAG 2.2 AA** voor contrast. Units staan direct bij waarden: `dBFS`, `dBTP` en `LUFS` zijn niet uitwisselbaar.

**DAW-parameterbediening (spiergeheugen):**
- **Dubbelklik / dubbeltik** op een fader of draaiknop reset direct naar de standaardwaarde (`0.0 dB`, midden-pan, enz.).
- **`Shift` + slepen** schakelt over naar fijnafstelling (0,1 dB / 1 cent stappen).
- **Directe waarde-invoer:** klikken of tikken op de numerieke waarde opent een inline invoerveld met toetsenbord/touch.
- **Eén-actie Undo & Geschiedenispaneel (`H`):** elke macro, route-aanpassing of preset-toepassing is één benoemde transactie in een inklapbare *History*-lijst (zoals in FL Studio en Adobe Audition).
- **Hint-statusregel:** toont subtiel onderaan de studio de naam, exacte waarde en sneltoets van het gefocuste element (inklapbaar, geen hover-only vereiste).

**Actiehiërarchie & Toegankelijkheid.** Play, Stop, Record, huidige selectie en ongedaan maken zijn altijd bereikbaar (P0). Eerste niveau toont de veelgebruikte instellingen; extra DSP-parameters staan onder een inklapbare sectie **Geavanceerd**. Belangrijke touch-doelen zijn minimaal **44×44 CSS px** (waar haalbaar; compacte hardware-rasters bieden altijd een grotere alternatieve bediening). Geen hover-only knoppen. Een gesloten of ingeklapte plug-in mag de verwerking nooit uitschakelen; wisselen tussen 2D en 3D mag een parameter noch projectdata veranderen.

**Kernsneltoetsen (Desktop + extern toetsenbord op tablet):**

| Toets | Actie | Toets | Actie |
|---|---|---|---|
| `Space` | Play / Pauze | `B` / `I` / `X` | Browser / Inspector / Mixer in- of uitklappen |
| `R` | Opname starten/stoppen | `P` / `E` / `H` | Piano Roll / Audio Editor / History in- of uitklappen |
| `C` | Cycle / Loop aan/uit | `A` | Alle automation-lanes tonen/verbergen |
| `K` | Metronoom aan/uit | `1` t/m `7` | Bewerktools (Selectie t/m Zoom) |
| `M` / `S` | Geselecteerd spoor Mute / Solo | `⌘K` / `Ctrl+K` | Command Palette openen |
| `⌘Z` / `⇧⌘Z` | Ongedaan maken / Opnieuw | `Alt` + klik op map | Alle Track Stacks of browsermappen inklappen/uitklappen |

Gebruik de [JD Adaptive UI Engineering skill](https://github.com/JamalDrenthe/agent-skills-jd/tree/a96058325ff9c14520c356b0f21bcc1b572a3410/skills/adaptive-ui-engineering) en de [Investbotiq 3D Effects skill](https://github.com/JamalDrenthe/agent-skills-jd/tree/a96058325ff9c14520c356b0f21bcc1b572a3410/skills/investbotiq-3d-effects).

---

### 5. Schermen en workflows

#### A. Mixer en routing: van lead naar bus en detector

**Belangrijkste werkruimte.** De Mixer kan worden geopend in de onderste dock (`X`) of als hoofdweergave (*Mix & Master* workspace). Kanalen zijn gegroepeerd in **inklapbare mixerzones** (*Vocals*, *Instrumenten*, *Bussen & FX Returns*, *Master*) met een schakelaar voor **Compact (Narrow)** en **Breed (Wide)**. Binnen elke strip zijn *Inserts* en *Sends* per blok inklapbaar. Boven de mixer verschijnt de selectie **Lead Vocal / Insert 10**. De rechter Inspector krijgt één tab **Routing** met inklapbare kaarten voor **Uitgang**, **Sends**, **Sidechain** en **Signaalpad**. Een sendregel toont doel, niveau, Pre of Post en Aan of Uit; **Voeg send toe** opent een doelzoeker. Een kleine kaart toont de route grafisch, maar dezelfde route is volledig via tekst en knoppen te wijzigen. Op mobiel opent Routing vanaf het geselecteerde kanaal; de scope van het kanaal staat bovenaan het blad.

**Klikpad.** Mixer (`X`) → Lead Vocal → Routing → Voeg send toe → Room → Post → stel in op −12 dB → selecteer Music → Compressor → Key input → Lead Vocal. Speel de referentiepassage. De Room return krijgt signaal, Music duikt bij de stem en de lead blijft rechtstreeks hoorbaar. De sidechainverbinding is een detectiesignaal en mag niet ook hoorbaar op Music terechtkomen.

**Afwijkingen.** Een ongeldige lus wordt geweigerd vóórdat iets wordt toegepast. Toon bijvoorbeeld: *“Room loopt al terug naar dit kanaal. Kies een ander doel.”* Bij ontbrekende of gemute bron: benoem de bron en wat de detector doet. Verwijderen vraagt niet om verlies van de hele bus: verbreek deze verbinding als één undo-actie. Veranderen van Pre of Post mag het signaal niet dubbel routeren. Limiteer feedback, gebruik ramps bij omschakelen en test solo, mute, master en meerdere sends.

**Datacontract.** Eén benoemde uitgaande route plus nul of meer sends op stabiele ID’s. Sidechain is een aparte rand zonder hoorbare output. Migreer oude Room en Delay instellingen zonder niveaus of routevolgorde te veranderen. Geen nieuwe audio-engine en geen automatische herbouw van de actieve graph tijdens een take. Een ongeldige opslagsituatie moet afbreken met herstelroute, niet stilzwijgend audio weglaten.

#### B. Automation: van echte regelaar naar Playlist

**Regelaar.** Naast een ondersteunde regelaar staat **Automatiseren** (ook bereikbaar via rechtsklik, toetsenbord en touch). Als de parameter niet kan worden geautomatiseerd, toon de reden; maak geen dode lane. Het doel wordt gelabeld als **Lead Vocal › JD Denoise › Reduction** of een gelijksoortig volledig pad. Toon waarde, eenheid, huidige leesstatus en een springknop naar het bronapparaat.

**Klikpad.** Open de geselecteerde plug-in → Automatiseren → **Open in Playlist**. Bestaat al een Suite lane voor dit doel, klap deze open; maak geen tweede lane. Teken twee punten binnen één maat, wijzig de curve van Lineair naar Stap, speel vanaf vóór de curve, seek en loop. Klap alle lanes in met toets `A` — de automatisering blijft hoorbaar actief terwijl het spoor een violette badge toont (`Auto · 1`). Zet de lane tijdelijk uit; de handmatige basiswaarde wordt getoond. Bewaar en heropen. Bounce of export gebruikt dezelfde curve als live playback.

**Model en gedrag.** Stabiel adres via project, scope, spoor of clip, device UID en parameter-ID, nooit op label of lijstpositie. Projectlanes volgen tempo via bestaande tijdconversie. Clipgebonden lanes volgen de clip en overleven trim, split en stretch. Fase 1 biedt **Lezen**, **Uit** en puntbewerking; schrijfmodi zoals Touch en Latch blijven uit scope. Sla bronwaarden en lane-identiteit apart op. Bij verwijderen van een device blijft een verweesde lane herkenbaar en herstelbaar. Plug-inherordening wisselt nooit de eigenaar van een curve.

#### C. Guided Vocal Chain: van eerste take naar een hoorbare mix

**Werkruimte.** In de bestaande Vocal Mixer (en via de workspace *Vocal & Opname*) komt een tab **Vocal Chain**. **Beginner** ziet drie inklapbare stappen: **Kies bron**, **Vorm je stem** en **Luister & bewaar**. **Expert** blijft bij dezelfde keten en ziet per inklapbare plug-instrip bypass, numerieke waarden, slotvolgorde (**Omhoog**, **Omlaag**, **Verplaats naar positie**) en details. Begin met de huidige volgorde en verhard geen conceptvolgorde als DSP-eis: de nieuwe uitleg kan Clean-up, EQ, Comp, De-ess, Tune en Space groeperen zonder bestaande sessies te herschikken. Een doelbewust omgeplaatste Tune of Denoise wordt als een expliciete rackwijziging getest.

**Klikpad.** Selecteer Lead Vocal → kies een schone eerste take → kies preset **Clean Lead** → wijzig Air of Ruimte → luister A droog en B bewerkt op vergelijkbaar volume → pas toe → maak ongedaan → opnieuw toepassen → exporteer. Preset selecteren is eerst **Voorbeeld**; **Toepassen** schrijft pas het project. Een live opname blijft droog beschikbaar en bestaande monitoring blijft expliciet. Toon welke parameters een macro bestuurt en hanteer één undo-actie voor een macrowijziging.

**Randgevallen.** Geen bron: bied Import of kies een clip; geen micrechten: uitleg en importalternatief; geen gemeten niveau: toon *Geen signaal*. Wanneer een macro een geautomatiseerde parameter raakt, laat de automation intact en benoem of de macro de basiswaarde wijzigt of niets doet tijdens Lezen. Silent fallback of ongevraagde upload van audio is uitgesloten.

#### D. Takes en comping: rondreis tussen Vocal en Productie

**Klikpad.** Kies acht maten in Vocal Studio → zet Cycle aan (`C`) → neem drie takes op → maak een comp van drie korte selecties → open Productie → op het ingeklapte cliplabel staat **Comp · 3 takes**. Klik **Open takes** (of de inklap-chevron van de Take Folder) om naar dezelfde Vocal take folder te springen met selectie, afspeelpositie en clipidentiteit intact. Keer terug; speel en exporteer zonder dat losse takes dubbel hoorbaar worden.

**UI contract.** In de Playlist toont de ingeklapte clip uitsluitend de gekozen comp, geen ongevraagde rijexplosie. Op desktop kan later een inline inklapbare lane; op touch selecteer je een bereik met handles plus **Gebruik deze take** als alternatief voor swipe. Elk segment krijgt takebron en korte crossfade zichtbaar. **Maak losse audio** is een eigen, omkeerbare actie; het originele comp blijft bestaan.

#### E. Waveform, spectrale selectie en herstel

**Klikpad.** Selecteer een clip → open **Bewerk audio** (`E`, opent in de onderste dock of *Audio-edit* werkruimte) → standaard **Golfvorm**, daarnaast **Spectrogram** wanneer geldig beschikbaar. Gebruik een tijd- en frequentieselectie (met optionele *Zero-crossing* snap) om een klik te isoleren. Links staat de bron; rechts staan in een inklapbaar paneel effect, sterkte en bereik. **Voorbeluisteren** loopt alleen de selectie. **Toepassen** maakt een niet-destructieve bewerkingslaag; **Herstellen** verwijdert die laag. Ruisprofiel leren gebruikt de bestaande JD Denoise route in plaats van een apart systeem.

**Status en foutafhandeling.** Toon echte voortgang bij een werkende analyse, nooit vaste percentages die niets meten. Bij leeg bereik, stilte, ontbrekende bron, workerfout of te weinig geheugen: leg uit wat misgaat en bied *Terug naar golfvorm* of *Opnieuw analyseren*. Een snelle wissel van de selectie maakt oude analyseresultaten ongeldig. Bewaar selecties in broncoördinaten en vertaal ze na trim of stretch; test of dezelfde lettergreep dezelfde selectie houdt.

#### F. Master en export

**Klikpad.** Master → **Meten** → speel de gekozen passage af → vergelijk Peak `dBFS` en, zodra gebouwd, Momentary, Short-term en Integrated `LUFS` → reset desgewenst → kies bewust een loudnessdoel → preview na correctie → export (`⇧⌘E` of *Bestand → Exporteren*). Het bronproject verandert niet door meten. Normalize is optioneel en toont voorgenomen gain plus waarschuwing als de ceiling niet haalbaar is zonder limiter. Toon alleen `dBTP` wanneer een true-peak implementatie met oversampling en fixtures is gevalideerd.

**Exportstaten.** Kies hele sessie, selectie of stems. Geef format, samplefrequentie, effectstaart, doelketen en bestandsnaam op vóór renderen. Preview, live graph en export gebruiken dezelfde parameters. Bij annuleren blijft geen bestand met de status *Geslaagd* achter. Een fout houdt project en instellingen intact. Het uiteindelijke exportbestand is pas een geslaagde gate als het opnieuw kan worden ingelezen en tempo, lengte en mixgedrag kloppen.

#### G. Browser, Track Stacks & Workspace Presets *(Nieuw)*

**Klikpad — Mappen & Track Stacks.** Open de linker Browser (`B`) → zoek *"Room"* of klap *Presets → Vocal* uit (met *Auto-collapse* sluiten andere mappen automatisch voor rust). Selecteer in de Playlist drie drumsporen → kies in het menu *Spoor → Nieuwe Summing Stack* (of rechtsklik) → geef de naam **Drums**. Klap de stack in via de chevron: de drie sporen vouwen samen tot één overzichtelijke rij met miniatuur-clips, één fader en gezamenlijke meter, terwijl de audio ononderbroken doorspeelt.

**Klikpad — Workspace wisselen.** Klik rechtsboven op **Workspace → Mix & Master** (of gebruik *Window → Mix & master*): de Browser klapt in, de Mixer schuift open naar hoofdweergave, de Inspector opent op *Routing*, terwijl playhead, opname-arm en geselecteerde clip exact behouden blijven. Wissel terug naar **Productie** of draai het scherm op tablet/mobiel: de auto-collapse regels houden P0-bediening en het actieve werkvlak direct bruikbaar.

---

### 6. Van conceptvisual naar betrouwbare Studio functie

| Type effect | 2D bediening en aflezing | Wanneer 3D nuttig is | Bron van de weergave |
|---|---|---|---|
| EQ en filter | Logaritmische frequentieas en versleepbare banden; numerieke frequentie, gain en Q. | Optioneel tijdverloop, geen extra handeling om de frequentie exact te bepalen. | Filtercoëfficiënten en gemeten spectrum van het actieve kanaal. |
| Dynamics | Transfer curve, input, output, gain reduction en drempel. | Historie van pieken en reductie; criteria zijn ook in 2D leesbaar. | Echte gemeten envelop en detector, met expliciete stilte of ontbrekende frames. |
| Panning en stereo | Radar, fase en numerieke X/Y/Z of breedte. | Positie en traject van bronnen zijn daadwerkelijk driedimensionaal. | Pannerwaarden en gemeten links/rechts signaal; geen decoratieve nepmeters. |
| Delay en reverb | Tempo, feedback, wet/dry, tijdstrepen en gemeten staart. | Dezelfde echte taps of staart zichtbaar als veld of rimpels. | DSP telemetrie per device instance; bij uitgeschakelde send stopt de scène met pulseren. |
| Pitch en stem | Note in, note uit, doeltoon, cents en klavier, met onzeker of geen toon als eigen toestand. | Pitchring als optionele focal view; grafische notenbewerking blijft exact in 2D. | Metingen uit JD Tune X, geen simulatiedata uit de showcase. |
| AI voorstellen | Bron, voorstel, uitleg, toepassen, één undo. | Alleen als dimensies een meetbare betekenis hebben. | Gevalideerde modelrespons of lokale analyse, duidelijk gelabeld. Geen modelbeschikbaarheid suggereren wanneer die niet is bewezen. |

Alle **63 effecten** uit `Studio-285-Visuals` eerst mappen naar **bestaand hergebruik** (`LIVE DSP`), **vereist nieuw DSP** of **alleen ontwerp** (`DESIGN PREVIEW`, zie 12.3). Compressor, gate, EQ, Denoise en AutoPan-achtige functies bestaan op verschillende plekken; een nieuwe knop met dezelfde DSP geldt niet zonder productreden als een nieuw effect. Begin met maximaal één volledig herbruikbare plug-in bij de automationroute, bijvoorbeeld **JD Denoise Reduction**, of **Clipper** pas wanneer integratie en basiscode afzonderlijk zijn gevalideerd. Houd WebGL en complexiteit buiten de audiothread, pauzeer buiten beeld, bij ingeklapte plug-instrip en voor verminderde beweging (`prefers-reduced-motion`), ruim scene resources op, en kies één actieve 3D/4D-weergave per open editor. Bij uitval blijft 2D bruikbaar met dezelfde bediening.

---

### 7. Uitvoeringsvolgorde en verantwoordelijkheden

| Stap | Scope | Eigenaar en oplevercriterium |
|---|---|---|
| **0. Baseline en fixtures** | Leg huidige sends, tempo automation, Suite lanes, terugkeer tussen Productie en Vocal en bestaande presets vast. Maak een lokaal, rechtenvrij testproject. | JDot kan broncode bouwen en echte browsertests uitvoeren. Bewijsbundel: commit, testproject, startinstructie, referentie WAV en ontbrekende hardwarechecks. |
| **1. Eén verticale mixroute** | Lead → Room en Lead → Music detector; één Suite parameter vanuit Playlist; `track.getSettings()`-controle bij microfoon openen. Zichtbare route, mute/undo, heropenen en WAV. | Ontwikkelaar implementeert een beperkte patch in de bestaande graph (`PR 1`). JDot kan bouwen, testen en een ontwikkelpreview opleveren. Geen brede migratie of extra inserts voor deze gate. |
| **1b. DAW-shell, Design System & Inklapmodel** | Gestructureerde DAW-menubalk (8 menu's), vaste Control Bar met LCD + paneeltoggles (`B`/`I`/`X`/`P`/`E`/`A`), design tokens & JD-logo uit `Studio-285-Visuals` (`1f57dae`), inklapbare/verplaatsbare panelen & browsermappen, `Simple ⇄ Pro` (standaard `Simple`), Legacy-tab naar *Advanced*, en volledig Engelstalige labels (`src/i18n/en.ts`) zonder remount van de audio-engine. | Direct inzetbaar op alle schermformaten (320–2560 px) met behoud van afspeel- en opnamestatus (`PR 2`); bewezen met `MENU-01`, `FOLD-01`, `LAYOUT-01`, `WORK-01`, `UI-01`, `I18N-01` en `DESIGN-01`. |
| **2. Vocal workflow, Track Stacks & Smart Controls** | Guided Chain / Smart Controls op één effectketen, A/B op gelijk niveau, één macro als transactie, inklapbare Take Folder vanuit beide werkruimten, Folder/Summing Stacks + Workspace Presets, automatische RTL-meting, clip-fades & clip gain, en uitgebreide exportdialoog met bestaande stems + MP3. | JDot test fixtures, opname zonder dataverlies (`REC-01`), navigatie, toetsenbord en touch. Jamal beoordeelt of de flow, DAW-feeling en klank muzikaal bruikbaar zijn. |
| **2b. Live gedeelde sporen** | Production-mappen (*Drums*, *Bass*, *Music*) als live gekoppelde, ingeklapte Track Stacks op dezelfde bussen in Vocal Studio (vervangt *Import Production playlist mix*), voorafgegaan door een meetbare CPU/sync-spike. | Bewezen met `LINK-01` (beatwijziging direct hoorbaar in Vocal zonder opnieuw importeren). |
| **2c. Cymatic Engine plug-in (2D/3D/4D)** | Modulaire WebGL2 plug-in (`src/plugins/cymatics/`) als niet-destructieve parallelle tap op Master / Σ-bus / spoor, volledig Engelstalig, met pauze bij bypass/inklap/reduced motion. | Bewezen met `CYM-01` en `PERF-01` (`PR 3`); geen audio-onderbreking of niveauverandering. |
| **3. Audiobewerking & CapCut-stijl effectblokken** | Ruisprint eenvoudiger ontsluiten, spectrale selectie en herstel als afzonderlijk bouwpakket, Zero-crossing snap, inklapbare History-lijst en effectblokken op de tijdlijn (3.8 niveau 3). | Worker, non-destructieve bewerkingen, reproduceerbare audio en rollback (`EDIT-01`, `FX-01`). Eerst kleine selecties op 44,1 en 48 kHz. |
| **3b. Node / Agent Matrix pagina** | Aparte tab **Nodes** in Z3 met doorzoekbare lijst (63 catalogus + actieve project-nodes), **Flow / Radial / Mesh** weergaven, live event-stream en eerlijke `LIVE DSP` vs. `DESIGN PREVIEW` badges. | Bewezen met `NODE-01` (`PR 4`); één bron van waarheid met de mixer- en projectgraph. |
| **4. Master, back-up & groei** | Gevalideerde LUFS, lage-latency opnamemodus, MIDI Learn, sneltoetsprofielen (FL/Logic), optionele cloud-back-up in *Settings* (na R2-quota & emulator-regels), Freeze/Bounce en uitgebreide mixer-groepen. | Eerst bewijs van meter, export (`MASTER-01`, `EXPORT-01`) en `BACKUP-01`. Groei in capaciteit alleen bij gemeten behoefte en aantoonbaar stabiele CPU. |
| **5. Bibliotheek en geavanceerde tools** | Gecontroleerde browserprocessors (incl. eventuele WAM 2.0-evaluatie), extra Piano Roll verbeteringen en pas daarna breder AI. | Geen native VST3 of AU in de webclient. Voor externe DSP of modellen: bron, licentie, kosten, privacy en daadwerkelijke browserwerking vooraf bevestigen. |

ChatGPT-werk dat al op de ontwikkelbranch staat blijft in de Git-documentatie; geen parallelle implementatie beginnen zonder de branch, testresultaten en exacte overdracht te controleren. Voor dit rapport is geen code gewijzigd, niets gepusht en niets uitgerold. Bij uitvoering: eigen cloudcomputer, geen MSI-afhankelijkheid, geen betaalde API of GPU en geen Codex of ChatGPT Work zonder expliciete toestemming. Jamal beslist over smaak, livegang en elke extra kost.

---

### 8. Acceptatietests en go/no-go

**Vaste fixture.** Gebruik een lokaal project met een beat (minimaal 3 drumsporen voor een Track Stack), één droge lead, Music, Room en drie korte takes. Voeg een toon, impuls, levelstap, stilte, een stereopaar met bekende fase en een temposprong toe. Sla verwachte routes en tijdposities vast. Bewaar resultaten met commit, browser, samplefrequentie, duur en gebruikte instellingen.

| Test | Handeling | Verwacht bewijs |
|---|---|---|
| **ROUTE-01** | Voeg een Room send toe; test Pre en Post op dezelfde bron, beweeg de bronfader en zet de send twee keer uit en aan. | Alleen Post volgt de fader; één wet pad en geen dubbele terugweg. Heropenen en undo herstellen exacte waarden. |
| **ROUTE-02** | Kies Lead als detector voor Music en probeer een ongeldige kringloop. | Demping beweegt mee; detector verdubbelt Lead niet. Kringloop wordt vóór commit geweigerd, oude graph blijft spelen. |
| **AUTO-01** | Gebruik Automatiseren op één Suite parameter en zet twee punten binnen een maat. Klap lanes in met `A`, zoek door de curve, loop, wijzig BPM en exporteer. | Juiste lane bij hetzelfde device, geen tweede bron van waarheid. Hoorbaar en meetbaar hetzelfde verloop (ook ingeklapt) in preview en WAV binnen vooraf vastgelegde tooltolerantie. |
| **VOC-01** | A/B, preset en macro op dezelfde geselecteerde clip, daarna undo via History en heropenen. | Droge take blijft intact, macro en preset zijn als samengestelde wijziging omkeerbaar, selectie blijft op hetzelfde spoor. |
| **TAKE-01** | Neem of genereer drie takes in Cycle; kies segmenten, klap Take Folder in, ga naar Production en terug. | Hetzelfde take folder ID en dezelfde compvolgorde. Alleen de comp is actief; de losse takes blijven beschikbaar. |
| **EDIT-01** | Selecteer een tijd/frequentieregio, preview, annuleer, herhaal met Apply en Undo. | Originele samples buiten de selectie blijven ongemoeid; het effect treedt op in het gekozen bereik en de selectie overleeft tempo en trim waar ontworpen. |
| **MASTER-01** | Speel referentietoon, stilte en luider stereopaar. Vergelijk met referentiemeter, reset en exporteer daarna. | Geen verwisseling van `dBFS`, `dBTP` en `LUFS`. Afwezigheid van signaal en meetreset zijn correct; gerenderde WAV is daadwerkelijk teruggelezen. |
| **MENU-01** | Navigeer door de DAW-menubalk met muis, toetsenbord en touch (≤ 767 px menu-knop); open `⌘K` Command Palette en voer een actie uit; test rechtsklik-contextmenu op clip en mixerstrip. | Alle menu-acties bereikbaar met juiste sneltoetslabel en disabled-reden; geen marketingruis; focus keert correct terug na sluiten. |
| **FOLD-01** | Klap tijdens lopende playback/opname achter elkaar Browser (`B`), Inspector (`I`), Mixer (`X`), een Track Stack, een browsermap en automation-lanes (`A`) in en uit. | Nul audio-dropouts, geen engine-remount, geen verlies van opname/selectie/playhead; status herstelt na heropenen project. |
| **LAYOUT-01** | Versleep Browser naar rechts, Mixer naar zwevend, paneeltoggles naar rechts in Z2; doe hetzelfde via *Verplaats naar ▸* met alleen toetsenbord; herlaad; verklein naar 768 en 390 px; Reset indeling. | Indeling blijft na herladen; transport blijft zichtbaar; op kleinere schermen klapt de indeling in met melding en Ongedaan maken; reset geeft exact de standaard; geen audio-onderbreking. |
| **TRACK-01** | Voeg een instrument in de map Music toe, vervang het door een ander instrument, en verwijder een spoor met clips; maak alles ongedaan. | Noten, naam, kleur, mixerkanaal, effecten en sends blijven bij vervangen; verwijderen vraagt bevestiging met samenvatting; elke stap is één undo. |
| **FX-01** | Plaats hetzelfde effect via spoorheader en controleer de mixer; voeg een clip-effect toe en versleep de clip; leg twee overlappende effectblokken op de tijdlijn met fades; exporteer. | Spoor-effect staat één keer in de mixer (geen tweede keten); clip-effect reist mee; effectblokken klinken alleen binnen hun bereik, zonder klikken, gelijk in playback en WAV. |
| **WORK-01** | Schakel tussen Workspace Presets (*Productie*, *Beat maken*, *Vocal & opname*, *Mix & master*, *Audio-edit*, *Compact*) en resize/roteer van `1440` naar `768` en `390 px`. | Auto-collapse past panelen direct aan zonder horizontale overflow; actieve audio, selectie en open transacties blijven intact. |
| **UI-01** | Beweeg met toetsenbord, muis en touch. Test `320/390/768/1024/1440`, liggend, 200% zoom, schermtoetsenbord en `prefers-reduced-motion`. | Geen onverwachte overflow, onscreen Stop en Save, ≥ 44 px P0 touch-doelen, geen hover-only controles, focus terug naar opener. |
| **PERF-01** | Draai dezelfde sessie met 2D en 3D (open én ingeklapt), eerst zonder en daarna met gelijktijdige effecten, inclusief tab wisselen. | Vergelijk mediane én hoge frametijden, audio dropouts en geheugengroei. Ingeklapte 3D-views pauzeren rendering aantoonbaar. |
| **EXPORT-01** | Test WAV en MP3, bestand opnieuw importeren; test stems en annuleren apart. | Geldig formaat, correcte duur en sessiepositie; expliciete staart, geen dubbele processing en geen corrupt eindbestand bij cancel. |
| **REC-01** | Open microfoon, voer *Measure latency* (loopback) uit en neem een korte take op. | `track.getSettings()` toont status van spraakfilters; gemeten offset vult Rec shift in; take landt binnen 1 ms van het grid. |
| **LINK-01** | Wijzig een noot in de Piano Roll en schakel direct naar Vocal Studio; mute de Drums-stack. | Beatwijziging is direct hoorbaar zonder opnieuw importeren; mute op Drums in Vocal beïnvloedt Production-projectdata niet onbedoeld. |
| **I18N-01** | Scan de gebouwde UI-teksten op een vaste lijst Nederlandse restwoorden (*Toevoegen*, *Sluiten*, *Instellingen*, *Kwinten*, *Clipeffecten*, *Speel*, enz.). | Nul treffers in zichtbare UI-labels; opgeslagen gebruikerspresets blijven onaangetast. |
| **BACKUP-01** | Test *Cloud audio backup* uit vs. aan, onderbreek tijdens opname, verwijder cloudkopieën en open op tweede profiel. | Uit = nul audio-uploads; aan = alleen eigen bestanden binnen limiet; opname geeft nul dropouts; *Delete cloud copies* wist cloudbestanden; herstel laadt ontbrekende audio terug. |
| **DESIGN-01** | Vergelijk tokens, contrast, randen, focus-rings, `44px` touch targets en `prefers-reduced-motion` op `1440`, `768` en `390 px`. | Tokens uit `Studio-285-Visuals` (`1f57dae`) consistent toegepast; WCAG 2.2 AA contrast; visualisaties starten gepauzeerd in 2D bij `prefers-reduced-motion`. |
| **CYM-01** | Koppel `CymaticStudioPlugin` aan Master en Lead Vocal; test `2D`/`3D`/`4D`, plaat/medium, bypass, inklappen en PNG-export. | Niet-destructieve tap zonder audio-onderbreking of niveauverschil; live HUD toont echte Hz/noot/dBFS/fase; render-loop pauzeert bij bypass/inklap; PNG exporteert schoon. |
| **NODE-01** | Open tab **Nodes**, zoek *"Denoise"* en *"Cymatics"*, wissel **Flow / Radial / Mesh**, klik *Open in Rack*; voeg mixer-insert toe. | Nieuwe insert verschijnt live in Flow en *Active in project*; gebatchte stream zonder frame-drops; eerlijke `LIVE DSP` vs. `DESIGN PREVIEW` badges. |

**Uitrolpoort.** Vastgezette dependencies, lint/typecheck, build, bestaande tests en nieuwe tests voor de betrokken route. Controleer Chromium, Firefox en WebKit via CI, één smalle aanraaktest en echte iPhone Safari als aparte vrijgavecontrole. Bewijs voor online/offline opslag, presetcompatibiliteit en projecten uit oudere versies op een kopie. Voor een mixfunctie is “knop zichtbaar” onvoldoende: bewijs geluid, export, omkeerbaarheid en sessieherstel. Daarna pas Jamals akkoord voor merge en productie.

---

### 9. Concrete eerste ontwikkelopdrachten

#### PR 1 — Verticale mixroute (DSP & Routing eerst, klein en risicoloos)
> Maak één gedocumenteerde PR op een ontwikkelbranch. Breid het bestaande routemodel uit voor één extra send en één selecteerbare detector. Gebruik een bestaande Suite parameter om één Playlist lane te openen, zonder de bestaande lane te dupliceren. Voeg `track.getSettings()`-uitlezing toe bij het openen van de microfoon. Houd de undo-transactie, oude projecten en de waveform van de bron intact. Lever screenshots breed en smal, een before/after WAV, de exacte commit, testuitvoer (`ROUTE-01`, `ROUTE-02`, `AUTO-01`) en de herstelroute. Geen nieuwe AI, geen grote mixerherbouw en geen merge of productiepublicatie.

#### PR 2 — DAW-shell, Design System, Menubalk & Universeel Inklapmodel
> Bouw op dezelfde ontwikkelbasis de DAW-menubalk (8 menu's), vaste Control Bar met LCD-display en paneeltoggles (`B`/`I`/`X`/`P`/`E`/`A`), design tokens + JD-logo uit `Studio-285-Visuals` (`1f57dae`), `Simple ⇄ Pro` (standaard `Simple`), verplaatsbare/inklapbare hoofdpanelen (Open / Mini-rail / Dicht), inklapbare browsermappen (inclusief *Auto-collapse*), Inspector-accordeons, Legacy-tab verplaatst naar *Advanced* en volledig Engelstalige labels (`src/i18n/en.ts`) — strikt boven de audiograph zonder remount. Lever bewijs voor `MENU-01`, `FOLD-01`, `LAYOUT-01`, `WORK-01`, `UI-01`, `I18N-01` en `DESIGN-01` op desktop, tablet en 390 px mobiel.

#### PR 3 — Cymatic Resonance Engine plug-in (2D / 3D / 4D)
> Voeg de modulaire WebGL2 plug-in onder `src/plugins/cymatics/` toe als niet-destructieve parallelle tap op Master / Σ-bus / spoor, volledig Engelstalig, zonder `Sparkles`-icoon, met gethrottled HUD en automatische pauze bij bypass, inklappen, verborgen tab en `prefers-reduced-motion`. Lever bewijs voor `CYM-01` en `PERF-01`.

#### PR 4 — Node / Agent Matrix pagina
> Voeg de tab **Nodes** in Z3 toe met doorzoekbare lijst (63 catalogus-effecten + actieve project-nodes), **Flow / Radial / Mesh** weergaven, gebatchte **Live Signal Stream**, directe koppeling naar dezelfde store/graph en eerlijke `LIVE DSP` vs. `DESIGN PREVIEW` badges. Lever bewijs voor `NODE-01`.

---

### 10. Toetsing van de Gemini Carbon-analyse tegen de broncode

Gecontroleerd tegen `main` op `624a9ae` (lokale clone, alleen gelezen). Gemini Carbon baseerde Vocal Studio op de live UI en Production op projectbeschrijvingen; een deel van de “ontbrekende” functies bestaat al in de code maar is in de interface slecht vindbaar. Dat versterkt juist het uitgangspunt van dit plan: eerst zichtbaar en verbonden maken, dan pas bijbouwen.

#### 10.1 Bewering klopt niet: bestaat al in de code

| Bewering | Wat de code laat zien | Gevolg voor het plan |
|---|---|---|
| Browser-spraakfilters staan aan | `src/vocal/audio.ts` vraagt `echoCancellation`, `autoGainControl` en `noiseSuppression` expliciet op `false` | Alleen toevoegen: na openen `track.getSettings()` uitlezen en tonen als de browser het negeert (gebeurt nu alleen in `suite/analyzer.ts`) |
| Opname via gecomprimeerde `MediaRecorder` | Vocal neemt op via een `AudioWorkletNode` `vocal-capture` (Float32). `MediaRecorder` zit alleen in `StudioRecordings` (Production-snelopname) | Geen herbouw van de vocal-opname. Wel Production-snelopname naar dezelfde capture-route brengen |
| Geen Take Folders, Cycle-opname of comping | `FolderLanes.tsx`, `TakeLanes.tsx`, `CycleRecorder.ts`, `compAudio.ts`, `takes.ts`, met crossfades in het model | Vindbaarheid oplossen: Take Folder als inklapbare sublane (3.3) en `TAKE-01` |
| Geen stem-export | `src/vocal/stems.ts` maakt een ZIP met stems per spoor plus MIDI | In de exportdialoog zichtbaar maken; alleen Dry/Wet-keuze is nieuw |
| Geen MP3 | `@breezystack/lamejs` is een dependency en wordt in Production gebruikt | MP3 opnemen in dezelfde exportdialoog |
| Geen Web MIDI | `requestMIDIAccess` in Production-sneltoetsen, `InstrumentWindow` en het pitch-keyboard | MIDI Learn (CC aan knop koppelen) is het echte gat |
| Geen undo-architectuur | `store/studioEditHistory.ts` en undo in `useDawStore` | Uitbreiden naar één gedeelde geschiedenis voor Production én Vocal (`H`-paneel) |
| Geen latency-uitlezing | `baseLatency` en `outputLatency` worden gelezen; handmatige **Rec shift ms** (−250 tot +250) bestaat | Automatische meting ontbreekt, zie 10.2 |

#### 10.2 Bewering klopt en wordt overgenomen

| Punt | Bevestiging in code | Plek in dit plan |
|---|---|---|
| **Beat komt als één platte mix in Vocal** | Knop *Import Production playlist mix* en één spoor *Instrumental* | Grootste structurele punt. Nieuwe fase **2b – Live gedeelde sporen**: Production-mappen (Drums, Bas, Music) verschijnen in Vocal als ingeklapte, live gekoppelde Track Stacks op dezelfde bussen. Ducking op de Music-bus (5A) wordt pas echt zinvol als Music een eigen bus is in plaats van een platte mix. Eerst een spike om CPU en synchronisatie te meten. |
| **Dubbele effectketen** (De-esser en Room & Delay als plug-in én in de vaste strip) | `PluginCatalog` naast de vaste `TRACK PROCESSING`-regelaars | Valt onder 3.8 *één keten*: de vaste regelaars worden **Smart Controls**, een inklapbare snelle laag bovenop dezelfde keten. Toevoegen van een module die al in de strip zit opent die module in plaats van een tweede instantie. |
| **“Legacy”-tab in het hoofdpaneel** | `panel(v.legacy ? 'Legacy' : 'Live FX')` | Verhuist naar Inspector › Geavanceerd › *Oude routing (compatibiliteit)*, alleen zichtbaar bij sessies die hem echt gebruiken |
| **Vaste 48 kHz forceert resampling** | `new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 })` | Meten of native rate minder latency geeft; projectrate blijft 48 kHz voor export. Alleen wijzigen met `ROUTE`/`EXPORT`-tests, want render- en tijdcode hangen ervan af |
| **Automatische RTL-meting** | Alleen handmatige Rec shift | *Mic check* krijgt **Meet vertraging** (klikpuls via koptelefoon-loopback of interface), resultaat in ms, vult Rec shift in. Nieuwe test `REC-01` |
| **Lage-latency opnamemodus** | Niet aanwezig | Knop in Z2 naast Opnemen (alleen Pro): zet lookahead-effecten tijdelijk in bypass tijdens opname, met zichtbare melding |
| **Clip-fades en clip gain op de tijdlijn** | Crossfades bestaan in Take Folders; losse clip-gain niet bevestigd | Fade-hoeken en gainlijn op elke clip in Z6; clip gain vóór de effectketen (niveau 1 in 3.8) |
| **Taal gemengd NL/EN** | Bevestigd (bijv. *Toevoegen* naast *Import*, *Count-in*) | Besloten in 11.1: volledig Engelstalige interface (`src/i18n/en.ts`, test `I18N-01`) |
| **Sneltoetsprofielen FL / Logic** | Sneltoetsen bestaan in `ProductionShortcuts` | Settings › Shortcuts: profiel *Studio 285* (standaard), *FL style*, *Logic style*, plus eigen toewijzing |
| **Audio-back-up alleen voor eigenaar** | Klopt met `STUDIO-MEMBERSHIPS.md` en R2-beleid | Besloten in 11.2: optioneel in *Settings › Storage & backup* (standaard Off, na R2-quota en emulator-regels) |

#### 10.3 Niet overnemen of eerst valideren

| Voorstel | Waarom niet nu |
|---|---|
| `SharedArrayBuffer` + lock-free ringbuffer | Vereist cross-origin isolation (COOP/COEP-headers). Dat kan Firebase Google-login via popup, de inlog-overdracht vanaf de landingssite en externe assets breken. De huidige worklet-capture werkt; eerst meten of er echt dropouts zijn. |
| OPFS naast IndexedDB | IndexedDB is al in gebruik voor audio en sessies. Overstappen is een migratie met risico op dataverlies; alleen bij gemeten opslagproblemen. |
| WAM 2.0-host of lokale VST3-bridge | Sectie 7 sluit native plug-ins in de webclient uit; WAM pas na licentie-, veiligheids- en CPU-beoordeling (fase 5). |
| Read/Touch/Latch/Write-automatisering | Fase 1 is bewust Lezen + puntbewerking (5B). Schrijfmodi later. |
| Flex Pitch-hotspots en stemseparatie | Waardevol, maar nieuw DSP met eigen validatie. Tune X en bestaande pitch-tools eerst verbinden. |
| AI-mixassistent op basis van JD Mix AI Engine | Geen bestaande koppeling; valt onder “geen nieuwe AI” van PR 1 en 2. |
| Uitspraken over FL Studio Web, FL Studio 2026 (Audio Logger, Gopher), Audiotool, Amped Studio, openDAW en latencycijfers | Niet zelf geverifieerd; de genoemde latencybenchmark is uit 2020. Niet gebruiken als productclaim of in marketing zonder eigen controle. |

#### 10.4 Doorverwerking in roadmap en tests

Alle overgenomen punten uit 10.2 zijn direct samengevoegd in de hoofdroadmap (**hoofdstuk 7**: stappen 1, 1b, 2, 2b en 4) en de centrale testtabel (**hoofdstuk 8**: `REC-01` en `LINK-01`).

---

### 11. Besluiten van 20 december 2026

#### 11.1 De interface is volledig Engelstalig

Alle zichtbare tekst in Studio 285 wordt Engels: menu's, knoppen, tooltips, foutmeldingen, lege toestanden, plug-inbeschrijvingen, presetnamen en de hint-regel. Dit plan zelf blijft Nederlands; **labels tussen sterretjes of in de schetsen zijn de Engelse eindteksten**. Waar in dit plan nog een Nederlands label staat, geldt de vertaling hieronder.

| Nederlands in dit plan | Engels in de interface |
|---|---|
| Bestand · Bewerken · Spoor · Weergave · Venster | File · Edit · Track · View · Window |
| Eenvoudig / Pro | Simple / Pro |
| Opnemen · Stop · Afspelen · Naar begin | Record · Stop · Play · Go to start |
| Opgeslagen · Niet opgeslagen · Bezig met opslaan | Saved · Unsaved changes · Saving… |
| Ongedaan maken · Opnieuw · Geschiedenis | Undo · Redo · History |
| Automatiseren · Open in Playlist · Lezen · Uit | Automate · Open in Playlist · Read · Off |
| Voeg send toe · Uitgang · Signaalpad | Add send · Output · Signal path |
| Voorbeeld · Toepassen · Herstellen · Voorbeluisteren | Preview · Apply · Restore · Audition |
| Kies bron · Vorm je stem · Luister & bewaar | Choose source · Shape your voice · Listen & save |
| Bewerk audio · Golfvorm · Spectrogram | Edit audio · Waveform · Spectrogram |
| Gebruik deze take · Maak losse audio · Open takes | Use this take · Bounce to audio · Open takes |
| Meten · Geen signaal | Measure · No signal |
| Spoor invoegen · Instrument vervangen · Spoor verwijderen · Dupliceren | Add track · Replace instrument · Delete track · Duplicate |
| Effectstrook · Effectblok · Clip-effect · Spoor-effect | Effect lane · Effect block · Clip effect · Track effect |
| Verplaats naar · Indeling vergrendelen · Reset indeling | Move to · Lock layout · Reset layout |
| Omhoog · Omlaag · Verplaats naar positie | Move up · Move down · Move to position |
| Productie · Beat maken · Vocal & opname · Mix & master · Audio-edit · Compact | Production · Beatmaking · Vocal & recording · Mix & master · Audio edit · Compact |
| Map (Folder / Σ bus) · Drums · Bas · Music · Vocals · FX Returns | Folder stack / Summing stack · Drums · Bass · Music · Vocals · FX Returns |
| Meet vertraging · Lage-latency opname | Measure latency · Low-latency recording |
| Geavanceerd · Instellingen | Advanced · Settings |

**Uitvoering.** Alle teksten centraal in één bestand (`src/i18n/en.ts`), zodat er geen Nederlandse resten in componenten achterblijven en later een tweede taal mogelijk is zonder herbouw. Nederlandse labels die nu in code staan (onder meer *Toevoegen*, *Sluiten*, *Instellingen*, *Kwinten*, *Clipeffecten*, *Speel*) worden vervangen. Een test (`I18N-01`) scant de gebouwde interface op Nederlandse woorden uit een vaste lijst en faalt bij een treffer. Bestaande presetnamen in opgeslagen projecten blijven ongewijzigd; alleen weergavelabels veranderen.

#### 11.2 Cloud-back-up van audio is een optionele instelling

**Plek.** *Settings › Storage & backup* (ook bereikbaar via het opslagstatus-icoon in Z1 en het 👤-menu).

| Instelling | Standaard | Keuzes |
|---|---|---|
| **Cloud audio backup** | **Off** | Off · On |
| Back up | All projects | All projects · Selected projects (vinkje per project in File › Open) |
| What to back up | Takes and imported audio | + Rendered stems and bounces |
| Storage used | — | Meter: gebruikt / limiet van het pakket, met **Manage files** |
| Delete cloud copies | — | Verwijdert alle cloudkopieën na bevestiging; lokale bestanden blijven |

**Gedrag**
- Zonder deze instelling wordt nooit audio geüpload. Dit sluit aan bij de regel “geen ongevraagde upload van audio” uit 5C.
- Aanzetten toont eerst één scherm met wat er wordt geüpload, waar het wordt bewaard en hoeveel ruimte het pakket heeft. Pas na **Turn on backup** start de upload.
- Upload loopt op de achtergrond en pauzeert tijdens opname en afspelen met zware belasting, zodat de audio-engine nooit wacht. Status in Z1: *Backed up* · *Backing up 3 files…* · *Backup paused* · *Backup failed – Retry*.
- Uitzetten stopt nieuwe uploads; bestaande cloudkopieën blijven staan tot de gebruiker *Delete cloud copies* kiest.
- Herstel: bij openen van een project op een ander apparaat toont Studio *Download audio from backup* voor ontbrekende bestanden, in plaats van lege clips.

**Wie het ziet**

| Rol | Wat in Settings verschijnt |
|---|---|
| Guest | Instelling zichtbaar maar uit, met *Sign in to back up audio* |
| Member zonder pakket met back-up | Instelling uit, met *Available on [plan]* en de reden |
| Member met pakket met back-up | Volledig bruikbaar, binnen de opslaglimiet |
| Owner | Ongewijzigd; private bucket blijft gescheiden |

**Vooraf te regelen (niet in de UI-sprint)**
- Welk pakket back-up krijgt en met welke opslaglimiet: beslissing van Jamal, inclusief kosten.
- Opslag per gebruiker in R2 met afgedwongen quota. Volgens `STUDIO-MEMBERSHIPS.md` is dat nog niet gebouwd. De private sample-bucket van de eigenaar wordt nooit voor leden gebruikt.
- Firestore- en R2-regels waarbij een gebruiker alleen eigen bestanden kan lezen en verwijderen, getest in de emulator.
- Privacytekst bijwerken: wat wordt bewaard, hoe lang, en hoe het wordt verwijderd.

Nieuwe test **BACKUP-01**: met de instelling uit vindt er geen netwerkupload van audio plaats; na aanzetten verschijnen alleen eigen bestanden in de eigen map; uitzetten stopt uploads; *Delete cloud copies* verwijdert ze; openen op een tweede browserprofiel herstelt ontbrekende audio; opname tijdens upload geeft geen dropouts.

---

### 12. Ontwerpsysteem (Studio-285-Visuals), Cymatic Engine en Node / Agent-omgeving

#### 12.1 Design tokens en visuele taal uit `Studio-285-Visuals` (`1f57dae`)

`JamalDrenthe/Studio-285-Visuals` is publiek beschikbaar (laatste commit `1f57dae`: *officieel JD logo en adaptieve bediening*). Het ontwerpsysteem uit `src/style.css` wordt de gedeelde visuele basis voor heel JD Studio 285 (`studio.jamaldrenthe.com`), zodat Production, Vocal Studio, plug-ins, de Cymatic Engine en de Node/Agent-pagina als één product aanvoelen:

| Token / Patroon | Waarde uit `Studio-285-Visuals` | Gebruik in Studio 285 |
|---|---|---|
| `--base` | `#080c17` + subtiele radiale dieptelaag (`#28416b → #090e19`) | Hoofdachtergrond van werkruimte, dock en canvas |
| `--panel` / `.glass` | `#111a2b` met gradient (`#202c41e0 → #0f1726f2`), `border: 1px solid #30425c`, `14px` radius | Alle inklapbare panelen (Z5, Z7), Inspector-kaarten, pop-overs en Node-panelen |
| `--text` / `--muted` | `#eef3ff` / `#a6bad7` | Primaire en secundaire tekst (WCAG 2.2 AA contrast) |
| `--line` | `#30425c` | Paneelranden, scheidingslijnen en kaartkaders |
| `--accent` | `#78e7ff` (met `color-mix` glow bij actieve staat) | Actieve toggles, geselecteerde sporen, focus-rings (`2px solid var(--accent)`) |
| `--mono` | `ui-monospace, SFMono-Regular, Consolas, monospace` + `tabular-nums` | LCD-display, dBFS/Hz/ms-meters, BPM, node-ID's en tijdcode |
| Semantische uitbreiding | Cyaan `#78e7ff` (control) · Violet `#8b6fff` (automation/sidechain/4D) · Emerald `#7ae7cd` (active/live) · Amber `#ffd08a` (warning) · Rood (record/clip) | Zelfde betekenis in mixer, tijdlijn, Cymatic HUD en Node-matrix |
| **3D Desk Console** (`.desk-3d`) | Optionele subtiele hardware-behuizing met hoek-schroeven, tilt en `.btn-3d` diepte | Plug-in racks, Inspector en Cymatic-paneel; schakelt automatisch plat bij `prefers-reduced-motion` |
| **Touch & Focus** | Alle interactieve knoppen en inputs minimaal `44px` hoog, zichtbare `:focus-visible`, `dvh` + `env(safe-area-inset-*)` | Standaard over Z1–Z8, inclusief smalle schermen (320 px+) |
| **Officiële JD Branding** | Wit beeldmerk uit `public/jdlogo-dark-transparent.png` (`assets/brand/`) | Z1-merkmarkering en About-scherm; geen eigen afgeleide logo's |

**Belangrijke ontwerpregel.** In `4D`-modus kleurt de rand van het visual-canvas zacht mee met cyaan/violet (`data-mode="4d"`), maar bij `prefers-reduced-motion` start elke visualisatie gepauzeerd in `2D`.

---

#### 12.2 Cymatic Resonance Engine plug-in (`2D / 3D / 4D`)

`Studio-285-Visuals` bevat al een werkende standalone WebGL2-versie (`src/cymatics.js`, 565 regels, met 6 presets). Voor de integratie in de React 19 / TypeScript-app van `studio.jamaldrenthe.com` nemen we de modulaire **5-bestanden architectuur** onder `src/plugins/cymatics/` over — zonder extra 3D-dependencies (puur WebGL2 GLSL):

| Bestand | Verantwoordelijkheid | Integratie met Studio 285 |
|---|---|---|
| `cymaticTypes.ts` | Types voor `2D`/`3D`/`4D`, `circle`/`square`, `sand`/`water`/`plasma`, `hypersphere-slice`/`spacetime-tunnel`, `CymaticTelemetryFrame` en 6 presets (*JD Vocal · CymaScope Water*, *808 Sub · Circular Sand Plate*, *Master Bus · Classic Chladni Square*, *3D Acoustic Resonance Sphere*, *4D Hypersphere · Stereo Phase Slice*, *4D Spacetime · Harmonic Tunnel*). | Gedeeld preset-schema; hergebruikt dezelfde namen als `Studio-285-Visuals/src/cymatics.js`. |
| `CymaticAudioAnalyzer.ts` | Niet-destructieve parallelle Web Audio API-tap (`AnalyserNode` + `ChannelSplitterNode`) op elke `AudioNode`. Berekent RMS/dBFS, 4 frequentiebanden (`SUB`, `LOW`, `MID`, `AIR`), spectrale centroid, parabolisch geïnterpoleerde top-4 piekfrequenties, nootnaam + cents, **stereo-fasecoherentie** (`-1..+1`, stuurt in 4D de *w*-as) en continue cymatische modi `(n, m, p)`. | Tapt direct af van **Master · Glue & Limiter**, een **Σ-bus** of een individueel spoor zonder de audio-routing te onderbreken. Ondersteunt `DAW Bus`, `Vocal Mic` (met `echoCancellation/noiseSuppression/autoGainControl: false` + `getSettings()`-check uit 10.1) en `Test Synth`. |
| `cymaticShaders.ts` | WebGL2 GLSL-shaders (`#version 300 es`): kwadratuur-Besselfuncties $J_n(k \cdot r)$ voor ronde platen, gekoppelde Chladni-vergelijkingen voor vierkante platen, 52-staps volumetrische raymarching voor 3D-bol/kamerresonantie, en 4D (`Hypersphere Slice` + `Spacetime Tunnel`). | Filmische tonemapping + donkere Studio 285-kleuren (cyaan/smaragd/amber). |
| `CymaticWebGLRenderer.ts` | GPU-renderer met automatische HiDPI-schaling (`dpr <= 2`), muis/touch orbit-camera, zoom en `exportSnapshotPNG()`. | Pauzeert automatisch buiten beeld, bij **bypass**, of wanneer het paneel/rack is ingeklapt. |
| `CymaticStudioPlugin.tsx` | Volledige plug-in rackmodule (`STUDIO 285 · BUILT-IN PLUGIN`) met live pitch/mode-HUD, 4-bands meters, preset-wisselaar, bron-toggles, `2D`/`3D`/`4D`-knoppen, fysieke medium-kiezer en attack/release/focus/harmonics/4D-regelaars. | Volledig Engelstalige labels via `src/i18n/en.ts` (zie 11.1): *Circle/Square*, *Sand/Water/Plasma*, *Hypersphere Slice (w)*, *Spacetime Tunnel*, *Reset 3D camera*, *Test chord root*, enz. Geen `Sparkles`-icoon in de UI (gebruik `Orbit` / `Atom` uit `lucide-react`). |
| `index.ts` | Barrel-export (`cymaticTypes`, `CymaticAudioAnalyzer`, `CymaticWebGLRenderer`, `CymaticStudioPlugin`). | Eén schone import voor Master Visualizer Slot, track-rack en Node/Agent-omgeving. |

**Plaatsing in de 8-zones DAW-shell:**
- **Als ingebouwde plug-in:** in `Z5 Browser › Plug-ins › Visual & Metering` als *Cymatic Resonance Engine (2D/3D/4D)*. Kan op **Master**, een **Σ-bus** of een **spoor** worden geplaatst (via `fx` in spoorheader, mixer `+ Insert`, of slepen).
- **In het Master-paneel / Dock (`Z8`):** snelle toggle *Cymatics* om de live output van *Master · Glue & Limiter* direct als 2D/3D/4D-visual te zien.
- **Veiligheids- en CPU-regels:**
  - De WebGL-loop (`requestAnimationFrame`) draait strikt **buiten de audiothread**.
  - HUD-state wordt gethrottled (~15 Hz, `0.065s`) zodat React niet elke 60 Hz frame hoeft te re-renderen.
  - Bij **ingeklapte strip**, **verborgen tab** (`document.hidden`), **bypass** of **WebGL2-fallback** stopt rendering direct zonder de audio te raken.

---

#### 12.3 Node / Agent Matrix (aparte Node / Agent-pagina)

Elk effect, elke plug-in (alle **63 effecten** uit `Studio-285-Visuals` + actieve JD Suite / Cymatic-instances) en elke bus/route wordt intern gemodelleerd als een **Node / Agent**. Zo krijgt Studio 285 één eigen, live **Nodes**-pagina waar de gebruiker elk effect en elke plug-in kan opzoeken, selecteren, inspecteren en de signaalstroom in real time kan volgen.

**Technische inspiratie:**
- **Reactive micro-store & OnPush-discipline:** voortbouwend op `Studio-285-Visuals/src/nodes.js` (`createSignal`, `createComputed`, `createEffect`, 1432 regels) en het *Signals + OnPush*-patroon uit het aangeleverde [dev.to-artikel (real-time AI agent dashboard)](https://dev.to/squarebootstrap/building-a-real-time-ai-agent-dashboard-in-angular-21-how-we-used-signals-onpush-to-ship-a-4hin): React-componenten subscriben uitsluitend op de specifieke signal/slice die ze nodig hebben (bijv. via Zustand selectors of een kleine signals-laag), en live telemetrie/events worden gebatcht zodat 63+ nodes vloeiend blijven zonder frame-drops.

**Visuele referenties (verwerkt in het ontwerp van de Nodes-pagina):**

![AgentOps dashboard referentie: donkere 3-koloms layout met resource gauges links, live gloeiende node hand-off graaf in het midden en live stream terminal rechts](design-references/agentops-node-dashboard.png)

![Prisma AIRS referentie: radiale ring-topologie rond een centrale hub met categorieën en compacte breakdown-kaarten rechts](design-references/prisma-airs-radial-topology.jpg)

![XTM One referentie: schone DAG-flow van links naar rechts met ronde icoon-nodes, gestippelde geanimeerde edges en statusbadges](design-references/xtm-one-agentic-flow.png)

| Referentie-element | Vertaling naar JD Studio 285 **Nodes**-pagina |
|---|---|
| **3-koloms commandocentrum** (*AgentOps*) | Links: doorzoekbare **Node / Agent Directory** + **System Gauges** (DSP-budget, actieve nodes, CPU/latency). Midden: interactieve **Node Graph**. Rechts: inklapbare **Inspector & Live Signal Log**. |
| **Flow-modus** (*XTM One*) | Gerichte links-naar-rechts signaalstroom: `Input → Track → FX Nodes → Sends / Sidechain → Σ Bus → Master → Cymatics`. Gestippelde, geanimeerde lijnen (violet voor sidechain/automation, cyaan voor audio, emerald voor live actief). |
| **Radial-modus** (*Prisma AIRS*) | Centrale **Studio 285 Master Hub** met daaromheen categorie-ringen: *Dynamics*, *EQ & Filter*, *Space & Delay*, *Pitch & Vocal*, *Restoration*, *Visual & Metering* (incl. Cymatic Engine). Rechts een compacte categorie- en status-breakdown. |
| **Mesh-modus** (*AgentOps* hand-off) | Vrij verkenbaar netwerk van alle 63 effect-agents gegroepeerd op klankfunctie en actieve routeringen, met directe status-dots (`active`, `processing`, `bypassed`, `idle`). |
| **Live Stream Terminal** (*AgentOps*) | Compacte, inklapbare **Signal & Event Stream** onderin of rechts met filters (`Info`, `Active`, `Warning`, `Error`): toont echte events zoals *"Lead Vocal › JD Denoise Reduction → 0.42"*, *"Music Compressor sidechain key attached"*, *"Cymatic tap attached to Master"*. |

**Plaatsing en bereikbaarheid:**
- **Z3 Werkruimte-tabs:** nieuwe tab **Nodes** (naast *Playlist · Channel Rack · Piano Roll · Mixer*, en in Vocal Studio bereikbaar via *Nodes* of `⌘K`).
- **Z1 / `⌘K` Command Palette:** typ `"nodes"`, `"de-esser"`, `"cymatics"` of `"room"` om direct naar de node in de graaf te springen.
- **Z4 Werkbalk op de Nodes-pagina:** zoekveld · categoriefilter · schakelaar **Flow ⇄ Radial ⇄ Mesh** · filter *All (63)* / *Active in project* · toggle *Live Stream*.
- **Interactiviteit (twee richtingen):**
  - Elke node is selecteerbaar uit de **linker lijst** (met zoekveld & statusfilter) én direct op het **canvas**.
  - Klikken op een node toont rechts: status, gekoppeld spoor/bus, echte DSP-telemetrie (of *"Design preview — DSP not linked"* voor de niet-geïmplementeerde ontwerpen uit de 63-catalogus!), parameters en één knop **Open in Studio / Rack** om direct terug te springen naar de plug-in of mixerstrip.
  - **Eén bron van waarheid:** de Nodes-pagina leest **dezelfde** projectgraph, mixerinserts, sends en sidechains uit `useDawStore` / Vocal-sessie. Geen dubbele, gesynchroniseerde kopie van de audio-routing.

**Eerlijke scheiding tussen live DSP en ontwerp-catalogus.** Niet alle 63 effecten uit `Studio-285-Visuals` hebben al een productie-DSP engine in `studio.jamaldrenthe.com`. Nodes met echte DSP krijgen de badge `LIVE DSP` (groen/cyaan); catalogus-effecten die alleen als 2D/3D/4D-ontwerp bestaan krijgen de eerlijke badge `DESIGN PREVIEW`. Zo wekt de interface nooit de indruk dat een effect audio verwerkt terwijl het nog een visualisatie is.

---

#### 12.4 Doorverwerking in roadmap, PR's en tests

De implementatiestappen voor het ontwerpsysteem (**1b**), de Cymatic Engine (**2c / PR 3**) en de Node/Agent Matrix (**3b / PR 4**) zijn volledig geïntegreerd in **hoofdstuk 7**, de concrete opdrachten staan in **hoofdstuk 9**, en de acceptatietests (`DESIGN-01`, `CYM-01`, `NODE-01`) zijn opgenomen in de centrale go/no-go-tabel van **hoofdstuk 8**.
