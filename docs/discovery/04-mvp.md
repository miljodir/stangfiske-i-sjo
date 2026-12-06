# MVP: Stangfiske i sjø

Sist oppdatert: 03.12.2026
Status: Forslag, oppdatert etter svar fra fag 03.12.2026 (03-oppfolgingssporsmal-fag)

## Avgrensning for prototypen

Ønsket om å ta med historiske data fra Inatur gjelder MVP-målbildet og er ikke en beslutning om å bruke slike data i den tidlige prototypen. Prototypen skal inntil videre bruke kun syntetiske testdata.

## Bakgrunn

### Tre lag i fiskeløsningene

Sluttrapporten INREG-128 beskriver fiskeløsningene som tre lag i én informasjonssløyfe:

- **Innsyn** gjør regler, status og kunnskap tilgjengelig, slik at alle vet hva som gjelder.
- **Rapportering** samler inn data fra brukerne. Målet er at alle rapporterer, riktig og i tide.
- **Forvaltning** administrerer rapporteringen og bruker dataene til å forvalte bestanden og regulere fisket. Målet er at forvalterne har oversikt og bruker tiden på vurderinger fremfor purring og opprydding.

Stangfiske i sjø er anbefalt som første steg mot en tjeneste for fritidsfiskere, med mål om høyere rapporteringsgrad og bedre datakvalitet (sluttrapporten 7.1).

### Designprinsipper

1. **Gi noe tilbake til den som rapporterer.** Fiskeren skal få verdi av å rapportere. Det er det viktigste virkemiddelet for å øke rapporteringsgraden for en gruppe som ikke har plikt de kjenner til, ikke betaler avgift og ikke er registrert noe sted. Prinsippet ble foreslått av kjernegruppen i workshop 13. og 14.10.2026.
2. **Spare tid for forvaltningen.** Dataene skal være riktige når de kommer inn og tilgjengelige uten mellomledd, slik at forvaltningen slipper å rydde, etterspørre og hente ut manuelt.

### Utgangspunktet

- Inatur drifter løsningen i dag, men skal slutte. Miljødirektoratet skal drifte selv.
- Fag anslår at ni av ti ikke vet at stangfiske i sjø skal rapporteres. Tallene publiseres ikke.
- Dagens løsning krever konto før første rapport og har ett skjema per fisk (02-dagens-losning).
- Tallene brukes ikke til beslutninger i dag fordi rapporteringsgraden er for lav (fag 03.12.2026).
- § 24 om daglig elektronisk rapport er vedtatt, men ikke i kraft (00-regelverk-rapportering).

## Avklart

- 01.12.2026: Oversikten over fangst per land, fylke og kommune er offentlig. Enkeltrapporter er bare for forvaltningen.
- 01.12.2026: Bare kommuner med kystlinje eller som grenser til saltvann er med, både i rapporteringen og i oversikten.
- 01.12.2026: Egen fangsthistorikk er det mest interessante for fiskeren. Det krever innlogging.
- 03.12.2026: Kommune holder som sted. Ikke kartposisjon.
- 03.12.2026: Fiskeren kan rapportere uten innlogging. Konto tilbys både før og etter innsending, for å se historikken. Rapporten fiskeren nettopp sendte, kommer med i fangstdagboken.
- 03.12.2026: Flere fisk kan sendes i samme innsending, men hver fisk registreres for seg.
- 03.12.2026: Hver fisk rapporteres for seg med obligatorisk vekt. Unntak: flere pukkellaks kan rapporteres samlet med samlet vekt.
- 03.12.2026: Redskap er agntype (flue, organisk agn, sluk/wobbler) pluss «Annet», som dekker håndsnøre.
- 03.12.2026: Oppdrett, bilde og kommentar er valgfrie felt. Dato er påkrevd.
- 04.12.2026: Den offentlige oversikten har ingen visning per uke. Fangst vises bare totalt og per fylke. Områdefilteret (Norge, fylke, kommune) beholdes.
- 06.12.2026: Visningen per fylke har kolonnene Laks < 3 kg, Laks 3–6,9 kg, Laks ≥ 7 kg, Sjøørret, Sjørøye, Regnbueørret og Pukkellaks, i antall eller vekt. Antall rapporter og samlet antall fisk vises ikke der. Regnbueørret kan rapporteres fra 06.12.2026.
- 06.12.2026: Oversikten har tre nivåer med egne sider: Norge, fylke og kystkommune. Fylkesnavnene i visningen per fylke lenker til fylkessiden. Fylkessiden har visningene «Totalt» (valgt når siden åpnes) og «Kommune», med samme kolonner som visningen per fylke. Kommuner uten rapporter vises med tomme felt. Kommunesiden viser bare «Totalt». I sjø tilsvarer kystkommune elv/vassdrag i elvedesignet. Fylkessiden har ikke flisen for sesongrapportering. Prototypen viser statiske kartbilder fra brukeren i toppfeltet: Norge, Nordland som eksempel for alle fylker og Bodø som eksempel for alle kommuner. Andre områder er merket som eksempel. Kildeangivelsen «Kartverket, Geovekst og Kommuner - Geodata AS» vises under kartet. Kartløsning, kartdata og lisens for produksjon er ikke avklart.
- 06.12.2026: Forsiden er endret. Tidligere var oversikten over fangsttall forsiden før innlogging. Nå er forsiden en oppgaveside der primærhandlingen er å rapportere fangst, med valgene «Logg inn og rapporter» og «Rapporter uten å logge inn» og en lenke til fangsttallene. Fangsttallene har egen side. «Rapporter fangst» og en meny (Forside, Fangsttall, Min fangstdagbok, Logg inn/Logg ut) finnes i topplinjen på alle sider.
- 06.12.2026: Fangstdagboken har overskrift med brukernavn, inneværende sesong valgt som standard, de samme nøkkeltallene og samme diagram (antall/vekt) som Norgessiden, beregnet fra brukerens egne rapporter, og ingen egen rapporteringsknapp (den ligger i topplinjen). Rapporten kan ha ett valgfritt bilde per fisk, også for hver fisk i samlet registrert pukkellaks (vekten er fortsatt samlet). Lagring og personvern for bilder i produksjon er ikke avklart.
- 06.12.2026: Rapporteringen fyller hele skjermen uten ordinært topp- og bunnfelt og bruker loddrett `MdStepper` med stegene Tur og Fangst. «Se over» er en egen gjennomgang uten stegnummer. Statusmerket «Mangler» er fjernet.
- 06.12.2026: «Rapporter fangst» (forsiden og topplinjen) går rett til rapportskjemaet, også uten innlogging. Den egne valgsiden mellom innlogging og rapportering uten innlogging er fjernet. Innlogging er fortsatt mulig i skjemaet og etter innsending.
- 06.12.2026: Artslisten (laks, sjøørret, sjørøye, regnbueørret og pukkellaks) er faglig bekreftet. Merknaden om foreløpig artsliste er fjernet fra grensesnittet. Forsiden har fått trekkspill med «Hva skal rapporteres?», «Hvorfor skal jeg rapportere fangsten?» og «Hvem tar imot informasjonen?».
- 06.12.2026: Regnbueørret er lagt til som rapporterbar art (artslisten er fortsatt foreløpig). Lengde i cm er et valgfritt felt etter vekt, bare for enkeltfisk og ikke for samlet pukkellaks.
- 06.12.2026 (brukerens beslutning for prototypen): Pukkellaks og regnbueørret skal alltid avlives. Skjemaet spør ikke om avlivet/gjenutsatt for dem, og fangsten telles som avlivet. Status vises ikke for disse artene på fangstkortene.
- 06.12.2026: Brukeren kan endre og slette en registrert rapport, både fra fangstdagboken og fra kvitteringen uten innlogging. Sletting gjøres fra redigeringsmodus og krever bekreftelse. I prototypen gjelder endringene bare nettleserfanen. Hvordan endring og sletting skal fungere etter innsending i produksjon (frister, historikk, sporbarhet og om innsendte tall kan endres), er ikke avklart.
- 03.12.2026: Løsningen spør ikke om nullfangst eller fisketid.
- 03.12.2026: Fangst i 100-metersonen rapporteres som sjøfangst.
- 03.12.2026: Kommunetall vises offentlig når kommunen har flere enn 4 rapporter. Ikke bekreftet av personvernombudet.
- 03.12.2026: Fiskeren skal ikke kontaktes. Forskning og VRL laster ned tall fra den offentlige oversikten.

## Mål for MVP

1. **Overta driften fra Inatur uten brudd.** Fiskerne kan rapportere hele tiden, og historiske data blir med.
2. **Teste hovedhypotesen:** lavere terskel og noe igjen for innsatsen gir flere og bedre rapporter.

## Innhold per lag

### Rapportering

1. Som fisker vil jeg kunne rapportere uten å logge inn, slik at jeg kan melde fangsten med en gang.
2. Som fisker vil jeg rapportere fangsten raskt og enkelt. Hver fisk registreres for seg med art, vekt og avlivet/gjenutsatt. Flere pukkellaks kan registreres samlet med antall og samlet vekt. Rapporten har dato, kommune (bare kystkommuner), båt eller land og redskap. Oppdrett, bilde og kommentar er valgfrie.
   - Flere fisk kan sendes i samme innsending.
3. ~~Som fisker vil jeg kunne melde «ingen fangst» med ett trykk.~~ Tatt ut 03.12.2026: fag har ikke bruk for nullfangst.

### Innsyn

4. Som fisker vil jeg logge inn og se min egen fangsthistorikk, slik at jeg har en fangstdagbok som gjør det verdt å rapportere.
   - Innlogging er valgfri. Den tilbys før innsending, etter innsending («opprett konto for å se din fangstdagbok») og fra forsiden.
   - Historikken viser egne fisk, med enkle summer per år, art og kommune.
   - Oppretter fiskeren konto rett etter innsending, kommer den rapporten med i fangstdagboken. Eldre rapporter sendt uten innlogging kommer ikke med.
5. Som fisker vil jeg se hvor mye som er fanget i kommunen hittil i år etter at jeg har sendt inn.
6. Som fisker, innbygger eller forvalter vil jeg se fangsten for hele landet, per fylke og per kystkommune, slik at alle har samme oversikt uten å be om tall.
   - Offentlig, uten innlogging.
   - Nøkkeltall øverst (vekt per art, samlet antall fisk, antall rapporter).
   - Egne sider for Norge, fylke og kystkommune. Fylke velges i filteret eller i tabellen; kommune velges i fylkessidens kommunetabell (06.12.2026).
   - Filter: fylke, år, art, avlivet/gjenutsatt, antall eller vekt.
   - Fangst per art fordelt på avlivet og gjenutsatt, totalt, per fylke (Norgessiden) og per kommune (fylkessiden). Ingen visning per uke (04.12.2026).
   - Nedlasting av utvalget.

### Forvaltning

7. Som Miljødirektoratet vil jeg at rapporten valideres ved innsending (påkrevde felt, rimelige vekter per art, gyldig kystkommune), slik at jeg slipper å rydde i dataene.
8. Som Miljødirektoratet vil jeg se de enkelte rapportene med filter og detaljer, slik at jeg kan sjekke og følge opp enkeltrapporter. Bare for forvaltningen.
9. Som Miljødirektoratet vil jeg ha historiske data fra Inatur i ny løsning, slik at tidsserien ikke brytes.

Inspirasjon: innsynssiden i Fangstrapport for elvefiske (04-inspirasjon-fangstrapp-innsyn-1.png og -2.jpg).

**Gjenbruk:** Kommunetallene etter innsending (historie 5) og den offentlige oversikten (historie 6) bygger på samme sammenstilling av data. Forvaltningen bruker den samme oversikten. Fangsthistorikken (historie 4) er den samme sammenstillingen filtrert på én fisker.

**Forskjeller fra elv:**
- Område er fylke og kystkommune, ikke vassdrag.
- Stangfiske i sjø er åpent hele året, så årstallene må dekke hele kalenderåret, ikke bare en sesong.
- Vekt registreres per fisk, så vektklassene for laks (under 3 kg, 3 til 6,9 kg, 7 kg og over) kan beregnes.
- I tillegg kommer båt/land og redskap.

**Forsiktighet ved offentlig oversikt:**
- Volumet er lavt (190 rapporter i år). På kommunenivå blir mange tall null eller svært små. Oversikten må vise antall rapporter ved siden av fangsten, og si tydelig at tallene bare viser det som er rapportert. Ellers leses lav rapportering som lav fangst.
- Små tall per kommune kan identifisere enkeltfiskere. Kommuner med 4 eller færre rapporter skjules eller slås sammen med fylket (fag 03.12.2026). Terskelen er ikke bekreftet av personvernombudet.
- Enkeltrapporter er personopplysninger og skal bare være tilgjengelige for forvaltningen.
- Den offentlige oversikten er Miljødirektoratets egen. Publisering i SSBs offisielle statistikk skjer først når tallene er gode nok.

## Sporbarhet til prinsippene

| Historie | Gi noe tilbake | Spare tid for forvaltningen |
|---|---|---|
| 1 Uten innlogging | Lavere terskel | |
| 2 Rask rapport | Mindre arbeid for fiskeren | Komplette rapporter med påkrevd dato og vekt |
| 3 Ingen fangst | Tatt ut | Tatt ut |
| 4 Egen fangsthistorikk | Ja, viktigst for fiskeren | Innloggede fiskere gir koblede rapporter |
| 5 Tall for kommunen | Ja | |
| 6 Offentlig oversikt | Ja, fiskeren ser fangsten i landet | Ja, ingen forespørsler om tall |
| 7 Validering | | Ja |
| 8 Enkeltrapporter | | Ja, oppfølging uten mellomledd |
| 9 Historiske data | | Ja |

## Utenfor MVP (målbilde)

| Lag | Utsatt |
|---|---|
| Innsyn | Regler og kart over hvor det er lov å fiske |
| Rapportering | Påminnelser, kart for fangststed, nullfangst, egen håndtering av 100-metersonen |
| Forvaltning | Retting av rapporter, API, publisering til SSB, felles portal |

## Måling

- Antall rapporter per sesong
- Andel rapporter fra innloggede fiskere
- Tid fra fangst til rapport
- Andel påbegynte rapporter som sendes inn

Sammenlignet med eksporten fra Inatur gir dette grunnlaget for å avgjøre når tallene er «gode nok» for SSB.

## Avhengigheter

| Spørsmål | Hvem | Påvirker |
|---|---|---|
| 24 og 25: uttak av data og når Inatur slutter | Fag | Historie 9 og tidsplan |
| 6: bekrefte terskelen på flere enn 4 rapporter per kommune | Personvernombud | Historie 6 |
| Hvilken innloggingsløsning (ID-porten via felleskomponent, MinSide Adgang eller annet) | Løsningsarkitekt | Historie 4 |
| Kan historikk fra Inatur-kontoer (e-post og mobil) kobles til ny innlogging? | Løsningsarkitekt | Historie 4 og 9 |
| Autoritativ liste over kystkommuner, og håndtering av kommunenummer som har endret seg | Fag og arkitekt | Historie 2, 6, 7 og 9 |

## Risiko

- Personvern ved små tall i en offentlig oversikt. Krever terskel for visning per kommune.
- Innloggingen kan bli et nytt hinder hvis den oppleves som tung. Rapportering må fortsatt fungere uten.
- Sluttrapporten plasserer Stangfiske i sjø som fjerde steg etter ny FangstRapp. Slutter Inatur å drifte før det, må MVP komme tidligere enn planlagt.
