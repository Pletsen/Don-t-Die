# Familie og børn: forælder + 8-årigt barn

Tester: forælder, der lader sit 8-årige barn (dansk, begynder-engelsk) spille og selv spiller med.
Mærkater: `OBSERVERET` = set i kørende app / på screenshot, `UDLEDT` = kun læst i koden. Spiltekst er citeret på engelsk.

## 1. Hvad jeg gjorde (og ikke nåede)

- Læste BRIEF, 00-APP.md, README og greppede al spiltekst i `src/` (UIScene, HowToPlay, achievements, missions, DailyScreen, SkinShop, bridge.ts) samt `store/` (butikstekster, IARC-svar).
- Kørte appen i 390x844, frisk gemning. Screenshots i `/tmp/claude-0/s/384440740570/scratchpad/familie/`: `menu0.png`, `howto.png`, `tip6.png` (tip-kort "DON'T TOUCH"), `death.png`, `levels.png`, `reactor.png`, `daily.png`, `records.png`.
- Lavede en "nybegynder"-bot (`bot.cjs`, samme mappe): trykker ved midten af hjørnefeltet med tilfældig timing (± 100 ms, ± 200 ms og "sen" = 80 ms for sent ± 100 ms), 6 forsøg pr. bane, EASY 1-10, deterministisk tid.
- Nåede IKKE: selve REACTOR-showet (afspilning, flash/rystelser), pause-skærmen på screenshot, menu-rundturen (Coach), rigtig Android (notifikationer, deleark, tilbage-knap). De er markeret UDLEDT.

## 2. Hvad der virker godt og bør bevares

- **Ingen veje ud af appen i selve spillet.** Ingen links, ingen `window.open`, ingen reklamer, ingen køb, ingen netværk (grep i `src/` og `index.html`: kun favicon-links). Eneste udgang er SHARE-knappen (se F4).
- **Dødsskærmen er mild** (`death.png`): abstrakt kugle, ingen blod/figurer. Teksten er "HIT THE WALL · TOO LATE", et stort "9%", en lille bjælke og en stor RETRY-knap. Ingen "GAME OVER", ingen skam. Ingen tilbud om køb (CONTINUE vises kun, hvis man har ænderne, og koster spilænder).
- **Tutorial uden tekst:** HOW TO PLAY (8 kort) og tip-kortene viser alt med små animationer (`howto.png`, `tip6.png`). Selv uden at kunne læse teksten kan et barn se: bolden ruller, tryk drejer, kryds over sav/bombe. Den hvide hovedtekst er stor og kort ("Your ball rolls by itself. Get it to the finish line.").
- **Tilgivende start:** level 1 går i slowmotion de første sving, og for tidlige tryk ignoreres ("WAIT…") i stedet for at dræbe (README + GameScene.ts:611).
- **Dødsfald forklarer sig selv:** "TOO EARLY / TOO LATE" + tip de første 25 dødsfald (UIScene.ts:1380-1395).
- **Reaktorens odds står på skærmen** (`reactor.png`: "COMMON 65% RARE 25% EPIC 8% LEGENDARY 2%") og "YOUR FIRST CHARGE IS RARE OR BETTER!". Ærligt og barnevenligt nok til at forklare.
- **EASY-modus har en bredere tidsvinduer** og er sat som start (EASY 1-5 klares af bot med dårlig timing, se F6).
- **Effekt-lys kan skrues ned** (`REDUCED EFFECTS`), se F8 for at finde den.
- Spillet pauser, når man forlader appen. Ingen straf for at holde pause. Ingen nedtælling, der presser under selve turen.

## 3. Fund

### F1. Al tekst er engelsk, versaler og små lavkontrast-linjer: en 8-årig kan ikke læse sig igennem det vigtige
**OBSERVERET** (`howto.png`, `tip6.png`, `death.png`, `daily.png`) + **UDLEDT** (strenge i koden). **Vigtig.**
Hvad: Der er ingen sprogindstilling og ingen dansk tekst i appen (kun butikstekster er på dansk). Alt står i VERSALER med bred bogstavafstand. Hovedlinjen er stor og tydelig, men underlinjen er lille, grå og monospace, fx "BOMBS BLOW UP EVERY FEW SECONDS: WATCH THEM SWELL, THEN TIME YOUR TURN." (tip6.png) og "PLAY: EASY, NORMAL AND HARD, 20 LEVELS EACH" (howto.png), og ligger oven i et baggrundsmønster, så den er svær at læse selv for en voksen.
Ord/udtryk et barn med begynder-engelsk ikke kender, og hvor de står:
- **De, der skal forstås for at komme videre:** "TOO LATE. TAP AS SOON AS THE BALL ENTERS THE CORNER SQUARE." og "TOO EARLY. WAIT UNTIL THE BALL IS INSIDE THE CORNER SQUARE, THEN TAP." (UIScene.ts:1380-1381, `death.png`). "corner square" findes ikke som billede på dødskortet. "TURN SO YOUR LINE MISSES WHAT IS AHEAD. EARLY TURNS GO LEFT, LATE TURNS RIGHT." (UIScene.ts:1382). "Hazards" ("Skate clean over the next two hazards", `daily.png`, abilities.ts:123). "PERFECT", "COMBO", "CLOSE CALLS" (RecordsScreen.ts:263).
- **Systemord:** "STREAK", "SHIELD", "CLAIM FREE CHARGE", "DUPLICATE · +n DUCKS BACK", "EPIC+ IN ≤ 15", "LEGENDARY IN ≤ 60" (`reactor.png`), "ACHIEVEMENT", "UNLOCKED", "NO REPEATS UNTIL A RARITY IS COMPLETE" (SkinShop.ts:440), "NEW TRACK IN 18:04:31".
- **Idiomer i achievements/missioner (næsten uforståelige for et dansk barn):** "CLOSE SHAVE", "GOLDEN GOOSE", "RED ALERT", "HARD BOILED", "SURGEON", "METRONOME", "1 KM. RESPECT.", "DEVOTED", "SAW WHISPERER", "FASHIONISTA", "ON A MISSION" (achievements.ts), "BONK DUCKS" (SkinShop.ts:530, HowToPlay: "Bonk ducks on the track").
Forslag: (1) dansk (eller mindst en sprogvælger) er den største enkeltforbedring for børnegruppen. (2) Uden oversættelse: gør den grå underlinje større/lysere, og kald "corner square" for "the glowing square" og vis en pil/ikon på dødskortet. (3) Ændr "hazards" til "obstacles" eller "saws and bombs". (4) Lav achievementnavne med simple ord, eller vis dem kun i Records (de vises i bannere under spil, se F7).

### F2. QUACK REACTOR er en tilfældig-belønning ("loot box") med samle-pres, set fra et barns øjne
**OBSERVERET** (`reactor.png`) + **UDLEDT** (README om showet, SkinShop.ts, gacha.ts). **Vigtig** (ikke Kritisk: ingen rigtige penge, odds vises).
Hvad: Stor lyserød knap "CHARGE · 100 DUCKS", "FREE CHARGE" fra streaks/stjerner, "CHARGE AGAIN"/"CHARGE AGAIN · FREE" lige efter afsløringen (SkinShop.ts:241, 768), en samling på 50 silhuetter med tællere ("COLLECTION 1/50", "0/16 0/10 0/6"), pity-tællere ("EPIC+ IN ≤ 15", "LEGENDARY IN ≤ 60"), og ifølge README et show med skærmryst, glimt og fanfare for guld. Reaktoren bliver også pushet: "REACTOR READY!"-banner, introkort "THE QUACK REACTOR" ved 100 ænder, boble i menuerundturen, og achievement "GOTTA CATCH EM" (Own all 50 skins).
Hvorfor det betyder noget: Et barn forstår ikke procenter, men forstår "næsten fuld samling" og "gør det igen". Mekanikken er mild (kun optjente ænder, ingen køb, ingen dubletter før rarity er fuld, ingen casino-look, jf. `store/listing.md`), så det er mit skøn, at det ikke er gambling, men det er den del af spillet, jeg som forælder ville holde øje med mest.
Forslag: hold knappen uden "CHARGE AGAIN" lige efter et resultat (eller vent 2-3 sekunder), vis ikke "legendary i ≤ 60" til børn (kun til voksne), og overvej en "forældre-indstilling": reaktoren/ænde-forbrug kan slås fra. "GOTTA CATCH EM" er en Pokémon-replik: omdøb (fx "COLLECT THEM ALL").

### F3. Pres til at komme igen: streak, shield, daglige missioner, nedtælling og (native) påmindelser
**OBSERVERET** (`daily.png`, menu har en gul prik på DAILY i `menu0.png`) + **UDLEDT** (bridge.ts:`planReminders`, offerReminders). **Vigtig.**
Hvad: DAILY-skærmen har "START A STREAK" med flamme, 7 dage, "SHIELD / NO SHIELD", "NEW TRACK IN 18:04:31" (nedtælling), 3 missioner med belønninger ("ALL 3: +10") og knapper "CLAIM FREE CHARGE" (dag 7). Gul prik på DAILY-knappen, når noget venter.
Native (kun læst i kode, ikke afprøvet): notifikationstilladelse bliver spurgt "efter første Daily Run" via Androids systemdialog (bridge.ts:258, calmMoment) og planlægger "YOUR DAILY RUN IS READY" (ca. 18:00, tre dage) og "YOUR STREAK ENDS TONIGHT / SOON" kl. 20 for streaks ≥ 2 (bridge.ts:`planReminders`). Der er INGEN kontakt i appen til at slå påmindelserne fra igen. Kun Android-indstillingerne.
Hvorfor det betyder noget: "STREAK ENDS TONIGHT" er klassisk skyldfølelses-tekst til et barn. Det er også det, Googles Families-regler og forældre typisk er mest følsomme overfor.
Forslag: (1) spørg ikke om notifikationer, hvis spillet kan blive brugt af børn, eller læg en tydelig "REMINDERS: ON/OFF" i Records/pause. (2) Fjern "ENDS TONIGHT"-sproget (fx "YOUR STREAK IS WAITING"). (3) Streaken kan blive i spillet, men tag shield-ikonet og nedtællingen ud for en "barne-tilstand".

### F4. SHARE-knappen åbner telefonens deleark uden spærre, og kortet viser spillerens tal
**UDLEDT** (bridge.ts:`share`, UIScene.ts:1809 `shareResult`, ClearScreen.ts:71). Knappen er set på `death.png` (rund pil-op-knap ved siden af RETRY). I web-build kopierer den kun til udklipsholderen ("COPIED: PASTE IT ANYWHERE"); Android-delearket er ikke testet. **Vigtig** (for en børne-app).
Hvad: På dødskort og clear-skærm ligger SHARE lige ved siden af den store RETRY-knap. På Android åbner den delearket med et PNG (`duckwise.png` i cache) og teksten "I survived N m in DUCKWISE. Beat that!". Et barn kan sende billedet til hvem som helst i hvilken som helst app og kommer dermed ud af appen. Ingen personlige data på kortet (kun bane/tal), men der er ingen forældre-spærre.
Forslag: skjul SHARE som standard (eller bag en simpel "hold 2 sek." / regnestykke-spærre), og gem det i Records i stedet for på dødskortet. README-tanken "Din linje... som man kan dele" bør vente.

### F5. Dødsfald-sproget er mildt, men nogle linjer er sarkastiske/mærkelige for et barn
**UDLEDT** (UIScene.ts:1374, 1428-1432, achievements.ts) og `death.png`. **Nice-to-have.**
- "HIT THE WALL" er fint. "SLICED" (sav) og "BLOWN UP" (bombe) er voldelige ord, men gælder en abstrakt kugle og er kortvarige. Jeg ville nedtone dem til fx "SAW GOT YOU" / "BOOM!" til børn. (Ingen blod, ingen figurer.)
- Efter 500 dødsfald: "WE NEED TO TALK."; efter 100: "YOU'RE REALLY COMMITTED."; efter midnat: "STILL HERE?" (UIScene.ts:1428-1433, 1432). Sidstnævnte siger til et barn, der spiller sent, at det er mærkeligt, uden at hjælpe det i seng. Sarkasme forstås ikke af en 8-årig. Forslag: fjern "STILL HERE?" eller lav den til "GOOD NIGHT SOON?" (eller drop den for børn).
- Achievement-banneret "OOPS · CRASH IN THE FIRST 2 SECONDS" (`death.png`) lægger sig over dødskortet. Det er sjovt, men viser, at man dør meget ("Die 500 times. Keep going." / "DIDN'T DIE").
- Spillets gamle navn "DON'T DIE" lever i "DIDN'T DIE" (achievement) og i butikstekst: **`store/screenshots.cjs:94` har en butiksbillede-tekst "ZERO MERCY." / "NUL NÅDE." med røde farver og undertekst "SAWS, BOMBS AND WALLS"**. Den står ikke i appen, men er første indtryk i butikken: skift den til noget uden "mercy" (fx "ONE TAP. ALWAYS RIGHT.") hvis appen skal appellere til børn.
- Skin-navne som Ninja ("SHURIKEN: Eight shuriken cut the hazards down"), Dragon ("FIRE BREATH: Fire burns the hazards"), Panda ("Eat every hazard"), Cherry ("spits pits"), Supernova ("explodes every second") er tegneserieagtige og ikke problematiske for 8+. Jeg ville ikke ændre dem; de er det børnene vil elske.

### F6. Sværhedsgrad: EASY 1-5 er klaret af en sløv bot, EASY 6-10 (saws) er det ikke
**OBSERVERET** (min bot-test, 6 forsøg pr. bane/profil, headless, deterministisk tid). **Vigtig.**
Bot-profil: trykker mod midten af hjørnet med en tilfældig forskydning, ellers ingen reaktion på forhindringer (den "kigger" ikke på sav). Resultat (klaret / 6):

| EASY bane | ± 100 ms | ± 200 ms | "sen" -80 ms ± 100 |
|---|---|---|---|
| 1 | 6 | 6 | 6 |
| 2 | 6 | 6 | 6 |
| 3 | 6 | 6 | 6 |
| 4 | 5 (1 forsøg gik i timeout) | 6 | 6 |
| 5 | 6 | 6 | 6 |
| 6 (første sav) | 6 | 2 | 6 |
| 7 | 3 | 0 | 1 |
| 8 | 6 | 2 | 0 |
| 9 | 3 | 0 | 0 |
| 10 | 1 | 0 | 0 |

Læsning: EASY 1-5 kan et barn, der er upræcis med ± 200 ms, klare (verden 1 = "BASICS", kun sving). Fra verden 2 (sav, EASY 6-10) falder det hurtigt, og EASY 10, som åbner NORMAL, klares sjældent af en upræcis spiller (1/6 ved ± 100 ms, 0/6 ellers). README skriver 40-55 % for nybegynder på EASY 9-10 (deres bot), så min test er strengere. Forbehold: min bot kan kun tid på midten, den undviger ikke sav. Jeg adskilte ikke dødsårsag (sav vs. forkert tryk), og 1 timeout på EASY 4 kan være en botartefakt (jeg undersøgte den ikke). Tag tallene som en retning, ikke som præcise procenter.
Barnets oplevelse: 5 baner med succes, så en mur ved den første sav. De første dødsfald får et tip; det hjælper, men teksten er svær (F1).
Forslag: gør EASY 6-10 som en "rampe" (sav kun som stillestående, større sikkert vindue), eller lad NORMAL åbne ved EASY 5 (første sav-bane klaret) i stedet for EASY 10, så børn ikke sidder fast.

### F7. For mange ting på skærmen på én gang
**OBSERVERET** (`death.png`, `daily.png`, `reactor.png`) + **UDLEDT** (NotifyBanner, README). **Nice-to-have.**
- På dødskortet ligger et gult achievement-banner ("OOPS · ACHIEVEMENT · CRASH IN THE FIRST 2 SECONDS · +2") øverst, oven på selve dødskortet, tabellen, bjælken, tip, RETRY, SHARE, LEVELS og MENU. Ret meget læsning på et øjeblik, hvor barnet er skuffet.
- DAILY er en lang skærm med tre kort (dagens bane + gæsteskin + 3 milepæle; streak; 3 missioner med erstat-knapper), og REACTOR har 8 tekstlinjer i tal og procenter (`reactor.png`). For et barn er det "Excel".
- Menuen (`menu0.png`) er derimod rolig: én stor PLAY, fire knapper, tre ikoner. Det bør bevares.
Forslag: vent med banneret til efter RETRY/MENU eller til resultatet er læst; saml DAILY-kortene under en enkelt "TODAY"-knap for børn.

### F8. Indstillinger er tre umærkede ikoner, ingen forældrekontrol, ingen profiler
**OBSERVERET** (`menu0.png`: ikoner øverst til højre: node, højttaler, stjerne/gnist) + **UDLEDT** (UIScene.ts:376, 525-528, storage.ts). **Vigtig** (for to personer på en telefon).
- Indstillingerne er kun tre runde ikoner øverst til højre (MUSIC, SOUND, og et "sparkle" = EFFECTS, som skifter mellem "REDUCED EFFECTS" og "FULL EFFECTS" som toast). Dubleret i pause-menuen. Ingen tekst-label, ingen lydstyrke, og "sparkle" siger ikke "slå blink og rystelser fra". Et barn finder ikonerne, men forstår ikke det tredje, og forælderen må gætte.
- Der er ingen forældreindstilling: ingen skift af notifikationer (F3), ingen sluk for reaktoren (F2), ingen sluk for deling (F4).
- Der er én gemning på enheden (`dontdie_progress_v1`, `dontdie_ducks`, `dontdie_level_stars` m.fl.): ingen profiler, ingen "ny spiller" og ingen nulstilling i appen. Forælder og barn deler derfor stjerner, ænder, streak, skins og rekorder. Hvis forælderen spiller NORMAL/HARD, og barnet er på EASY, står barnet med låste baner åbnet og ænder brugt. Den eneste nulstilling er at rydde app-data i Android.
- Positivt: musik/lyd/effekter huskes (`dontdie_music`, `dontdie_sound`, `dontdie_fx_reduced`), så en forælder kan sætte dem én gang.
Forslag: (1) tekst-label under ikonerne (eller en lille "SETTINGS"-side bag et tandhjul) med "REDUCED EFFECTS", lydstyrke, "REMINDERS", "SHARE". (2) To profiler (fx "PLAYER 1/2") med hver sin gemning. (3) "RESET PROGRESS" bag et langt tryk.

### F9. Lys, ryst og glimt: effekterne findes i fuld styrke som standard
**UDLEDT** (README om reaktoren og efter-dødsfald; `fxReduced` default falsk) og `menu0.png`/`reactor.png` for neon-stilen. **Nice-to-have.**
Reaktor-afsløringen har "kromatisk glimt", "buldrer og ryster", "12 lysstråler", og stærke lys; DUCK FRENZY og super powers fylder skærmen. Der er ingen advarsel eller spørgsmål ved første start. Jeg målte ikke blinkfrekvens. Forslag: "REDUCED EFFECTS" skal ligge øverst i en rigtig indstillingsside (F8) og gerne spørges ved første start ("Flashing lights?").

## 4. Google Play-kategori: min mening (ikke en politikvurdering)

- **Indholdet** er efter min mening "Everyone"/PEGI 3: abstrakt neon, tegneseriede-skins, ingen blod, ingen chat, ingen reklamer, ingen køb. Butikkens egne noter siger det samme (`store/google-play.md` §5, `store/listing.md`).
- **Men:** teamet anbefaler "13+" som målgruppe (google-play.md, Målgruppe). Med gummiænder, Penguin/Bunny/Hamster/Panda/Kitty-skins, farvestrålende effekter og EASY-niveauer vil jeg som forælder sige, at spillet **kan appellere til børn**, og netop det spørgsmål skal besvares ærligt. Siger man "ja", er man i praksis i Families-reglerne, uanset om man valgte 13+.
- Jeg ville **ikke** sætte appen i "hele familien"/Designed for Families, som den er nu, fordi: (1) al tekst er engelsk (F1), (2) random-skins med pity-/samle-tæller (F2), (3) streak + påmindelser, der kan sendes til et barn (F3), (4) deleark uden spærre (F4), (5) ingen forældreindstillinger/profiler (F8). Ret F2-F4 og F8, så er den et godt familiespil; alternativt vælg en ærlig "13+"-målgruppe og accepter, at børn spiller alligevel.

## 5. Åbne spørgsmål

- Jeg kunne ikke se Android-delearket, notifikations-dialogen eller tilbage-knappen (kun udledt af `bridge.ts`).
- Jeg har ikke afspillet selve reaktor-showet i kørende app, så jeg ved ikke, hvor voldsomt det er for et barn at se på. Det kræver et screenshot-sekvens eller en optagelse.
- Bot-testen taler ikke om, om sav-dødsfald skyldes timing eller forkert vej; en rigtig 8-årig vil også ramme sav på andre måder end min bot.
- Hvis målgruppen reelt er 13+, er F2-F4 og F8 mindre vigtige. Det afhænger af, hvad ejeren vil, ikke af koden.

Antal fund: 0 kritiske, 6 vigtige, 3 nice-to-have.
