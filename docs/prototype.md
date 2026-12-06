# Prototype: mobil-først

Første klikkbare prototype for Stangfiske i sjø. Den bygger på [MVP-dokumentet](discovery/04-mvp.md) og bruker Miljødirektoratets offisielle React-komponenter (`@miljodirektoratet/md-react`) og CSS (`@miljodirektoratet/md-css`).

Prototypen bruker **kun syntetiske data**. Den har ingen ekte innlogging, konto, backend, integrasjon eller administrasjonsgrensesnitt. Ingen rapporter sendes til Miljødirektoratet, og ingenting lagres utenfor nettleserfanen.

## Flyt

- **Forside (ikke innlogget):** offentlig oversikt over syntetiske fangsttall med to tydelige veier: «Logg inn og rapporter» (simulert innlogging) og «Rapporter uten å logge inn».
- **Hjem (innlogget):** fangstdagbok for en syntetisk testprofil med sesongtall, fangst per art, steder, siste fangster og knapp for å rapportere. «Rapporter uten å logge inn» vises ikke når man er innlogget.
- **Rapportering i tre steg:**
  1. *Tur:* dato (ikke fram i tid), kystkommune, båt eller land og redskap. Gjelder all fangst i rapporten.
  2. *Fangst:* én rad per fisk med art, vekt og avlivet/gjenutsatt. Pukkellaks kan registreres samlet som antall og samlet vekt. Valgfri markering av oppdrettsfisk.
  3. *Se over:* oppsummering med mulighet for å endre og valgfri kommentar.
  
  Prototypen registrerer ikke nullfangst, fisketid eller posisjon.
- **Kvittering:** sier tydelig at dette er en prototype og at rapporten *ikke* er sendt til Miljødirektoratet. Hvis rapporten er sendt uten innlogging, kan brukeren logge inn (simulert) og knytte akkurat denne rapporten til fangstdagboken.
- **Hovedmeny (innlogget):** pilleknappene «Fangstdagbok» og «Fangsttall» under topplinjen, tilpasset fra elvedesignets «Min rapportering» og «Fangsttall». Tellemerket fra elvedesignet er utelatt fordi sjøfiske ikke har ventende rapporter.
- **Utlogging** går tilbake til oversikten.
- **Oversikt i tre nivåer** (avklart 06.12.2026), hver med egen adresse:
  - *Norge* (`#/oversikt`): nøkkeltall med statusflis og visningene «Totalt» og «Per fylke». Fylkesnavnene i «Per fylke» lenker til fylkessiden.
  - *Fylke* (`#/fylke/<id>`, f.eks. `#/fylke/nordland`): fylkesnavn og «Om»-boks i toppfeltet, brødsmulesti «Norge / Fylke», nøkkeltall for laks, sjøaure, sjørøye og pukkellaks (uten statusflis) og visningene «Totalt» og «Kommune». «Kommune» er en tabell med samme kolonner som fylkestabellen, ett navn per kystkommune som lenker til kommunesiden. Kommuner uten rapporter vises med tomme celler. Ved mer enn 25 kommuner deles tabellen i sider med `MdPagination`.
  - *Kystkommune* (`#/kommune/<id>`, f.eks. `#/kommune/bodo`): brødsmulesti «Norge / Fylke / Kommune», nøkkeltall og bare visningen «Totalt». Kystkommune tilsvarer elv/vassdrag i elvedesignet.
  - Filtrene er fylke, år, art og fangst (avlivet/gjenutsatt), i tillegg til antall/vekt. Bytte av fylke går til fylkets side, og «Hele Norge» går til Norgessiden. Kystkommune velges ved å trykke i kommunetabellen, ikke i et filter. «Totalt» er valgt hver gang en side åpnes; år, art og fangst beholdes mellom sidene.
  - CSV-nedlasting er merket som syntetisk og følger valgt visning. Oversikten har ingen visning per uke (avklart 04.12.2026).

## Visuell utforming

Utformingen følger mønsteret fra Figma-designet for elvefangst («Fangstrapportering»), tilpasset mobil og sjø (kystkommune i stedet for elv). Mønsteret er gjengitt etter en beskrivelse av designet, fordi Figma-filen ikke kunne åpnes (se åpne spørsmål).

- **Flate flater:** ingen avrundede kort eller skygger. Overskrifter i regulær vekt med Sofia Pro (`SofiaPro-Regular`), brødtekst og etiketter i Open Sans, og understrekede lenker. Fontene settes gjennom md-css-variablene `--md-typography-family-heading`, `-body` og `-label`, og gjelder derfor også md-komponentene. Primærknapp er fylt mørkegrønn og sekundærknapp har grønn kantlinje (`MdButton`).
- **Fonter lastes lokalt** fra [src/fonts](../src/fonts), uten eksterne fontkall ved sidevisning. Sofia Pro er hentet fra `assets/webfonts` i [miljodir/md-components](https://github.com/miljodir/md-components/tree/main/assets/webfonts). Miljødirektoratets lisens dekker bruk i prototypen og lagring av fontfilene i repoet (bekreftet 04.12.2026). Lisensmerknaden er tatt med i [src/fonts/fonts.css](../src/fonts/fonts.css). Open Sans er hentet fra Google Fonts som variabel font med delsettene latin og latin-ext, under SIL Open Font License ([OFL.txt](../src/fonts/open-sans/OFL.txt)). Sofia Pro er lagt inn i snittene Regular (400) og Bold (700) under familienavnet `SofiaPro-Regular` som md-css bruker, slik at fet overskriftsfont (ordmerket i topplinjen) bruker det ekte fete snittet. Byggeskriptet kopierer fontene til `dist/fonts`.
- **Topplinje** i lys grønngrå med logoplassholder (grønt «M»-merke og «Miljødirektoratet»), skillestrek og tjenestenavn. Ikke innlogget: «Logg inn» med personikon. Innlogget: pilleknappene «Fangstdagbok» og «Fangsttall», profilnavn (fra 40rem bredde) og «Logg ut». Under 30rem bredde brytes og krymper tjenestenavnet, så det ikke overlapper «Logg inn» (kontrollert på 360 px). Topplinjen står ikke fast ved rulling, slik at filtrene kan feste seg øverst.
- **Toppfelt** i lys, avdempet sjøtone med stort områdenavn og et flatt, halvgjennomsiktig infopanel «Om fangstrapportering i sjø». Innlogget vises knappen «Rapporter fangst» i toppfeltet.
- **Brødsmuler** i liten tekst (Norge / Fylke / Kommune), med lenker til nivåene over.
- **Nøkkeltallsfliser** i beige per art, i to kolonner, med art, antall og vekt. På Norgessiden viser en statusflis i grønngrå antall rapporter; fylkes- og kommunesidene har ikke statusflis. Fangstdagboken bruker samme fliser.
- **Filtre:** fire nedtrekkslister (fylke, år, art, fangst) i to kolonner. De fester seg øverst ved rulling. Etikettene er skjult visuelt, men lesbare for skjermlesere.
- **Diagramkort** med tynn ramme, segmentvalg [Totalt | Per fylke] og [Antall | Vekt] og «Last ned CSV». «Totalt» viser stående, stablede stolper per art for valgt område (avlivet nederst i mørk farge, gjenutsatt øverst i lys farge), med y-akse, rutenett, totalverdi over hver stolpe, en tabell med avlivet og gjenutsatt under stolpene og fargeforklaring per art og status (pukkellaks har én oppføring, «Pukkellaks», og hele stolpen i samme farge; fordelingen avlivet/gjenutsatt står i tabellen), etter referansebildet fra elvedesignet (04.12.2026). Tabellen er den tilgjengelige versjonen av grafen. Den har en skjult totalrad for skjermlesere, og selve grafen er skjult for skjermlesere. Fargene kommer fra md-css-tokenene: laks i grønn, sjøaure i oker (`tertiary-yellow`), sjørøye i rød (`attention-error`) og pukkellaks i grå. Arter uten egen farge får grått. «Per fylke» viser tabell over alle fylker med kolonnene Fylke, Laks < 3 kg, Laks 3–6,9 kg, Laks ≥ 7 kg, Sjøørret, Sjørøye, Regnbueørret og Pukkellaks (avklart 06.12.2026, etter referansebilde fra elvedesignet), i antall eller vekt. Laks deles etter vekt per fisk: under 3 kg, fra 3 kg til under 7 kg og 7 kg eller mer, så klassene har verken hull eller overlapp. Laks kan ikke registreres samlet, så hver laksefangst er én fisk; en samlet laksefangst avvises i beregningen i stedet for å klassifiseres etter snittvekt (testet i [tests/stats.test.js](../tests/stats.test.js), kjør `node --test tests/`). «Sjøørret» er arten sjøaure. Regnbueørret er ikke i artslisten i rapporteringsskjemaet, så kolonnen viser bare faktiske fangster (i dag 0); om arten skal kunne rapporteres, er ikke avklart. Rapporter og samlet antall fisk vises ikke i fylkestabellen. CSV-eksporten i «Per fylke» har de samme kolonnene. Elvedesignets visning per uke er utelatt etter avklaring. Fylkestabellen har høyrejusterte tall, lysegrønn overskriftsrad og ruller vannrett inne i tabellområdet med fast første kolonne. Mønsteret er valgfritt for andre brede tabeller (`data-table__wrap--scroll` og `data-table--sticky-first`).
- **Rapporteringsskjema:** «‹ Tilbake til oversikten» øverst til venstre og kontekst (kommune og år) til høyre, sentrert overskrift med statusmerket «Mangler ⚠» (`MdTag`, lys advarsel), undertittel med steg, fangstkort med grønngrå tittelrad og venstrestilte knapper (primær + «Avbryt»/«Tilbake»).
- **Bunntekst** med logoplassholder og lenkene Personvernerklæring | Kontakt oss | Om tjenesten. Lenkene er plassholdere og virker ikke i prototypen.

Mobilmønstre fra komponentbiblioteket (md-css 6.35.0): `MdTile` (fangstdagboken) går over til full bredde og mindre luft under 27.5rem, `MdRadioGroup` bryter alternativene under 768px, og fargene, avstandene og typografiklassene kommer fra designsystemets tokens. Biblioteket har ingen komponenter for topplinje, meny, brødsmuler, logo, bunntekst, segmentvalg eller diagram, så disse er laget med egen CSS basert på tokens.

## Justerbar konfigurasjon

- Artsliste, redskap og båt/land: [src/data/species.js](../src/data/species.js). **Artslisten er foreløpig og ikke faglig bekreftet**, og dette står også i grensesnittet.
- Fylker og kystkommuner: [src/data/geography.js](../src/data/geography.js). Dette er et illustrerende utvalg, ikke en autoritativ liste. Nordland har de 39 kommunene brukeren listet opp (06.12.2026); de andre fylkene har 3–4 eksempelkommuner. De syntetiske rapportene fordeles med oppdiktede vekter per fylke og kommune, slik at tallene varierer og noen kommuner står uten rapporter. Fylkessummene er summen av kommunene (testet i [tests/stats.test.js](../tests/stats.test.js)).
- Syntetiske data: [src/data/synthetic.js](../src/data/synthetic.js) (deterministisk generator).
- Personvernregel for små tall: [src/data/privacy.js](../src/data/privacy.js).

## Åpne spørsmål

Prototypen tar ikke stilling til disse spørsmålene. Der den må vise noe, er valget merket som foreløpig.

### Personvern

- **Terskel for små tall er ikke avklart.** Fagforslaget om å skjule kommunetall med få rapporter er ikke bekreftet av personvernombudet. Prototypen viser alle tall som standard. En bryter lar deg forhåndsvise forslaget på kommunenivå (`PROPOSED_MIN_REPORTS_PREVIEW`). I forhåndsvisningen skjules rader i kommunetabellen på fylkessiden, og kommunesiden viser en melding i stedet for tall. Tallet er bare til forhåndsvisning og er ikke en beslutning.
- Om og hvordan kvitteringen skal vise tall for kommunen der brukeren fisket.
- Hvilke opplysninger en fangstdagbok kan lagre, og hvor lenge.

### Faglig

- Endelig artsliste og om pukkellaks skal kunne registreres samlet.
- Om regnbueørret skal kunne rapporteres. Fylkestabellen har kolonnen, men rapporteringsskjemaet har ikke arten, så kolonnen viser 0.
- Om vektklassene for laks i fylkestabellen (< 3 kg, 3–6,9 kg, ≥ 7 kg) er riktige for sjøfangst. De er hentet fra elvedesignet.
- Om vekt skal valideres mot spenn per art (prototypen krever bare positiv vekt).
- Om oppdrettsfisk skal registreres per fisk eller på annen måte, og om felt for bilde trengs (bilde er ikke prototypet).
- Om innsendte rapporter skal telle med i offentlige tall med en gang (i prototypen gjør de ikke det).
- Autoritativ liste over kystkommuner og håndtering av endrede kommunenummer.

### Arkitektur

- Innloggingsløsning (for eksempel ID-porten) er ikke valgt. Innloggingen i prototypen er simulert.
- Byggeverktøy: prototypen bruker et eget lite byggeskript ([scripts/build.mjs](../scripts/build.mjs)) fordi nye avhengigheter ikke er godkjent. Et standard verktøy som Vite krever godkjenning av ny avhengighet.

### Design

- Figma-designet for elvefangst kunne ikke åpnes herfra (Figma er sperret). Utformingen bygger på en skriftlig beskrivelse av skjermbildene og er ikke kontrollert direkte mot designet.
- Toppfeltet har en lys sjøtone med dekorative bølger i stedet for kart.
- md-components har en offisiell logofil (`assets/logo-primary.svg`) som kan erstatte ordmerket i topplinjen.
- Ordmerket «Miljødirektoratet» er en tekstplassholder. Den offisielle logoen må hentes fra en godkjent kilde.
- Designet for elv har et rødt tall på «Min rapportering». Det er ikke vist her fordi sjøfiske ikke har noen rapporteringsplikt eller ventende rapporter. Hva et slikt tall skal bety for sjø, er ikke avklart.
- Rapporteringen bruker en egen fremdriftslinje i tre steg. `MdStepper` i biblioteket er en loddrett trekkspillkomponent og kan brukes i stedet hvis designet tilsier det.
- Kart i toppfeltet krever et kartbibliotek (ny avhengighet) og er ikke tatt med. Også fylkes- og kommunesidene har en nøytral sjøtone i stedet for kart. Om det skal være kart, og hvilke kartdata og lisenser som kan brukes, er ikke avklart.
- Referansebildet bruker brun/oker for sjøaure. md-css har ingen brun token som passer, så prototypen bruker `tertiary-yellow-dark` og `-light`. Fargene i diagrammet bør avstemmes med design.
- Segmentvalgene er laget med egen CSS fordi biblioteket ikke har en slik komponent. `MdTabs` kan vurderes.
