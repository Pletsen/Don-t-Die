# Rapport 02: Den afslappede mobilspiller (3 minutter i bussen, én hånd, ofte uden lyd)

Spilteksten er citeret på engelsk, resten er på dansk.

## 1. Hvad jeg gjorde (og ikke nåede)

Alt er kørt mod http://localhost:4173 i headless Chromium med mobil-viewport 390x844 (dpr 2). Scripts og screenshots ligger i `/tmp/claude-0/s/384440740570/scratchpad/mobil/`.

- **Frisk gemning:** app-start, menu, ét tryk på PLAY, EASY 1 (`b1.png`, `a1.png`). Clear-kort (`d_clear.png`), tip-kort før EASY 2 (`c_tip0.png`), menu-rundturen efter første tur (`d_tour1.png`).
- **Tid pr. bane:** `bot()` spillede EASY 1-10 i træk på en frisk gemning (`c.cjs`). Jeg målte spilletiden pr. bane, stjerner og ænder.
- **Gemning midt i spillet:** EASY 1-5 med 3 stjerner, 115 eller 40 ænder, tips og intro markeret som set.
  - Dødsskærm og retry i rigtig tid med rigtigt touch (`f.cjs`, `f_dead.png`).
  - Pause via `visibilitychange` (`h_pause2.png`) og via `blur` (`h2.cjs`).
  - Survival-tur og Daily Run med bot (`i.cjs`, `j.cjs`).
- **Daily og streak:** localStorage-nøglen `dontdie_progress_v1` med `daily.streak` sat relativt til dagens UTC-dagsnummer (`g.cjs`).
  - Scenarier: frisk, kom i går (3), manglede 1 dag med skjold (5), manglede 2 dage (5), 6 i træk (dag 7 = gratis charge).
  - Screenshots: `g_gap2_daily.png`, `g_gap3_daily.png`, `g_gap3_claimed.png`.
- **Læst i koden:** `daily.ts`, `missions.ts`, `progress.ts`, `UIScene.ts`, `bridge.ts`, `storage.ts`.
- **Ikke nået:**
  - Ægte lydløs/lyd-test og ægte haptik (kan ikke observeres her).
  - Ægte push-påmindelser (kun native, kun læst i `bridge.ts`).
  - Et skarpt screenshot af CONTINUE-tilbuddet på dødskortet. Mit screenshot ramte midt i fade-in'et (`e_dead_offer.png`), og CONTINUE-knappen var ikke synlig endnu.
  - NORMAL/HARD-baners længde og en rigtig menneskelig dødsrate (bot() spiller altid perfekt).
- **Headless-artefakter, ikke fejl:**
  - I stepped-tilstand ligger `UI.mode` nogle gange et par frames efter `SC.state` (fx `mode:"play"` mens `state:"dead"`). Det retter sig, når der rendres mere, og jeg har ikke regnet det som en fejl.
  - Løbet til en dødsskærm i rigtig tid tog ca. 12 s, fordi headless kører 3-5 fps.
  - Sekunder pr. bane er målt i spiltid (16,667 ms pr. frame), ikke i vægtid.

## 2. Hvad der virker godt og bør bevares

- **Minimal friktion ind i spillet.** Frisk start går direkte til menuen (`a1.png`), ét tryk på PLAY starter EASY 1, og kuglen ruller med det samme. Der er hverken HOW TO PLAY-mur eller "tap to start". Banen lærer sig selv med TAP!-hint (`b1.png`). PLAY-knappen sidder i tommelfinger-zonen (ca. 68 % ned ad skærmen) og skifter til "PLAY · EASY 2" efter første bane.
- **Dør -> prøv igen er ét tryk.**
  - OBSERVERET i rigtig tid: ét tap et vilkårligt sted uden for kortet genstartede banen, og 300 ms efter var kuglen i gang igen.
  - Dødskortet kommer ca. 0,4 s efter nedslaget (`GameScene` `delayedCall(380)`), og tryk er låst i 300 ms (`UIScene.ts:1367`), så panik-tryk ikke genstarter ved et uheld.
  - Kortet siger *hvorfor* man døde ("HIT THE WALL · TOO LATE", `f_dead.png`) med procent og en kort tip-linje.
- **Clear-kortet:** ét tryk vilkårligt (efter 1,2 s lås) tager en videre til næste bane. NEXT LEVEL er den store knap, RETRY/LEVELS/MENU er små (`d_clear.png`). Rewards samles i ét banner ("4 REWARDS ... +14").
- **Hele spillet kan spilles med én tommel.** Et tryk hvor som helst drejer kuglen (`UIScene.ts:346-365`). Den eneste knap i toppen under en tur er pause (se F5). Dødsskærm, clear, pause-resume og tip-kort kan alle afvikles med tryk et vilkårligt sted.
- **Lyd er ikke nødvendig.** Alle beskeder er tekst eller grafik: TOO EARLY/LATE, PERFECT, tip-kort, TAP!-hint. Jeg har ikke set noget, der kun fortælles via lyd.
- **Pause og at forlade appen midt i en tur:**
  - OBSERVERET (`h_pause2.png`): når siden skjules (`visibilitychange`, dvs. hjem-knap eller app-skift), pauser spillet med det samme. Bolden stod præcis stille i 5 s, og PAUSED-arket har store RESUME/RETRY/MENU i midten af skærmen.
  - Resume giver 3-2-1 (ca. 1,35 s), så man når at få tommelen klar.
  - Ingen fremskridt går tabt. Stjerner og ænder gemmes ved clear (`recordStars` skriver straks), og progress flushes ved `pagehide` og `visibilitychange`. En afbrudt bane er højst 30 s tabt.
- **Banerne er korte og passer til bussen.** Målt i spiltid med perfekt bot: EASY 1 = 15,9 s, 2 = 12,1, 3 = 14,9, 4 = 17,7, 5 = 20,8, 6 = 17,4, 7 = 21,1, 8 = 24,2, 9 = 26,5, 10 = 28,7. Det giver ca. 199 s (3,3 min) for EASY 1-10 uden et eneste dødsfald.
- **Daily er hurtig.** Daily Run-milepælene (250/600/1000 m) nåede botten på 8/18/26 s. Hele dagens Daily kan altså tages på under et minut, hvis man spiller godt. Survival kan bruge hele de 3 minutter: botten overlevede 400 s og 26,9 km uden at dø, så turens længde bestemmes af spilleren.
- **Belønningerne er mærkbare i første session.** Efter EASY 1-10 på en frisk gemning stod jeg med 115 ænder og dermed en QUACK REACTOR-charge (kost 100). Første bane gav 3 achievements og en mission med det samme. "REACTOR READY!"-banneret peger videre.
- **Daily-skærmen er overskuelig** (`g_gap2_daily.png`).
  - Dagens bane, en 7-dages track med præmier (5/5/10/10/15/15/FREE), tre missioner med belønning og en stor gul CLAIM-knap.
  - En gul prik på DAILY-knappen i menuen fortæller, at noget venter.
  - Efter claim står der "CLAIMED · NEXT REWARD IN 18:03:05" og en banner-besked "COME BACK TOMORROW FOR MORE".
  - At claime streaken kræver kun ét tryk og ingen spillet bane.
- **Ingen straf for at springe en dag over, ud over streaken.** Missioner, ducks og skins påvirkes ikke. Skjoldet redder én tabt dag (OBSERVERET: `gap2` -> streak 5 blev til 6 og skjoldet blev brugt).
- **Dag 7 giver en gratis charge** (OBSERVERET: `day6` -> `freeSpins:1`, skjold fyldt op).
- **Menu-rundturen** (6 trin, første gang menuen vises efter en tur) har SKIP, så den kan afvises med ét tryk (`d_tour1.png`).

## 3. Fund

### F1. En afbrudt streak forsvinder uden et ord
**OBSERVERET** (`g.cjs gap3`, `g_gap3_daily.png`; logik i `daily.ts:371-399`) | **Vigtig**

Jeg satte en streak på 5, sidst claimet for 3 dage siden. Når jeg åbner Daily, står der blot "START A STREAK" og en tom dag 1-7-track. Der står ikke, at en streak på 5 er mistet, og at "best 5" findes (`best` ligger i gemningen, men vises ikke). Efter 2 mistede dage er skjoldet heller ikke nok. En uge væk betyder at starte forfra med 5 ænder.

Det kan føles som en ukommenteret straf for den afslappede spiller. Hun opdager først tabet ved at se et fladt "START A STREAK", og det kan få hende til at give op.

Forslag: Vis en venlig linje én gang, fx "STREAK ENDED AT 5 DAYS · BEST 5", og vis "BEST STREAK n" fast på kortet. Overvej en blidere regel, fx 2 skjolde eller et "comeback"-bonus, når man vender tilbage efter en uge.

### F2. "SHIELD ON" siger ikke, hvad skjoldet gør lige nu
**OBSERVERET** (`g_gap2_daily.png`) | **Nice-to-have**

Når man har misset en dag, står der blot "SHIELD ON" øverst til højre på streak-kortet. Der står ikke "yesterday missed: the shield will save your streak". Uden for den situation viser kortet "SHIELD" eller "NO SHIELD", og man kan ikke se, hvad det betyder, eller at det fyldes op efter dag 7.

Forslag: En enkelt linje under tracken, fx "YOU MISSED A DAY · SHIELD SAVES YOUR STREAK (USED UP)".

### F3. Notifikations-tilladelsen bliver kun bedt om efter en Daily Run
**UDLEDT** (`progress.ts:648-651`, `bridge.ts:258-263`) | **Vigtig**

`offerReminders()` kaldes kun, når en *Daily Run* er færdigspillet. Påmindelserne ("YOUR DAILY RUN IS READY" ca. 18:00 og "YOUR STREAK ENDS TONIGHT" ca. 20:00) forudsætter tilladelsen. Hvis jeg som afslappet spiller kun claimer streaken og spiller baner (den billigste vane: ét tryk på CLAIM), får jeg aldrig tilbuddet og aldrig påmindelsen om, at min streak slutter i aften. De påmindelser, der skulle sikre tilbagevenden, rammer altså ikke dem, der er mest i risiko for at miste streaken.

Forslag: Tilbyd tilladelsen også efter første CLAIM (et roligt øjeblik, ikke under en tur) eller efter streak 2.

### F4. Skift til en overlay (fx notifikationsskærmen) pauser ikke altid turen
**OBSERVERET i browser, UDLEDT for Android** (`UIScene.ts:265-269`) | **Nice-to-have**

Spillet lytter på både `visibilitychange` og `window blur`, men handleren kalder kun pause, når `document.hidden` er sand. Jeg afsendte et `blur`-event i en tur: der kom ingen pause, og botten døde, mens "pausen" ikke virkede (`h2.cjs`, første kørsel). Med `visibilitychange` og `hidden=true` pausede spillet korrekt. Jeg kan ikke afgøre, om Android-WebView sender `blur` uden `hidden` ved fx en nedtrukket notifikationsskærm. Hvis den gør, mister man en tur.

Forslag: Lad blur-handleren pause uden `document.hidden`-tjek, eller bekræft på en rigtig Android-enhed.

### F5. Pause-knappen sidder øverst i midten, langt fra tommelen
**OBSERVERET** (`b1.png`: pause-knappen ved y ca. 38 CSS-px af 844) | **Nice-to-have**

Det er den eneste knap, der kan pause en tur med ét tryk. Med én hånd på en stor telefon kræver den et greb, hvor man slipper bolden. Auto-pause ved app-skift redder en del, og hjem-bevægelsen tæller som pause. Ellers er der ingen anden måde at holde en pause på, hvis bussen stopper.

Forslag: Evt. en lille pause-flade nederst eller en lang-tryk, hvis der er plads. Ellers behold det; det er et bevidst valg, så spillet ikke pauser ved fejltryk.

### F6. Lyd og musik er tændt som standard, og kontakterne sidder øverst
**UDLEDT** (`storage.ts` `readSwitch`, default tændt; knapperne ses øverst til højre i `a1.png`) | **Nice-to-have**

Første tryk på PLAY i en stille bus starter musik og lyde, før man kan nå at slå dem fra, og mute-knapperne sidder i øverste højre hjørne, hvor tommelen ikke kan nå. De findes også på pause-arket, midt på skærmen. Jeg kan ikke måle lydstyrke eller om Android respekterer en lydløs telefon, så det er et spørgsmål til rigtig enhed.

Forslag: Hvis den native app kan se, at telefonen er på lydløs, så start lydløst. Ellers er pauseark-genvejen nok.

### F7. Banner og tip-kort støder sammen visuelt
**OBSERVERET** (`c_tip0.png`) | **Nice-to-have**

På tip-kortet "HIT THE MIDDLE" (før EASY 2) ligger det gule "4 REWARDS"-banner stadig øverst og står klistret til kortets overskrift. Det ser trangt ud, selvom intet er skjult. Det er en kosmetisk detalje, og et bevidst valg om at samle belønninger i ét banner er rigtigt.

Forslag: Ingen handling strengt nødvendig; evt. skyd tip-overskriften lidt ned, mens et banner er oppe.

### F8. NORMAL kan ikke nås i én 3-minutters session
**OBSERVERET** (tiderne i `c.cjs`, summeret) | **Nice-to-have** (information, ikke en fejl)

Selv med en perfekt bot og uden et eneste dødsfald tager EASY 1-10 ca. 199 s. Efter 3 min ville botten være ved EASY 9-10. En rigtig afslappet spiller dør, læser tip-kort og klikker "GOT IT!" (EASY 2-6 viser hvert ét kort, 5 ekstra tryk) og når realistisk EASY 4-7. NORMAL åbner dermed først i anden eller tredje session. Det er fint for en dagligt tilbagevendende spiller, men der er ingen markering af "du er 6 af 10 fra at låse NORMAL op" udover banekortet. Jeg har ikke set, hvordan LEVELS-skærmen viser det, så det er kun en idé.

Forslag: Vis "EASY 6/10 · NORMAL UNLOCKS AT 10" et sted, hvor man ser det efter en session (fx på menuens statlinje).

## 4. Åbne spørgsmål

- **Dagsskift i UTC.** Daily og streak skifter ved UTC-midnat, dvs. kl. 01:00 eller 02:00 dansk tid. Det rammer sjældent en bus-spiller, men man kan ikke se det, og "NEW TRACK IN 18:03:05" siger ikke hvornår i lokal tid.
- **Missioner for en nybegynder.** I `g_gap2_daily.png` (efter 5 EASY-baner) står der "GET 15 CLOSE CALLS" og "CATCH 3 RED DUCKS" (+10/+15). Jeg kunne ikke afgøre, om en afslappet spiller kan klare dem i 3 minutter; én gratis reroll pr. dag afhjælper det.
- **CONTINUE-tilbuddet** (30 ænder, 4,5 s) rører jeg ikke ved i denne rapport, men jeg nåede ikke at se knappen på et skarpt screenshot. Jeg ved heller ikke, hvordan det føles at trykke retry (tryk hvor som helst) i de 4,5 sekunder, hvor tilbuddet står. Koden (`UIScene.ts:346-365`) lader tryk på baggrunden genstarte, så tilbuddet kan afvises ved et fejltryk.
- **Rigtig dødsrate for en nybegynder** kan jeg ikke måle med en perfekt bot, så jeg kan ikke sige, hvor mange sessioner EASY 1-10 reelt tager.

Antal fund: 0 kritiske, 2 vigtige, 6 nice-to-have.
