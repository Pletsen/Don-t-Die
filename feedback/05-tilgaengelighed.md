# Tilgængelighed (syn, farveblindhed, motorik, hørelse, lyd fra, fotosensitivitet)

Tester: Tilgængelighed. Build: http://localhost:4173, headless Chromium, 390x844 CSS-px (dpr 2). Spillets enheder = CSS-px (Phaser-zoom 1/dpr), og på Android WebView er 1 CSS-px = 1 dp, så px-tal nedenfor kan læses som dp.
Scripts og screenshots ligger i `/tmp/claude-0/s/384440740570/scratchpad/tilgaengelighed/`.

## 1. Hvad jeg gjorde / ikke nåede
- Dumpede alle synlige Phaser-tekster (fontSize, farve, bounds) og alle interaktive zoner (hit-areal) på: menu, level-vælger, Records, Daily, Reaktor/skin-shop, HOW TO PLAY, HUD under spil, game over. Data: `screens.json`, `menu.json`, `over.json`.
- Kontrast beregnet efter WCAG ud fra farvekoderne (`contrast.py`) og kontrolleret med pixelværdier fra screenshots.
- Farvesyn emuleret via CDP (`Emulation.setEmulatedVisionDeficiency`: deuteranopia, protanopia, tritanopia, achromatopsia, blurredVision) på level-vælger, reaktor/skin-grid og i spil (sav, bombe, and). Montager: `montage-select.png`, `montage-reactor.png`, `montage-bomb.png`, `montage-saw.png`; enkeltbilleder `cvd-<skærm>-<type>.png`.
- Testede `reducedMotion:true` (`08-menu-reduced.png`) og læste koden for FX/flash/shake/haptik/lyd.
- Nåede IKKE: coach-rundturen med SKIP-knappen (kræver runs>=1, ikke reproduceret; målt kun ud fra koden), Android systemskriftstørrelse/TalkBack (kan ikke observeres her), rigtig lyd og haptik, og alle 20x3 baner. I bane 12/14 normal dør min autopilot-bot ved ca. 35 m, så hazard-screenshots er taget i EASY 8 (sav) og EASY 15 (bombe, and).
- Screenshots der blev brugt: `01-menu.png`, `02-select.png`, `05-reactor.png`, `07-play.png`, `09-gameover.png`, `08-menu-reduced.png`.

## 2. Hvad der virker godt og bør bevares
- **Farve er næsten aldrig eneste bærer.** I mine CVD-screenshots kan sav (pigget skive), bombe (kugle med ring, der strammer ind ved opladning) og and (and-silhuet) stadig skelnes på form, også i achromatopsia (`montage-bomb.png`, `montage-saw.png`). Sværhedsgrader og verdener har både navne og farver; låste baner har lås-ikon; sjældenhed står som tekst (COMMON/RARE/EPIC/LEGENDARY + procenter) og ligger i rækker efter sjældenhed.
- **Bombens opladning har visuel kanal** (svulmer, glød, ring strammer: `src/fx/HazardView.ts:121-138`) og lyd (`bombTick`). Spillet kan altså spilles helt uden lyd. Ingen advarsel er kun lydbåret, så vidt jeg kan se i `sfx.*`-kaldene i GameScene.
- **Separate kontakter for musik, lyd og effekter** (øverst på menuen og igen i pause-arket), med skift af ikon (music/musicOff, sound/mute) og toast ("SOUND OFF", "REDUCED EFFECTS"). Toast gør tilstanden læsbar uden farve.
- **Reduced FX er velgennemført:** `prefers-reduced-motion` sætter den som standard (OBSERVERET: med reducedMotion:true er `save.fxReduced === true` og FX-knappen vist dæmpet, `08-menu-reduced.png`). I reduceret tilstand springes `flash()` helt over (`GameScene.ts:2098`), partikler og dødssprængning mindskes, bloom/glød slås fra, haptik slås fra (`Sfx.ts:722`), og reaktor-afsløringen halverer glød og fjerner skud/rystelser for rang 1-2 (`ReactorReveal.ts:236-487`).
- **Tempo-hjælp findes:** EASY-sæt (langsommere, bredere korridor), første bane har slowmo-hint, CONTINUE, pause med nedtælling ved genoptagelse, hele spillet styres med ét tryk hvor som helst.
- **Store primærmål:** PLAY 302x60, RETRY 228x57, ikon-knappernes hit-zone er 48x48 selv om cirklen er 40 (`widgets.ts:~230`).
- Hovedtal i HUD (afstand 28 px) og game-over procent er store og med høj kontrast (ink #eaf6ff mod #05070a = 18,4:1).

## 3. Fund

### F1. Mange vigtige tekster er 8-11 px mono (under 12 sp/dp) — OBSERVERET (tekstdump) — Vigtig
Målt via Phaser `Text.style.fontSize` + `getBounds()`:
- **HUD i spil:** "DISTANCE" 10 px (højde 12), niveau-label "EASY/NORMAL" 10 px, "GOAL 200 M" 11 px (bitmap-font `hudSmall`, 14 px høj, `BootScene.ts:20`), super-power-pillens status "TAP 4 TIMES FAST TO ACTIVATE" **9 px** (højde 11). Se `07-play.png`.
- **Menu:** statuslinjen "0 / 60 STARS · 0 DUCKS" 11 px (13 px høj); tagline 12 px.
- **Level-vælger:** verdensoverskrifter og "11 / 15" 11 px.
- **Records:** alle 14 statistik-labels 11 px; **Daily:** mission-mål ("250 M"), "DAY 1-7", reward "+5", gæste-tekst 11 px; **HOW TO PLAY:** sidetæller og note-linjen 11 px.
- **Reaktor/skin-shop** (`05-reactor.png`): odds "COMMON 65%..." 10 px, "EPIC+ IN ≤ 15"/"LEGENDARY IN ≤ 60" 10 px, rarity-tællere 10 px, "DUCKS" 9 px, **"CORE" 8 px**, "YOUR FIRST CHARGE IS RARE OR BETTER!" 10 px. Odds-tallene er netop det, der er vigtigt for loot-box-gennemsigtighed.
- **Coach/tip-kort:** fodnote 9 px, SKIP 11 px (`Coach.ts:101-102`).
Små tekster har desuden bogstavspatiering, men mono-skrift med store x-højder ændrer ikke, at cap-højden på 9-10 px er ca. 6-7 px. Kontrasten er OK (F2), størrelsen er problemet for svagsynede og ældre.
**Forslag:** gulv på 12 px (helst 13) for al informationstekst; flyt odds og "GOAL" op; "CORE" og "DUCKS" er dekoration og kan blive. Tillad evt. en "STOR TEKST"-kontakt, der ganger UI-tekst med 1,2-1,3.

### F2. Kontrast: hovedteksten er god, men låste/deaktiverede elementer er meget svage — OBSERVERET (pixels) + beregnet — Vigtig
WCAG-forhold mod #05070a (mod panel #080c12 i parentes):
- ink #eaf6ff 18,4 (17,9); cyan #2be8ff 13,5; legendary #ffd21f 13,9; orange #ff9a2e 9,5; **#8fa3b5 7,75** (7,5); **inkDim #6f8496 5,20 (5,05)**; epic #b36bff 6,2; magenta #ff2f9e 5,9; crimson #ff2d55 5,5; violet #9b5cff 5,16 (verdens-3 label); mørk tekst #041016 på cyan knap 12,9 og på pink 5,6. Alt normal tekst er altså over 4,5:1 mod ren baggrund.
- **Under grænsen:** låste NORMAL/HARD-faner, farve #4a5866 (`LevelSelect.ts:115`) = **2,76:1** (målt på screenshot 2,6:1), låste banetal og lås-ikoner (#34414f på #0a0f16) = **1,84:1**, tomme stjerner (#2a3644) og deaktiveret ikon-kant (#2a3644 mod bg) = **1,64:1**. De låste faner bærer vigtig information (de fortæller at NORMAL/HARD findes og kan låses op), så de er mere end pynt (`02-select.png`).
- Kontrasten måles mod flade farver; over det lysende spilunivers (glød, bloom, partikler) kan inkDim-tekst i HUD ("DISTANCE", "GOAL") få lavere effektiv kontrast. Ikke målt separat.
**Forslag:** løft låste elementer til mindst 3:1 (fx #6f8496 med alfa) og låste fanetekster til 4,5:1.

### F3. FX-kontakt og flere ikon-knapper har ingen tekst; til/fra vises kun med farve — OBSERVERET (`01-menu.png`, `08-menu-reduced.png`) — Nice-to-have
Menuens øverste række er fem ikon-knapper (?, trofæ, musik, lyd, "gnist"). FX-knappen er en gnist uden label; når FX er slået fra, bliver ikonet grå (#6f8496, kant #2a3644 = 1,6:1) i stedet for cyan. Musik/lyd skifter ikon (godt), FX gør ikke. Toasten forklarer det kun i 0,9 s. Farveblinde kan stadig se lys/mørk forskel, men betydningen af gnisten er ikke selvforklarende.
**Forslag:** skift ikon (gnist med streg over) eller vis en lille label "FX" under knappen. Samle musik/lyd/FX/haptik i en SETTINGS-skærm med tekst.

### F4. Touch-mål: flere mål er under 48 dp — OBSERVERET (zone-dump) — Vigtig
Målte hit-områder i CSS-px (visuel størrelse i parentes hvor den afviger):
- **OK (≥48):** PLAY 302x60, RETRY 228x57, ikon-knapper 48x48 (cirkel 40), SURVIVAL/LEVELS/REACTOR/DAILY 146x46 (2 px under 48 i højden), banefliser ca. 60x60.
- **Under 48:** ghost-knapper LEVELS/MENU på game over **134x40**; HOW TO PLAY BACK **110x40**; kategorifaner EASY/NORMAL/HARD **104x34**; reaktorens BACK **84x34**; Daily-mission-krav **44x44**; **skin-fliser 37x37** (første 39x39) i et 10-kolonners grid uden mellemrum (50 skins, målt som centre 37 px fra hinanden, `05-reactor.png`); Records-kort 175x40; Star Road-banner 159x28.
- **Tekst som knap (UDLEDT, `Coach.ts:103`):** SKIP i tip-/rundtur-kort er et interaktivt Text-objekt uden udvidet hit-zone, dvs. ca. 35x13 px (11 px mono, 4 bogstaver, spacing 2). Det er det mindste mål i spillet.
- Afstand mellem ikon-knapper i øverste række: 52 px centre (hit 48, dvs. 4 px mellemrum) — fejltryk mellem musik/lyd/FX er mulige for rystende hænder; FX ligger ved siden af lyd.
- Tæt på hinanden: LEVELS/MENU ved siden af share (48x48) på game over: share-knappen ligger få px fra RETRY (`09-gameover.png`).
**Forslag:** minimum 48x48 hit-zone på alle, gerne 44 px visuelt + udvidet zone; skin-fliser mindst 44 px (fx 5 kolonner x 10 rækker eller scroll); gør SKIP til en rigtig knap (min. 48x48). Fanerne er der størst gevinst: hæv til 44-48 px.

### F5. Farveblindhed: spillet klarer sig mest på form, men tre steder bærer farve alene — OBSERVERET (CVD-montager) — Nice-to-have
- Deuteranopia/protanopia: EASY (grøn) og HARD (rød) faner ender begge som olivengul/brunlig (`montage-select.png`); kun teksten og placeringen skiller dem. Verdensnavne (WORLD 3/4, violet/rød) bliver også ens, men har tekst. Det er ikke kritisk fordi teksten bærer betydningen.
- Sjældenhed i skin-grid: rare (cyan), epic (violet), legendary (guld) er i achromatopsia/tritanopia svære at skelne på flisens kant og baggrund; rækkerne grupperer dog efter sjældenhed, og antallene står i farvekodet 10 px-tekst ("2/16 2/10 2/6") hvor kun farven kobler tal til sjældenhed (`montage-reactor.png`). Valgt skins sjældenhed står kun som farve, ikke som ord, medmindre man åbner detaljen.
- Sav i achromatopsia er en lille mørkegrå piggeskive (ca. 24 px) på mørk baggrund og bliver mindre iøjnefaldende end i farver (`montage-saw.png`); formen er stadig tydelig, men lysstyrkekontrasten er lav ved høj hastighed.
- Bombens orange (#ff9a2e) bliver i deutan/protan gul, men glød + ring + form bærer betydningen.
- Perfect-firkanten og korridoren er hvide/lysende streger og klarer sig fint i alle emuleringer.
**Forslag:** vis rarity som ord/ikon på fliser (fx lille stjerne/rombe-antal), og giv sav en lysere kant, så den kan ses i gråtoner. Overvej en high-contrast-hazard-mulighed.

### F6. Blur: HUD og små labels forsvinder først ved sløret syn — OBSERVERET (`cvd-*-blurredVision.png`) — Nice-to-have
Med blurredVision-emulering bliver 10-11 px mono-labels ("DISTANCE", "GOAL", odds) ulæselige, mens 28 px-tallene og knapperne (16 px fed) stadig kan læses. Underbygger F1.

### F7. Ingen skriftstørrelsesindstilling, og Android-systemets skriftstørrelse følger ikke med — UDLEDT — Vigtig
- All tekst er Phaser `Text` (canvas) med faste px-størrelser (`widgets.ts:21-37`, `fontSize: ${o.size}px`) og bitmap-fonte bagt ved boot (`BootScene.ts:19-21`); `index.html` har ingen DOM-tekst (kun `<div id="app">`). Canvas-tekst påvirkes ikke af Android "Skriftstørrelse"/WebView textZoom, og `viewport` har `user-scalable=no` (ingen pinch-zoom). Der er ingen egen tekststørrelsesindstilling. Brugere, der har sat systemet til stor skrift, får ingen gavn.
- Der er ingen skærmlæser-understøttelse (ingen DOM/ARIA; en canvas), så TalkBack kan ikke bruge spillet. Det er normalt for spil, men det er værd at vide for Google Play-tilgængelighedsbeskrivelsen.
**Forslag:** en "TEXT SIZE"-kontakt (1x/1,25x/1,5x) som skalerer `makeText`-størrelserne og layoutet; beskriv i butikken, at spillet ikke har skærmlæserstøtte.

### F8. Fotosensitivitet: ingen advarsel og enkelte kraftige flash/rystelser uden reduceret-tilstand-gate — UDLEDT (`GameScene.ts`, `ReactorReveal.ts`) + OBSERVERET (`cvd-play12-none.png`) — Vigtig
- Der er ingen advarsel om blink/lysglimt nogen steder (søgning efter "epilep/photosens/seizure" i src og store/: 0 hits) og ingen opstarts-/indstillingsnote.
- Flash i fuld FX: WARP **0,8 alfa hvidt, 400 ms** (`:1304`), guldfrenzy 0,7 alfa 350 ms (`:1394`), død 0,4 alfa 160 ms (`:730`), ekstra liv 0,45 alfa 200 ms (`:2068`), plus reaktor-afsløring (lyn "bolts" med flimmer, lamper i tilfældig flimren i overload `QuackReactor.ts:552`). Enkelt-flash ser ikke ud til at gentage sig med mere end 3 Hz; jeg har ikke målt frekvens i en stribe, men dødsflashen kommer med et grå-hvidt fuldskærmsflash (OBSERVERET i `cvd-play12-none.png`, delvist headless-artefakt p.g.a. langsom rendering).
- **Skærmryst slås ikke helt fra** i reduceret tilstand: dødsryst reduceres kun (140 ms/0,004 mod 240 ms/0,01, `:729`); skud i `:2008`, `:2039`, `:2067` og `ReactorReveal.ts:485-487` (300 ms/0,003 for legendary i reduceret) er helt ugatede eller kun halverede.
- FX-kontakten findes og er let at finde (øverst + pause), og standarden følger prefers-reduced-motion. Om Android-WebView leverer den værdi, når systemet har "Fjern animationer" slået til, kan jeg ikke afgøre her.
**Forslag:** tilføj en kort note første gang ("Contains flashing effects. REDUCED EFFECTS in the top bar turns them off"); gate alle `cameras.main.shake` på `save.fxReduced` (eller sæt styrken til 0); begræns hvide fuldskærmsflash til maks. 0,25 alfa.

### F9. Lyd og haptik: kan spilles uden lyd, men haptik er koblet til FX-kontakten og har ingen egen — UDLEDT (`Sfx.ts:721-725`) — Nice-to-have
- Lyd kan helt undvære: bombens opladning er synlig, død/clear/combo har tekst og effekter, nedtælling er tekst. Jeg fandt ingen tilfælde, hvor kun lyd signalerer noget kritisk.
- Haptik (21 kald) slås kun fra via FX-reduceret; man kan ikke have rolige effekter men beholde vibration (nyttigt for døve/hørehæmmede som alternativ lydkanal), eller omvendt slå vibration fra (ømme hænder, motorisk tremor).
- Der er separate musik- og lydkontakter (god praksis), men også mono-lydfeedback for visuelle begivenheder (perfect, near-miss) findes (`sfx.perfect/near`), så blinde/svagsynede får en smule feedback, dog uden egentlig lydbeskrivelse af hazard-position.
**Forslag:** egen HAPTICS-kontakt; en stereo-/retningsbestemt hazard-lyd er nice-to-have.

### F10. Hurtige reaktioner og superevner kræver præcis timing/hurtigt tapping uden bred assist — UDLEDT + OBSERVERET — Vigtig
- Kerneloopet (tryk i hjørnefeltet) har kun korte tolerancer; assist findes som EASY (langsommere, bredere), CONTINUE (30 ænder) og slowmo-hint på bane 1, men der er ingen indstilling, der gør hjørnefeltet større, tilføjer "auto-turn", sænker tempo globalt eller dropper tidspres for nedsat motorik/reaktionstid. Død på "TOO LATE" (`09-gameover.png`) giver dog klar forklaring.
- **Super power aktiveres med 4 hurtige tryk** ("TAP 4 TIMES FAST TO ACTIVATE", 9 px): svært for rystende hænder eller motorisk besvær, og ingen alternativ knap eller tryk-og-hold.
- Pause + nedtælling findes og er godt.
**Forslag:** en ASSIST-menu (større hjørnefelt, 0,75x hastighed, ingen straf ved EASY); alternativ aktivering af power (dobbelt-tryk, eller en synlig knap i pille-chippen).

## 4. Åbne spørgsmål
- Android-WebView: giver `prefers-reduced-motion` samme værdi som systemets "Fjern animationer"? Og følger Capacitor-WebView systemets skriftstørrelse (irrelevant for canvas-tekst, men relevant hvis der nogensinde kommer DOM-tekst)? Kan ikke testes uden enhed.
- SKIP-knappens faktiske hit-areal er ikke målt i kørende app (kun udledt); rundturen kræver runs>=1.
- Effektiv kontrast for HUD-labels oven på lysende bane/bloom er ikke målt.
- Tæthed af rystelser/flash i lange stribe (Hz) er ikke målt ud fra rigtig tid; headless kører 3-5 fps.

Antal fund: 0 kritiske, 6 vigtige, 4 nice-to-have.
