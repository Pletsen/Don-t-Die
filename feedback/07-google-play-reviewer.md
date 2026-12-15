# 07: Google Play-reviewer (streng gennemgang før første indsendelse)

Dato for opslag: 2026-12-15. Alle politik-opslag er hentet via WebFetch/WebSearch i dag. Ingen af Googles hjælpesider viser selv en "sidst opdateret"-dato (kun "©2026 Google"), med de undtagelser, der er nævnt nedenfor. Politik-opslag er fakta fra siderne; fund om appen er mærket OBSERVERET/UDLEDT. Alt er UDLEDT af kode og manifester: der er ingen Android-SDK, ingen byggede filer og ingen emulator her, og jeg har ikke set Play Console.

## 1. Hvad jeg gjorde, og hvad jeg ikke nåede

- Læst: BRIEF, feedback/00-APP.md, android/ (manifest, build.gradle, variables.gradle, res/, MainActivity), capacitor.config.ts, package.json, .github/workflows/android.yml, store/google-play.md, store/privacy-policy.md, store/site/privacy.html, store/listing.md, public/sfx/CREDITS.md, src/native/bridge.ts, offerReminders-kaldet i src/game/progress.ts, gacha.ts/skins.ts (odds).
- Det fletgede manifest er udledt ved at lægge plugin-manifesterne i node_modules/@capacitor/*/android/src/main/AndroidManifest.xml oven på appens eget.
- Nåede ikke: at åbne Play Console (kun fra dokumentation), at se skærmbillederne (store/screenshots/ er git-ignored og findes ikke her), at stikprøve-verificere CC0-licenserne på BigSoundBank/freesound (se F14), at teste noget på en rigtig Android-enhed.
- Sider jeg ikke kunne bekræfte, eller hvor den hentede tekst var ufuldstændig: se "ikke bekræftet" i hvert punkt.

## 2. Hvad der er godt og bør bevares

- Minimale rettigheder i appens eget manifest: kun INTERNET, og SCHEDULE_EXACT_ALARM fjernes eksplicit med `tools:node="remove"` (AndroidManifest.xml:44). Det undgår den eneste af plugin'ets rettigheder, der kunne give en erklæringssnak.
- `webContentsDebuggingEnabled: false`, `allowMixedContent: false`, ingen eksterne URL'er i src/ (grep på http/https gav ingen fund), ingen reklame-, analyse- eller crash-SDK'er i package.json.
- Odds vises i spillet (65/25/8/2 %, `RARITIES` i src/game/skins.ts:12-17; vist i src/ui/SkinShop.ts:178), og pity-reglerne er dokumenteret.
- Notifikationstilladelsen spørges først efter en Daily Run, aldrig ved første start (bridge.ts:258-275 og progress.ts:649-651).
- `targetSdkVersion 36` opfylder det aktuelle krav (se F9).
- Ærlig målgruppevurdering ("13+") i store/google-play.md, og lydfilernes herkomst er dokumenteret meget grundigt.
- `.aab` bygges i CI (bundleRelease), nøglen ligger i secrets, ikke i repoet.

## 3. Politikopslag (fakta fra siderne)

| Emne | URL | Hvad der står |
|---|---|---|
| Target API | https://support.google.com/googleplay/android-developer/answer/11926878 | "New apps and app updates must target Android 16 (API level 36) or higher to be submitted to Google Play." Frist 31. august 2026; udsættelse kan søges til 1. november 2026. Wear OS/Automotive: API 35; TV/XR: API 34. Ingen sidedato. |
| Lukket test | https://support.google.com/googleplay/android-developer/answer/14151465 | Personlige konti oprettet efter 13. november 2023 "must run a closed test for their app with a minimum of 12 testers", sammenhængende opt-in i mindst 14 dage. Siden nævner ikke organisationskonti. Hvis en tester forlader testen og tilmelder sig igen, starter de 14 dage forfra. |
| Data safety | https://support.google.com/googleplay/android-developer/answer/10787469 | Alle udviklere med en app på Play skal udfylde formularen, også apps der ikke indsamler data, og skal angive en privatlivspolitik-URL. "Collect" = data sendt ud fra enheden, også via biblioteker, SDK'er og WebViews appen styrer. Data behandlet kun på enheden skal ikke oplyses. Undtagelse: apps kun på intern testspor. Seneste ændringslinje på siden: 5. december 2023. |
| Metadata | https://support.google.com/googleplay/android-developer/answer/9898842 | Titel højst 30 tegn; ingen emojis/gentagne specialtegn; "Avoid ALL CAPS unless it is part of your brand name"; "Avoid using repetitive or unrelated keywords"; ingen pris-/kampagnetekst i titel, ikon eller udviklernavn; ingen unavngivne testimonials; "deceptive claims like 'best game ever'"; "Provide screenshots and videos that reflect your app's actual experience." |
| Loot boxes | https://support.google.com/googleplay/android-developer/answer/9858738 (Monetization and Ads, afsnit 7) | Apps og spil med mekanismer til "randomized virtual items from a purchase including, but not limited to, 'loot boxes'" skal "clearly disclose the odds of receiving those items" "in advance of, and in close and timely proximity to, that purchase." Kravet er knyttet til **køb**. |
| Simulated gambling | https://support.google.com/googleplay/android-developer/answer/9877032 | Siden siger i annoncekravene, at appen ikke må indeholde "simulated gambling content (for example, social casino apps; apps with virtual slot machines)". Gambling-apps skal være AO/IARC-tilsvarende. Siden nævner ikke "loot box". |
| Families | https://support.google.com/googleplay/android-developer/answer/9893335 | Målgruppen skal angives korrekt og stemme med Data safety og IARC, ellers risikeres fjernelse/suspension. Børneapps: kun godkendte SDK'er/API'er, ingen AAID/AD_ID, ingen placeringsrettighed; reklamer kun fra Families-certificerede SDK'er; "Don't merely provide a webview of a website" uden ejerens tilladelse; skal følge COPPA/GDPR. Misvisende målgruppe kan give afvisning. |
| Eksakte alarmer | https://support.google.com/googleplay/android-developer/answer/9888170 | `USE_EXACT_ALARM` kræver Permissions Declaration Form og er kun til alarm-/timer-/kalenderapps. Andre bør bruge `SCHEDULE_EXACT_ALARM` (brugeren giver tilladelsen). Siden nævner hverken POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, VIBRATE eller WAKE_LOCK: **ikke bekræftet**, om de kræver erklæring (se F2). |
| Webview spam | https://android-developers.googleblog.com/2020/10/developer-tips-and-guides-common-policy.html (Android Developers Blog, oktober 2020) | Apps, der blot er et webview om en eksisterende hjemmeside og primært driver trafik, kaldes webview spam og fjernes. Rådet er at tænke over, hvad brugeren kan i appen, som ikke kan i browseren. **Den nuværende ordlyd i Minimum Functionality-politikken kunne jeg ikke hente** (siderne 9898842 og 9859673 indeholdt den ikke): ikke bekræftet. Policy Center-forsiden (https://play.google/developer-content-policy/) viser kun resuméet "At a minimum, apps should provide users with a basic degree of functionality and a respectful user experience." Forsiden har banneret "December 9, 2026: We're updating our policies and product requirements", så **der kommer ændringer i dag + 1 uge, som jeg ikke kunne læse**. |
| Vitals | https://developer.android.com/google/play/vitals (via søgning) | Dårlig adfærd: bruger-oplevet crash-rate 1,09 % og ANR-rate 0,47 % samlet, 8 % pr. telefonmodel; 28 dages data; overskridelse kan give lavere synlighed og en advarsel på siden. Siden er udateret og jeg læste den ikke selv: delvist bekræftet via søgeresultat. |
| Organisationskonto | https://support.google.com/googleplay/android-developer/answer/13628312 | "You can't create an organization developer account without a valid D-U-N-S number" (regeringsorganer kan evt. undtages via support); D-U-N-S kan tage op til 30 dage; betalingsverifikation op til 5 dage. Organisationens website er et krævet felt; for personlige konti er D-U-N-S og website ikke krævet. Verificering af e-mail og telefon med engangskode. |
| Udviklerverifikation | https://developer.android.com/developer-verification/guides | Fra **30. september 2026** gælder verifikationen i Brasilien, Indonesien, Singapore og Thailand; global udrulning i 2027. "You will automatically be registered if you distribute your app through Google Play." Identitet + registrering af pakkenavn (APK signeret med din nøgle). Organisationer skal oplyse et website, som verificeres i Search Console. "Limited distribution" (op til 50 enheder, uden ID) findes til hobby. Siden viser en tidslinje (juni-august 2026 milepæle). Bekræftet også via Android-blog juni 2026 (kun set som søgeresultat). |
| Retningslinjer (resumé) | https://play.google/developer-content-policy/ | Impersonation: "We prohibit apps that mislead users by impersonating someone else." IP: "Don't rely on misleading or unfair use of other people's work." |
| Orientering API 36 | https://android-developers.googleblog.com/2025/01/orientation-and-resizability-changes-in-android-16.html | På skærme med mindste bredde ≥ 600 dp ignorerer apps med target API 36 orientering/resizability-låse; spil (`android:appCategory="game"`) er undtaget; opt-out forsvinder med API 37. En lokaliseret docs-side modsiger delvist opt-out-adfærden ("not confirmed"). |
| 64-bit / .aab-krav | https://support.google.com/googleplay/android-developer/answer/113469 | Siden bekræfter ikke et 64-bit-krav eller en dato for obligatorisk .aab: **ikke bekræftet**. Siden siger, at uploadede bundles skal opfylde target API-kravet. |

## 4. Fund

### F1. Privatlivspolitikken er ikke publiceret og har pladsholdere: `[CONTACT EMAIL]` og `[DATE]`
- Mærkat: **UDLEDT** (store/site/privacy.html:49, 60, 66, 77; store/privacy-policy.md; google-play.md punkt 1.5). Alvorlighed: **Kritisk**.
- Google: formularen Data safety kræver en privatlivspolitik-URL, også når der intet indsamles (opslag ovenfor). Pladsholdere gør politikken ugyldig/"ikke funktionel" for en gennemgang, og der findes ingen offentlig URL endnu.
- Forslag: udfyld e-mail og dato, slå Pages til, og kontrollér at URL'en (`https://pletsen.github.io/Don-t-Die/privacy.html`, jf. privacy-policy.md) svarer offentligt, uden login, før indsendelsen. Sæt samme udvikler-e-mail i Play Console.

### F2. Rettigheder: appens fletgede manifest (udledt)
- Mærkat: **UDLEDT** (appens manifest + node_modules/@capacitor/local-notifications og haptics). Alvorlighed: **Vigtig** (ingen blokering forventes).
- Fletgede `uses-permission` efter appens manifest og plugins: `INTERNET` (appens eget; Capacitor kræver det, men appen kalder ikke selv nogen server), `VIBRATE` (haptics), `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK`, `POST_NOTIFICATIONS` (local-notifications). `SCHEDULE_EXACT_ALARM` fjernes af `tools:node="remove"`. Plugin'et erklærer derudover `LocalNotificationRestoreReceiver` for BOOT_COMPLETED, så planlagte påmindelser genskabes efter genstart.
- Vurdering: hver rettighed har en forklarlig brug. Google-siden for eksakte alarme (9888170) kræver erklæring kun for `USE_EXACT_ALARM`; den ene tilladelse, der kunne have trukket en erklæring, er allerede fjernet. For VIBRATE, WAKE_LOCK, RECEIVE_BOOT_COMPLETED og POST_NOTIFICATIONS fandt jeg ikke en erklæringsformular i det hentede materiale (**ikke bekræftet fuldt ud**), og de er normale rettigheder, ikke "restricted". "Prominent disclosure" er ifølge det hentede materiale knyttet til bl.a. Accessibility/VpnService og følsomme data, ikke til disse. Intet i appen kræver prominent disclosure.
- Konsekvens: på Android 12+ skal appen *ikke* have `SCHEDULE_EXACT_ALARM` for at planlægge ca.-påmindelser; kontrollér at plugin'et ikke kaster en undtagelse uden den (den skal falde tilbage til inexact alarm). Det kan kun bekræftes på en enhed. Forslag: test "Daily-påmindelse kommer" på en rigtig Android 14/15/16 og i Doze, og skriv i Play Console (App content) at appen ikke bruger eksakte alarmer.

### F3. Notifikationstilladelsen: god kontekst, men ingen forklaring før systemdialogen
- Mærkat: **UDLEDT** (bridge.ts:258-275, progress.ts:649-651). Alvorlighed: **Nice-to-have**.
- Spørgsmålet stilles først efter en afsluttet Daily Run og ved et "roligt øjeblik" (menu/baneoversigt), en gang pr. installation, og ikke ved første start. Det er en passende kontekst. Der er dog ingen egen forklaring ("vil du have en påmindelse når næste Daily Run er klar?") før systemdialogen; ved afvisning på Android 13+ spørges der ikke igen (to afvisninger i træk = permanent), så en blød for-forespørgsel ville beskytte chancen.
- Forslag: vis et lille in-game kort "Remind me when the next Daily Run is ready?" først, og kald `requestPermissions()` kun ved ja. Sørg for, at der findes en afbryder i Settings (påstås i privatlivspolitikken: "You can turn them off at any time in Settings"; jeg har ikke verificeret skærmen).

### F4. Data safety: "ingen data indsamles" er sandsynligvis korrekt, men skal bekræftes mod den byggede app
- Mærkat: **UDLEDT**. Alvorlighed: **Vigtig**.
- Google definerer "collect" som overførsel af data ud fra enheden, også via SDK'er/WebViews appen styrer; data kun på enheden skal ikke oplyses (opslag ovenfor). Koden har ingen `fetch`/XHR til eksterne servere (grep); plugin'erne (App, Filesystem, Haptics, LocalNotifications, Preferences, Share, SplashScreen) er lokale. `Share` åbner systemets deleark; brugeren vælger selv modtager (brugerinitieret overførsel er ifølge siden undtaget fra "sharing"). `@capacitor-community/in-app-review` bruger Google Play Review-biblioteket (`com.google.android.play:review`), dvs. Google Play-tjenester, som kan sende data til Google ved kald til review-API'et. Det er en Google-/Play-tjeneste og normalt ikke noget, der skal angives i Data safety, men jeg kunne ikke bekræfte det fra et officielt udsagn: **ikke bekræftet**.
- `android:allowBackup="true"` (manifest linje 5): spillets lokale gemte data kan indgå i Googles enhedsbackup. Det er OS-niveau og ikke "indsamling", men politikken nævner det sådan ("Google på Android"), så den er konsistent. Overvej `allowBackup` bevidst: det gør, at fremskridt overlever telefonskift (positivt) og er allerede beskrevet i politikken.
- Forslag: svar "ingen data indsamles/deles" i Data safety; kør før indsendelse et lille tjek af det flettede, byggede manifest og af APK'ens biblioteker (`bundletool`/`apkanalyzer`) for at bekræfte, at ingen uventede SDK'er/rettigheder er med (fx fra et plugin-opdatering). Kontrollér også at privatlivspolitikken ikke lover mere, end den kan holde.

### F5. Privatlivspolitikken indeholder iOS-tekst og er tynd på Android-specifikke forhold
- Mærkat: **UDLEDT** (store/privacy-policy.md; store/site/privacy.html). Alvorlighed: **Vigtig**.
- Politikken omtaler Game Center og iCloud og "iPhone". Appen på Google Play har intet Game Center. Det er ikke forkert (det står som "iPhone, optional"), men en Play-gennemgang eller en bruger kan finde det forvirrende, og politikken siger ikke noget om Google Play-tjenester (Play Review API) eller om, at Google selv kan indsamle data som del af Play Store/enhedsbackup.
- Forslag: lav en Android-version (eller et tydeligt afsnit "Android") uden Game Center, med en sætning om at Google Play-butikken og Googles egne tjenester (installation, in-app review, backup) håndteres af Google efter Googles egen politik. Behold datoen konkret og skriv udviklerens navn og adresse/e-mail (Google kan kræve kontaktoplysninger, der svarer til udviklerprofilen). Hvis iOS og Android skal dele side, så sig det eksplicit.

### F6. Målgruppe: vælg 13+ (anbefaling fra google-play.md er rigtig). Under 13 udløser Families-reglerne
- Mærkat: **UDLEDT** (google-play.md punkt 5; Families-siden ovenfor). Alvorlighed: **Vigtig**.
- Hvis "5 og under"/"6-8"/"9-12" vælges i Target audience, udløses Google Play Families-politikken: ingen reklame-/identifikatorbrug uden godkendte SDK'er (appen har ingen), korrekt COPPA/GDPR-overholdelse, "content must be appropriate for children" og at app-indhold skal passe. Spillets tilfældige skin-mekanik (REACTOR) mod valuta er ikke et køb og ikke reklame, men politikken kræver også ordentlig behandling af "virtual coins" i børneapps ("virtual coins must be clearly distinguished from real money in in-app purchases"). Der er ingen IAP, så det rammer ikke, men dokumentationsbyrden og risikoen for afvisning (hvis Google vurderer, at appen "kan appellere til børn") stiger.
- Spillet er ikke tegnet til børn (neon, "casual 10+" i 00-APP.md), men et enkelt arkadespil med ænder og tegneserielyd kan appellere til børn. Google spørger direkte, om appen kan appellere til børn. Svar ærligt: målgruppe 13+ (eller 13+ og 18+, ikke blot 18+), og "appeals to children": hvis svaret er ja, bliver appen "mixed audience" og skal have neutral aldersgate, hvis den bruger ikke-godkendte SDK'er (det gør den ikke, så praktisk byrde er lille).
- Forslag: vælg 13+ først. Overvej at senere udvide til 9+ hvis ønsket, fordi appen ikke har SDK'er eller data, og Families-kravene ellers ville være lette at opfylde. Det er et bevidst valg, ikke et tilfælde.

### F7. Loot box / "tilfældige skins": politikken rammer køb; spillet har ingen køb. Odds vises alligevel
- Mærkat: opslag + **UDLEDT** (gacha.ts, skins.ts, SkinShop.ts:178). Alvorlighed: **Vigtig** (fremtidssikring) / ingen afvisningsrisiko nu.
- Googles kravtekst (monetization-politikken, afsnit 7) gælder "randomized virtual items from a **purchase**", og odds skal vises "in advance of, and in close and timely proximity to, that purchase." Der er intet køb i appen (ænder kan ikke købes; spilvaluta tjenes), så kravet gælder ikke formelt nu. Spillet viser alligevel oddsene (65/25/8/2 %) og pity-reglerne på REACTOR-skærmen, hvilket opfylder kravet i ånden.
- Simulated gambling: Googles side nævner kun "social casino apps; apps with virtual slot machines" (annoncekravene) som simuleret gambling. Spillet har (ifølge listing.md afsnit 7) fjernet det gamle slot-udseende (hjul, betalingslinje, håndtag); REACTOR ligner en pakkeåbning. Jeg har ikke set skærmen (ingen skærmbilleder her), så **hvis noget i UI'et stadig ligner hjul/gevinst** ("reels", `SkinShop` kommentar nævner "before the reels spin" i gacha.ts), kan IARC-spørgsmålet "simulated gambling" blive besvaret ja af en gennemgang. Koden har stadig ordet "reels" i en kommentar (gacha.ts:~20), ikke nødvendigvis i UI.
- Forslag: (1) lad oddsene stå synligt på selve skærmen, hvor man trækker, og i butiksbeskrivelsen (den nævner dem allerede); (2) hvis der senere kommer en betalt mulighed (køb af ænder, annoncer for gratis træk), udløser det odds-kravet "i nær tid før køb" og IARC-svar for loot boxes; skriv oddsene også i en hjælpetekst; (3) hold IARC "simulated gambling = nej" og "random items from purchase = nej" så længe ingen kan købes; (4) fjern evt. "reels"-ord i UI-tekster.

### F8. Reklamer/monetarisering: krogen `RewardedAds` er harmløs nu
- Mærkat: **UDLEDT** (bridge.ts:15, 25, 68, 423-432). Alvorlighed: **Nice-to-have**.
- `PLUGIN_NAMES` indeholder 'RewardedAds', men registreres kun hvis plugin'et findes (`Capacitor.isPluginAvailable`). Intet plugin er installeret (package.json), så der er ingen reklame-SDK og ingen `AD_ID`-rettighed i det fletgede manifest. Ads-erklæringen i Play Console er derfor "Nej". Krogen kræver intet nu.
- Hvis AdMob tilføjes: (a) Ads-erklæring = ja; (b) Data safety skal opdateres (AdMob indsamler device/other IDs, ofte advertising ID, usage); (c) `com.google.android.gms.permission.AD_ID` kommer med, og Play Console-erklæringen om reklame-ID skal besvares; (d) privatlivspolitikken, butiksbeskrivelsens "No ads/No tracking/FREE AND FAIR" skal omskrives; (e) samtykke (UMP/GDPR i EØS, UK) via Googles Consent Management Platform; (f) målgruppen: hvis under 13 eller blandet, kun Families-certificerede reklame-SDK'er og regler for rewarded ads (kan lukkes efter 5 sekunder, ingen interstitials ved opstart, jf. Families-siden); (g) rewarded ads, der giver tilfældige skins, ændrer vurderingen af loot-box-reglerne; (h) udviklerverifikationen er uændret.

### F9. Teknik: target API 36 opfylder det aktuelle krav
- Mærkat: **UDLEDT** (variables.gradle: `targetSdkVersion = 36`, `compileSdkVersion = 36`, `minSdkVersion = 24`). Alvorlighed: ingen (OK), men se F10-F11.
- Kravet i dag (opslag ovenfor): nye apps og opdateringer skal målrette API 36; fristen var 31. august 2026 (udsættelse til 1. november 2026 er også udløbet i dag). Appen er på 36 og opfylder det. Det næste krav (API 37) er ikke bekræftet fra siderne; forvent det i 2027. Jeg kunne ikke bekræfte datoen.

### F10. Android 16 / API 36: portrætlåsen ignoreres på store skærme
- Mærkat: opslag + **UDLEDT** (AndroidManifest.xml:19 `android:screenOrientation="portrait"`; android-blog 2025). Alvorlighed: **Vigtig** (kvalitet, ikke afvisning).
- Ved target API 36 ignoreres orienteringslåsen på skærme ≥ 600 dp (tablets, foldere, ChromeOS), medmindre appen er markeret som spil. Appen har ikke `android:appCategory="game"` i manifestet. Spillet er lavet til portræt (`display.ts` hånterer kun safe-area), og det er uvist, hvordan Phaser-canvas'et opfører sig, når WebView'et pludselig er bredt/landskab eller skifter størrelse (resize). Dårlig opførsel på tablets kan give dårlige anmeldelser og Large Screen-kvalitetsmærker.
- Forslag: tilføj `android:appCategory="game"` på `<application>` og test på en stor skærm/tablet-emulator; sørg for at canvas'et letterboxer pænt i landskab. Alternativt udelad tablets via Play Console-enhedskatalog.

### F11. 64-bit, App Bundle, Play App Signing
- Mærkat: **UDLEDT**. Alvorlighed: **Nice-to-have**.
- Appen har ingen egne native biblioteker (kun Java/Kotlin og WebView), derfor er 64-bit-kravet i praksis opfyldt (ikke bekræftet fra Google-siden). CI bygger `bundleRelease` (.aab), og Play kræver bundles for nye apps (siden 113469 bekræfter ikke obligatoriet eksplicit: **ikke bekræftet**, men det er standardvejen). Play App Signing aktiveres ved første upload (google-play.md). `versionCode` kommer fra CI-kørselsnummeret: det er lavt (starter ved 1) og stiger, hvilket er fint. **Risiko:** `minifyEnabled false` og ingen R8: ikke et krav, men en større pakke.
- Forslag: gem upload-nøglen ét sted til (to kopier, som planlagt); test den første .aab i Internal testing, før lukket test.

### F12. Android vitals og stabilitet
- Mærkat: opslag + **UDLEDT**. Alvorlighed: **Vigtig**.
- Tærsklerne (crash 1,09 %, ANR 0,47 %, 8 % pr. model) gælder for apps, der er live. Et WebView-/WebGL-spil på billige telefoner er udsat for WebView-nedbrud, hukommelse og tab af WebGL-kontekst (kan ikke observeres her). Appen har ingen crash-rapportering uden Play Console, og det er ok (ingen SDK). Android vitals i Play Console er den eneste kilde: tjek den i lukket test.
- Forslag: test på mindst én billig Android (≤ 3 GB RAM) og en med ældre WebView (minSdk 24 = Android 7); overvej at hæve minSdk, hvis WebGL/Phaser 4 ikke virker pålideligt dér (jeg har ikke testet).

### F13. Nye kontoer: 12 testere/14 dage, D-U-N-S, udviklerverifikation: præcist hvem det gælder
- Mærkat: opslag. Alvorlighed: **Kritisk** (planlægning: kan blokere udgivelsen i uger).
- **12 testere i 14 dage:** Googles side siger, at det gælder personlige konti oprettet efter 13. november 2023. Den nævner ikke organisationskonti, og Google siger ikke på siden, at de er undtaget (kun tredjepartskilder siger det, **ikke bekræftet af Google**). google-play.md skriver "så vidt jeg ved ... kun nye personlige konti": det stemmer med siden, men er ikke officielt bekræftet for organisationer. Påstanden "Med en firmakonto kan du selv bestemme, hvor længe der testes" bør nedtones: Google kan stadig kræve test/gennemgang før produktion.
- **D-U-N-S:** "can't create an organization developer account without a valid D-U-N-S number"; kan tage op til 30 dage; organisationens **website** er et krævet felt; website verificeres. Betalingsverifikation op til 5 dage. google-play.md lister D-U-N-S som første skridt: korrekt. Websitet kan være GitHub Pages-siden, men en organisationskonto kræver et rigtigt website, og udviklerverifikationen vil bede om et website verificeret i Search Console (se nedenfor).
- **Udviklerverifikation 2026:** fra 30. september 2026 håndhæves det i Brasilien, Indonesien, Singapore og Thailand, globalt i 2027. Play-udviklere registreres automatisk, men du skal selv verificere identitet og registrere pakkenavnet (`dk.vangr.duckwise`) med en APK signeret med din nøgle. Jeg har ikke set Play Console-siden for den, og den bør tjekkes i Console ("Play Console Home"). Sideloadede debug-APK'er (CI-artefakten `duckwise-debug.apk` som google-play.md anbefaler til egen telefon) kan blive blokeret/ekstra friktion på certificerede enheder i de fire lande efter 30. september 2026.
- Forslag: beslut konto-type før alt andet (organisation = D-U-N-S i uger; personlig = 12 testere + 14 dage, og dit eget navn står som udgiver). Planlæg intern test → lukket test med mindst 12 opt-in testere i 14 sammenhængende dage som reserve, selv med en organisationskonto.

### F14. Lyd (IP): CC0-påstanden er plausibel, men ikke verificeret her
- Mærkat: **UDLEDT** (public/sfx/CREDITS.md). Alvorlighed: **Vigtig**.
- CREDITS.md angiver CC0 for alle indspillede filer med kilde-URL'er (BigSoundBank, freesound, OpenGameArt) og lister de andre kilder, der er fravalgt (BY-SA, BBC). Jeg kunne ikke åbne de enkelte kildesider i denne session (opslag begrænset til Googles politik), så CC0-licenserne er **ikke stikprøvekontrolleret af mig**. Bemærk: freesound-filerne er hentet som "HQ preview MP3" (CREDITS.md), ikke den originale fil; licensen er den samme (CC0 på lydens side), men verificér at hver freesound-side faktisk stadig viser CC0 (nogle uploadere ændrer licens). Mange filer er opført som "CC0" men blandet fra flere forfattere (fx penguin: AntumDeluge "cut from Bidone"). Videresalg/brug i en kommerciel app er tilladt under CC0.
- Konsekvens: Google kræver ikke bevis, men en påstået IP-krænkelse (DMCA) kan fjerne appen. Politikken for IP (resumé ovenfor) er generel.
- Forslag: gem et skærmbillede/PDF af hver kildeside med licensen (dato) i repoet eller et arkiv; tag stikprøver på mindst 5 freesound-filer. "Dragon Roar" (qubodup), "Thunder #2" (BigSoundBank) m.fl. er fine under CC0, hvis siden siger det.

### F15. Butiksliste: indholdet er i det store hele i orden, men flere ting bør rettes
- Mærkat: opslag + **UDLEDT** (store/google-play.md afsnit 4; store/listing.md). Alvorlighed: **Vigtig**.
- **Titel "DUCKWISE"**: 8 tegn, ≤ 30. "Avoid ALL CAPS unless it is part of your brand name": den er varemærket/navnet, så det er sandsynligvis i orden. Ingen emoji. listing.md rapporterer en websøgning (22. okt. 2026) uden eksisterende app med det navn og anbefaler en varemærkesøgning (EUIPO/USPTO/DKPTO): **jeg har ikke selv søgt varemærker; ikke bekræftet**. Navnet ligner "Duckwise"/"Duolingo"-stil ikke noget kendt; men en Play-søgning før reservation er nødvendig.
- **"FREE AND FAIR" i den lange beskrivelse**: Play-metadata forbyder pris-/kampagnetekst i *titel, ikon og udviklernavn*, ikke i beskrivelsen; selve afsnittet i beskrivelsen er derfor ikke i strid. Men "No tracking" og "No ads/No in-app purchases" er faktuelle påstande, der skal passe med Data safety, og de passer nu. "Fair by design" og "Ænder tjenes ved at spille" er påstande; hold dem sande (ingen køb).
- **Versionsfejl i teksterne:** google-play.md lover "60 LEVELS", "36 achievements"; listing.md (iOS) lover "20 levels in 4 worlds", "HARD MODE", "35 achievements ... Game Center leaderboards". 00-APP.md: 3 sværhedsgrader x 20 baner = 60 baner, 36 achievements. Teksterne er indbyrdes uenige. Metadata-politikken kræver, at beskrivelsen og skærmbilleder "reflect your app's actual experience". Brug kun google-play.md-teksten til Google Play, og kontrollér tallene (levels, achievements, 50 skins) mod det byggede spil.
- **Skærmbilleder**: 8 stk. 1080x2160 (genereres af `store/screenshots.cjs`, mappen git-ignored). Jeg har ikke set dem. De må kun vise rigtigt spil (ikke mock-ups med funktioner, der ikke findes). Forslag: tag dem fra den faktiske byggede app, og bekræft, at Game Center ikke optræder.
- **Kort beskrivelse (≤ 80)**: "Tap to turn. Don't touch the walls. A neon one-tap arcade game." er i orden. Intet keyword-stuffing i tags.
- **Ikon/feature graphic**: filerne findes (store/art/play-icon-512.png, play-feature-1024x500.png); jeg har ikke åbnet dem. Politikken forbyder misvisende symboler og pris/ranking-tekst i ikonet.

### F16. IARC-aldersvurdering og "Spil"-kategori
- Mærkat: opslag + **UDLEDT**. Alvorlighed: **Vigtig**.
- google-play.md forventer PEGI 3/Everyone. Det er plausibelt, hvis "Simulated gambling" = nej, og vold = nej (abstrakt kugle). Men et spørgeskema, der besvares forkert (fx "ingen tilfældige genstande"), kan give en senere omklassifikation og afvisning. Svar på IARC-spørgsmålet om "digitale køb" = nej, og om "tilfældige genstande/loot boxes" ærligt (der er en tilfældig mekanik uden penge).
- Forslag: ved tvivl, svar hellere "ja, tilfældige belønninger med spilvaluta uden køb" og lad vurderingen blive hvad den bliver; ændr aldrig svarene bagefter uden at opdatere appen.

### F17. WebView-wrapper: er appen "mere end et website"?
- Mærkat: opslag + **UDLEDT**. Alvorlighed: **Nice-to-have** (lav risiko).
- Webview-spam-politikken (2020-bloggen) rammer apps, der blot er et webview om en eksisterende hjemmeside for at drive trafik. DUCKWISE er et fuldt bundlet spil (`webDir: dist`, ingen fjernindlæsning) med offline-funktion, lokale notifikationer, native deling/haptik, in-app review og egen progression: det er ikke et website-wrapper. Det er et rigtigt, selvstændigt spil og ligner ikke "repetitive content". Risikoen er lav. Den eneste forbehold: Policy Center-ordlyden for Minimum Functionality kunne jeg ikke hente (**ikke bekræftet**), og Google varsler politikopdateringer den 9. december 2026.
- Forslag: fremhæv native funktionerne (haptik, offline, påmindelser) i beskrivelsen, så en manuel gennemgang kan se, at det er mere end en web-side; hold et rigtigt websted adskilt (store/site er kun privacy/landing).

### F18. Andre politikker
- Mærkat: opslag + **UDLEDT**. Alvorlighed: **Nice-to-have**.
- User Generated Content: nej (ingen brugerindhold; Share sender kun et billede via systemets deleark). Spam/Deceptive behavior: ingen fund i koden (ingen skjulte funktioner, ingen kode hentet udefra; JavaScript i WebView er udtrykkeligt undtaget fra "downloader ikke eksekverbar kode"). Sundhed/finans: nej. Share-plugin'et bruger `FileProvider` med `external-path` og `cache-path` (file_paths.xml), `exported="false"` og `grantUriPermissions="true"`: standard Capacitor, men `external-path path="."` er bredt; overvej at begrænse til cache (kun `cache-path` bruges til delekortet, `directory: 'CACHE'`).

## 5. Prioriteret liste før første indsendelse

**Kritisk (skal ordnes før indsendelse; kun nr. 1-2):**
1. F1: udfyld `[CONTACT EMAIL]` og `[DATE]`, publicér privatlivssiden på en offentlig URL, og angiv URL'en i Play Console (påkrævet også uden dataindsamling).
2. F13: vælg konto-type og start D-U-N-S/verifikation nu (op til 30 + 5 dage); indhent 12 testere (14 sammenhængende dage), hvis kontoen er personlig, og planlæg testen, selv med en organisationskonto, hvis Google beder om det. Udviklerverifikation og pakkenavnsregistrering (signeret APK) skal gennemføres i Play Console.

**Vigtig (bør gøres):**
3. F15/F7: ensret butikstekster mod det byggede spil (antal levels/achievements/skins, ingen Game Center), og kontrollér at skærmbilleder viser den rigtige app og ikke noget slot-agtigt.
4. F4/F5: bekræft Data safety = ingen indsamling mod det byggede, flettede manifest; skriv en Android-version af privatlivspolitikken.
5. F6/F16: målgruppe 13+ og ærlige IARC-svar; dokumentér, at REACTOR ikke er et køb.
6. F10/F12: `android:appCategory="game"`, test på tablet og billig telefon; tjek Android vitals i lukket test.
7. F14: arkivér licensbeviser for lydfilerne og stikprøv freesound-filerne.
8. F2: test påmindelser uden `SCHEDULE_EXACT_ALARM` på en rigtig enhed.

**Nice-to-have:**
9. F3 (blød for-forespørgsel til notifikationer), F8 (note om AdMob-konsekvenser), F11 (R8/minify), F17 (fremhæv native funktioner), F18 (begræns FileProvider-stier).

## 6. Åbne spørgsmål

- Gælder 12-testere-kravet organisationskonti? Googles side er tavs; tredjepartskilder siger nej. Det bør afklares i Play Console, når kontoen oprettes.
- Hvad står der i politikopdateringen, der annonceres 9. december 2026 ("We're updating our policies and product requirements")? Jeg kunne ikke læse detaljerne.
- Kræver Play Review-biblioteket (via in-app-review-plugin'et) en omtale i Data safety? Ikke bekræftet fra et officielt udsagn.
- Er Minimum Functionality-politikkens aktuelle webview-ordlyd uændret siden 2020? Ikke bekræftet (siden kunne ikke hentes).
- Hvilke skærmbilleder genereres endelig, og viser nogen af dem REACTOR på en måde, der kan ligne et spillemaskineudtryk? Ikke set.
- Er "DUCKWISE" ledigt som varemærke og på Play Store? Ikke bekræftet af mig.

Antal fund: 2 kritiske, 10 vigtige, 5 nice-to-have (F9 er blot en bekræftelse).
