# Stangfiske i sjø

Stangfiske i sjø er et prosjekt for å utforske en digital løsning for stangfiske i sjø.

## Status

Prosjektet er i en tidlig konseptfase. En første mobil-først klikkbar prototype ligger i [src/](src/). Den bruker kun syntetiske data, har ingen ekte innlogging eller backend, og sender ingenting til Miljødirektoratet. Rammeverk, byggeverktøy og øvrige løsninger er ikke avklart.

Se [prototypebeskrivelsen](docs/prototype.md) for hva prototypen dekker og hvilke spørsmål som fortsatt er åpne.

## Kjør prototypen

Prototypen bygges med et lite Node-skript uten ekstra avhengigheter (krever Node 20 eller nyere):

```bash
npm ci
node scripts/serve.mjs
```

Åpne <http://localhost:5173>. Serveren bygger på nytt ved endringer i `src/`. For bare å bygge til `dist/`: `node scripts/build.mjs`.

Oppdagelsesdokumentasjonen ligger i [docs/discovery/](docs/discovery/). Den beskriver forslag og åpne spørsmål; den er ikke i seg selv en avklaring av faglige, arkitektoniske eller personvernmessige forhold.

Se [prosjektreferanser](docs/discovery/05-referanser.md) for designreferanser og tidligere prototyper.

## Pakker

Prosjektet har et minimalt npm-oppsett med Miljødirektoratets offisielle React- og CSS-pakker, samt React og React DOM. Installer avhengighetene fra låsefilen med:

```bash
npm ci
```

I en fremtidig React-applikasjon kan komponenter og tilhørende CSS importeres som beskrevet i [komponentbibliotekets dokumentasjon](https://github.com/miljodir/md-components):

```javascript
import { MdButton } from '@miljodirektoratet/md-react';
import '@miljodirektoratet/md-css';
```

Komponentbibliotekets dokumentasjon har egne begrensninger for bruk og videreformidling av skrifttyper. Gjeldende lisensvilkår må avklares før skrifttypene tas i bruk eller distribueres.

## Rammer

- Bruk kun verifiserte offisielle React-komponenter og designsystem fra Miljødirektoratet.
- Bruk kun syntetiske testdata.
- Faglige spørsmål, arkitektur og personvern må avklares før løsninger besluttes.
