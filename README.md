# Stangfiske i sjø

Stangfiske i sjø er et prosjekt for å utforske en digital løsning for stangfiske i sjø.

## Status

Konseptprototype skrevet i JavaScript. Følger ikke føringen om TypeScript og videreutvikles ikke i denne formen. Videre arbeid bygges på oppsettet i fangstrapport-for-elvefiske.

Prosjektet er i konseptfasen. En klikkbar mobil-først-prototype er merget inn i `main` og kan prøves på <https://miljodir.github.io/stangfiske-i-sjo/>. Den er også tilpasset nettbrett og desktop (se [docs/prototype.md](docs/prototype.md#nettbrett-og-desktop)). Den er ikke en produksjonsløsning:

- Den bruker bare syntetiske data.
- Innloggingen er simulert, og det finnes ingen backend.
- Rapporter sendes ikke inn til Miljødirektoratet.

Prototypen inneholder:

- **Offentlig oversikt** med nøkkeltall, filtre (område, år, art, avlivet/gjenutsatt, antall/vekt), visningene «Totalt» og «Per fylke» og CSV-nedlasting.
- **Fangstrapportering**, enten med simulert innlogging eller uten innlogging. Rapporten kan knyttes til en profil etterpå.
- **Fangstdagbok** med sesongtall og siste fangster.

Detaljer står i [docs/prototype.md](docs/prototype.md).

## Kjør prototypen

Krever Node 20 eller nyere. Prototypen bygges med et lite Node-skript uten ekstra avhengigheter:

```bash
npm ci
node scripts/serve.mjs
```

Åpne <http://localhost:5173>. Serveren bygger på nytt ved endringer i `src/`. For bare å bygge til `dist/`: `node scripts/build.mjs`.

### Åpen prototype

Prototypen er åpent tilgjengelig på GitHub Pages: <https://miljodir.github.io/stangfiske-i-sjo/>. Den bygges og publiseres fra `main` med `.github/workflows/pages.yml`.

Dette er en prototype og ikke en ekte tjeneste. Alle tall og profiler er syntetiske, innloggingen er simulert, og ingen rapporter sendes til Miljødirektoratet.

## Pakker

Prototypen bruker Miljødirektoratets offisielle [`@miljodirektoratet/md-react` og `@miljodirektoratet/md-css`](https://github.com/miljodir/md-components), sammen med React og React DOM. Avhengighetene installeres fra låsefilen med `npm ci`.

Fontene Sofia Pro og Open Sans ligger lokalt i [src/fonts/](src/fonts/), så siden henter ikke fonter fra nettet. Miljødirektoratets lisens for Sofia Pro dekker prototypen og lagring av fontfilene i repoet (bekreftet 04.12.2026). Open Sans har [SIL Open Font License](src/fonts/open-sans/OFL.txt).

## Dokumentasjon

- [docs/discovery/](docs/discovery/) inneholder oppdagelsesdokumentasjonen. Den beskriver forslag og åpne spørsmål og er ikke i seg selv en avklaring av faglige, arkitektoniske eller personvernmessige forhold.
- [Prosjektreferanser](docs/discovery/05-referanser.md) lister designreferanser og tidligere prototyper.

## Åpne avklaringer

- Hvordan små tall skal vises offentlig, og hvilken grense som skal gjelde. Dette er ikke avklart med personvernombudet.
- Autoritativ liste over kystkommuner.
- Innloggingsløsning, backend og byggeverktøy.

Hele listen står i [docs/prototype.md](docs/prototype.md).

## Rammer

- Bruk kun verifiserte offisielle React-komponenter og designsystem fra Miljødirektoratet.
- Bruk kun syntetiske testdata.
- Faglige spørsmål, arkitektur og personvern må avklares før løsninger besluttes.
