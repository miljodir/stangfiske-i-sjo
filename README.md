# Stangfiske i sjø

Stangfiske i sjø er et prosjekt for å utforske en digital løsning for stangfiske i sjø.

## Status

Prosjektet er i en tidlig konseptfase. Implementering av en prototype er ikke startet, og rammeverk og øvrige løsninger er ikke avklart.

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
