# DUCKWISE (Søren kalder det "Dogwise"): kort beskrivelse

*Skrevet af produktlederen før testen. Grundlag: README.md, koden og et kørende web-build. Ingen STATUS.md findes.*

**Hvad det er.** Et neon-arkadespil med ét tryk til mobil (Phaser 4 + TypeScript, pakket som Android-app med Capacitor, pakkenavn `dk.vangr.duckwise`; iPhone-version ikke bygget endnu). Slogan: "ONE TAP. ALWAYS RIGHT." Spilfladen og al tekst er på **engelsk** (README og butiksvejledning er på dansk).

**Målgruppe (antaget).** Casual/hyper-casual mobilspillere, ca. 10 år og op. Spillet er ikke lavet specielt til børn.

**Kerneloop.** En kugle ruller selv ned ad en korridor. Hvert tryk drejer 90° til højre. Man skal dreje inde i hjørnefeltet (midten = PERFECT, som bygger en combo). Rører man væg, sav eller bombe, er man død. Samle gummiænder (valuta) undervejs.

**Spiltilstande.**
- *Levels:* 3 sværhedsgrader (EASY, NORMAL, HARD) × 20 baner i 4 verdener (Basics, Saws, Bombs, Chaos). 1–3 stjerner pr. bane. EASY 10 låser NORMAL op, NORMAL 10 låser HARD op.
- *Survival:* endelig, stadig hurtigere tur med zoner.
- *Daily:* dagens bane (samme for alle), 3 daglige missioner, streak-belønninger.
- Rekorder, 36 achievements, spøgelse af din bedste tur, CONTINUE (30 ænder).

**Progression og belønning.** Ænder fra baner, missioner, achievements, Star Road → man fodrer **QUACK REACTOR** med 100 ænder og får et tilfældigt skin (50 skins i 4 sjældenheder, hvert med en super power, aktiveres ved 4 hurtige tryk). Garanteret sjælden første gang, pity-regler, odds vises. Warp-stjerne = skjult bonusunivers.

**Introduktion.** HOW TO PLAY (8 kort), tip-kort før banerne 2–6, kort ved oplåsning af NORMAL/HARD, kort ved de første 100 ænder, en rundtur i menuen.

**Monetarisering.** Ingen lige nu: ingen reklamer, ingen køb, ingen konti, ingen netværkskald. Ænder kan ikke købes. Tilfældige skins mod spilvaluta kan af Google læses som "loot box"-mekanik, så det skal vurderes.

**Hvad der kan og ikke kan testes her.** Ingen fysisk telefon og ingen Android-emulator (container uden KVM). Spillet køres som web-build (`dist/`, `http://localhost:4173`) i headless Chromium (Playwright, software-WebGL, mobil-viewport, touch-emulering). Derfor: hastighed/ydelse, lydforsinkelse, rigtig haptik og Android-systemadfærd (tilbage-knap, kamerahul, WebView) kan **ikke** observeres, kun udledes af koden.
