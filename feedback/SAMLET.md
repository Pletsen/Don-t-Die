# DUCKWISE: samlet playtest-vurdering

*Skrevet af produktlederen ud fra de syv rapporter i `feedback/01`–`07`. Ingen kode er ændret endnu.*

**Sådan er der testet.** Syv uafhængige testere (aldrig set hinandens rapporter) spillede web-buildet i headless Chromium med mobil-skærm og touch, og læste koden og Googles politikker. Der er ingen fysisk telefon og ingen Android-emulator. Alt, der kræver en rigtig enhed (ydelse, lydforsinkelse, trykfølelse, rigtig vibration, Androids tilbage-knap og systemadfærd), er derfor kun **udledt**, ikke observeret. Botten spiller altid "perfekt" eller kun "tryk i midten"; den siger noget om, om en bane kan klares, men intet om, hvordan det føles.

**Samlet tal (lagt sammen fra rapporternes egne optællinger, med overlap):** 2 kritiske · 33 vigtige · 37 nice-to-have. Ingen af de tre testere, der prøvede at ødelægge spillet, fandt et nedbrud eller en uopfanget JS-fejl.

## 1. Hvad alle kan lide: bevares

- **Første minut:** ren menu, ét tryk på PLAY, første bane lærer sig selv med "TAP!"-ring (førstegangsspiller, afslappet, familie).
- **Dødsskærmen:** forklarer hvorfor ("TOO LATE"), et konkret tip, RETRY med ét tryk (~0,7 s). "Stærkeste del af spillet" (førstegangsspiller; afslappet).
- **Tip-kort i små doser** og et farverigt, korte HOW TO PLAY (førstegangsspiller, familie).
- **Robusthed:** quota-fejl, blokeret lager, ødelagt JSON, spam på CHARGE, reload midt i reactor-show mistede intet (QA).
- **Reactor-reglerne er fair:** odds vises, ingen dubletter før et sæt er fuldt, garanteret rare første gang, CONTINUE kan ikke købe stjerner (hardcore, familie, reviewer).
- **Farveblindhed og lyd-fri spil:** sav, bombe og and kan skelnes på form; intet kritisk kun via lyd; FX-kontakt og `prefers-reduced-motion` virker (tilgængelighed).
- **Ingen veje ud af appen**, ingen reklamer, ingen køb, ingen netværk (familie, reviewer).

## 2. Det, flere testere uafhængigt fandt (højeste prioritet)

| # | Emne | Fundet af | Kort |
|---|---|---|---|
| A | **Ur-snyd i Daily/streak** og **streak mistes uden besked** | hardcore (F1), QA (F2), afslappet (F1) | At skifte telefonens dato giver ~93 ænder pr. "dag" (hardcore målte 80 ænder + 1 spin på få sekunder). Omvendt: én dags ur-fejl nulstiller streaken, og en mistet streak forsvinder uden ord. |
| B | **For lille tekst** (8–11 px) og **for små trykmål** | tilgængelighed (F1, F4, F7), familie (F1) | HUD, odds, Records, Daily-labels er 9–11 px; skin-fliser 37 px, faner 34 px, SKIP ca. 35×13 px. Ingen tekststørrelses-indstilling. |
| C | **Reactor og tal er svære at forstå** | førstegangsspiller (F3, F6), familie (F2, F7), tilgængelighed (F1) | "EPIC+ IN ≤ 15", "+1 · +3" uden enhed, slukket CHARGE siger ikke hvor mange ænder der mangler, odds er i 10 px. |
| D | **Indstillinger mangler som side** | familie (F8), tilgængelighed (F3, F9) | Kun tre ikon-knapper uden tekst; haptik hænger på FX-kontakten; ingen profiler/nulstilling; ingen tekststørrelse. |
| E | **Notifikationer** | afslappet (F3), familie (F3), reviewer (F3) | Der spørges først efter en Daily Run, uden egen forklaring; teksten "YOUR STREAK ENDS TONIGHT" er skyldfølelses-sprog; ingen afbryder i appen. |
| F | **Bannere og kort dækker skærmen** | QA (F7), afslappet (F7), familie (F7) | Achievement-banner ligger over dødskort, tip-kort og REACTOR-overskrift (især på små skærme). |
| G | **Butikstekster og privatlivspolitik er ikke klar** | reviewer (F1, F15), familie | `[CONTACT EMAIL]`/`[DATE]` står tomme, politikken er ikke offentlig, butikstekster er uenige om antal baner/achievements. |
| H | **Lukkede ting i Survival/Daily for nye** | førstegangsspiller (F7, F9) | Survival kan trykkes fra første menu og dræber efter ~1,3 s uden hjælp. |

## 3. Modsigelser mellem testerne, og hvor jeg hælder

1. **SHARE-knappen og notifikationer: børn vs. vækst.** Familietesteren vil spærre SHARE og fjerne påmindelser; afslappet-testeren vil have *flere* påmindelser (den, der er mest i risiko for at miste sin streak, får aldrig tilladelsen). *Jeg hælder til:* behold begge, men gør dem rolige og under kontrol: en blød "vil du have en påmindelse?" først, en synlig afbryder, ingen "ENDS TONIGHT"-skyldfølelse. Det kræver, at målgruppen er 13+ (som reviewer og butiksvejledningen også anbefaler). Er målgruppen børn, skal SHARE spærres.
2. **EASY 6–10 (saws) for svær?** Familietesterens bot med dårlig timing (±100–200 ms) klarede 1–6 ud af 6 på EASY 1–5 men 0–1 ud af 6 på EASY 10; min egen bot-test gav "nybegynder" 40–55 % på EASY 9–10. Førstegangs- og afslappet-testeren oplevede ingen mur. Botten undviger ikke sav og siger lidt om en menneskes oplevelse. *Jeg hælder til:* ingen ændring før rigtige spillere har prøvet det (de 12 testere er det rigtige svar), men mål det: log hvor mange forsøg EASY 6–10 tager. Lav kun en lille, sikker ændring: vis "EASY 6/10 · NORMAL UNLOCKS AT 10" (afslappet F8).
3. **Perfekt-evner og combo (hardcore) vs. et spil, der skal være tilgængeligt.** Hardcore mener, at ti skins gør 3 stjerner for let, og at combo intet giver. *Jeg hælder til:* ikke at nerfe skins nu (evner er en del af belønningen, og de ændrede sig i forrige runde), og lade combo vente til efter test. Det er designvalg for en senere version, ikke blokkere.
4. **Fuld engelsk tekst.** Familie vil have dansk (eller i hvert fald enklere engelsk). Tilgængelighed og reviewer nævner ikke sprog. *Jeg hælder til:* først enklere ord og større grå tekst; en dansk oversættelse er en stor opgave, som afhænger af, hvor spillet skal udgives (se spørgsmål).

## 4. Forslag, sorteret efter effekt og indsats

Indsats: **lille** = under en time, **mellem** = en halv dag, **stor** = flere dage. *Beslutning* = jeg spørger dig først. *Selv* = små, åbenlyse ting, jeg selv gør (se afsnit 5).

### Gruppe 1: nye spillere og tillid (høj effekt)
**P1. Lås Survival op efter EASY 3** (eller start det med TAP!-hint og langsommere første sving).
- Problem: kan trykkes fra første menu, første hjørne efter ~1,3 s, ingen opvarmning; nye spillere dør, før de forstår noget og kan få "dette er for svært" (førstegangsspiller F7, OBSERVERET).
- Hvorfor: det er det værste første indtryk, og låsen er billig. Den passer også til, at EASY-introen allerede forklarer grundtrykket.
- Indsats: **lille**. *Beslutning.*

**P2. Forklar de tal, der forvirrer:** "+1 · +3" skal være "+4 DUCKS" med and-ikon; slukket CHARGE skriver "17 MORE DUCKS"; "EPIC+ IN ≤ 15" bliver "EPIC OR BETTER GUARANTEED WITHIN 15 CHARGES"; PERFECT-tippet kommer under banen 2 i stedet for efter bane 1; menuens "0/60 STARS" får "EASY" foran.
- Problem: førstegangsspiller F1, F3, F4, F6; familie F1.
- Hvorfor: det er alt sammen tekstændringer, der fjerner de største forvirringer uden at røre spillets regler.
- Indsats: **lille–mellem**. *Beslutning* (fordi det er dine tekster).

**P3. Mindste tekst 12 px og trykmål 48×48 dp.**
- Problem: tilgængelighed F1/F4/F7 (målt: HUD-labels 10 px, super-power-bar 9 px, odds 10 px, "CORE" 8 px; skin-fliser 37 px, faner 34 px, reaktorens BACK 84×34, SKIP ca. 35×13), familie F1 (grå undertekst svær at læse). Låste faner 2,8:1 og tomme stjerner 1,6:1 i kontrast (F2).
- Forslag: gulv på 12 px for al informations-tekst (13 px for odds), flyt "GOAL" op, gør låste faner lysere, udvid hit-zoner til 48 dp og lav skin-grid i 5 kolonner × 10 rækker (eller let scroll).
- Hvorfor: Google Play-kvalitet og alle, der spiller i en bus (afslappet), ældre og børn. Odds-teksten skal være læsbar, fordi gennemsigtighed om tilfældige skins er et salgsargument.
- Indsats: **mellem** (flest berørte steder, skin-grid kræver layout). *Beslutning.*

**P4. Beskyt mod ur-snyd og forklar tabt streak.** Gem "senest sete dag" og ignorér claims, hvis uret går tilbage; vis "STREAK ENDED AT 5 DAYS · BEST 5" og overvej en blidere regel (to skjolde eller en comeback-bonus).
- Problem: A ovenfor. Ur-snyd giver 80+ ænder på sekunder og ødelægger skin-økonomien; en uheldig dato-fejl koster en ærlig spiller sin streak.
- Hvorfor: skin-økonomien er den, der får folk til at blive; en mistet streak uden besked er den mest frustrerende ting for den, der kommer tilbage efter en uge.
- Indsats: **lille–mellem**. *Beslutning* (hvor blid skal reglen være?).

### Gruppe 2: butik og Google Play (skal gøres før udgivelse)
**P5. Privatlivspolitik offentlig og rigtige butikstekster.** Udfyld e-mail og dato (jeg skal have e-mailen fra dig), slå GitHub Pages til, ret `google-play.md` mod det byggede spil (60 baner, 36 achievements, 50 skins, ingen Game Center) og slet iOS-teksten for Android-brug.
- Problem: reviewer F1 (Kritisk), F15, F5. Uden en offentlig URL kan Data safety ikke indsendes.
- Indsats: **lille** (men kræver din e-mail). *Beslutning/input fra dig.*

**P6. Android-manifest og tablet:** tilføj `android:appCategory="game"` og tjek, at spillet letterboxer pænt, når Android 16 ignorerer portrætlåsen på store skærme.
- Problem: reviewer F10. Indsats: **lille**. *Selv* (manifest), test af layout senere.

**P7. Konto-plan:** org-konto = D-U-N-S (op til 30 dage) + website; personlig = 12 testere i 14 dage. Google siger ikke selv, at organisationer er undtaget. Jeg har skrevet det som en antagelse i guiden og retter det.
- Problem: reviewer F13 (Kritisk, planlægning).
- Indsats: ingen kode. *Beslutning* (hvilken konto-type).

**P8. Aldersgruppe og IARC-svar:** vælg 13+, svar ærligt på "kan appellere til børn", dokumentér at REACTOR ikke er et køb og ikke har hjul-udseende.
- Problem: reviewer F6/F7/F16, familie §4. Indsats: ingen kode. *Beslutning.*

### Gruppe 3: indstillinger, notifikationer og tilgængelighed (mellem effekt, mellem indsats)
**P9. En rigtig SETTINGS-side** (tandhjul i menuen): Music, Sound, Effects, Haptics, Reminders, Text size (1×/1,25×/1,5×), Reset progress (langt tryk), og en blød "flashing effects"-note første gang.
- Problem: D ovenfor + tilgængelighed F8 (ingen advarsel om blink) og F9 (haptik hænger på FX).
- Indsats: **mellem–stor**. *Beslutning.*

**P10. Rolige notifikationer:** spørg først med et kort i spillet ("Remind me when the next Daily is ready?") efter første streak-claim, med afbryder i Settings; skriv "YOUR STREAK IS WAITING" i stedet for "ENDS TONIGHT".
- Problem: E ovenfor. Indsats: **lille–mellem**. *Beslutning.*

**P11. Bannere må ikke dække vigtig UI:** vent med achievement-banneret, til dødskort/tip-kort/REACTOR er afsluttet, eller læg det under topbaren.
- Problem: F ovenfor. Indsats: **lille–mellem**. *Beslutning* (det er et designvalg).

### Gruppe 4: dybde og børnevenlighed (lavere hast)
**P12. Dansk tekst (eller en sprogvælger).** Familie F1: en 8-årig kan ikke læse "TAP AS SOON AS THE BALL ENTERS THE CORNER SQUARE". Indsats: **stor**. *Beslutning* (afhænger af hvor appen udgives).
**P13. Børnevenlig sprogrens:** "STILL HERE?"/"WE NEED TO TALK."/"GOTTA CATCH EM" → venligere (familie F5); "ZERO MERCY." i butiks-skærmbilleder (store/screenshots.cjs:94) → noget andet. Indsats: **lille**. *Beslutning* (tone).
**P14. SHARE bag en simpel spærre** (hold 2 sek.), hvis målgruppen er under 13 (familie F4). Indsats: **lille**. *Beslutning, afhænger af P8.*
**P15. Efter-spillet:** en mål efter 3 stjerner (combo giver ekstra ænder; ny sværhedsgrad; ænde-sink efter komplet samling; Star Road op til 120+ stjerner; sektor-bonus i Survival) (hardcore F3, F4, F5, F9, F10). Indsats: **stor**. *Beslutning, kan vente til efter test.*
**P16. Økonomi og perfect-evner** (hardcore F2, F5): 192 spins og ca. 17 200 ænder til alle 50 skins; ti `perfectAll`-skins gør 3 stjerner let. Indsats: mellem. *Beslutning, vent på rigtige spillere.*
**P17. HARD 1–5 er et stort spring** fra NORMAL 10 (hastighed 418 vs. 360); overvej ×1,10 i stedet for ×1,16 for verden 1 (hardcore F6, UDLEDT fra parametre, ikke menneske-testet). Indsats: **lille**. *Beslutning, vent på rigtige spillere.*

## 5. Små og åbenlyse ting, jeg selv retter (ingen spørgsmål)

Disse er fejl eller rettelser uden designvalg. Jeg gør dem i separate commits og skriver dem i `RESULTAT.md`.
1. **Negative og ugyldige tal i gemte data** (QA F3): `Math.max(0, …)`, `Number.isFinite`, stjerner kun 0–3 for kendte baner.
2. **Pause ved `blur` uden `hidden`** og **pause midt i 3-2-1-nedtælling** (afslappet F4, QA F4): to små pause-rettelser.
3. **Alle `cameras.main.shake` skal respektere "reduced effects"** (tilgængelighed F8): flere kald er ugatede.
4. **WARP-flash 0,8 alfa** nedtones til højst 0,25 alfa (tilgængelighed F8, fotosensitivitet) og en kort note tilføjes (afventer P9, indtil da kun flashen).
5. **`android:appCategory="game"`** (P6).
6. **SKIP i rundtur/tip-kort** får 48×48 hit-zone (tilgængelighed F4).
7. **Splitscreen/lav højde** (390×400): skjul logo/tagline, når højden er under 500 px (QA F1).
8. **Achievement-banner skal ikke dække REACTOR-overskriften** på små skærme (QA F7). (Den bredere regel er P11.)
9. **Låste faner og tomme stjerner** løftes til mindst 3:1 kontrast (del af P3, men den lille del).
10. **Stjerne-total** på menuen: skriv "EASY 0 / 60" så den passer med Records (førstegangsspiller F4).

## 6. Det, der ikke kan afgøres uden rigtige spillere og en rigtig telefon

- Ydelse på billige telefoner, lydforsinkelse og trykfølelse (afslappet, tilgængelighed, QA).
- Om notifikationer virker uden `SCHEDULE_EXACT_ALARM` (reviewer F2) og om Android sender `blur` uden `hidden`.
- EASY 6–10: hvor mange forsøg tager de, og stopper spillerne dér?
- Dansk vs. engelsk, og hvem der faktisk spiller (børn eller 13+).
