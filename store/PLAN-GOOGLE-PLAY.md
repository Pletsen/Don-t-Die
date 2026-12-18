# Plan: DUCKWISE på Google Play, med 12 testere

*Til Søren. Opdateret 18. dec 2026. Udførlige detaljer (butikstekster, svar til skemaer, nøgle) står i `store/google-play.md`. Knapnavne i Play Console kan ligge lidt anderledes i den danske udgave: led efter det engelske ord i parentes.*

## Overblik: tre spor, der kører samtidig

| Spor | Hvem | Tager | Hvad |
|---|---|---|---|
| **A. Konti** | dig | op til 30 dage (D-U-N-S) | e-mail, Google-konto, D-U-N-S, hjemmeside, Play Console |
| **B. Appen** | mig | allerede i gang | rettelser fra playtesten, upload-nøgle, privatlivsside, `.aab`-fil |
| **C. Testerne** | dig (jeg skriver opslaget) | 14 dage i træk, når Console er klar | 12+ testere på Google Play, feedback |

Det, der kan sinke dig mest, er spor A. Start det **i dag**.

## Spor A: konti (du)

**Trin 1. E-mail til VANGR.** Opret en e-mail som `kontakt@jeres-domæne` eller en Gmail (fx `vangr.games@gmail.com`). Den bliver login, udviklerens offentlige e-mail og support-e-mail.
→ **Send mig adressen**, så sætter jeg den i privatlivssiden og i spillet.

**Trin 2. Google-konto på den e-mail.** accounts.google.com → Opret konto. Slå tofaktor-login til (kræves senere).

**Trin 3. D-U-N-S-nummer til VANGR** (gratis, op til 30 dage). Ansøg via linket i Play Console (kontoopsætning) eller direkte hos Dun & Bradstreet.
- Navn og adresse skal være **præcis som i CVR**. Google kræver, at navn og adresse stemmer med D-U-N-S og din betalingsprofil, ellers kan kontoen fjernes.

**Trin 4. Hjemmeside til VANGR.** Organisationskonti skal angive et website, som verificeres i Google Search Console (search.google.com/search-console → Tilføj ejendom → bekræft ejerskab med en kode i siden eller en DNS-post).
- Har I allerede en side, brug den. Ellers siger du til, så laver jeg en enkel side til VANGR og DUCKWISE på GitHub Pages.

**Trin 5. Opret Play Console-kontoen** (play.google.com/console) med VANGR's Google-konto:
1. Vælg konto-typen **Organisation** (Organization).
2. Udfyld firmanavn, adresse, telefon, D-U-N-S, hjemmeside, kontaktperson. Betal engangsgebyret (jeg husker 25 USD; se prisen på tilmeldingssiden).
3. Verificér din identitet (ID-foto) og betalingsprofil. Det kan tage dage.
4. Se, hvad der står om **test før produktion** (Production access / "Test and release"), når kontoen er oprettet. Googles egen side nævner kravet om 12 testere i 14 dage for personlige konti; for organisationer er det ikke bekræftet af Google. Planlæg testen alligevel: den er også din bedste playtest.

*Vil du have en personlig konto for at komme hurtigere i gang?* Det virker, men dit eget navn står som udgiver, og 12 testere i 14 dage i træk er et fast krav. Spørg mig, hvis du overvejer det.

## Spor B: appen (mig)

1. Ret fundene fra playtesten: tydeligere tal, større tekst og trykmål, Survival låst op efter EASY 3, beskyttelse mod ur-snyd, SETTINGS-side, rolige notifikationer, pause-rettelser.
2. Lav upload-nøglen (jeg kan lave den og sende dig filen; du gemmer den **to sikre steder**) og læg den i GitHub som secrets (se `store/google-play.md` §2). Så bygger GitHub selv `duckwise-release.aab`, filen til Google Play.
3. Privatlivspolitikken: udfyld e-mail og dato, slå GitHub Pages til, så den har en offentlig adresse (kræves af Google, også uden dataindsamling).
4. Butikssiden: tekster, ikon 512×512, banner 1024×500 og 8 skærmbilleder er klar i `store/`.

## Spor C: test med 12 testere

### C1. Spil det selv først (nu, uden Play)
Installér `duckwise-debug.apk` fra GitHub (Actions → seneste kørsel *Android* → Artifacts) på en Android-telefon, helst en billig. Mærk efter: føles trykket **øjeblikkeligt**? Hakker det? Er lyden i takt? Virker tilbage-knappen? Er kamerahullet i vejen? Skriv, hvad der føles forkert, så retter jeg det, **før** testerne får det.

### C2. Opret appen i Play Console
1. Alle apps → **Opret app** (Create app): navn `DUCKWISE`, sprog dansk eller engelsk, **Spil** (Game), **Gratis** (Free). Accepter erklæringerne.
2. **App-indhold** (App content, i menuen under *Politik*): udfyld alle skemaer. Svarene står i `store/google-play.md` §5 (ingen reklamer, ingen dataindsamling, privatlivspolitik-URL, aldersvurdering, målgruppe **13+**).
3. **Butiksside** (Main store listing): tekster fra `store/google-play.md` §4; upload ikon, banner og skærmbilleder fra `store/art/` og `store/screenshots/*/play/`.

### C3. Interne tests (hurtigt, ingen ventetid)
1. Test og udgiv → **Intern test** (Internal testing) → Opret ny udgivelse → upload `duckwise-release.aab`.
2. Opret en testerliste med Gmail-adresserne på dig selv og nogle få andre (op til 100).
3. Du får et **opt-in-link** (kopiér det). Testerne åbner det på telefonen, trykker "Bliv tester" og installerer fra Play Store.

### C4. Lukket test (Facebook-gruppen, de 12)
1. Test og udgiv → **Lukket test** (Closed testing) → opret spor → udgivelse med samme `.aab`.
2. Tilføj testere via en **Google-gruppe** (anbefalet: opret en gratis Google-gruppe, tilføj folk dér) eller en e-mailliste, og del opt-in-linket.
3. **Få mindst 15–20 til at tilmelde sig**, så der er luft, hvis nogen melder sig ud. På en personlig konto skal 12 være tilmeldt **uafbrudt i 14 dage**.
4. Bed dem spille mindst et par gange i løbet af de 14 dage og skrive, hvad der føles dårligt eller uforståeligt.

**Opslag til Facebook-gruppen (kopiér og ret):**
> 🎮 Jeg søger testere til mit nye Android-spil **DUCKWISE**, et neon-spil med ét tryk. Gratis, ingen reklamer, intet tracking. Du skal have en Android-telefon og en Google-konto (Gmail). Skriv din Gmail-adresse til mig i en privat besked (eller på [formular-link]), så tilføjer jeg dig, og så får du et link til at installere det. Det vigtigste: spil nogle gange i løbet af to uger og fortæl, hvad der føles godt eller forvirrende. Tak! 🦆

### C5. Efter testen
1. Læs feedback, og ret det vigtigste (jeg hjælper).
2. Ansøg om **produktionsadgang** (Apply for production), hvis Console beder om det. Svar ærligt på spørgsmålene om test og feedback.
3. Opret en udgivelse i **Produktion** og send den til Googles gennemgang (typisk dage; første gang kan tage længere).

## Tidslinje (skøn)

| Hvornår | Hvad |
|---|---|
| Dag 0 | E-mail, Google-konto, D-U-N-S-ansøgning, jeg retter appen |
| Dag 1–3 | Du spiller APK'en; vi retter; jeg laver nøgle og privatlivsside |
| Uge 1–4 | D-U-N-S, Search Console, Play Console-konto og verifikation (det langsomste) |
| Når Console er klar | Opret app, intern test (samme dag) |
| +14 dage | Lukket test med 12+ testere |
| Derefter | Produktionsadgang, gennemgang, udgivelse |

## Det skal du bruge fra mig
- Når e-mailen er valgt: send mig adressen.
- Når du har en Android-telefon: installér APK'en og fortæl, hvordan den føles.
- Når nøglen er klar: du gemmer den og lægger secrets i GitHub (trin-for-trin i `store/google-play.md`).

## Ting, jeg ikke har kunnet bekræfte
- Om organisationskonti slipper for 12 testere i 14 dage (Google skriver det ikke).
- De præcise knapnavne i Play Console i dag og gebyrets størrelse.
- Googles politikopdatering fra 9. december 2026 (siden kunne ikke læses). Læs Play Console-forsiden, før du indsender.
