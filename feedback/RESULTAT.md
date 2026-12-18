# DUCKWISE: resultat af playtesten og rettelserne

*18. december 2026. Grenen er `playtest-fixes` (31 commits oven på `feedback`-commit adcff6d). Grundlag: runde 1 (7 testere, `feedback/01`–`07`), samlet i `SAMLET.md`; rettelserne; runde 2 (3 testere, `feedback/runde2/`).*

## Hvad der blev ændret

**Nye spillere og forståelse**
- Survival er låst, til EASY 3 er klaret (gamle gemninger er ikke låst ude). Låst knap forklarer sig med en toast, og menu-rundturen siger det.
- Clear-kortet viser "+4 DUCKS FOR THE CLEAR" med and-ikon. Den slukkede CHARGE-knap siger "NEED 77 MORE DUCKS". Pity-teksten er "EPIC IN 15 / LEGENDARY IN 60" med en skiftende forklaring ("GUARANTEED WITHIN 15: EPIC OR BETTER").
- PERFECT-hint under EASY 2; dødstippet siger "glowing square" i stedet for "corner square"; "hazards" er blevet "saws and bombs"; menuen viser "EASY 0 / 60 STARS".

**Læsbarhed og trykmål**
- Al tekst er mindst 12 px (13 på odds og HUD). Alle knapper og faner har trykområde på mindst 48 dp, og SKIP i kort og rundtur har sin egen zone. Skin-gitteret er 8 kolonner med omkring 47 dp pr. felt.
- Kontrast: låste faner 2,6 → 4,8:1; låste banetal 1,8 → 3,8:1; tomme stjerner 1,6 → 3,4:1.
- Bannere dækker ikke længere faner, REACTOR, HOW TO PLAY, intro-kort eller dødskort; de venter og vises bagefter.
- Splitscreen (390×400) og landscape-menuen er rettet. På 320 px skjules de tre genveje (musik, lyd, effekter) på menuen, fordi syv ikoner ikke kan være der; SETTINGS har dem.

**Fairness og data**
- Ur-snyd: otte claims, hvor datoen rykkes en dag frem ad gangen, giver nu 5 ænder én gang (før 80). Uret tilbage nulstiller ikke streaken. Streak-tab vises som "STREAK ENDED AT 5 DAYS · BEST 5".
- Korrupte gemte tal renses (negative ænder, tekst som stjerne, NaN, ødelagt tip-liste).

**Notifikationer og indstillinger**
- Rolig påmindelsestekst ("YOUR STREAK IS WAITING"), et kort i spillet før systemdialogen (YES/NOT NOW, NOT NOW spørger tidligst igen efter 7 dage) og en til/fra-kontakt.
- Ny SETTINGS-side (tandhjul i menuen) med MUSIC, SOUND, EFFECTS, HAPTICS, REMINDERS (tekst ON/OFF), en blink-note og RESET PROGRESS med langt tryk og bekræftelse.

**Pause, effekter, Android**
- Blur uden skjult fane pauser turen; pause midt i 3-2-1-nedtælling virker.
- Reduceret effekt slår skærmryst helt fra og begrænser blink; WARP-blinket er 0,35 i stedet for 0,8; intet blink gentages hurtigere end 3 gange i sekundet. Haptik har sin egen kontakt.
- `android:appCategory="game"` i manifestet.
- To fejl, som runde 2 fandt, er rettet: bannere lå over SETTINGS, og et banner synligt i menuen hang fast i turen, hvis man trykkede PLAY.

**Butik og plan:** `store/PLAN-GOOGLE-PLAY.md` (trin for trin, med opslag til Facebook-gruppen), rettelser i `store/google-play.md`, og `store/listing.md` er markeret som kun iPhone.

## Hvad der blev afvist eller udskudt (med begrundelse)

| Forslag | Hvorfor ikke nu |
|---|---|
| Dansk oversættelse | Stor opgave, afhænger af hvor spillet udgives. Du skal bestemme. |
| Gør EASY 6–10 lettere / lås NORMAL op ved EASY 5 | Testernes bot undviger ikke sav og siger lidt om mennesker. Vent på de 12 testere. |
| Nerf af de ti "perfectAll"-skins, mål for combo, ænde-sink efter komplet samling, Star Road til 120+ | Designvalg til en senere version, efter rigtige spillere. |
| Sænk HARD 1–5 | Kun udledt af tal. Vent på spillere. |
| SHARE bag en spærre | Afhænger af, at målgruppen vælges til 13+ eller børn. |
| Forældre-profiler | Stor opgave, ikke nødvendig ved 13+. |
| TEXT SIZE-kontakt og scroll på små skærme | Ikke bygget (se nedenfor). |

## Det, der stadig er åbent (kendt, ikke løst)

1. **320×568 skalerer Daily, REACTOR og Records til at passe.** Effektiv tekst er ca. 8–10 px, og nogle trykmål er under 48 dp. Det kræver en scroll-løsning. På 360 og 390 px er tekst og trykmål i orden (REACTOR-felter 45–47 dp, Daily 47 dp).
2. **Ingen TEXT SIZE-kontakt**; `user-scalable=no`; 4-tryks-evnen har intet alternativ.
3. **Reaktorshowet i reduceret effekt** har stadig tre lysbølger (ca. en tredjedel så hårde som i fuld). Skal gøres roligere.
4. **Tablets, landscape og splitscreen:** kun menuen er testet. HOW TO PLAY-knapper ligger over teksten ved 390×400/844×390, og dødskortets knapper kan ligge uden for billedet. Appen er låst til lodret, så det rammer kun splitscreen, foldere og tablets.
5. **Små tekst- og layoutfejl** fra runde 2: låse-toasten ligger over statlinjen; den slukkede CHARGE-knap er svær at læse; REACTOR-glasset har stadig de korte labels; hverken kortet eller rundturen nævner tandhjulet; ved 320 px løber REMINDERS-underteksten ind i ON/OFF; Android-tilbage gør intet under 3-2-1-nedtællingen; SETTINGS viser "REMINDERS ON" i web (ingen plugin).
6. **Ur-beskyttelse dækker ikke** uret sat frem før første start eller mens appen er lukket (kræver en server).
7. **Hverken sproget (kun engelsk, VERSALER) eller "STILL HERE?", "SLICED", "BLOWN UP"-teksterne er ændret** (tone, ikke fejl).
8. **Privatlivspolitikken** har stadig `[CONTACT EMAIL]` og `[DATE]`, fordi jeg ikke har VANGR's e-mail endnu.

## Hvad der bør testes igen (kun muligt med rigtige enheder og spillere)

- **På en rigtig Android-telefon (helst billig):** trykfølelse og forsinkelse, lyd i takt, ydelse, vibration, tilbage-knap og tilbage-gestus, kamerahul, påmindelser uden præcis alarm (skal komme med et par minutters forsinkelse), SETTINGS og RESET.
- **På en tablet eller stor skærm:** portrætlåsen respekteres ikke på Android 16, så tjek layoutet.
- **Med de 12 testere:** hvor mange forsøg tager EASY 6–10, og stopper nogen dér? Forstår de reaktoren? Er teksten stor nok?
- **Runde 3 (hvis du vil):** en kort test med den afslappede spiller og hardcore-spilleren. De blev ikke gentaget i runde 2, fordi de fleste af deres fund (ur-snyd, streak) er blevet dækket af QA-regressionen.

## Hvordan der er testet
Hver rettelse blev bygget og kørt i headless Chromium med mobil-skærm (390×844 og 320×568), og de mest berørte skærme er set på screenshots. Efter sammenfletningen blev en samlet røgtest kørt, derefter tre testere igen uafhængigt (første-gang og børn, tilgængelighed, QA-regression). Der er ikke kørt på en rigtig telefon, og den fulde Android-bygning (med det ændrede manifest) bygges af GitHub, ikke her.
