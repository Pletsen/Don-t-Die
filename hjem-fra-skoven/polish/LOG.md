# Polish-log (Færten)

Regler: se `POLISH.md` i projektmappen. Kort om afvigelser, besluttet med Søren 2026-10-27:
- Lyd: de 177 optagelser i `public/sfx` beholdes (Søren hentede dem bevidst). Syntese bruges kun til huller
  (rådyr, fasan) og som reserve, hvis en fil ikke kan indlæses. Loudness-tjek og lytteside laves stadig.
- Branch: arbejdet ligger på `claude/sharp-cray-vl9g49` (sessionens branch), ikke på en branch kaldet `polish`.
- FPS: containeren renderer i software (SwiftShader), så rigtige FPS kan ikke måles her. Vi måler draw calls,
  trekanter, CPU-tid pr. frame og hukommelse, og spillet får selv en FPS-måler og automatisk kvalitetsvalg.

## Iteration 0 – Fase 0 (audit)
- Startet: perf-auditor, qa-tester, graphics-artist/arkitektur-reviewer (rapporter i `polish/baseline/<rolle>/`).

## Iteration 1 – Lyd: loudness, huller, mute og lytteside
- Måling (OfflineAudioContext, alle 177 filer, `polish/latest/loudness-before.json`): 0 fejl ved indlæsning,
  19 filer med peak over -1 dBFS, RMS spændte fra -32,5 til -16,2 dBFS (16 dB forskel mellem varianter af samme slags lyd).
  Afspillet loudness (med manifestets volumen) gik fra -39,7 dBFS (tree_creak) til -16,4 dBFS (boss_wolf_howl).
- Løsning: `Audio.measure()` normaliserer hver fil ved indlæsning til -20 dBFS RMS, begrænset så peak < -1 dBFS
  (justering mellem -3,8 og +6,6 dB). Manifestets `volume` er nu et rent mix-niveau. Master-limiter beholdt.
- Huller: genererede lyde (`src/audio/synth.ts`) for rådyrets bjæf (`deer_bark`) og fasanens skrig (`pheasant_call`),
  plus et blødt "blip" som reserve, hvis en effektfil ikke kan indlæses.
- Mute: tasten M og afkrydsning i indstillinger, huskes i gemmefilen.
- Lytteside: Indstillinger → "Lyt til alle lyde", eller `?lyd` i adressen. Hver variant kan afspilles, og "Afspil alle"
  spiller hele listen med navn. Skærmbillede: `polish/latest/soundboard.png`.
- Verificeret i headless Chromium: 180 buffere (177 filer + 3 genererede), 85 hændelser, ingen konsolfejl.

## Iteration 2 – Grafik: kvalitetsniveauer, FPS-måler og automatisk valg
- Nyt niveau **Ultra** (pixel ratio op til 2, 4096 skyggekort, 25 % mere vegetation, 15 % længere sigt) ud over Lav/Mellem/Høj.
- **Automatisk**: efter 7 s spil sænkes kvaliteten ét trin, hvis gennemsnittet er under 45 fps (aldrig under Lav),
  med en besked på skærmen. Kan slås fra i indstillinger. Kører kun i en rigtig browser (ikke i test med software-rendering).
- **Vis FPS** i indstillinger: fps, frametid, værste frame, kvalitet og draw calls for hele framen
  (`renderer.info.autoReset=false`, nulstilles pr. frame, så tallet dækker skygge + scene + efterbehandling).
- Verificeret: indstillinger → Ultra + Vis FPS → bane 1 viser måleren (SwiftShader: 1 fps, som forventet i containeren).

## Iteration 3 – Fejl fra grafik-audit (1.1–1.5) + dødskamera
- 1.1 Hjælpebokse venter nu, til start-toasten er væk (ingen overlap). Toasten fik en mørk "pille" bag teksten for kontrast.
- 1.2 Første hjælp ("spænd buen") kører via `delayed` (tikker kun under spil) i stedet for `setTimeout`, så den ikke dukker op over pause/hulen.
- 1.3 Græs, bregner, buske, blomster og svampe har hver sin tilfældighedsstrøm (`Rng(seed*7+k*101)`), så kvalitetsindstillingen ikke længere flytter planterne.
- 1.4 Dødskamera: HUD skjules ved død; kameraets kran sænket fra 4 m til 2,4 m (under trækronerne).
  Det hvide skær viste sig at være **lanternen**, der blev hængende i bæltehøjde, når jægeren faldt, og blev til en stor bloom-firkant.
  Nu falder lanternen til jorden, og kernen er dæmpet fra 2,2 til 1,5. Før: `polish/latest/death-before.png`, efter: `polish/latest/death-night-after.png`.
- 1.5 Menuens "Styring" kan foldes sammen (åben for nye spillere), slidere og afkrydsninger i guld (`accent-color`).
- Verificeret: tsc ren, dødssekvens på bane 1 og 24 i headless Chromium, ingen konsolfejl.

## Iteration 4 – Performance: dyre-kontekst uden allokering, shader-opvarmning pr. bane
- `animalCtx()` byggede et nyt objekt med 6 closures hver frame (to gange når man var død). Nu bygges det én gang
  pr. bane/spiller og opdateres kun med tid, sværhedsgrad og lugt-faktor. Sværhedsgraden læses levende, så et skift i
  indstillinger virker med det samme.
- `warmup()` kørte kun én gang pr. session, mens hvert baneskift frigiver alle materialer, så første drab på bane 2+
  kunne hakke igen. Kører nu ved hver banestart (bag indlæsningsskærmen).
- Måling efter (headless, 600 frames uden rendering med alle rovdyr i jagt): CPU pr. frame 1,05 ms (bane 1),
  0,86 ms (bane 15), 1,05 ms (bane 30). Én frame: 252 / 238 / 207 draw calls, 724k / 835k / 848k trekanter,
  60 / 70 / 72 shader-programmer. Baseline fra perf-auditor kommer i `polish/baseline/perf/`.

## Iteration 5 – Grafik: hele skoven, dyrene og jægeren
- Skov: fotograferede CC0-teksturer (blade, bark, jord, sten) samlet af `tools/build_textures.py`. Lysstråler, FXAA, blåere dag og lysere nat.
- Rettet gammel fejl: stien vendte bagsiden op og var aldrig blevet tegnet.
- Dyr: kroppens dele smeltes til én sammenhængende hud (`src/animals/skin.ts`) med pelsskær. Øjnene lyser i mørke. Ulv og ræv har nye proportioner.
- Jæger: uldstof, kappe med folder, pelskrave. Kameraet ved sigte er flyttet lidt ud (1,9 → 2,2 m), så byttet er frit.
- Træfglimt på dyr dæmpet fra helt hvidt til et svagt skær.
- Hule: sten med rigtig tekstur og mos, blødere røg. Menuen glider nu hen ad stien, og hulen ses ved siden af kortet.

## Iteration 6 – Bosser, lyd og hjælp (ændrer spiloplevelsen)
- **Bosskampe er dueller**: når bossen vågner, trækker andre dyr sig (undtagen alfaulvens egen flok, og dyr du selv skyder).
  Målt med en robot (45 skade hvert 1,6 s, 65 % træf): træf på jægeren faldt fra 13 til 2 (elg) og fra 31 til 2 (bjørn).
  Robotten undviger mekanisk, så tallene siger ikke, hvor svær kampen er for et menneske.
- **Alfaulvens liv: 280 → 440**. Før døde den på 8 s, nu 14 s med samme robot.
- Buske og graner holdes fri af stien. Nætterne er lysere.
- Lyd: pilen høres suse, kasteøkser snurrer, knapper har en svag hover-lyd. `step_snow` og `step_wood` bruges stadig ikke.
- Hjælpen om at spænde buen forsvinder efter første rigtige skud. Banenumre, der ikke er åbnet, kan læses.
- Præcision: 150 af 150 fulde skud ramte rådyr, hare og ulv på 5-38 m med sigtet på dyret.

## Iteration 7 – Ydelse
- Fjerne træer bruger en let udgave (`treeLod`), og Lav/Mellem tegner skyggerne hver 3./2. frame (`shadowEvery`). Skyggekortet frigives nu ved baneskift.
- Trekanter pr. frame på bane 1 / 12 / 25 (tusinder), før: 847 / 1354 / 1493 på Høj.
  Efter, Høj: 802 / 1163 / 1268. Mellem: 408 / 561 / 606 i frames uden skygge. Lav: 329 / 757 (med skygge) / 483.
- Rigtig fps kan ikke måles i containeren (ingen grafikkort).
- Kontrol: alle 30 baner starter, bane 1, 6, 10, 15, 20 og 30 er gået fra start til hule uden at sidde fast, og alle tre bosser er kæmpet til ende.

## Iteration 8 – Udsyn, kæmpe-elg og småting
- Grene tæt på kameraet: prikmønsteret er erstattet af en blød overgang (alpha-to-coverage på Høj/Ultra, fint korn på Lav/Mellem).
  Grene mellem kamera og jæger forsvinder nu også rundt om sigtekornet.
- Græsset presses ned under nedlagte dyr og en smule under jægeren (`World.clearAt`). Ringen og glimtet på bytte er lidt tydeligere.
- **Kæmpe-elgen (ændrer spiloplevelsen)**: træer ude i skoven stopper den ikke længere. Kun et træ, der står højst 5,5 m fra
  jægeren (`lureDist`), gør den svimmel. Målt over 4 kampe a 40 s: før 17 af 28 angreb endte i et træ, nu 5 af 27.
- Horisonten tegnes med takkede graner i stedet for runde klumper. Sten er ikke længere kornede i kanten.
- Fluesvampe har hvid stok og prikker og er omtrent halvt så store.
- Kontrol: alle tre bosser kæmpet til ende, bane 3, 8, 17, 20, 24 og 29 gået fra start til hule, 150 af 150 skud ramte. Ingen fejl i konsollen.

## Iteration 9 – Klar til at køre på en webside
- "Slet fremskridt" spørger på selve knappen (browserens dialog er blokeret i en ramme).
- W + Ctrl er browserens "luk fane". Midt i en jagt spørger browseren nu først, og hjælpen nævner C som rulletast før Ctrl.
- Kontrol: bygget udgave kørt i en lukket ramme med streng CSP: mus låst, 177 lyde hentet, ingen fejl.
