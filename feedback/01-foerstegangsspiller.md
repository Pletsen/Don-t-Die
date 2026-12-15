# Førstegangsspilleren (01)

Persona: har lige installeret DUCKWISE, har ikke læst README/kode/00-APP. Frisk localStorage, 390x844, dpr 2, touch. Alle fund er OBSERVERET i den kørende app (screenshots i `/tmp/claude-0/s/384440740570/scratchpad/foerste/`).

## 1. Hvad jeg gjorde / ikke nåede
- Menu (real-tid, `touchscreen.tap` på PLAY) og de første ~15 sekunder af Easy 1 i rigtig tid (`01-menu.png`, `02-play-1..5.png`).
- Døde bevidst i Easy 1 uden at trykke (`03-death-a/b.png`), tryk RETRY, derefter ryddede Easy 1-3 med bot (bot = perfekt spiller, så mine stjerner/combo er IKKE nybegynder-realistiske): `06-clear.png`, `09-clear-rewards.png`, `10-tipcard.png`, pausemenu `12-pause.png`.
- "?"-hjælpen (alle 8 sider, `20-help.png`, tekst fra side 2-8 læst ud af UI), trofæ/Records (`22-trophy.png`), Levels (`23-levels.png`), Reactor (`23-reactor.png`), Daily (`24-daily.png`), Survival (`25-survival.png`, dødskort via tekstdump).
- Nåede IKKE: Normal/Hard (låst), Reactor-træk (0 ænder; 100 kræves), selve Daily-løbet, Survival med tryk, saw/bomb-baner, ænder i banen (jeg så ingen på Easy 1-3), warp star, golden/red duck, lyd. Headless kører 3-5 fps, så jeg kan ikke vurdere timing/"feel" for en rigtig hånd; deterministisk tidsstyring blev brugt til alt efter de første sekunder.

## 2. Hvad der virker godt og bør bevares
- **Menuen er ren og læselig**: stor cyan PLAY-knap, 4 sekundære knapper med ikon+ord (LEVELS/SURVIVAL/REACTOR/DAILY), tagline "ONE TAP. ALWAYS RIGHT." Man kommer i gang med ét tryk uden tutorial-mur (`01-menu.png`).
- **Easy 1 forklarer sig selv visuelt**: kun distance, "GOAL 200 M" og en pulserende ring + "TAP!" over det første hjørne ved ~13 m. Bolden ruller selv, så der er ikke noget at gætte (`02-play-3.png`). Jeg forstod "tryk når bolden er i hjørnet" inden for ca. 10-15 sekunder.
- **Dødsskærmen er god**: "HIT THE WALL · TOO LATE", stor "20%", progress-bar "42 / 200 M · EASY 1 BASICS", og et konkret tip: "TOO LATE. TAP AS SOON AS THE BALL ENTERS THE CORNER SQUARE." + stor RETRY-knap (`03-death-b.png`). Man bliver ikke straffet og genstarter med ét tryk (retry gik direkte i spil).
- **Clear-kort** er belønnende og klart: "CLEAR", 3 stjerner, "PERFECT 5/5 · 16.2 SEC", "FLAWLESS", NEXT LEVEL som primær knap (`06-clear.png`). Reward-banneret øverst ("4 REWARDS · 1 MISSION · 3 ACHIEVEMENTS", and-ikon "+14") giver en tydelig "jeg fik noget"-fornemmelse.
- Combo-popups ("x2 COMBO", "x5 INSANE", "x7 HOW?") er sjove og forklarer sig selv.
- **Tip-kort kommer drypvis** og er korte, ét koncept ad gangen: "HIT THE MIDDLE" (efter bane 1), "SUPER POWER" (efter bane 2). De har en GOT IT!-knap og står ikke i vejen midt i spillet.
- "?"-hjælpen (8 sider: REACH THE FINISH, TAP TO TURN, HIT THE MIDDLE, DON'T TOUCH, CATCH DUCKS, WARP STAR, SUPER POWER, GET SKINS) er kort, med små illustrationer og en MENU/NEXT-bund. Den dækker ænder, bomber, warp stars og skins, som man ellers ikke ser forklaret.
- Dødelig "OOPS"-achievement ("CRASH IN THE FIRST 2 SECONDS", +2 ducks) ved at dø tidligt i Survival: venlig og humoristisk.
- Pausemenu (RESUME/RETRY/MENU + musik/lyd/effekt-ikoner) er enkel (`12-pause.png`).

## 3. Fund

**F1 (OBSERVERET: Easy 1 -> Easy 2 med e.js/h.cjs, `10-tipcard.png`; tekst fra UI) · Vigtig/Nice-to-have: "HIT THE MIDDLE" kommer EFTER, at man har klaret bane 1**
Spillet siger "TAP!" ved første hjørne, men ordet PERFECT/combo/stjerner forklares først på tip-kortet, når man trykker NEXT LEVEL efter bane 1. På clear-kortet har man så allerede set "PERFECT 5/5", "FLAWLESS" og stjerner uden at have fået at vide, hvad det er. Det er ikke fatalt (man kan klare banen uden at forstå det), men stjernerne føles tilfældige for en nybegynder.
Forslag: vis det lille PERFECT-tip som et ikke-blokerende hint under banens 2.-3. hjørne (eller på dødsskærmen første gang), ikke først bagefter.

**F2 (OBSERVERET: `03-death-b.png`, `d.cjs`) · Nice-to-have: dødstippet tager kun højde for "for sent"**
Første død giver "TOO LATE. TAP AS SOON AS THE BALL ENTERS THE CORNER SQUARE." Det er perfekt til dét tilfælde. Jeg forsøgte tidlige tryk (3 tryk lige efter start, `n.cjs`), men endte stadig med "TOO LATE"-teksten (jeg døde ved samme væg efter de tidlige tryk), så jeg kan ikke afgøre om der findes et "TOO EARLY"-tip. Åbent spørgsmål, ikke fund.

**F3 (OBSERVERET: `06-clear.png`) · Vigtig: "FIRST CLEAR +1 · 3 NEW STARS +3" nævner ikke, hvad +1/+3 er**
På clear-kortet står der kun tal. Først i reward-banneret øverst (kort, "+14" ved and-ikonet) ses det, at det er ænder, og de to tal summerer til 4, ikke 14, så der er flere kilder, og kortet og banneret hænger ikke synligt sammen. Mine første 18 ænder kom på ~20 sekunder; en nybegynder ved ikke hvad ænder er værd, før de åbner REACTOR.
Forslag: sæt and-ikonet ved "+1"/"+3" og skriv totalen ("+4 DUCKS") eller lad banneret og kortet bruge samme enhed.

**F4 (OBSERVERET: `22-trophy.png` vs. `01-menu.png`) · Nice-to-have: forskellige stjernetotaler**
Hovedmenuen siger "0 / 60 STARS", mens Records siger "0 / 180 STARS". Levels-skærmen viser "EASY MODE 0 / 60". Totalen på menuen er altså kun Easy; for en nybegynder ser 60 vs. 180 ud som en uoverensstemmelse. Forslag: skriv "EASY 0/60" på menuen eller vis samlet total ét sted.

**F5 (OBSERVERET: `23-levels.png`) · Nice-to-have: NORMAL og HARD er låst uden hint**
Fanerne viser kun et hængelås-ikon. Jeg undersøgte ikke, om et tryk forklarer det (kun ud fra synet). Forslag: vis kravet direkte ("CLEAR 20 EASY LEVELS" eller lign.) i fanen.

**F6 (OBSERVERET: `23-reactor.png`) · Vigtig: REACTOR-skærmen er uforståelig uden at læse hjælpens side 8**
Reactor viser "100 DUCKS", en måler "CORE", "EPIC+ IN ≤ 15", "LEGENDARY IN ≤ 60", "CHARGE · 100 DUCKS" (disabled), "COMMON 65% / RARE 25% / EPIC 8% / LEGENDARY 2%" og 50 silhuetter. "IN ≤ 15"/"≤ 60" er kryptisk (≤ 15 hvad? Træk?). "YOUR FIRST CHARGE IS RARE OR BETTER!" er et godt tilbud, men det står under en deaktiveret knap, mens man har 0 ænder, uden at sige hvor mange man mangler. Der er ingen tekst om, hvad en skin giver, før man har trykket på en silhuet (nederst står kun "CLASSIC · FOCUS / Time slows down. / TAP 4 TIMES FAST TO ACTIVATE" for den skin, man har). Forslag: tilføj "X MORE DUCKS" på den slukkede CHARGE-knap, og forklar "≤ 15" som "GUARANTEED IN 15 CHARGES".

**F7 (OBSERVERET: `25-survival.png`, `o.cjs`) · Vigtig: Survival giver ingen opvarmning og dræber efter ~1,3 s**
Trykker man SURVIVAL som nybegynder (jeg gjorde det som ny spiller uden at have taget en bane), starter løbet øjeblikkeligt, og første hjørne kommer efter ~1,3 sekund (36 m, hurtigere end Easy 1). Ingen "TAP!"-ring var synlig på mine screenshots, kun "FOCUS · TAP 4 TIMES FAST TO ACTIVATE"-bjælken nederst. Man dør før man når at forstå noget. Dødskortet (SURVIVAL: "37 M · NEW RECORD") hjælper, men man har ikke set "TAP" endnu. Selve knappen er jo åbenlyst tilgængelig fra første menu. Forslag: lås Survival op efter Easy 1-3, eller vis TAP-hintet/langsommere start de første sekunder.

**F8 (OBSERVERET: `25-survival.png`) · Nice-to-have: "TAP 4 TIMES FAST TO ACTIVATE" vises, før man kender grundtrykket**
Bjælken nederst i Survival/Easy 3 tilbyder en superkraft ("FOCUS: Time slows down") samtidig med, at man stadig lærer at tappe ét tryk. Det er rodet for en nybegynder og forklares ellers først på tip-kortet efter bane 2. Forslag: skjul bjælken, til tip-kortet er set.

**F9 (OBSERVERET: `24-daily.png`) · Nice-to-have: DAILY er tæt, men det virker**
Daily-siden har 4 sektioner (daglig bane "SAW STORM" med milepæle 250/600/1000 M og +5/+10/+15, dagens gæste-skin "PENGUIN · ICE SKATE", en 7-dages streak med SHIELD, 3 daglige missioner). Det er overskueligt grafisk, men som nybegynder (jeg var inde på Daily uden at have spillet) er det meget at tage ind: "SHIELD" forklares ikke, og "START A STREAK" viser CLAIM +5 DUCKS allerede første dag. Den gule prik på DAILY-knappen i hovedmenuen (`01-menu.png`) fanger dog øjet, så man opdager den. Ingen ændring nødvendig, blot en note om tætheden.

**F10 (OBSERVERET: `10-tipcard.png`) · Mulig headless-artefakt, ikke talt som fejl**
Tip-kortet "HIT THE MIDDLE" blev screenshottet kun 10 frames efter, at det kom frem, og viser lidt ujævne gråsorte rektangler/skakternet bag teksten (den afsluttende clear-baggrund glider ud). Kan være en overgangseffekt i stepped-tid; jeg gentog det ikke i rigtig tid. Fremhæves kun som spørgsmål.

**F11 (OBSERVERET: `d.cjs`/`e.cjs` tekstdump) · Nice-to-have: ordforklaringer som en nybegynder ser dem**
- **Ænder**: ses i UI som and-ikon + tal ("0 DUCKS", "+14"), men jeg så ingen ænder på banen i Easy 1-3; de forklares først i hjælpen side 5 ("Bonk ducks on the track to keep them. Die, and you keep half."). Uden hjælpen er det et abstrakt tal.
- **Stjerner**: 3 stjerner fik jeg for en perfekt bane; hvad der giver 1 eller 2 forklares ingen steder, jeg har set.
- **Combo**: forstås af "x2 COMBO"-popup og tip-kortet.
- **REACTOR/DAILY/SURVIVAL**: ord alene siger lidt; ikonerne (gnist, flamme, uendelig) hjælper. SURVIVAL forklares kun i hjælpens side 1 ("ENDLESS. HOW FAR CAN YOU GO?").

## 4. Åbne spørgsmål
- Er tip-kortene identiske i rigtig tid? (Mine kort kom via stepped-tid.)
- Findes "TOO EARLY"-feedback? Jeg så kun "TOO LATE" (F2).
- Hvad kræves for 1 og 2 stjerner? Hvad låser Normal/Hard op?
- Hvordan føles de første 30 sekunder på en rigtig telefon (Headless: 3-5 fps, så jeg kunne ikke dømme)?

## Sammenfatning til de fem spørgsmål
- **30 sekunder**: Ja, "tryk i hjørnet" forstås i Easy 1 pga. TAP!-ringen og et tip ved første død. Første bane: let (200 m, 5 hjørner) og tilgivende (retry med ét tryk); ingen frustration observeret.
- **Første, jeg lagde mærke til**: den glødende cyan titel og PLAY-knappen, og så den lysende bold. **Forvirring**: tal uden enhed (F3), Reactor (F6), 60 vs. 180 (F4).
- **Første død**: god dødsskærm + tip + RETRY (stærkeste del af spillet).
- **Tip-kort/hjælp**: kommer efter bane 1 og 2, hjælper og står ikke i vejen, men "PERFECT" forklares for sent (F1).
- **Spille videre eller slette?** Jeg ville spille videre: hurtig genstart, lille straf ved død, hyppige belønninger (stjerner, ænder, achievements, "OOPS"). Risikoen for "slet": Survival er brutal fra første sekund (F7).

Antal fund: 0 kritiske, 4 vigtige, 7 nice-to-have.
