# Beatline

Ett webbaserat musikspel byggt med React, TypeScript, Vite och Tailwind CSS.

## Lokal körning

```bash
npm install
npm run dev
```

## Publicering

Projektet publiceras automatiskt till GitHub Pages från grenen `main` via GitHub Actions.

## Spellägen

- [Dagens fem](https://manngez.github.io/Beatline/#dagens) är ett textbaserat musikquiz med fem låtar från olika årtionden. Alla får samma omgång under ett svenskt kalenderdygn. Varje låt ger högst 100 poäng med 10 poängs avdrag per år fel. Lägsta poäng är noll.
- Delningslänken innehåller datum och poäng. Gamla utmaningar och träning påverkar inte dagsstatistiken. Resultaten sparas i webbläsaren.
- Under **Mixar** kan du spara egna kombinationer av filter på enheten. De fungerar både lokalt och när du skapar ett rum. Nyligen dragna låtar placeras sist när korten blandas.
- När ett ljudklipp saknas kan du visa artist och titel och spela vidare.

## Tester

Kör `npm test`, `npx tsc --noEmit` och `npm run build`. För en manuell kontroll av utmaningar, öppna en delad länk i en annan webbläsarprofil och jämför låtordningen. Kontrollera även att en revansch behåller spelare och filter.
