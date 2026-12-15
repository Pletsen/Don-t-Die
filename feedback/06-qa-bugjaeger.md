# 06 QA / bug-jæger: DUCKWISE

Tester: QA-persona. Alt er kørt mod http://localhost:4173 i headless Chromium (software-WebGL, 3-7 fps). Scripts og screenshots ligger i `/tmp/claude-0/s/384440740570/scratchpad/qa/`.

## 1. Hvad jeg gjorde (og ikke nåede)

Gjort, med rigtig tid og rigtigt input (page.touchscreen, CDP multi-touch) hvor muligt:
- **Hurtige tryk:** tre hurtige tryk på PLAY; 5 samtidige fingre på menuknapperne (CDP touchStart med 5 punkter); REACTOR+DAILY samtidigt; 10 hurtige tryk på CHARGE med 99 ænder; dobbelt-tryk på CHARGE; spam af tryk under reactor-show. Desuden en seedet "abe-test" (tilfældige tryk, 3-finger-tryk, UI.back, Space/Esc/P/Enter) i 90 s på frisk gem (med rundtur/tip-kort) og på gem med fremskridt.
- **Rotation/størrelse:** 844x390, 320x568, 360x800 med `--safe-area-inset-top:48px` og bottom 24px, 390x400 (splitscreen). Menu, REACTOR og pauseskærm screenshottet i alle fire. Rotation midt i reactor-show (portræt til landscape og tilbage).
- **Baggrund/forgrund:** `visibilitychange`+`blur` midt i tur, under pause, midt i 3-2-1-nedtælling, under reactor-show. Kort-/CONTINUE-nedtælling i stepped-tilstand (pause midt i respawn-3-2-1).
- **Lyd/offline:** `route.abort`, 404 og HTML-svar på `/sfx/**`; netværk slået fra efter indlæsning; AudioContext-tilstand før første tryk og efter skjult fane.
- **Genstart:** reload midt i reactor-show (efter betaling, før afsløring); reload umiddelbart efter en klaring; (tab-lukning svarer til reload her).
- **Ødelagte data:** ugyldig JSON i alle `dontdie_*`-nøgler; ænder -5 / 1e21; frie spins -3; best = NaN/Infinity; ukendt skin-id; ukendte/negative/tekst-stjerner; arrays/null i progress/gacha/guest; `Storage.prototype.setItem` der kaster QuotaExceededError; `window.localStorage` der kaster SecurityError (begge før load via addInitScript); uret sat frem/tilbage (Date.now-override).
- **Android-flow (udledt):** `UI.back(true)` kaldt i alle tilstande; læst `bridge.ts`.

Ikke nået: ægte offline-load (siden uden netværk kan ikke åbnes uden service worker, og appen er en Capacitor-pakke, så det er ikke relevant); rigtig baggrund på Android (appStateChange); rigtig CONTINUE-nedtælling med rigtige fingre (kun stepped); touch-multitryk *under* en tur (kun menu); rundtur (Coach)/tip-kort under rotation; lyd-latens; ydelse.

**Headless-artefakter (ikke fejl):** 3-7 fps; første nedtælling tog ~14 s i realtid (anden kun 1,4 s): rendering/shader-kompilering; reactor-show kørte 44 s i realtid for 5,7 s spiltid; `document.hidden` kan kun simuleres (rAF stopper ikke), så "tid der går mens fanen er skjult" kan ikke vurderes. 404/ERR_INTERNET_DISCONNECTED i konsollen ved offline-/abort-test er netværksfejl, jeg selv fremkaldte.

**Ingen uopfangede JS-fejl (page.errors) i nogen af kørslerne** (heller ikke i abetest, rotation, ødelagte data, quota-test, reload).

## 2. Hvad der virker godt og bør bevares
- **Robust mod manglende/ødelagt lager:** quota-fejl og blokeret localStorage giver stadig et spil, der kan startes, spilles og bruges i REACTOR (data glemmes bare). Ugyldig JSON i alle nøgler giver intet crash.
- **Reactor-betaling er atomisk:** ladningen trækkes, trækkes og gemmes før showet (`gacha.spin`). Reload midt i showet mistede ingen ænder: 500 → 400 ænder og skin `penguin` ejet efter reload.
- **Dobbelt-tryk og spam på CHARGE** starter kun én ladning (ænder 500 → 400, ét skin). Spam med 99 ænder: kun beskeden "NEED 100 DUCKS · YOU HAVE 99 · BONK DUCKS ON THE LEVELS", ingen ændring i ænder.
- **Samtidige fingre** på menuen (5 stk.) starter præcis én tur; REACTOR+DAILY samtidig åbner kun ét.
- **Pause:** `visibilitychange` og `blur` midt i en tur giver pauseskærm; gentagne skjul/blur-hændelser giver ingen dobbelt-pause; musikken/lyden suspenderes og kommer tilbage ved første tryk (AudioContext "suspended" → "running").
- **Pause midt i CONTINUE-respawn (3-2-1):** hold-tid fryser, genoptages efter pausens egen nedtælling, ingen dobbeltbevægelse (stepped).
- **Lyd-fejl er fanget:** abort, 404 og ikke-lyd-svar på `/sfx/**` giver kun `console.warn` ("using the synth sound instead"); spil og reactor kører videre.
- **Tilbage-knappen** (`UI.back(true)`) fra alle skærme (levels, daily, records, how-to, skins) ender i menuen; i en tur giver den pause, derefter genoptag; ikke mulig at sidde fast i de tilstande jeg prøvede (4 kald i træk).
- **Gem efter klaring:** reload umiddelbart efter en klaring beholdt stjerner (201: 3), ænder, progress og achievements (pagehide-flush virker).
- **Rotation midt i reactor-show** går ikke i stykker; showet fortsætter og layoutet tilpasses.

## 3. Fund

### F1: Splitscreen/lav højde (390x400): logoet ligger bag PLAY-knappen, og ikoner overlapper logoet
- **Mærkat:** OBSERVERET (`rot-split-menu.png`, 2 kørsler: først i sekvens, derefter direkte efter `setViewportSize`).
- **Alvorlighed:** Nice-to-have (manifestet låser til portræt, men Android 12L+/foldbare/Chromebook kan give splitscreen eller vinduer).
- **Hvad:** Ved 390x400 sidder "DUCKWISE" næsten helt skjult bag PLAY-knappen, og de seks ikoner i toppen (?, pokal, musik, lyd, effekter) ligger oven i logoet. Ingen knapper er utilgængelige, men menuen ser ødelagt ud. 320x568 og 360x800 (med 48 px kamerahul) er pæne; 844x390 er brugbar.
- **Forslag:** Når højden er lav, skjul eller formindsk logoet/tagline, eller begræns dock-højden; test layout ved højde under 500 px.

### F2: Streak-belønning kan hentes igen ved at skifte enhedens dato (og et dato-hop frem og tilbage nulstiller streak)
- **Mærkat:** OBSERVERET (`progress.claimStreak()` med `Date.now` forskudt; gentaget i en løkke: dag 0, 0, +1, +2, -3, 0, -3, 0, -3, 0). Se også `src/game/daily.ts` `claim()`/`streak()` (~linje 296-340).
- **Alvorlighed:** Nice-to-have (spillet har ingen køb eller konti, så konsekvensen er kun gratis ænder/spins).
- **Hvad:** Går uret tilbage (`lastDay` > i dag), tæller `gap` negativt: `claim()` falder i `else s.count = 1`, og `lastDay` sættes til i dag. Skift mellem to datoer giver 5 ænder pr. skift, uden grænse (jeg fik 50 ænder på 10 kald). Omvendt: en spiller, der ved et uheld får uret sat frem og derefter retter det, mister sin streak (`count` vises som 0 og belønningen starter forfra på dag 1). Samme logik gælder Daily-milepæle (nøgle pr. UTC-dag).
- **Forslag:** Behandl `lastDay > i dag` som "uret er gået tilbage": ingen ny claim og ingen nulstilling (eller gem seneste sete tidsstempel og brug max(nu, sidst set)).

### F3: Negative/ugyldige tal i gemte data accepteres uden kontrol
- **Mærkat:** OBSERVERET (`negducks.png`: menuen viser "-5 DUCKS"; t3/t1: `save.deaths=-9`, `freeSpins=-3`, `totalStars()` returnerer strengen `"95abc"` ved `level_stars={"1":99,"3":"abc"}`; best_m `Infinity` giver `best:null`). Kode: `src/game/storage.ts` (`parseInt(...) || 0` fanger ikke negative tal; `readStars` validerer ikke værdier).
- **Alvorlighed:** Nice-to-have (kræver redigeret eller beskadiget gem; ingen JS-fejl, spillet kører videre; ukendt skin-id falder tilbage til standardkuglen, set på screenshot).
- **Hvad:** Gamle/korrupte saves kan give negative ænder (CHARGE-knappen reagerer rigtigt: "NEED 100 DUCKS"), tekst i stjerne-summen, og en tom `best`. Efter første tilføjelse er værdien "reddet" (fx -5 + 6 = 1), så skaden er lille.
- **Forslag:** Clamp i `storage.ts` (`Math.max(0, ...)`, `Number.isFinite`), og filtrér stjerne-værdier til heltal 0-3 og kendte baner.

### F4: Hvis appen skjules midt i genoptagelses-nedtællingen (3-2-1), kører den videre og starter turen uden ny pause
- **Mærkat:** OBSERVERET i browser (2 kørsler: efter 3-2-1 var færdig, `mode` var `play` selvom `document.hidden` var true); på en rigtig enhed UDLEDT, `src/scenes/UIScene.ts` `onPauseRequest()` returnerer hvis `mode !== 'play'`, så `countdown` ikke pauser igen.
- **Alvorlighed:** Nice-to-have (på en rigtig telefon standser rAF i baggrunden, så nedtællingen sandsynligvis fryser og fuldføres ved tilbagevenden; spilleren har dog altid set nedtællingen).
- **Hvad:** Går man til baggrunden under 3-2-1, afbrydes nedtællingen ikke (ingen ny pause), så turen kan fortsætte, hvis timere kører.
- **Forslag:** Lad `onPauseRequest` også afbryde en kørende nedtælling og vise pauseskærmen igen. Kan ikke afgøres uden rigtig enhed.

### F5: Under et reactor-show med færre end to sete afsløringer kan man ikke gå tilbage (BACK ignoreres) og ikke springe over, så showet tager ca. 5,7 s
- **Mærkat:** OBSERVERET (BACK x2 under show: `phase` forblev "show"; første ladning: skip kræver `seen >= SKIP_AFTER`). Designvalg ifølge `SkinShop.ts` (`pressBack`, `canSkip`), men Android-tilbage-gesten gør *intet* i 5-6 s.
- **Alvorlighed:** Nice-to-have.
- **Hvad:** Tilbage-gesten opleves som "frosset". Ænderne er allerede betalt, så det er ufarligt, men det kan virke som en hang.
- **Forslag:** Lad BACK under showet springe frem til kortet (eller vis kort "TAP/BACK SKIPS" efter nogle sekunder).

### F6: Gave uden afsløring ved reload under showet
- **Mærkat:** OBSERVERET (reload under show: `skins: ['classic','penguin']`, ænder 400).
- **Alvorlighed:** Nice-to-have.
- **Hvad:** Skinnet gives og gemmes før showet (godt, intet mistes), men efter reload ser spilleren aldrig afsløringen; skinnet ligger blot i samlingen. Ikke et tab, men et glemt "wow"-øjeblik (og første ladning er "garanteret mindst rare").
- **Forslag:** Gem "ikke afsløret" (fx `gacha_seen` er allerede der) og vis et kort/NEW-sticker med fremhævning ved næste besøg i REACTOR. NEW-stickeren findes vist allerede; verificér at den vises.

### F7: Achievement-banner dækker REACTOR-skærmens overskrift på små skærme
- **Mærkat:** OBSERVERET (`rot-small-shop.png`, 320x568: "OOPS +2"-bannerets overkant dækker BACK/QUACK REACTOR/ænde-tælleren; forsvinder igen efter få sekunder).
- **Alvorlighed:** Nice-to-have (forbigående).
- **Forslag:** Skub bannerets plads under skærmens topbar, eller udsæt banneret, mens REACTOR/show er åben.

### Ingen fund (undersøgt, intet fundet)
Dobbelt-start af ture, dobbelt-betaling, dublerede skins, hængende tilstande efter BACK-spam, JS-fejl ved quota/ingen-lager/ødelagte data/aborterede lydfiler/rotation, og tab af gemte data ved umiddelbar reload. `restoreBackup()` i `bridge.ts` (UDLEDT, ~linje 112-130): ingen uendelig reload-løkke, da kun nøgler uden lokal værdi gendannes, og en kastende `setItem` fanges.

## 4. Åbne spørgsmål
- Rigtig Android: vil `appStateChange` (`onAppState`) pause en tur, der allerede er i `countdown` (F4)? Skal testes på enhed.
- Rotation/resize midt i rundtur (Coach) og tip-kort: ikke testet visuelt.
- Hvad sker der, hvis Android dræber processen midt i et show? Tilstanden ligner reload (intet mistes), men pagehide kører ikke; progress-debounce er 1,5 s, så de seneste ≤1,5 s af progress (ikke ænder/stjerner, som skrives med det samme) kan gå tabt ved hård død.
- Multi-touch *under* en tur (tryk med 2-3 fingre i en DUCK FRENZY) blev ikke målt; kun menuen.

Antal fund: 0 kritiske, 0 vigtige, 7 nice-to-have.
