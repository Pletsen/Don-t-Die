# Runde 2: Tilgængelighed (syn, farveblindhed, motorik, lyd fra, fotosensitivitet)

Tester: Tilgængelighed. Nyt build på http://localhost:4173 (commit `0dad17d`, branch playtest-fixes). Headless Chromium, 390x844, 320x568 og 360x800 (dpr 2; fotosensitivitet målt ved dpr 1). Jeg har kun læst min egen runde 1-rapport og SAMLET.md afsnit 4-5. Ingen kode er ændret, intet committet.
Scripts, JSON og screenshots: `/tmp/claude-0/s/384440740570/scratchpad/tilgaengelighed/r2/` (`dump2.js` = tekst- og zone-dump, `shot2/3.cjs`, `photo.cjs`, `peaks.py`, `all.json`).

## 1. Metode (så tallene kan genskabes)
- **Effektiv tekststørrelse** = `fontSize × verdens-skala (matrix) × kamerazoom / dpr` for alle synlige `Text` og `BitmapText` i UI-scenen (kameraet har zoom = dpr, så 1 enhed = 1 CSS-px). Hver skærm er dumpet efter `fast(90)`.
- **Hit-zone** = `input.hitArea` × verdens-skala × kamerazoom i CSS-px; fuldskærms-blokkere (coachens dæmpning) er sorteret fra. Naboer = rektangel-overlap > 1 px på begge akser.
- Skærme: menu, level-vælger, Records, Daily, REACTOR, HOW TO PLAY (side 1/8), SETTINGS, HUD i bane (EASY 1), dødskort, clear-kort (EASY 1, målt alene), intro-/tip-kort (reset-kort, menu-rundtur, reaktor-introkortet).
- **Fotosensitivitet:** `cameras.main.shake`/`flash` i både Game- og UI-scenen er wrappet og logget; desuden er skærmens relative luminans (WCAG-formel, 8x8 celler) udlæst fra WebGL-buffer hver 33 ms (stepped tid, hit-stop afventet i rigtig tid). Reduceret FX = Chromium `prefers-reduced-motion` (sætter `save.fxReduced=true`, bekræftet), fuld FX = ellers samme build.
- Headless-forbehold: luminansen er skærmgennemsnit (ikke WCAG's 10°-synsfelt) og samplet ved 30 Hz; rigtig enhed kan afvige. Det er et sammenligningsmål (fuld vs. reduceret), ikke en certificering.

## 2. Hvad der virker godt og bør bevares
- **SETTINGS-siden er god** (OBSERVERET): én række pr. kontakt, 358x58 trykzone (hele rækken), label 16 px + undertekst 12 px, tilstanden står som tekst (`ON`/`OFF`/`FULL`/`REDUCED`), og i achromatopsia kan man stadig se forskel: ON = fyldt pille med mørk tekst, OFF/REDUCED = kontur med lys tekst (`cvd-settings-achromatopsia.png`). Egen HAPTICS-kontakt. Note om blink står under kontakterne.
- **Hit-zoner på 390 bredde er næsten alle ≥48** (se afsnit 3.2): faner 104x48, Records-kort 175x48, HOW TO PLAY BACK 110x48, dødskortets LEVELS/MENU 134x48, SKIP i tour-kortet 64x48 (var ca. 35x13), clear-kortets knapper 92x48 / NEXT 280x56. Ingen overlap mellem naboer på 390 og 360.
- **Deaktiverede ikoner og låste elementer er løftet** (afsnit 3.3): intet er længere under 3:1.
- **Reduceret FX er markant roligere:** 0 `shake` og 0 kamera-flash i død, warp og reaktor-show (OBSERVERET i log); fuld FX har dødsryst 240 ms og et flash på 0,4. Perfekt-sving-kæde (13 perfekte sving på 13 s) giver ingen mærkbar luminansændring i hverken fuld eller reduceret (maks. 0,002 pr. 33 ms).
- **Tekst: HUD, dødskort og clear-kort er ≥12 px på alle tre skærmstørrelser**; HUD-labels (DISTANCE, GOAL, EASY) er 13 px. Farve er stadig aldrig eneste bærer for sav/bombe/and (uændret fra runde 1).
- Hovedtekst har fortsat 18:1 kontrast, og mellemtekst (#8fa3b5) 7,4-7,8:1.

## 3. Målinger: før/efter

### 3.1 Mindste effektive tekststørrelse (px) pr. skærm
"Før" = runde 1 (390x844). Parentes: antal synlige tekster under 12 px.

| Skærm | Før (390) | Nu 390x844 | Nu 320x568 | Nu 360x800 |
|---|---|---|---|---|
| Menu | 11 | 12,0 | 12,0 | 12,0 |
| Level-vælger | 11 | 12,0 | **11,2** (faner EASY/NORMAL/HARD, 11 tekster <12; verdenstitler 11,9) | 12,0 |
| Records | 11 | 12,0 | **10,0** (22) | 12,0 |
| Daily | 11 | **11,8** (27; alt er 12 px × skala 0,987) | **7,7** (47) | **11,2** (27) |
| REACTOR | 8 ("CORE"), 9 ("DUCKS"), 10 (odds) | **11,9** (3: DUCKS, EPIC IN 15, LEGENDARY IN 60; odds nu 12,5) | **8,4** (20; odds 8,9) | **11,7** (7) |
| HOW TO PLAY | 11 | 12,0 | 11,2 (1: note-linjen) | 12,0 |
| SETTINGS | (fandtes ikke) | 12,0 | 12,0 | 12,0 |
| HUD i bane | 9 (power-pille), 10 (DISTANCE), 11 (GOAL) | 12,0 (pille); DISTANCE/GOAL/EASY 13 | 12,0 | 12,0 |
| Dødskort | 11-13 | 12,0 | 12,0 | 12,0 |
| Clear-kort (alene) | ikke målt | 12,0 | 12,0 | 12,0 |
| Intro-/tip-kort: tour, reset-kort | fodnote 9, SKIP 11 | 12,0 / 12,6 | 12,0 / 12,6 | 12,0 / 12,6 |
| Intro-kort (reaktor-introen) | ikke målt | 12,0 | **10,0** ("EVERY SKIN HAS ITS OWN LOOK…", "100 DUCKS" 10,8) | 11,5 |

Konklusion: **på 390 og 360 er runde 1-problemet i praksis løst** (Daily/REACTOR ligger 0,1-0,8 px under 12, fordi siden skaleres med 0,96-0,99 for at passe). **På 320x568 er det ikke løst.**

### 3.2 Mindste hit-zone (CSS-px) og naboer
"Før" = runde 1 (390).

| Skærm | Før (390) | Nu 390x844 | Nu 320x568 | Nu 360x800 |
|---|---|---|---|---|
| Menu | PLAY 302x60; knapper 146x46; ikoner 48 | 146x48; ikoner 48 (4 px mellemrum) | 146x48, men **ikon-rækken overlapper**: gear (cx 144) og musik (cx 176) er 32 px fra hinanden → 16 px overlap | 146x48, ingen overlap |
| Level-vælger | faner 104x34; titel-bånd 159x28; fliser 60 | faner 104x48; fliser 60; **titel-bånd 159x28** | faner 89x48; fliser 49; **titel-bånd 121x21** | faner 103x48; fliser 58; **titel 159x28** |
| Records | kort 175x40 | 175x48; BACK 48 | **kort 116x40; BACK 40x40** | 160x48; 48 |
| Daily | mission-krav 44x44 | **47,4** (4 knapper; 0,6 px under 48), kort 318x47 | **31x31** (knapper 161x31) | 44,8 (knapper 272x45) |
| REACTOR | skin-fliser 37x37; BACK 84x34 | **fliser 45,3** (8 kolonner, pitch 45,3, ingen mellemrum), BACK 81x48, CHARGE 241x48 | **fliser 26** (!), BACK 57x48, **CHARGE 170x34** | **fliser 40,5**, BACK 79x48, CHARGE 236x47 |
| HOW TO PLAY | BACK 110x40 | 110x48, NEXT 150x50 | 110x48, 150x50 | 110x48, 150x50 |
| SETTINGS | – | back 48x48; rækker 358x58 (gap 6 px) | back 48; rækker 288x58 | back 48; rækker 328x58 |
| HUD i bane | pause 48x48 | 48x48 | 48x48 | 48x48 |
| Dødskort | LEVELS/MENU 134x40 | 134x48; share 48x48 (8 px fra RETRY) | 134x48; 48 | 134x48; 48 |
| Clear-kort | ikke målt | 92x48 (x3), NEXT 280x56, share 48 | samme | samme |
| Tour-/tip-kort | SKIP ca. 35x13 (udledt) | **SKIP 64x48** (OBSERVERET) | 64x48 | 64x48 |

Ingen overlappende naboer på 390 og 360 bortset fra: reaktorens valgte flise (48x48) rager 1,6 px ind i rækken under (390), 1,7 px (360), 1,6 px (320). På 320 overlapper de to øverste ikon-grupper i menuen (se N1).

### 3.3 Kontrast (WCAG, mod #0a0f18 panel; i parentes mod #05070a)
Beregnet ud fra farvekoder i koden og kontrolleret på pixelværdier i screenshots (2x).

| Element | Før | Nu, kode | Nu, pixel i screenshot |
|---|---|---|---|
| Låste faner NORMAL/HARD (tekst) | #4a5866 = 2,76 | #6f8496 = 4,95 (5,20) | 4,77 (lys pixel mod mørk pille) |
| Låste faner (kant) | – | – | 4,42 |
| Låste banetal | #34414f = 1,84 | #5d7183 = 3,80 (3,99) | 3,80 |
| Lås-ikon i bane-flise | 1,84 | #5d7183 = 3,80 | 3,80 |
| Flisens kant (låst) | – | #4f6275 = 3,05 (3,20) | 3,05 |
| Tomme stjerner | #2a3644 = 1,64 | #6a7f92 = 4,63 (4,86) | 3,33 (mod flisens blå-grønne baggrund i bane 1-5) |
| Deaktiveret ikon (FX/musik slået fra), ring + ikon | #2a3644 = 1,56-1,64 | #6f8496 = 4,95 | 5,05-5,11 |
| Låst SURVIVAL: tekst / ring | – | – | 4,73 / 4,35 |
| Tekst 12 px #8fa3b5 | 7,4-7,8 | uændret | – |

Alt i tabellen er nu ≥3:1 (ikke-tekst, WCAG 1.4.11) og tekst ≥4,5:1 undtagen låste banetal (3,8:1, men de er 14 px skaleret tekst). Ikke målt: HUD-labels oven på lysende bane/bloom.

### 3.4 Farveblind-emulering på ændrede skærme (CDP `setEmulatedVisionDeficiency`)
Screenshots i r2-mappen (`cvd-settings-*`, `cvd-menu-*`, `cvd-select-*`, `cvd-reactor-*`).
- **SETTINGS (deuteranopia, achromatopsia):** ON/OFF/REDUCED kan skelnes på fyld og tekst, ikke kun farve. OBSERVERET. Ingen bekymring.
- **Menu (achromatopsia):** låst SURVIVAL (hængelås, dæmpet) og slået-fra-ikoner (musik, FX: grå ring uden fyld) adskiller sig tydeligt fra aktive (lys ring). FX-ikonet er stadig samme gnist uden streg (se runde 1 F3), men SETTINGS har nu tekst.
- **Level-vælger (deuteranopia):** låste faner/fliser læses via hængelås og tekst; verdens-overskrifter 1-4 får ens/lignende nuancer (blå/gul/blå/gul), men har både navn og nummer. Uændret og uproblematisk.
- **REACTOR:** sjældenhed i fliserne og tællerne ("1/18 0/16 0/10 0/6") kobles stadig kun med farvede prikker; i achromatopsia er cyan/violet/guld svære at skelne. Uændret fra runde 1 F5 (Nice-to-have).

### 3.5 Fotosensitivitet: fuld FX vs. reduceret FX
Hver scene kørt for sig. Tid = sekunder fra første sample. "Pulser" = lokale maksima i skærmgennemsnittets luminans (relativ, 0-1; ren hvid = 1).

| Scene | Fuld FX | Reduceret FX |
|---|---|---|
| **Død** (EASY 4, ingen tryk) | 1 `shake` (240 ms, 0,010); 1 fuldskærms-flash alfa **0,4**, 160 ms; maks. 1 flash/s | **0 shake, 0 flash** |
| **Warp** (kaldt `SC.warp()` i bane) | 1 flash alfa **0,35**, 250 ms (var 0,8 i runde 1); **0 shake** af selve warp | 0 shake, 0 flash |
| **Perfekt-kæde** (13 sving på 13 s) | ingen mærkbar luminansændring (maks. 0,002 / 33 ms) | det samme |
| **Reactor-show, LEGENDARY** (100+ ænder, pity-seedet), uden tease | 13 `shake`-kald (en optrappende serie på 110 ms / 0,001-0,004, derefter **850 ms / 0,015**, 380 ms / 0,009 og 320 ms / 0,0065); 0 kamera-flash; fuldskærms-overlay (screenFlash) maks. alfa **0,38**; halo-flash maks. alfa **0,97**; 3 lyse pulser (gennemsnits-luminans **0,48**, **0,48**, 0,25) ved 3,5 / 4,6 / 6,6 s; hurtigste stigning **0,41 pr. 33 ms**; maks. **1 puls pr. sekund** | **0 shake**, 0 kamera-flash; screenFlash maks. alfa **0,13** (loft 0,25); halo-flash maks. alfa **0,55**; 3 pulser (0,20 / **0,36** / 0,17); hurtigste stigning **0,14 pr. 33 ms**; maks. 1 puls pr. sekund |
| **Reactor-show, LEGENDARY med tease** (værste tilfælde) | 11 `shake` (heraf 850 ms / 0,015); screenFlash maks. 0,36; 4 pulser (0,31 / 0,32 / **0,49** / 0,24) ved 3,2 / 4,4 / 5,3 / 6,5 s; **maks. 2 pulser inden for 1 sekund**; hurtigste stigning 0,25 pr. 33 ms | 0 shake; screenFlash 0,11; 3 pulser (0,18 / 0,38 / 0,15); maks. 1 pr. sekund |
| **Reactor-show, EPIC** | 9 shake (300 ms / 0,007 størst); 2 pulser (0,31 / 0,16); screenFlash 0,24 | 0 shake; 1 puls 0,18; screenFlash 0,07 |

Vurdering:
- **Ingen scene overskrider 3 flash pr. sekund** (WCAG 2.3.1 / Harding-grænsen). Den tætteste er legendary med tease: 2 pulser på under 1 sekund (4,4 og 5,3 s). Flashfrekvens er altså ikke problemet.
- **Alle kamera-rystelser og kamera-flash er nu gatet:** 0 i reduceret FX i alle tre scener (OBSERVERET). Alle flash i fuld FX er ≤0,4 alfa og med 334 ms mellemrum (log).
- **"Reduced effects" er nu rolig i bane og ved død/warp, men IKKE helt rolig i REACTOR-showet** (se N4): skærmen går stadig fra mørk til hvid-lys 3 gange på ca. 3 sekunder (gennemsnits-luminans op til 0,38, halo-alfa 0,55), blot ca. en tredjedel så hårdt som fuld FX.

### 3.6 SETTINGS-siden (OBSERVERET)
- Tilgængelig fra menuens gear (48x48). Rækkefølge: MUSIC, SOUND, EFFECTS (FULL/REDUCED + undertekst "NO SHAKES, FEWER FLASHES"/"FLASHES AND SHAKES"), HAPTICS (+"VIBRATION"), REMINDERS (+"DAILY RUN NOTIFICATIONS"), note "CONTAINS FLASHING EFFECTS. TURN EFFECTS DOWN TO REDUCE THEM.", RESET PROGRESS (hold 2 s).
- Labels 16 px (#eaf6ff), undertekster 12 px (#8fa3b5, 7,4:1), ON/OFF-tekst 14 px. Tryk-mål: 358x58 (390), 328x58 (360), 288x58 (320); ingen overlap; 6 px mellem rækker. Tilstanden skrives altid ud (ON, OFF, FULL, REDUCED), og skifter også fyld.
- Mangler stadig: TEXT SIZE-kontakt (var med i SAMLET P9), advarslen vises kun inde i SETTINGS (ikke første gang, ikke i butikstekst) og viser ikke i selve spillet ved opstart.

## 4. Fund fra runde 1 → rettet?

| Runde 1 | Status nu | Belæg |
|---|---|---|
| **F1** Tekst 8-11 px (Vigtig) | **Rettet på 390 og 360** (≥11,7 px; de fleste 12-13). **Ikke rettet på 320x568**: Daily 7,7, REACTOR 8,4, Records 10,0, faner 11,2, intro-kort 10,0. | OBSERVERET, tabel 3.1 |
| **F2** Kontrast låste/tomme/deaktiverede (Vigtig) | **Rettet** (alt ≥3:1, faner/ikoner ≥4,4:1). | OBSERVERET, tabel 3.3 |
| **F3** FX-kontakt uden tekst (Nice) | **Delvist**: ikonet er uændret (gnist, kun dæmpet), men SETTINGS viser "EFFECTS: FULL/REDUCED" i tekst. | OBSERVERET |
| **F4** Touch-mål under 48 (Vigtig) | **Næsten rettet på 390/360** (faner, kort, BACK, LEVELS/MENU, SKIP alle ≥48). **Rest:** REACTOR-fliser 45,3 (390) / 40,5 (360) / 26 (320), Daily-mission 47,4 (0,6 under), titelbånd i level-vælger 159x28. **320:** se N1/N2. | OBSERVERET, tabel 3.2 |
| **F5** Farveblind: farve som eneste bærer (Nice) | **Uændret**: sjældenhedstællere/-fliser, sav i gråtoner (ikke genmålt). | OBSERVERET (reactor-CVD), UDLEDT (sav) |
| **F6** Blur: små labels forsvinder (Nice) | **Afhjulpet** af F1 (alt ≥12 px); ikke genmålt med blur-emulering på alle skærme. | UDLEDT |
| **F7** Ingen tekststørrelse-indstilling, user-scalable=no, ingen skærmlæser (Vigtig) | **Ikke rettet**: SETTINGS har ingen TEXT SIZE; `index.html` har stadig `user-scalable=no`; canvas uden DOM/ARIA. | OBSERVERET (SETTINGS), UDLEDT (`index.html:7`) |
| **F8** Fotosensitivitet: advarsel, ugatede shakes, WARP 0,8 (Vigtig) | **Rettet i hovedsagen**: 0 shake og 0 kamera-flash i reduceret FX; WARP 0,35 (var 0,8); flash ≥334 ms mellemrum og ≤0,4; note i SETTINGS. **Rest:** ingen første-gangs-advarsel; REACTOR-showet er stadig lyst i reduceret tilstand (N4). | OBSERVERET (logs, luminans) |
| **F9** Haptik hængt på FX (Nice) | **Rettet**: egen HAPTICS-kontakt i SETTINGS. | OBSERVERET |
| **F10** 4 hurtige tryk til super-power, ingen assist (Vigtig) | **Ikke rettet**: "TAP 4X FAST TO ACTIVATE" er nu 12 px (var 9), men samme krav; ingen assist-menu, ingen alternativ aktivering. | OBSERVERET (tekst), UDLEDT (`UIScene.ts:483`) |

## 5. Nye fund

### N1. 320x568: ikon-rækken i menuen overlapper (både trykzoner og synlige cirkler) — OBSERVERET (`320x568-seed-menu.png`, zone-dump) — Vigtig
Seks ikon-knapper à 48 px ligger i to grupper (3+3) med centre 40/92/144 og 176/228/280. Gear (144) og musik (176) er kun 32 px fra hinanden: **16 px overlap** i både hit-zone og tegnet cirkel (gear-cirklen skjules delvist bag musik-cirklen). Et tryk i overlappet rammer den øverste knap (musik), så SETTINGS er svær at ramme. På 360 (centre 144/216) og 390 (144/246) er der ingen overlap. Skærme på 320 dp er sjældne, men findes (ældre/små Android-telefoner), og Google Play-prelaunch-rapporten tester ofte små skærme.
Forslag: under ca. 340 px bredde, læg musik/lyd/FX i en anden række eller flyt dem ind i SETTINGS; ellers reducér mellemrummet (min. 48 px pitch kræver mindst 6x48 = 288 px + margener = for smalt, så to rækker).

### N2. 320x568: "skalerer til fit" bekræftes (alt er der, intet klippet), men prisen er størrelse og trykmål — OBSERVERET (tabel 3.1/3.2, `320x568-seed-daily.png`, `…-seed-reactor.png`) — Vigtig
Udviklernes udsagn holder for **layout** (ingen tekst eller knap falder uden for skærmen, alt er synligt), men skaleringen er 0,64 (Daily), 0,68-0,70 (REACTOR), 0,83 (Records), 0,86 (faner) og giver: Daily-tekst **7,7 px**, mission-knapper og PLAY DAILY/CLAIM **31 px høje**; REACTOR-tekster **8,4-8,9 px**, skin-fliser **26x26**, CHARGE-knap **170x34**; Records-tekst **10,0 px**, BACK **40x40**, kort **116x40**. På 360x800 er det næsten i orden (Daily 11,2 px/44,8; REACTOR 11,7 px, fliser 40,5; CHARGE 236x47).
Forslag: på 320x568 scroll i stedet for at skalere ned (Daily og REACTOR har allerede lodret indhold), eller sæt et gulv på skalaen (fx 0,9) og lad siden scrolle; REACTOR-grid kan gå til 6 kolonner under 340 px.

### N3. Achievement-banner dækker SETTINGS' titel og BACK-knap — OBSERVERET (`390x844-settings.png`, stepped, touch-tap) + UDLEDT (`UIScene.ts:2049`) — Vigtig (lav)
Med to nye achievements i kø vises banneret ("2 ACHIEVEMENTS UNLOCKED +6") i y 8-72 oven på SETTINGS-titlen og BACK (360x64-zone, cy 40, overlapper BACK-zonen 48x48 med 45x48 px). Et tryk i BACK (36,42) rammer banneret: det lukkes, men man forlader ikke siden (`mode` forblev `settings`); først andet tryk virker. Årsag: `syncBanner()` har `busy` for `skins/howto/select/records/daily`, men **ikke `settings`**, så banneret viser sig uden at tage hensyn til topbaren (runde 1/SAMLET P11 ville netop holde bannere væk fra kontroller).
Forslag: tilføj `this.mode === 'settings'` til `busy` (eller `setBar(true)` for settings).

### N4. REACTOR-showet er ikke helt roligt i reduceret FX — OBSERVERET (log + luminans, tabel 3.5) — Vigtig (lav)
I reduceret FX (legendary): 0 shake og ingen kamera-flash, men tre kraftige lysbølger (gennemsnits-luminans 0,20 / 0,36 / 0,17, op fra ca. 0,05) og halo-flash med alfa op til 0,55 (loftet 0,25 gælder kun det rektangulære fuldskærms-overlay, ikke de store additive halo-billeder `flashAt`, `ReactorReveal.ts:728-740`). I fuld FX er maksimum 0,48 og stigningen op til 0,41 pr. 33 ms (nær et hvidt vaskeri). Frekvensen er under 3 Hz (maks. 2 pulser på 1 s i tease-tilfældet), så WCAG 2.3.1's trefoldsgrænse overskrides ikke, men en fotosensitiv bruger, der har valgt REDUCED, får stadig en stor, lys puls tre gange. Måling er skærmgennemsnit (ikke WCAG's synsfelts-område) og kan overvurdere eller undervurdere.
Forslag: i reduceret FX, kap `flashAt`-alfa til ca. 0,25 og skaler `scale` ned (4,4 → 2), og lad `screenFlash` helt udgå.

### N5. Ingen første-gangs advarsel om blink — UDLEDT (søgning efter "flashing" i `src`: kun `SettingsScreen.ts`) — Nice-to-have
Noten findes kun inde i SETTINGS. Standard følger `prefers-reduced-motion` (runde 1, bekræftet), men en bruger uden den indstilling får ingen besked før første reaktor-show/warp. Forslag: en linje i butikkens beskrivelse og/eller en engangs-note ved første reaktor-show.

### N6. Lampe-flimmer 20 Hz i reaktorens overload (fuld FX) og 14 Hz kæde under fodring (også i reduceret) — UDLEDT (`QuackReactor.ts:571`) — Nice-to-have
`hz = over ? (reduced ? 3 : 20) : plan && t < plan.feedEnd ? 14 : 7`. Små lamper (lille areal), så under WCAG's arealgrænse, men 14-20 Hz ligger i det mest kritiske frekvensbånd. Forslag: begræns kæden til ≤3 Hz i reduceret også under fodring.

### N7. Reaktorens skin-celler er 45,3 px på 390 (pitch 45,3, ingen luft) og den valgte flise (48) overlapper rækken under med 1,6 px — OBSERVERET (zone-dump) — Nice-to-have
Forbedring fra 37 px, men stadig under 48 og uden mellemrum; fejltryk mellem nabofliser er stadig muligt for motorisk svage. Forslag: 6 kolonner × 9 rækker (≈60 px) eller scroll-grid.

### N8. Titel-bånd i level-vælger (interaktivt) 159x28 (121x21 på 320) — OBSERVERET — Nice-to-have
Det eneste mål på 390 under 28 px højde; hvis det er ment som knap, udvid zonen til 48 høj.

### N9. Mindre: Daily-mission-knapper 47,4 px (0,6 under 48) og 12-px-tekster med fit-skala 0,987 giver 11,84 px — OBSERVERET — Nice-to-have
Kosmetisk; ret ved at udvide zonen/afrunde skalaen op.

## 6. Hvad der STADIG er under målene (kort)
Mål: tekst ≥12 px effektivt, hit-zone ≥48 px, ikke-tekst-kontrast ≥3:1.
- **390x844:** tekst: Daily 11,8 og REACTOR 11,9 (rundingsmæssigt ok); hit: REACTOR-fliser 45,3, Daily-mission 47,4, titelbånd 28. Kontrast: ok.
- **360x800:** tekst: Daily 11,2, REACTOR 11,7, intro-kort 11,5; hit: REACTOR-fliser 40,5, Daily-knapper 44,8.
- **320x568:** tekst: Daily 7,7, REACTOR 8,4, Records 10,0, faner 11,2, intro-kort 10,0, HOW TO PLAY-note 11,2; hit: Daily 31, REACTOR-fliser 26 og CHARGE 34 høj, Records 40, ikon-række i menu overlapper.
- Ikke rettet funktionelt: TEXT SIZE, alternativ til 4-tryks-power, første-gangs-advarsel, skærmlæser-støtte (canvas).

## 7. Åbne spørgsmål / ikke afgjort
- Android-WebViews `prefers-reduced-motion`, systemets skriftstørrelse og TalkBack kan ikke observeres her.
- Luminansmålingen er et skærmgennemsnit ved 30 Hz i headless/dpr 1; reel lysstyrke på en OLED-telefon og WCAG's arealkrav (≥25 % af 10° synsfeltet) er ikke målt. Brug tallene til at sammenligne fuld/reduceret, ikke som certificering.
- HUD-kontrast oven på lyse baner er ikke målt; HOW TO PLAY blev kun målt på side 1/8, ikke de øvrige sider.
- Dødskortets og warp-flashets kontrast i fuld FX blev målt ud fra kameralog (alfa/varighed), ikke som pixel pr. frame, fordi hit-stop og slowmo forskyder det første sample.
- Hold-i-2-sekunder på RESET PROGRESS: ingen alternativ for brugere, der ikke kan holde; det er tilsigtet sikkerhed, men en tilgængelighedsafvejning.

Antal fund: 0 kritiske, 4 vigtige (N1, N2, N3, N4), 5 nice-to-have (N5-N9). Åbne runde 1-punkter: F7 og F10 (vigtige, ikke rettet), F3/F5 (nice, delvist/uændret).
