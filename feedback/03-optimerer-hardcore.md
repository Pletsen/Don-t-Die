# Optimereren / hardcore: rapport (DUCKWISE)

## 1. Hvad jeg gjorde og ikke nåede

Læst: README, 00-APP, `tuning.ts`, `levels.ts`, `course.ts`, `Track.ts` (ænder/warp), `abilities.ts`, `skins.ts`, `gacha.ts`, `progress.ts` (økonomi), `missions.ts`, `daily.ts`, `achievements.ts` og de relevante dele af `GameScene.ts`.

Kørt i stepped-tilstand (scripts i `/tmp/claude-0/s/384440740570/scratchpad/optimerer/`):
- `levels.cjs`: bot() på alle 60 baner (EASY 201-220, NORMAL 1-20, HARD 101-120).
- `eco.cjs`: ænde-indtjening pr. bane med og uden tvungen warp, målt med en "uskadelig" bot (`SC.die` stubbet).
- `eco2.cjs`: Daily-streak med fremrykket `Date.now`, og Survival-indtjening med uskadelig bot.
- `sim.cjs`: Monte Carlo (2000 gennemløb) af gacha-reglerne fra `gacha.ts` og `skins.ts` (ren Node, ikke browser).

Ikke nået eller ikke pålidelig:
- **Evne-sweep over alle 50 skins.** Jeg kørte et forsøg (4 hurtige tryk ved start, derefter bot). Resultaterne var støj og er ikke brugt. Bot'en dør tilfældigt på bevægelige save, og de 4 tryk ved start flytter hazard-fasen. Alle påstande om evner nedenfor er derfor UDLEDT fra `abilities.ts`.
- **Bot-dødsrater som sværhedsmål.** Bot'en tapper kun i PERFECT-feltet og undviger aldrig, så dens døde baner viser bot'ens begrænsning og ikke banens sværhed. Fx døde NORMAL 9, 12, 13, 16, 17 og HARD 6, 7, 11-13, 116-118, 120. Jeg bruger i stedet bane-parametrene.
- **Mennesketimede 3-stjernersrater.** Dem kan en bot ikke måle.

Headless-artefakter (ikke fejl):
- `hitStop` bruger `setTimeout`. I stepped-tilstand fryser scenen derfor fast i en `page.evaluate`-løkke efter første nær-ved-ramt, hvis man ikke stubber `SC.hitStop`.
- `UI.play(id)` lige efter en afsluttet bane startede nogle gange ikke en ny bane. Resultater fra samme side med flere baner i træk er derfor kun brugt, hvor tallene tydeligt var friske (indtjeningsmålingerne).

## 2. Hvad der virker godt og bør bevares

- **Gacha-reglerne er spillervenlige.** Ingen dubletter før et sæt er komplet, garanteret rare på første træk, pity på 15 (episk) og 60 (legendarisk), odds vist. Simuleret: første legendariske kommer efter ca. 31 træk i snit.
- **Ænder gemmes først ved clear, og halvdelen beholdes ved død** (`keptDucks`, GameScene:780-785). Det gør, at man ikke kan "banke ænder og dø" for fuld pris.
- **CONTINUE kan ikke købe stjerner.** Stjerner capes til 1 (`GameScene:920`), tiden sættes ikke som rekord, og tilbuddet kommer først efter 20 % af banen. Der er ingen måde at købe sig til 3 stjerner. Det er godt designet.
- **Survival-ability recharge** er begrænset til mindst 30 s og 500 m (`abilities.ts:109-111`). Evnen er derfor oppe højst ca. 25 % af tiden, og Survival kan ikke gennemspilles på autopilot.
- **PERFECT-feltet er 55 % af porten** (`Track.ts:232`) og skalerer med banens bredde, og EASY-sættets sværhedskurve er jævn.
- **Golden duck seedes ikke fra banens fast frø** (`Track.ts:501-504`), så den kan ikke farmes ved at gentage samme bane.
- **Varierede Survival-zoner** (SAW ALLEY, NARROWS, SPEEDWAY, DUCK POND ...) med seedet rækkefølge giver den eneste rigtige variation efter første time.

## 3. Fund

### F1. Dagligt-systemet kan snydes ved at flytte telefonens ur (streak, missioner og milepæle)
**Mærkat:** OBSERVERET (kørende spil, `eco2.cjs`) **Alvorlighed:** Vigtig

Streak, daglige missioner og Daily-milepæle bruger alle `Date.now()` (UTC-dag, `daily.ts:15` og `claim()` ved 401-437). Jeg satte `Date.now` frem en dag ad gangen og kaldte `progress.daily.claim()` otte gange i samme session:
- Resultat: `d1:5, d2:5, d3:10, d4:10, d5:15, d6:15, d7:0 + 1 fri spin, d1:5`, i alt 80 ænder + 1 gratis spin på nogle sekunder.
- Streak-skjoldet hjælper ikke, for jeg sprang aldrig en dag over.
- Samme mekanik gandr missionerne (5+10+15+10 bonus = 40 ænder pr. "ny dag") og de tre Daily-milepæle (30 ænder pr. dag).
- En spiller der skifter dato frem kan tjene ca. 93 ænder pr. "dag" og hele skin-økonomien kan komprimeres kraftigt. Det er også et problem for rangering, hvis Game Center-scores kommer til.

**Forslag:** Gem et monotonisk "senest sete dag" (`maxDaySeen`), og afvis eller ignorér claims, hvis `dayNumber() < maxDaySeen` eller springet er urimeligt stort. Alternativ: en server-tid, hvis spillet får netværk senere. Det er også værd at beslutte bevidst, at ur-snyd er acceptabelt i et offline-spil.

### F2. Perfect-evner gør 3 stjerner og PERFECT-missioner til en gratis oplevelse (og mint er COMMON)
**Mærkat:** UDLEDT (`abilities.ts:85-106`, `GameScene.ts:675-690`, `missions.ts:53,77,124,175`) **Alvorlighed:** Vigtig

`perfectAll` gør hver tur inden for porten til PERFECT i 10 sekunder (`mint`, `donut`, `eyeball`, `disco`, `galaxy`, `cyber`, `ninja`, `crown`, `phoenix`, `unicorn`). Det er 10 af 50 skins, og mint (common) er blandt dem.
- Stjerne-kravet er 80 % PERFECT (`STAR_RATIOS = [0.6, 0.8]`). På en 16-25 s lang bane (NORMAL 1-5, EASY 1-10) dækker 10 s ability omkring 40-60 % af svingene, og halvdelen af de resterende er nok til 3 stjerner. På HARD er kravet langt strengere uden evne (se F6), så en `perfectAll`-skin er der forskellen mellem 2 og 3 stjerner.
- Missioner og achievements tæller de evne-drevne PERFECT-events på lige fod (`perfect`-eventet sendes uanset kilde, GameScene:692-695). "MAKE 30 PERFECT TURNS", "HIT A x8 PERFECT COMBO" (hård mission, 15 ænder) og achievements som IN THE ZONE kan klares med mint i én bane.
- `m_ability3` ("USE YOUR SKIN ABILITY 3 TIMES", mellem) giver en direkte belønning for at bruge evnen, så der er ingen balance mod at bruge den.
- Flere kombinerer perfectAll med `forgive` eller autopilot (galaxy, cyber, ninja, phoenix), så der bliver næsten ingen timing tilbage.

**Forslag:** Lad evne-PERFECTs tælle som "assisted" (tæl ikke mod stjerner, combo-missioner og achievements), eller giv stjerne-krav i forhold til de tryk, man selv timede. Alternativt: gør `perfectAll` til en lysere effekt på commons (kun `forgive`).

### F3. Combo har ingen mekanisk betydning: ingen multiplikator og ingen score
**Mærkat:** UDLEDT (`GameScene.ts:690-705`: `combo++` driver kun floater, kamera-punch og lyd; ingen anden læsning i `progress.ts`/`Track.ts`) **Alvorlighed:** Vigtig (for dybde)

PERFECT-kæden bygger "x2, x3 ..." på skærmen, men giver hverken flere ænder, mere score eller bedre stjerner (stjerner tæller *forholdet* PERFECT/porte, ikke kædelængden). Kun achievements og missioner læser `bestCombo`. Efter første time er der derfor ikke noget "hvorfor kæde?" ud over stjernekravet. Survival har kun meter som score, så der er ikke noget at optimere der heller.

**Forslag:** Lad kombinationen give noget konkret: fx ekstra ænder ved combo 10/20/30, en multiplikator på Survival-"distance bonus", eller en score-/tid-rangliste pr. bane med combo i. Det er den billigste måde at give hardcore-spillere et mål efter 3 stjerner.

### F4. Efter alle 50 skins er der intet mål, og ænder mister al værdi
**Mærkat:** UDLEDT (`SkinShop.ts:410-411` viser kun "COMPLETE!"; `skins.ts:83-85` REFUND; CONTINUE koster 30; ingen anden ænde-sink i koden) **Alvorlighed:** Vigtig (for dybde)

Når samlingen er komplet, er det eneste, ænder kan bruges til, CONTINUE (30) og dublet-spins, der betaler 10/20/40/70 ænder tilbage af 100. Net cost af et dublet-spin er altså 30-90 ænder for en skin man allerede har. Der er ingen kosmetik at kaste dem efter (trails, baggrunde, titler), ingen "prestige" og ingen ny sværhedsgrad over HARD. Hardcore-spillere har efter 3 stjerner på alle 60 baner og 36 achievements kun Survival-rekorden og Daily at spille for.

**Forslag:** Giv ænder en senere sink (fx 500-1000 ænder pr. skin-farve/trail-variant, titler), og en HARD-efterfølger (fx NIGHTMARE eller tidsangreb pr. bane). Et "COMPLETE!"-skærmbillede bør i det mindste vise hvad man kan gøre nu.

### F5. Skin-økonomien er meget lang: ca. 17 000 ænder til alle 50, og indtjeningen pr. minut er lav
**Mærkat:** OBSERVERET (ænde-målinger i kørende spil, `eco.cjs`/`eco2.cjs`) og UDLEDT (gacha-simulering fra `gacha.ts`) **Alvorlighed:** Vigtig

*Gacha-tal (simulering, 2000 gennemløb, reglerne fra `gacha.ts`):*
- Spins til alle 50 skins: gennemsnit 192, 10-90 %-interval 131-254.
- Refundering fra dubletter: ca. 2000 ænder. Netto-pris: **ca. 17 200 ænder**.
- Sidste legendariske kommer efter ca. 190 spins i snit (pity på 60 sætter loftet).

*Indtjening (kørende spil, uskadelig bot, så en rimelig-dygtig spiller):*
- NORMAL 10, 33 s: 6 ænder bonked. HARD 20, 42 s: 15 ænder. HARD 20 med warp, 53 s: 27 ænder. Det svarer til ca. 11-30 ænder pr. minut ved gentagelse af baner.
- Survival: ca. 1 anden pr. 200 m + ænder fra DUCK POND-zonen. Uskadelig bot nåede 7605 m på 121 s (38 ænder i distance-bonus + 7-16 bonked). En rigtig spiller dør meget før.
- Engangs-indtjening (udledt): første-clear + stjerner ≈ 710 ænder (EASY 50+60, NORMAL 80+120, HARD 160+240), achievements ≈ 486 ænder. Altså ca. 1200 ænder = ca. 12 skins "gratis" ved fuld gennemspilning.
- Daglig passiv indtjening (udledt): missioner 40, Daily-milepæle 30, streak ≈ 9 + 1 spin pr. uge ≈ 23. I alt ca. 93 ænder/dag, ca. 1 skin/dag.
- Samlet: ca. 14 timers ren gentagelse, eller ca. 6 måneders daglig login, for at tage de sidste skins. Det er et langt løb for de sidste skins.

**Forslag:** Overvej at hæve gentagelses-udbyttet (fx ænder pr. bane skalerer med sæt og længde), gøre pity på legendary 40 i stedet for 60, eller lade dubletter give mere (se F4). Tilføj en synlig "du er X skins fra målet"-indikator.

### F6. Sværhedskurven har en kant ved HARD 5 og en klods ved EASY/NORMAL-overgangen; HARD 3-stjerne er meget strengere end EASY/NORMAL
**Mærkat:** UDLEDT (`levels.ts` parametre og `course.ts:64-66`; udregnet) **Alvorlighed:** Nice-to-have (kræver menneske-test)

Parametre (hastighed slut, halv bredde slut, PERFECT-vindue = 1,1 × halv bredde / hastighed):

| bane | hastighed | bredde | PERFECT-vindue |
|---|---|---|---|
| EASY 20 | 310 | 66 | ca. 0,23 s |
| NORMAL 20 | 395 | 55 | ca. 0,15 s |
| HARD 5 | 418 | 48 | ca. 0,13 s |
| HARD 20 | 458 | 50 | ca. 0,12 s |

- HARD 5 (sidste bane i verden 1, kun saws, hastighed 418, bredde 48) er hurtigere end NORMAL 20 og smallere, med flere hazards (`chance 0,3+0,06*5 = 0,6`, 20 % bevægelige). Spilleren kommer direkte fra NORMAL 10, hvor sidste bane er hastighed 360 og bredde 58. Det er et stort spring og en toppe, før kurven falder igen i HARD 6 (verden 2, hastighed 313-345 ganget 1,16 = 278-313).
- Samme zig-zag findes i NORMAL: L5 slutter på hastighed 360, L6 starter på 240; L10 360, L11 270. Det er bevidst "ny verden = lettere", men dalen er dyb (op til 120 px/s).
- 3 stjerner kræver 80 % PERFECT (`GameScene.ts:165`) med et vindue på ca. 0,12 s ved HARD 20 (ca. ±60 ms). På EASY 20 er vinduet ca. 0,23 s. Kravet er det samme i alle tre sæt, men sværhedsgraden er det ikke. 3 stjerner på HARD 15-20 er reelt kun for hardcore. Det er fint som mål, men det bør være tydeligt for spilleren.
- Bot-test: bot'en (uden undvigelse, kun perfekte tryk) fik 3 stjerner på hver bane den klarede. 3 stjerner afhænger altså kun af tur-præcision og ikke af at undvige hazards.

**Forslag:** Sænk HARD 1-5 hastigheden en smule (fx ×1,10 i stedet for ×1,16 for verden 1), eller bland hazards ind gradvist. Overvej et skridt af "nul-faktor" (HARD-baner uden bevægelige saws i verden 1).

### F7. Warp-stjernen er et skill shot, men giver ikke mange ænder ekstra, og kan gentages uden grænse
**Mærkat:** OBSERVERET (`eco.cjs`) og UDLEDT (`Track.ts:263-285`) **Alvorlighed:** Nice-to-have

Warp-stjernen står ved 65-80 % af banen tæt ved en væg (`course.ts:162`). Jeg tvang warp ind ved 70 % og målte med uskadelig bot: warp forlænger banen med 29-35 % (NORMAL 10: 1150 → 1484 m; HARD 20: 1930 → 2492 m, +11 s) og gav kun 1-12 ekstra ænder. Alene er det altså ikke en genvej og ikke en farm-metode. Men et mål på dygtighed er det heller ikke:
- Warp-stjernen er stadig en genvej i den forstand, at "clear" tæller, når den dobbelte bane er klaret, så der er ingen straf for at tage den.
- Placeringen afhænger kun af bane-id (`course.ts:162`), så den er ens hver gang man spiller banen: spilleren lærer positionen udenad.

**Forslag:** Overvej en mission eller achievement for "alle warp-stjerner" (der findes allerede `warp1` og en "find a hidden warp star" mission), og et lille ekstra ænde-udbytte i bonus-universet.

### F8. Skins uden risiko: autopilot og usårlighed findes, men begrænsninger holder dem i skak
**Mærkat:** UDLEDT (`abilities.ts:80-106,172-216`) **Alvorlighed:** Nice-to-have

Intet skin er permanent usårligt. Alt er begrænset til 10 s pr. bane (og i Survival 30 s recharge). `potato` (common!) er en ren autopilot med hastighed 0,65 (`abilities.ts:134`). Det er svagere end `phoenix` (autopilot + guide + PERFECT-alt + revive + hastighed 1,2), men potato gør det muligt at "sove" gennem 10 s af en bane. Kombineret med F2 er der et par commons (potato, mint, melon med 2 skjolde) som dækker 30-60 % af korte baner. `phoenix` + `revive` er det mest dominerende skin: autopilot, 1 liv ekstra og alt PERFECT i 10 s.

Det vigtigste er, at to evner (`potato`, `phoenix`) fjerner spillerens input helt, mens spillets kerne er "ét tryk". Det er en designbeslutning, ikke en fejl.

**Forslag:** Overvej at bundte potato-evnen med en pris (fx ingen ænder i de 10 s) eller at lade autopilot-skins give 0 stjerner for den periode.

### F9. Survival-belønning belønner længde meget mere end sværhed, og dør man tidligt, beholder man alle ænder
**Mærkat:** UDLEDT (`progress.ts:693-698`, `GameScene.ts:780-785`) og OBSERVERET (uskadelig bot: 38 distance-ænder på 7605 m) **Alvorlighed:** Nice-to-have

Survival giver 1 anden pr. 200 m og beholder alle bonked ænder, selv ved død. Hastigheden stiger (op til 620 px/s ≈ 69 m/s), så ænder pr. minut vokser det længere man overlever (ca. 5 pr. 1000 m i distance-bonus). Det er en fornuftig kurve for dygtige spillere, men der er ingen opdeling i "sektor-bonus" for at nå næste sektor (SECTOR_METERS 500/1100/1900 m), kun farveskift. Daily-milepæle (250/600/1000 m) er meget lavere end Survival-rekorden.

**Forslag:** Lad en sektor-overgang give en bonus (fx 5/10/20 ænder), så at nå en ny sektor føles som en milepæl.

### F10. Star Road stopper efter 60 stjerner og tæller ikke HARD
**Mærkat:** UDLEDT (`progress.ts:30,725-735`; `ECONOMY.starRoad = [20, 40, 60]`; `checkStarRoad` bruger `totalStars() + save.easyStars()`) **Alvorlighed:** Nice-to-have

Der er kun tre gratis spins fra Star Road. EASY+NORMAL har 120 stjerner i alt, så de sidste 60 giver intet, og de 60 HARD-stjerner tæller slet ikke. Hardcore-spilleren, der jagter 3 stjerner på HARD (4 ænder pr. stjerne), får ingen gratis spin for det største arbejde.

**Forslag:** Udvid Star Road til 80/100/120/150/180 inklusive HARD-stjerner.

## 4. Åbne spørgsmål

- Hvor lang tid bruger en gennemsnitlig spiller på at nå Survival 1000 m? Det afgør, om 1 anden pr. 200 m er rimeligt. Jeg kunne kun måle med en uskadelig bot.
- Er de to mest dominerende skins (phoenix, potato) faktisk mere effektive pr. bane end bot-baseline? Mit evne-sweep blev for støjfyldt (hit-stop-artefakt, bevægelige saws), så jeg kan ikke angive tal.
- Er `CONTINUE_FROM = 0.2` tænkt som anti-farm, og bør tilbuddet findes i HARD? Det findes allerede (kommentaren siger "normal or HARD"), men jeg testede det ikke i kørende spil.
- Hvad sker der, hvis spilleren flytter uret *tilbage* efter F1? Jeg har ikke testet streak-nedbrud.

Antal fund: 0 kritiske, 5 vigtige, 5 nice-to-have.
