# Runde 2: QA / bug-jæger, regressionsrunde (DUCKWISE)

Tester: QA-persona. Nyt build på http://localhost:4173, headless Chromium (software-WebGL, 3-7 fps). Scripts og screenshots: `/tmp/claude-0/s/384440740570/scratchpad/qa2/`. Ingen kode rettet, intet committet.

## 1. Hvad jeg gjorde (og ikke nåede)
- **SETTINGS:** åbnet via `showSettings()` og Esc/`UI.back(true)`; 120 tilfældige rigtige klik på de 5 skift (ender i det forventede on/off og i localStorage); RESET PROGRESS med rigtig mus i rigtig tid: kort hold (1,2 s, ingenting), langt hold (kort), Esc midt i hold + slip + genåbn, annullér via Esc, bekræft med YES (på test-gemning med ducks/stjerner/skins/best/deaths og en ventende `addDucks`), derefter to reloads. Rotation/størrelse mens den er åben (844x390, 390x844, 320x568, 390x400).
- **Survival-lås:** 9 gemninger (fresh, EASY 1-2, EASY 3, kun 203, kun NORMAL-stjerne, kun HARD-stjerne, kun rekord, bogus stjerner, best='abc'); rigtigt klik på knappen, Space-genvej, menu-rundtur.
- **Pause:** blur i menu/kort/skins/howto/daily/records/settings, i tur, gentagne blur+visibilitychange, blur midt i 3-2-1, blur i CONTINUE-nedtælling (efter reel CONTINUE), `UI.back` i tur/pause/nedtælling.
- **Ur-beskyttelse:** `Date.now` forskudt + simuleret søvn (`document.hidden` + visibilitychange): claim i dag, +1 dag med og uden begivenhed, uret tilbage, -3 dage, +40 dage og tilbage, kold start med `dontdie_day_seen` = abc, -5, 1e9, 99999999999, 0, tom, NaN, " 20800 ", +30, +31 dage.
- **Gemte data:** garbage-JSON, forkerte typer, null og enorme tal i alle 34 kendte nøgler, plus alle 6 værdityper pr. nøgle for 16 nøgler (boot + åbn 5 skærme + start bane).
- **Bannere:** to samtidige, ventende i skins, midt-visning + skift af skærm, i tur (ikke-live/live), efter dødskort, REACTOR (skins), menu-rundtur.
- **Layout:** 320x568, 360x800 med inset-top 48 px, 844x390, 390x400: menu, levels, REACTOR, daily, records, settings, how-to, pause, dødskort, menu med banner (40 screenshots, samlet i `sheet-*.png`).
- **Kort:** påmindelses-kortet med falsk Capacitor-plugin (patchet `Capacitor.isNativePlatform` og `Plugins.LocalNotifications` efter load): vist, blur på kortet, Esc = NOT NOW, ikke igen i samme session. Rundtur/unlock-/reactor-kort: kun gennem tips/kortkode (se "ikke nået").
- **Abetest:** 90 s seedet, frisk og med fremskridt (rigtig tid, få handlinger pga. 3 fps), ingen JS-fejl.

Ikke nået: ægte Android (blur-adfærd, `appStateChange`, bagknap), rundtur/unlock-/reactor-kort visuelt under rotation, rigtig lyd/ydelse. Headless-artefakter (ikke fejl): lav fps, få abehandlinger (101 og 119 på 90 s).

## 2. Fund fra runde 1: stadig til stede?

| Runde 1 | Status nu | Bevis |
|---|---|---|
| F1 logo bag PLAY/ikoner ved 390x400 | **Væk** (menuen er ren, logo mindre, tagline væk). Se dog N5/N6 for andre skærme ved lav højde. | OBSERVERET `f1-split-showMenu.png` |
| F2 streak-claim kan hentes igen ved at skifte dato; dato-hop nulstiller streak | **Væk.** Uret tilbage: ingen claim, ingen nulstilling (count forbliver 2 ved -3 dage). Uret frem uden begivenhed: ignoreres. Frem med søvn: ny dag, claim OK, streak 2. | OBSERVERET `d1b.out`, `d1.out` |
| F3 negative/ugyldige tal | **Væk** (ducks -5 → 0, spins -3 → 0, best Infinity → 0, deaths -9 → 0, ugyldige stjerner fjernet, total 0). Ukendt skin-id gemmes stadig som tekst, men falder tilbage visuelt (som før, Nice). | OBSERVERET `j1.cjs` |
| F4 blur midt i 3-2-1 kører videre | **Væk.** Blur i genoptagelses-3-2-1 og i CONTINUE-3-2-1 giver pausekort, spillet holder (`scPaused` true, holdtid fryser), ingen start før RESUME. | OBSERVERET `c1.out`, `c2.out` |
| F5 BACK ignoreres under reactor-show | Ikke gentestet, ingen ændring i commits. Se N9 (BACK i 3-2-1 ignoreres). | UDLEDT `UIScene.ts:353` |
| F6 gave uden afsløring ved reload | Ikke gentestet (ingen ændring). | |
| F7 banner dækker REACTOR-overskrift | **Væk.** I skins/howto/select/records/daily holdes bannere tilbage og vises ved menuen bagefter (C1, B1, E1, E2 vist i rækkefølge). | OBSERVERET `g1.out` |

## 3. Hvad der virker godt og bør bevares
- **RESET PROGRESS er solid:** kort hold gør ingenting; Esc midt i hold + slip + genåbn efterlader ikke et "hængende" hold; kortet kan annulleres; YES tømmer alle `dontdie_*`; efter reload og endnu en reload kommer intet tilbage (kun friske nøgler som `day_seen`, `guest`, `progress_v1`); en ventende `addDucks` blev ikke skrevet tilbage. Ingen JS-fejl. (OBSERVERET `a2/a3`)
- **SETTINGS-skift** er konsistente efter 120 tilfældige klik; rotation/størrelse mens siden er åben giver intet crash og et brugbart layout (OBSERVERET `f1-rotset-*.png`).
- **Survival-lås:** låst på fresh, EASY 1-2 og bogus-stjerner (klik: knap ryster, toast "CLEAR EASY 3 TO UNLOCK SURVIVAL", ingen tur starter; Space starter EASY 1, ikke Survival). Åben med EASY 3-stjerne, NORMAL/HARD-stjerner eller rekord. Der findes ingen anden vej til `play(null)` (Daily bruger egen sti; `EV.play` kaldes kun to steder). (OBSERVERET `b1.cjs`, UDLEDT `UIScene.ts:1398,845`)
- **Pause:** blur i menu, kort og alle skærme giver hverken falsk pause eller fejl (`SC` uændret, ikke sys-paused); blur i tur pauser; fem gentagne blur/visibilitychange giver én pause; 3-2-1 og CONTINUE-3-2-1 kan pauses igen og genoptages.
- **Ur-beskyttelse:** ærlig brug (claim, søvn, ny dag) mister aldrig en claim. Alle bogus `day_seen`-værdier (tekst, negative, 1e9, ekstremt store, +31 dage) giver rigtig dag og fungerende claim; +30 dage accepteres (claim virker). Uret +40 dage og tilbage: ingen ekstra claim.
- **Gemte data:** ingen fejl for garbage-JSON, null eller store tal i nogen nøgle; ingen fejl for de nye nøgler (haptics, reminders, day_seen, hint_perfect, news_*) med nogen af 6 værditypers.
- **Påmindelseskortet** (falsk plugin): vises først på menuen efter første claim (ca. 400 frames), passer pænt på 320x568, blur på kortet er harmløs, Esc = NOT NOW (gemmer `notBefore` en uge frem), vises ikke igen samme session; ingen systemdialog før YES. (OBSERVERET `h1.out`, `h1-card.png`)
- **Bannere:** to samtidige vises efter hinanden; ventende fra skins/howto/select kommer frem i menuen bagefter; i tur holdes ikke-live bannere tilbage, live vises; efter dødskort kom de ventende frem. Ingen banner forsvandt uden at blive vist, bortset fra N1.
- **Layout:** 360x800 med inset 48 px og 320x568 er rene på alle skærme (undtagen N3); 390x400 menu er rettet.
- **Abetest** (frisk og med fremskridt): ingen JS-fejl.

## 4. Nye fund

### N1: Banner på skærmen når man trykker PLAY bliver hængende for evigt, og blokerer alle senere bannere
- **Mærkat:** OBSERVERET (`i2.cjs`/`i2.out`, 320x568 og stepped; tilstanden aflæst direkte på bannerobjektet). Årsag UDLEDT: `UIScene.syncBanner` kalder `banner.setBar(false)` første frame efter menu → tur, og `NotifyBanner.setBar` kører `killTweensOf(root)`, hvilket dræber `hide()`-tweenen, som `setInRun(true)` netop har startet (`dismiss()` har allerede fjernet `hideTimer`). `onComplete → next()` kører aldrig. (`src/ui/NotifyBanner.ts` setBar ~linje 158, hide ~linje 237; `UIScene.ts:2044-2050`).
- **Alvorlighed:** Vigtig.
- **Hvad:** Vis en mission-/achievement-banner på menuen (fx efter en klaring: de ventende bannere kommer frem på menuen), og tryk PLAY inden for ~2 sek. Bannerets state forbliver `showing: true`, `alpha 1` i turen (stor, ikke kompakt, y=140), på pausekortet (skjuler "PAUSED"-overskriften, `f1-small-pause.png`) og efter retur til menuen; den samme banner ligger samtidig i `held` og i køen (`q: ["M1","OOPS"]`), og nye bannere (M2) står bag den uden at komme frem. Forsvinder først ved tryk på den i menuen (`hit`-zonen kalder `dismiss()`) eller app-genstart.
- **Hvorfor:** ventende bannere kommer netop frem på menuen efter en tur, og spillere trykker hurtigt PLAY/retry. Man mister rewards-feedback, og en stor banner dækker HUD og pausekort.
- **Forslag:** i `setBar` skal tweenen kun dræbes når `!this.showing || ikke hide-i-gang`, eller `hide()` skal bruge et eget flag og `next()` køre via et `delayedCall`; eller kald `dismiss()` efter `setBar` i samme frame. Test igen: banner på menu → PLAY.

### N2: REMINDERS-underteksten løber ind i ON/OFF-pillen ved 320 px bredde
- **Mærkat:** OBSERVERET (`f1-small-showSettings.png`: "DAILY RUN NOTIFICATIO|N" afskåret af pillen).
- **Alvorlighed:** Nice-to-have (virker ved 360 px og op).
- **Forslag:** kort undertekst ("DAILY NOTIFICATIONS") eller indskrænk bredden til pillen.

### N3: HOW TO PLAY: knapper ligger oven på brødteksten ved lav højde (390x400 og 844x390)
- **Mærkat:** OBSERVERET (`f1-split-showHowTo.png`, `f1-land-showHowTo.png`: MENU/NEXT dækker "Your ball rolls by itself").
- **Alvorlighed:** Nice-to-have (manifestet låser til portræt; kun splitscreen/Chromebook/foldbar).
- **Forslag:** placér knapperne under teksten, eller skaler indholdet som SETTINGS gør (`avail / contentH`).

### N4: Dødskortet er højere end skærmen ved 390x400 og 844x390: RETRY/LEVELS/MENU uden for billedet
- **Mærkat:** OBSERVERET (`f1-split-dead.png`, `f1-land-dead.png`: kun CONTINUE ses). Tryk på baggrunden = retry og Esc = menu virker stadig, så man sidder ikke fast.
- **Alvorlighed:** Nice-to-have (samme forudsætning som N3).
- **Forslag:** skaler kortet ned til `h - top - margin` som SETTINGS.

### N5: `dontdie_tips_seen` med gyldig JSON, der ikke er en liste (`true`, `123`, `{}`), stopper spillet ved start (sort skærm)
- **Mærkat:** OBSERVERET (boot-timeout; fejl "boolean true is not iterable"; ingen andre nøgler og værdier gav fejl, se `e3.out`). Kode: `UIScene.ts:69` `new Set<number>(readJSON(TIPS_KEY, []))`. Ældre kode, ikke fra rettelserne.
- **Alvorlighed:** Nice-to-have (kræver en redigeret/ødelagt gemning; ingen UI til at komme videre, hvis det sker).
- **Forslag:** `Array.isArray(x) ? x : []`.

### N6: Bagknap/Esc under 3-2-1-nedtælling gør ingenting
- **Mærkat:** UDLEDT (`UIScene.ts` `back()`: `case 'countdown': break;`).
- **Alvorlighed:** Nice-to-have (1,4 s; kan opleves som "frosset" på Android).
- **Forslag:** lad bagknap under nedtælling gå til pause igen.

### N7: På web/uden Capacitor viser SETTINGS "REMINDERS ON" med "DAILY RUN NOTIFICATIONS", selvom der ikke findes notifikationer
- **Mærkat:** OBSERVERET (`a1-settings.png`). Irrelevant i selve Android-appen.
- **Alvorlighed:** Nice-to-have (kun hvis en webversion udgives).

### Åbne punkter
- **Ur:** en ærlig spiller, hvis telefon *startede* med en forkert fremtidig dato (op til 30 dage), mister de dage claims, indtil dagen er nået (`seen` +3 dage: claim virker, men "i morgen" findes ikke før den dato). Det er et bevidst valg i `daily.ts`; på rigtig Android kan `performance.now` stå stille under dyb søvn, så reanchor via `visibilitychange/focus/pageshow` er afgørende: ikke afprøvet på enhed.
- Rundtur-kort/unlock-kort/reactor-kort er ikke set visuelt under rotation i denne runde.
- BACK under reactor-show (runde 1 F5) er ikke ændret.

Antal fund: 0 kritiske, 1 vigtige, 6 nice-to-have.
