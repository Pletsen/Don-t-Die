# Runde 2, tester 01: førstegangsspiller og familie/børn (verifikation af rettelser)

Build: http://localhost:4173 (branch playtest-fixes, HEAD 0dad17d). Screenshots: `/tmp/claude-0/s/384440740570/scratchpad/r2a/` (scripts `a*.cjs`, `b1.cjs`, `c*.cjs`, `d1.cjs`, `e1.cjs`). Alle screenshots er læst. Mærkater: OBSERVERET = set i kørende app/screenshot, UDLEDT = kun læst i koden.

## 1. Hvad jeg gjorde / ikke nåede
- **Del A** (frisk gemning, 390x844, dpr 2, rigtig tid + `touchscreen.tap`): menu (`01-menu.png`), tryk på låst SURVIVAL (`02-survival-tap.png`), PLAY ind i EASY 1 og en hel EASY 1 i rigtig tid med rigtige tryk (5 tryk i PERFECT-feltet, 87 s ur-tid i headless) til clear-kortet (`04-easy1-end.png`), tip-kort før EASY 2 (`06-tip.png`), EASY 2 i rigtig tid med PERFECT-hint og bevidst død (`07-easy2-3.png`, `08-death.png`). Derefter med deterministisk tid: REACTOR med 0 og 83 ænder og varierende pity (`r0-a/b.png`, `r83-a/b.png`), menurundtur (`09-tour-survival.png`), SURVIVAL åbnet via EASY 3 og dødskort (`10`, `11`), Levels med låste faner (`12`, `13`).
- **Del B**: SETTINGS med rigtige tryk og rigtigt langt tryk på en test-gemning (`20`-`23`), "REMIND ME"-kortet og planlagte notifikationer med en falsk `LocalNotifications`-plugin efter samme metode som spor-testen (`30-remind-card.png`, scheduler-payload læst direkte).
- **Ikke nået/ikke genprøvet**: EASY 3-power-bjælken (runde 1 F8), saw/bomb-dødskort i kørende app (tekst læst i koden), selve Android-notifikationen og systemdialogen (kun den falske plugin), ny bot-måling af EASY 6-10 (se nedenfor), lyd, rigtig 8-årig. Headless 3-5 fps: timing og "feel" kan ikke bedømmes.

## 2. Hvad der virker godt og bør bevares (nyt eller bekræftet)
- **Låst SURVIVAL er tydelig**: gråt, hængelås-ikon, ryst og toast "CLEAR EASY 3 TO UNLOCK SURVIVAL" (`02-survival-tap.png`). Rundturen siger det samme på trin 3/6: "Locked for now: it opens when you clear EASY 3. One endless run ..." (`09-tour-survival.png`).
- **Clear-kortet** har nu en linje med and-ikon: "+4 DUCKS FOR THE CLEAR" under "FIRST CLEAR +1 · 3 NEW STARS +3" (`04-easy1-end.png`).
- **Dødstippet** er mere børnevenligt: "TOO LATE. TAP WHEN THE BALL IS IN THE GLOWING SQUARE." (`08-death.png`, `11-survival-death.png`).
- **SETTINGS** er et rigtigt, læsbart skærmbillede: ét ord pr. række, store ON/OFF/FULL/REDUCED-piller, undertekster ("VIBRATION", "DAILY RUN NOTIFICATIONS", "NO SHAKES, FEWER FLASHES"), flash-note, og RESET PROGRESS med synlig ring og "HOLD 2 SECONDS" (`20`, `22`).
- **Påmindelseskortet** er roligt og kort (`30-remind-card.png`): klokke, "REMIND ME WHEN THE NEXT DAILY RUN IS READY?", "A QUIET NUDGE NOW AND THEN. YOU CAN TURN IT OFF ANY TIME.", YES / NOT NOW.
- **Menuen er stadig rolig** og statlinjen siger nu "EASY 0 / 60 STARS" (`01-menu.png`).
- **Achievement-banneret ligger over dødskortet i stedet for oven i det** (`08-death.png`, `11`): kortets tekst og knapper er frie.

## 3. Runde 1 → rettet?

| Fund runde 1 | Rettet? | Bevis |
|---|---|---|
| Foerste F1: PERFECT forklares for sent | **Delvist/ja** | Tip-kortet "HIT THE MIDDLE" kommer stadig før EASY 2 (`06-tip.png`), men nu står en pille "HIT THE MIDDLE = PERFECT" også under banen ved første hjørne (`07-easy2-3.png`, OBSERVERET i rigtig tid). Man får altså begge. |
| Foerste F2: kun "TOO LATE"-tip | **Ja** (tekst) | "...THE GLOWING SQUARE." observeret. "TOO EARLY"-varianten er kun læst i koden (UIScene.ts:1583, UDLEDT). |
| Foerste F3: clear-kort uden enhed | **Ja** | "+4 DUCKS FOR THE CLEAR" (`04-easy1-end.png`). Bannerets "+9" (ænder inkl. achievements) er et andet tal end kortets "+4", men banneret siger "3 REWARDS · 3 ACHIEVEMENTS", så det hænger sammen. |
| Foerste F4: 60 vs. 180 stjerner | **Ja** | Menu: "EASY 0 / 60 STARS" (`01-menu.png`). |
| Foerste F5: låste NORMAL/HARD uden hint | **Ja** (ved tryk) | Fanen viser stadig kun hængelås, men tryk giver toast "CLEAR EASY 10 TO UNLOCK NORMAL" (`13-normal-toast.png`). |
| Foerste F6: REACTOR uforståelig | **Delvist/ja** | Dæmpet knap: "NEED 94 MORE DUCKS" / "NEED 11 MORE DUCKS". Under oddsene en linje der skifter mellem "YOUR FIRST CHARGE IS RARE OR BETTER!" / "NO REPEATS UNTIL A RARITY IS COMPLETE" og "GUARANTEED WITHIN 15: EPIC OR BETTER / GUARANTEED WITHIN 60: LEGENDARY" (ved pity 5/1: "WITHIN 5" og "GUARANTEED NEXT CHARGE: LEGENDARY") (`r0-a/b.png`, `r83-a.png`). Selve maskinen har stadig de gamle korte labels "EPIC IN 15 / LEGENDARY IN 60" (se N2). |
| Foerste F7: Survival kan trykkes fra start | **Ja** | Låst: tryk starter intet (`UI.mode` forbliver `menu`). Stjerner på EASY 1-2 åbner den ikke, en stjerne på EASY 3 gør (`c2.cjs`). Ingen anden vej: `UI.play(null)` kaldt direkte afvises også, og i koden findes `play(null)` kun bag SURVIVAL-knappen (UIScene.ts:674). |
| Foerste F8: power-bjælke før man kan grundtrykket | **Ikke genprøvet** | Ikke undersøgt i EASY 3. |
| Foerste F9/F10/F11 | Uændret / ikke relevant | Daily tæt, tip-kort-skakternet var overgangseffekt i stepped-tid (ikke set i rigtig tid i `06-tip.png`: kortet ligger dog stadig oven på menu-demoen). |
| Familie F1: engelsk, "corner square", hazards | **Delvist** | "corner square" → "glowing square" (observeret); "hazards" → "saws and bombs" i dødstippet (UIScene.ts:1585, UDLEDT). Alt er stadig kun på engelsk, versaler, grå mono-underlinjer. |
| Familie F2: REACTOR som lootbox | **Nej** (ikke tilsigtet i runde 1-rettelserne) | Uændret i koden mht. CHARGE AGAIN m.m. (UDLEDT, ikke genprøvet). Oddsene er nu bedre forklaret. |
| Familie F3: "ENDS TONIGHT", ingen slukkeknap | **Ja** | Titel "YOUR STREAK IS WAITING", brødtekst "DAY 4 IS READY IN DAILY UNTIL 12:00 AM. YOUR 3-DAY STREAK GOES ON." (OBSERVERET i scheduler-payload fra falsk plugin); REMINDERS-switch i SETTINGS (alle fem rækker skifter ved tryk, `d1.cjs`). |
| Familie F4: SHARE ved siden af RETRY | **Nej** | Stadig på dødskortet (`08-death.png`). |
| Familie F5: "STILL HERE?" m.m. | **Nej** | Stadig i koden (UIScene.ts:2026-2029, "SLICED"/"BLOWN UP" 1573, UDLEDT). |
| Familie F6: EASY 6-10 for svært | **Nej** (ikke ændret) | `src/game/levels.ts` er uændret siden runde 1 (git log). Ikke målt igen. |
| Familie F7: banner dækker dødskort | **Ja** | `08-death.png`. |
| Familie F8: umærkede ikoner, ingen reset | **Ja** | Gear → SETTINGS (`20-settings.png`); lang-tryk-reset med ring og bekræftelseskort "RESET PROGRESS? This deletes your ducks, skins, stars, records and streak. It cannot be undone." / YES, RESET / CANCEL (`23-confirm.png`). Et kort tryk (700 ms) gjorde intet; 2,9 s åbnede kortet. Jeg trykkede ikke YES. |
| Familie F9: effekter i fuld styrke som standard | **Delvist** | EFFECTS-række + note "CONTAINS FLASHING EFFECTS. TURN EFFECTS DOWN TO REDUCE THEM." Standard er stadig FULL. |

## 4. Nye fund

**N1 (OBSERVERET: `02-survival-tap.png`) · Nice-to-have: toasten lægger sig oven på statlinjen**
"CLEAR EASY 3 TO UNLOCK SURVIVAL" står præcis på "EASY 0 / 60 STARS"; begge kan stadig læses, men det ser rodet ud i ca. 2 sekunder. Forslag: løft toasten over knapperne eller skjul statlinjen, mens den vises. Samme position bruges af "CLEAR EASY 10 TO UNLOCK NORMAL" (her er der ingen tekst nedenunder, så fint).

**N2 (OBSERVERET: `r0-a.png`, `r83-a.png`) · Nice-to-have: to sæt guarantee-tekst, og "100 DUCKS" i maskinen**
Inde i glasset står stadig "EPIC IN 15 · LEGENDARY IN 60" (og "EPIC IN 5 · LEGENDARY NEXT!"), med en lille streg, mens teksten under oddsene siger det på almindeligt sprog. Det er konsistent, men for en forælder/et barn er den korte version stadig kryptisk, og "100 DUCKS"-skiltet i maskinen ligger lige ved siden af ens egen tæller ("6"). Forslag: kald glas-labelet "EPIC OR BETTER IN 15" eller fjern det, så der kun er én formulering.

**N3 (OBSERVERET: `r0-a.png`) · Nice-to-have: dæmpet CHARGE-knap er svær at læse**
"NEED 94 MORE DUCKS" er mørk tekst på 55 % pink; indholdet kan læses, men kontrasten er lav, og netop denne tekst er den, der skal forklare, hvorfor man ikke kan trykke. (Baggrunden i mit screenshot bløder lidt igennem; det kan være overgangseffekt i stepped-tid.) Forslag: lys tekst på mørk knap når den er slukket.

**N4 (OBSERVERET: `30-remind-card.png`, `09-tour-survival.png`) · Nice-to-have: "turn it off any time" siger ikke hvor**
Kortet lover, at man kan slå det fra, men nævner ikke SETTINGS, og rundturen (6 trin) nævner ikke gear-ikonet ("RECORDS & HELP" dækker trofæ og ?). En forælder kan altså ikke se, at indstillingerne findes, medmindre de selv gætter tandhjulet. Forslag: "TURN IT OFF IN SETTINGS (THE GEAR)." og et rundturstrin for tandhjulet.

**N5 (OBSERVERET: scheduler-payload fra den falske plugin) · Nice-to-have: "UNTIL 12:00 AM"**
Streak-påmindelsen skriver "UNTIL 12:00 AM" (midnat). For et dansk barn er "12:00 AM" let at læse som middag. Forslag: "UNTIL MIDNIGHT", når tiden er 00:00. (Testmaskinen kørte UTC; på en dansk telefon vil klokkeslættet være lokalt, så det konkrete tal kan være et andet, men 12 timers-formatet er det samme.)

**N6 (OBSERVERET: `11-survival-death.png`) · Nice-to-have: SURVIVAL er stadig brutal de første sekunder**
Efter oplåsning dør man uden tryk efter 1,4 s / 35 m (første hjørne). Nu har man set grundtrykket i tre baner, så det er rimeligt, og dødstippet siger hvad man skal. Ingen ændring nødvendig; kun en note til testere uden telefon.

**N7 (OBSERVERET: `06-tip.png`) · Nice-to-have: tip-kortets tekst ligger oven på animeret menu-baggrund**
"Turn right in the middle of the corner for a PERFECT. Chain them!" og grå underlinje "PERFECTS GIVE COMBOS AND STARS." ligger delvis over lysende baner; hovedlinjen kan læses, den grå underlinje er sværere. Ikke en regression (kendt fra runde 1 F10), blot stadig der.

**Intet er blevet værre**: jeg fandt ingen fejl (`page.errors` var tom i alle kørsler), ingen låst knap uden forklaring (SURVIVAL, NORMAL og HARD forklarer sig ved tryk, SURVIVAL også i rundturen), ingen vej ind i Survival uden EASY 3, og ingen ændring i EASY-sværhedsgraden.

## 5. Hvad er stadig svært for en 8-årig (ærligt)
- **Sproget** er det store: al tekst er engelsk i versaler. De nye tekster er enklere ("glowing square", "saws and bombs", "NEED 11 MORE DUCKS"), men "GUARANTEED WITHIN 15: EPIC OR BETTER", "REMINDERS", "RESET PROGRESS?" kræver, at en voksen hjælper. SETTINGS er skrevet til forælderen, hvilket er det rigtige; lang-tryk-reset er svært at ramme ved et uheld (700 ms gør intet), så et barn kommer ikke til at slette noget ved et tilfælde.
- **Sværhedsgraden EASY 6-10** er uændret (levels.ts urørt), så runde 1-fundet (bot: EASY 7-10 klares sjældent af upræcis spiller) gælder fortsat. Jeg har ikke målt igen. EASY 1-5 og de to nye hints (PERFECT-pille, glowing square) hjælper begyndersiden.
- **SHARE** og "SLICED / BLOWN UP / STILL HERE?" er uændrede.
- **REACTOR** forklarer sig nu bedre (hvor mange ænder der mangler, hvad pity betyder), men er stadig en tilfældighedsmekanik, og "CHARGE AGAIN" er uændret.

## 6. Åbne spørgsmål
- Android: den rigtige notifikation, systemdialogen og at kortet kun dukker op i native er kun set via den falske plugin (OBSERVERET i fake, UDLEDT for resten).
- Er der en bevidst grund til, at tip-kortet før EASY 2 og hint-pillen siger det samme? Jeg ser det som en fordel, ikke en fejl.

Antal fund: 0 kritiske, 0 vigtige, 7 nice-to-have.
