# Prototype: mobil-først

Første klikkbare prototype for Stangfiske i sjø. Den bygger på [MVP-dokumentet](discovery/04-mvp.md) og bruker Miljødirektoratets offisielle React-komponenter (`@miljodirektoratet/md-react`) og CSS (`@miljodirektoratet/md-css`).

Prototypen bruker **kun syntetiske data**. Den har ingen ekte innlogging, konto, backend, integrasjon eller administrasjonsgrensesnitt. Ingen rapporter sendes til Miljødirektoratet, og ingenting lagres utenfor nettleserfanen.

## Flyt

- **Forside** (`#/`, endret 06.12.2026): oppgaveside med tittelen «Rapporter fangst i sjø», en ingress om at fangst med stang eller håndsnøre i sjøen skal rapporteres (også fisk som settes ut igjen), et bilde med bildetekst og kreditering («Foto: Per Eide», `src/assets/forside-laks.png`) og to store valg laget med `MdTile`, med samme stil som før: «Rapporter fangst» (primær, «Du kan logge inn underveis eller etterpå.») går rett til rapportskjemaet (`#/rapporter`, steg 1: Tur), også uten innlogging. I skjemaet kan man velge «Logg inn for å lagre i fangstdagboken», og etter innsending kan rapporten knyttes til dagboken. Den tidligere valgsiden (`#/rapporter-valg`) er fjernet. og «Din fangstdagbok» (sekundær, «Logg inn for å se turene og fisken du har rapportert, med summer per år og art.») går til innloggingen og deretter dagboken. Innlogget går «Rapporter fangst» rett til skjemaet med teksten «Fangsten legges til i fangstdagboken din (simulert).», og «Din fangstdagbok» går til dagboken med teksten «Se turene og fisken du har rapportert, med summer per år og art.». Deretter kommer seksjonen «Se fangsttall» med lenken «Se fangsttall». Til slutt «Ofte stilte spørsmål» med fem spørsmål i trekkspill (`MdAccordion`/`MdAccordionItem` med komponentens standardutseende, ett åpent om gangen): «Hva skal rapporteres?» (kommune og dato, båt eller land og redskap, art, antall og vekt per fisk, avlivet/gjenutsatt, samlet pukkellaks, vektklasser for laks og at regnbueørret og pukkellaks ikke settes ut igjen), «Hvorfor skal jeg rapportere fangsten?» og «Hvem tar imot informasjonen?» (Miljødirektoratet tar imot, SSB publiserer når datagrunnlaget er godt nok, prototypen sender ingen rapporter), «Må du betale fiskeravgift?» (ikke for stang og håndsnøre; fiskeravgift og registrering hos Statsforvalteren gjelder faststående redskap, med lenke til Lakseregisteret – Sjølaksefiske) og «Når kan du fiske?» (hele året, men noen områder er stengt 1. mars–30. april, med lenke til forskriften på Lovdata). Lenkene åpnes på vanlig måte.
- **Fangsttall** ligger på `#/oversikt` og er ikke lenger forsiden. Rapportflisen har samme bredde som artsflisene, også i fangstdagboken.
- **Fangstdagbok (innlogget, endret 06.12.2026):** fangstdagbok for en syntetisk testprofil med overskriften «Fangstdagbok, Testfisker». Sesongvalget har fjoråret til venstre og inneværende år (faktisk år, ikke en fast verdi) til høyre, og inneværende år er valgt som standard. Dagboken viser de samme artsflisene som Norgessiden, en flis med antall rapporter og siste rapport, og samme diagram med [Antall | Vekt]. Alt beregnes fra testprofilens rapporter for valgt sesong. Under kommer siste fangster. Dagboken har ingen egen rapporteringsknapp; «Rapporter fangst» i topplinjen brukes. Øverst i listen ligger en syntetisk eksempelrapport merket «Eksempel», med alle felt utfylt: laks med syntetisk eksempelbilde (tegning, `src/assets/eksempelbilde-fisk.svg`), oppdrettet sjøørret gjenutsatt, regnbueørret (laks, sjøørret og regnbueørret med lengde), tre pukkellaks registrert samlet med eksempelbilde av to av dem, og kommentar. «Rapporter uten å logge inn» vises ikke når man er innlogget.
- **Rapportering i to steg pluss gjennomgang (endret 06.12.2026):** rapporteringen fyller hele skjermen uten ordinært topp- og bunnfelt. Prototypemerkingen, tilbakelenken og konteksten (kommune og år) er med. Stegene vises med den offisielle loddrette `MdStepper`/`MdStep`. Det aktive steget viser skjemaet. Et fullført steg viser en kort grå oppsummering med «Endre». «Se over» er en egen gjennomgang utenfor stepperen og uten stegnummer. Opplysninger og bilder beholdes når man går fram og tilbake. Man kommer bare videre når steget er gyldig, mens tilbake alltid går.
  1. *Tur:* dato (ikke fram i tid), kystkommune, båt eller land og redskap. Gjelder all fangst i rapporten.
  2. *Fangst:* én rad per fisk med art, vekt, valgfri lengde i cm og avlivet/gjenutsatt. Artene er laks, sjøørret, sjørøye, regnbueørret og pukkellaks (faglig bekreftet liste i `src/data/species.js`). Lengde finnes bare for enkeltfisk. Ved samlet registrering skjules lengdefeltet, og en lengde som var fylt ut før, sendes ikke med som gruppelengde. Pukkellaks og regnbueørret skal alltid avlives (brukerens beslutning for prototypen, 06.12.2026). For dem spør skjemaet ikke om avlivet/gjenutsatt. Fangsten registreres og telles som avlivet, og status vises ikke i gjennomgangen eller på fangstkortet. Bytter man til en av disse artene, nullstilles et tidligere valg, og bytter man tilbake, må valget gjøres på nytt. Pukkellaks kan registreres samlet som antall og samlet vekt. Valgfri markering av oppdrettsfisk. Valgfritt bilde per fisk (`MdFileUpload`, bare bildefiler). Bildet vises som forhåndsvisning og kan fjernes. Det håndteres bare i nettleseren: det sendes aldri til en server og forsvinner ved oppfrisking, og dette står i skjemaet. Når flere pukkellaks registreres samlet, kan hver fisk i gruppen ha ett valgfritt bilde, nummerert «Pukkellaks 1 av 3» og så videre. Vekten er fortsatt samlet og fordeles ikke på fiskene. Hvis antallet senkes under antall bilder, beholdes de overskytende bildene i skjemaet, men de tas ikke med, og skjemaet sier fra. De kan fjernes, eller de kommer tilbake hvis antallet økes.
  *Se over (uten stegnummer):* oppsummering med bilder, mulighet for å endre og valgfri kommentar. Bildene vises også i kvitteringen og fangstdagboken så lenge fanen er åpen.
  
  Prototypen registrerer ikke nullfangst, fisketid eller posisjon.
- **Fangstkort (dagbok, kvittering og «Se over», 06.12.2026):** «Se over» bruker samme radoppsett som fangstkortene, både for turen (dato, kommune, båt eller land, redskap) og for fangsten. Etiketten står til venstre og verdien til høyre på samme linje, og lange verdier brytes til høyre. Valgte bilder vises under listen. fangsten vises som definisjonsliste (`MdDescriptionList`) med tynne linjer mellom radene. Art og status står til venstre («Laks (avlivet)», «Sjøørret, oppdrett (gjenutsatt)»), og lengde og vekt står høyrejustert («74 cm, 4,2 kg»). Mangler lengden, vises bare vekten. Samlet pukkellaks vises som «3 pukkellaks» og «samlet 5,4 kg». Pukkellaks og regnbueørret vises uten status. Arts- og statusteksten kan brytes på smale skjermer, mens verdiene holdes samlet på én linje. Øverst står dato til venstre og «Endre» til høyre. Under listen kommer sted med stedsikon og en kort setning om fisket («[ikon] Alstahaug. Fisket fra båt med sluk/wobbler.») og kommentaren uten etikett, med litt luft rundt. Sted, stedsikon, setningen om fisket og bildetekster står i primær tekstfarge, ikke grønn. Det samme gjelder i hele tjenesten: hjelpetekster, fangstlinjene i «Se over» og knappetekst på `secondary`-knapper står i primær tekstfarge i alle tilstander, også i dialoger. Tertiærknapper som «Endre», «Fjern» og «Fjern bilde» er handlinger og beholder grønn farge. `secondary`-knapper beholder grønn kant. Tjenestenavnet i topplinjen og flisen «Rapporter uten å logge inn» har også primær tekstfarge. Flisen beholder grønn kant, og logoen er uendret. Ekte lenker og lenkestilte knapper beholder grønt, og fareknapper er røde. Eldre rapporter uten lengde vises uten lengde.
- **Endre og slette rapport (06.12.2026):** fangstkortene i fangstdagboken og i kvitteringen har en «Endre»-knapp uten ikon øverst til høyre, på samme linje som datoen. Skjermlesere får konteksten med («Endre rapport fra 5. des. i Kristiansand»). Endre åpner rapporteringen i fullskjerm (`#/endre`) på «Se over», med alle opplysninger og bilder utfylt. Her kan brukeren endre turen, endre, legge til eller fjerne enkeltfisk og bilder, og lagre med «Lagre endringer». Lagring erstatter rapporten med samme id og lager ingen kopi. «Avbryt» beholder den opprinnelige rapporten, også bildene. «Slett rapport» finnes bare i redigeringsmodus, nederst under lagre/avbryt, og krever bekreftelse i en dialog (`MdModal`). Etter sletting går brukeren tilbake dit hun kom fra, og tallene i dagboken oppdateres. Kvitteringen viser «Rapporten er slettet» hvis rapporten slettes der. Hvis rapporten endres fra kvitteringen før den knyttes til profilen, er det den endrede versjonen som knyttes til dagboken. Endringer og slettinger gjelder bare nettleserfanen og forsvinner ved oppfriskning.
- **Kvittering:** sier tydelig at dette er en prototype og at rapporten *ikke* er sendt til Miljødirektoratet. Hvis rapporten er sendt uten innlogging, kan brukeren logge inn (simulert) og knytte akkurat denne rapporten til fangstdagboken.
- **«Rapporter fangst» på alle sider** i topplinjen. Knappen går rett til skjemaet, både innlogget og ikke innlogget. Etter innlogging kommer man fortsatt til fangstdagboken.
- **Meny** (`MdMenu` med `MdBurgerMenuIcon` i `MdIconButton`): Forside, Fangsttall, Min fangstdagbok og Logg inn eller Logg ut. Innlogget vises testprofilen som overskrift over «Logg ut». «Min fangstdagbok» fører til innlogging når man ikke er innlogget. Menyen erstatter pilleknappene og lenkene «Logg inn»/«Logg ut» i topplinjen. Tellemerket fra elvedesignet er utelatt fordi sjøfiske ikke har ventende rapporter.
- **Utlogging** går tilbake til forsiden.
- **Oversikt i tre nivåer** (avklart 06.12.2026), hver med egen adresse:
  - *Norge* (`#/oversikt`): nøkkeltall med statusflis og visningene «Totalt» og «Per fylke». Fylkesnavnene i «Per fylke» lenker til fylkessiden.
  - *Fylke* (`#/fylke/<id>`, f.eks. `#/fylke/nordland`): fylkesnavn og «Om»-boks i toppfeltet, brødsmulesti «Norge / Fylke», nøkkeltall for laks, sjøørret, sjørøye og pukkellaks (uten statusflis) og visningene «Totalt» og «Kommune». «Kommune» er en tabell med samme kolonner som fylkestabellen, ett navn per kystkommune som lenker til kommunesiden. Kommuner uten rapporter vises med tomme celler. Ved mer enn 25 kommuner deles tabellen i sider med `MdPagination`.
  - *Kystkommune* (`#/kommune/<id>`, f.eks. `#/kommune/bodo`): brødsmulesti «Norge / Fylke / Kommune», nøkkeltall og bare visningen «Totalt». Kystkommune tilsvarer elv/vassdrag i elvedesignet.
  - Filtrene er fylke, år, art og fangst (avlivet/gjenutsatt), i tillegg til antall/vekt. Bytte av fylke går til fylkets side, og «Hele Norge» går til Norgessiden. Kystkommune velges ved å trykke i kommunetabellen, ikke i et filter. «Totalt» er valgt hver gang en side åpnes; år, art og fangst beholdes mellom sidene.
  - CSV-nedlasting er merket som syntetisk og følger valgt visning. Oversikten har ingen visning per uke (avklart 04.12.2026).

## Visuell utforming

Utformingen følger mønsteret fra Figma-designet for elvefangst («Fangstrapportering»), tilpasset mobil og sjø (kystkommune i stedet for elv). Mønsteret er gjengitt etter en beskrivelse av designet, fordi Figma-filen ikke kunne åpnes (se åpne spørsmål).

- **Flate flater:** ingen avrundede kort eller skygger. Overskrifter i regulær vekt med Sofia Pro (`SofiaPro-Regular`), brødtekst og etiketter i Open Sans, og understrekede lenker. Fontene settes gjennom md-css-variablene `--md-typography-family-heading`, `-body` og `-label`, og gjelder derfor også md-komponentene. Primærknapp er fylt mørkegrønn og sekundærknapp har grønn kantlinje (`MdButton`).
- **Fonter lastes lokalt** fra [src/fonts](../src/fonts), uten eksterne fontkall ved sidevisning. Sofia Pro er hentet fra `assets/webfonts` i [miljodir/md-components](https://github.com/miljodir/md-components/tree/main/assets/webfonts). Miljødirektoratets lisens dekker bruk i prototypen og lagring av fontfilene i repoet (bekreftet 04.12.2026). Lisensmerknaden er tatt med i [src/fonts/fonts.css](../src/fonts/fonts.css). Open Sans er hentet fra Google Fonts som variabel font med delsettene latin og latin-ext, under SIL Open Font License ([OFL.txt](../src/fonts/open-sans/OFL.txt)). Sofia Pro er lagt inn i snittene Regular (400) og Bold (700) under familienavnet `SofiaPro-Regular` som md-css bruker, slik at fet overskriftsfont bruker det ekte fete snittet. Byggeskriptet kopierer fontene til `dist/fonts`.
- **Topplinje** i lys grønngrå med Miljødirektoratets logo, skillestrek og tjenestenavn. Til høyre står «Rapporter fangst» (primærknapp) og menyknappen. Under 30rem bredde vises bare ikonet på «Rapporter fangst», og knappen har fortsatt navnet «Rapporter fangst» for skjermlesere. Tjenestenavnet brytes og krymper, så det ikke overlapper knappene (kontrollert på 360 px). Topplinjen står ikke fast ved rulling, slik at filtrene kan feste seg øverst.
- **Toppfelt** med statisk kartbilde i bakgrunnen, stort områdenavn og et flatt, halvgjennomsiktig infopanel «Om fangsttallene» (uten lenke til personvernseksjonen, som fortsatt står lenger ned). Knappen «Rapporter fangst» ligger i topplinjen og er ikke gjentatt i toppfeltet.
- **Brødsmuler** i liten tekst (Norge / Fylke / Kommune), med lenker til nivåene over.
- **Nøkkeltallsfliser** i beige per art, i to kolonner, med art, antall og vekt. På Norgessiden viser en statusflis i grønngrå antall rapporter; fylkes- og kommunesidene har ikke statusflis. Fangstdagboken bruker samme fliser.
- **Filtre:** fire nedtrekkslister (fylke, år, art, fangst) i to kolonner. De fester seg øverst ved rulling. Etikettene er skjult visuelt, men lesbare for skjermlesere.
- **Diagramkort** med tynn ramme, segmentvalg [Totalt | Per fylke] og [Antall | Vekt] og «Last ned CSV». «Totalt» viser stående, stablede stolper per art for valgt område (avlivet nederst i mørk farge, gjenutsatt øverst i lys farge), med y-akse, rutenett, totalverdi over hver stolpe, en tabell med avlivet og gjenutsatt under stolpene og fargeforklaring per art og status (pukkellaks og regnbueørret har én oppføring hver og hele stolpen i samme farge, fordi de alltid avlives), etter referansebildet fra elvedesignet (04.12.2026). Tabellen er den tilgjengelige versjonen av grafen. Den har en skjult totalrad for skjermlesere, og selve grafen er skjult for skjermlesere. Fargene kommer fra md-css-tokenene: laks i grønn, sjøørret i oker (`tertiary-yellow`), sjørøye i rød (`attention-error`) og pukkellaks i grå. Arter uten egen farge får grått. «Per fylke» viser tabell over alle fylker med kolonnene Fylke, Laks < 3 kg, Laks 3–6,9 kg, Laks ≥ 7 kg, Sjøørret, Sjørøye, Regnbueørret og Pukkellaks (avklart 06.12.2026, etter referansebilde fra elvedesignet), i antall eller vekt. Laks deles etter vekt per fisk: under 3 kg, fra 3 kg til under 7 kg og 7 kg eller mer, så klassene har verken hull eller overlapp. Laks kan ikke registreres samlet, så hver laksefangst er én fisk; en samlet laksefangst avvises i beregningen i stedet for å klassifiseres etter snittvekt (testet i [tests/stats.test.js](../tests/stats.test.js), kjør `node --test tests/`). «Sjøørret» er arten sjøørret. Regnbueørret kan rapporteres (06.12.2026) og har egen kolonne, egen artsflis og blå farge i diagrammet. Pukkellaks og regnbueørret har bare én oppføring i fargeforklaringen fordi de alltid avlives. Rapporter og samlet antall fisk vises ikke i fylkestabellen. CSV-eksporten i «Per fylke» har de samme kolonnene. Elvedesignets visning per uke er utelatt etter avklaring. Fylkestabellen har høyrejusterte tall, lysegrønn overskriftsrad og ruller vannrett inne i tabellområdet med fast første kolonne. Mønsteret er valgfritt for andre brede tabeller (`data-table__wrap--scroll` og `data-table--sticky-first`).
- **Rapporteringsskjema:** «‹ Tilbake til forsiden» (innlogget: «‹ Tilbake til fangstdagboken») øverst til venstre og kontekst (kommune og år) til høyre, liten sentrert stegtekst («Steg 1 av 2: Tur», «Steg 2 av 2: Fangst», «Se over før du sender») over den sentrerte overskriften, etter referansebildet fra elvedesignet (06.12.2026). Statusmerket «Mangler» er fjernet. Loddrett `MdStepper`, fangstkort med grønngrå tittelrad og venstrestilte knapper (primær + «Avbryt»/«Tilbake»).
- **Bunntekst** med logoen og lenkene Personvernerklæring | Kontakt oss | Om tjenesten. Lenkene er plassholdere og virker ikke i prototypen.

Mobilmønstre fra komponentbiblioteket (md-css 6.35.0): `MdTile` (fangstdagboken) går over til full bredde og mindre luft under 27.5rem, `MdRadioGroup` bryter alternativene under 768px, og fargene, avstandene og typografiklassene kommer fra designsystemets tokens. Biblioteket har ingen komponenter for topplinje, meny, brødsmuler, logo, bunntekst, segmentvalg eller diagram, så disse er laget med egen CSS basert på tokens.

### Nettbrett og desktop

Desktopskissene fra elveprosjektet er brukt som referanse for oppsettet. Prototypen har ikke tatt med elvefunksjoner, direkte toppnavigasjon eller ukesrapportering fra skissene. Innhold, funksjoner og rekkefølge er de samme som på mobil, og menyknappen brukes også på desktop. Alt er laget i [src/styles.css](../src/styles.css) med md-css-tokens, uten nye komponenter eller avhengigheter.

- **Under 34rem:** mobiloppsettet, uendret.
- **34–48rem:** samme mobilkolonne (34rem) med ramme, sentrert på siden.
- **Fra 48rem (768 px):**
  - Appen fyller hele bredden. Topplinjen, prototypemerkingen, kartfeltet og filterlinjen går helt ut til kanten.
  - Innholdet står i en sentrert container på maks 75rem (1200 px) med minst 32 px luft på sidene. Bunnteksten følger samme container.
  - Rapportskjema, gjennomgang, endring, kvittering og innlogging har lesebredde på 40rem.
  - Kartfeltet blir høyere. Områdenavnet står til venstre og «Om fangsttallene» til høyre.
  - Artsflisene står på rad så langt det er plass (`auto-fit`), og de fire filtrene står på én rad.
  - Diagrammet blir høyere.
  - Brede tabeller ruller fortsatt bare inne i tabellområdet.
- **Fra 64rem (1024 px):**
  - Forsiden har to kolonner, med tekst, valgkort og «Se fangsttall» til venstre og bildet til høyre. «Ofte stilte spørsmål» står sentrert under, maks 48rem bred, med sentrert overskrift. Bildet ligger etter innledningen i kildekoden, så skjermlesere og tastatur får samme rekkefølge som på mobil.
  - Fangstdagboken viser rapportkortene i to kolonner.

Sidemargen regnes ut fra appens bredde (`container-type: inline-size` på `.app` og `100cqi` i `--pad`). Da kan kartfelt og filtre gå helt ut til kanten med negative marger, mens innholdet holder seg i containeren. Nettlesere uten containerenheter får en reserve med `@supports not (width: 1cqi)` som bruker vindusbredden (`100vw`) i stedet.

Filterlinjen på fangsttallsidene er festet øverst ved rulling, men ikke når vinduet er lavere enn 32rem (for eksempel ved 200–400 % zoom eller liggende mobil). Ellers ville den dekket store deler av skjermen og elementet som har fokus.

Kontrollert ved 320, 360, 767/768, 1023/1024, 1440 og 1920 px uten vannrett rulling av siden. Hele rapportflyten er kontrollert på desktop, både innlogget og ikke innlogget. Det samme gjelder kvitteringen, innlogging for å knytte rapporten til dagboken, endring og slettedialogen.

Tastatur og zoom er kontrollert i Chrome med ekte nettleserzoom på 100, 200 og 400 % i et vindu på 1280 px. Det gir 1280, 640 og 320 CSS-piksler.

- Ingen side ruller vannrett.
- Tab-rekkefølgen følger den visuelle rekkefølgen, og alle stopp har synlig fokus.
- Menyen åpnes med Enter, piltastene flytter mellom valgene, og Escape setter fokus tilbake på menyknappen.
- Filtrene brytes til to kolonner.
- Tabellene ruller bare inne i tabellområdet.

Kjente begrensninger:

- Reserven for containerenheter er kontrollert ved å tvinge den på i Chrome, og den gir samme marger som `cqi`. Den er ikke prøvd i en eldre nettleser, fordi Firefox 83, som er den eneste tilgjengelige, ikke kjører appens JavaScript (bygget transpileres ikke).
- Edge 158 er kontrollert: containerenheter virker og sidemargene blir riktige.
- Safari 26.5 støtter containerenheter fra versjon 16, men er ikke kontrollert i Safari.

## Justerbar konfigurasjon

- Artsliste, redskap og båt/land: [src/data/species.js](../src/data/species.js). Artslisten er faglig bekreftet (06.12.2026), og grensesnittet har ikke lenger merknaden om foreløpig artsliste.
- Fylker og kystkommuner: [src/data/geography.js](../src/data/geography.js). Dette er et illustrerende utvalg, ikke en autoritativ liste. Nordland har de 39 kommunene brukeren listet opp (06.12.2026); de andre fylkene har 3–4 eksempelkommuner. De syntetiske rapportene fordeles med oppdiktede vekter per fylke og kommune, slik at tallene varierer og noen kommuner står uten rapporter. Fylkessummene er summen av kommunene (testet i [tests/stats.test.js](../tests/stats.test.js)).
- Syntetiske data: [src/data/synthetic.js](../src/data/synthetic.js) (deterministisk generator).
- Personvernregel for små tall: [src/data/privacy.js](../src/data/privacy.js).

## Åpne spørsmål

Prototypen tar ikke stilling til disse spørsmålene. Der den må vise noe, er valget merket som foreløpig.

### Personvern

- **Terskel for små tall er ikke avklart.** Fagforslaget om å skjule kommunetall med få rapporter er ikke bekreftet av personvernombudet. Prototypen viser alle tall som standard. En bryter lar deg forhåndsvise forslaget på kommunenivå (`PROPOSED_MIN_REPORTS_PREVIEW`). I forhåndsvisningen skjules rader i kommunetabellen på fylkessiden, og kommunesiden viser en melding i stedet for tall. Tallet er bare til forhåndsvisning og er ikke en beslutning.
- Om og hvordan kvitteringen skal vise tall for kommunen der brukeren fisket.
- Hvilke opplysninger en fangstdagbok kan lagre, og hvor lenge.
- **Bilder er ikke avklart for produksjon:** lagring, lagringstid, hvem som kan se dem, fjerning av posisjon og andre metadata (EXIF), bilderettigheter og om forvaltningen kan bruke dem. Prototypen lagrer ingenting.

### Faglig

- Om pukkellaks skal kunne registreres samlet.
- Om vektklassene for laks i fylkestabellen (< 3 kg, 3–6,9 kg, ≥ 7 kg) er riktige for sjøfangst. De er hentet fra elvedesignet.
- Om vekt skal valideres mot spenn per art (prototypen krever bare positiv vekt).
- Om oppdrettsfisk skal registreres per fisk eller på annen måte.
- Bilde er prototypet som ett valgfritt bilde per fisk. Samlet registrert pukkellaks kan ha ett bilde per fisk i gruppen, uten individuell vekt. Ikke avklart: hva bildene skal brukes til faglig.
- Om innsendte rapporter skal telle med i offentlige tall med en gang (i prototypen gjør de ikke det).
- Autoritativ liste over kystkommuner og håndtering av endrede kommunenummer.

### Arkitektur

- Innloggingsløsning (for eksempel ID-porten) er ikke valgt. Innloggingen i prototypen er simulert.
- Endring og sletting etter innsending: om og hvor lenge en innsendt rapport kan endres eller slettes, om endringer skal ha historikk og sporbarhet, og hvordan publiserte fangsttall da skal oppdateres. Prototypen endrer og sletter bare i nettleserfanen.
- Byggeverktøy: prototypen bruker et eget lite byggeskript ([scripts/build.mjs](../scripts/build.mjs)) fordi nye avhengigheter ikke er godkjent. Et standard verktøy som Vite krever godkjenning av ny avhengighet.

### Design

- Figma-designet for elvefangst kunne ikke åpnes herfra (Figma er sperret). Utformingen bygger på en skriftlig beskrivelse av skjermbildene og er ikke kontrollert direkte mot designet.
- Logoen er en PNG-fil fra brukeren (06.12.2026), lagret i `src/assets/mdir-logo.png` og brukt i både topplinjen og bunnteksten. Den skaleres proporsjonalt etter høyden og har alternativ tekst «Miljødirektoratet». md-components har også en vektorversjon (`assets/logo-primary.svg`) som kan vurderes for skarpere gjengivelse.
- Designet for elv har et rødt tall på «Min rapportering». Det er ikke vist her fordi sjøfiske ikke har noen rapporteringsplikt eller ventende rapporter. Hva et slikt tall skal bety for sjø, er ikke avklart.
- Rapporteringen bruker `MdStepper`, som bare finnes loddrett. Stegtitlene er komponentens egne `h4` under sidens `h1`, så overskriftsnivået styres av komponenten.
- Toppfeltet har statiske kartbilder fra brukeren (06.12.2026), lagret i `src/maps/`. Brukeren har godkjent at de lagres i repoet og brukes i prototypen. Det er ikke noe kartbibliotek.
  - Norgessiden viser Norgeskartet.
  - Alle fylkessider viser Nordlandskartet. Alle kommunesider viser Bodøkartet. På andre fylker og kommuner står det tydelig «Eksempelkart: viser Nordland/Bodø-området, ikke valgt fylke/kommune».
  - Kildeangivelsen for alle tre kartene er «Kartverket, Geovekst og Kommuner - Geodata AS» (oppgitt av brukeren 06.12.2026). Den vises som egen tekst under toppfeltet, slik at den er lesbar også når bildet beskjæres.
  - Nordlandsbildet har en musepeker i bildet. Bildet bør erstattes med en ren eksport.
  - Ikke avklart: kartløsning for produksjon, kartdata, lisens og kreditering, og om kartet skal være interaktivt.
- Referansebildet bruker brun/oker for sjøørret. md-css har ingen brun token som passer, så prototypen bruker `tertiary-yellow-dark` og `-light`. Fargene i diagrammet bør avstemmes med design.
- Segmentvalgene er laget med egen CSS fordi biblioteket ikke har en slik komponent. `MdTabs` kan vurderes.
