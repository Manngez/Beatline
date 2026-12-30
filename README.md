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

- [Dagens fem](https://manngez.github.io/Beatline/#dagens) är ett musikquiz med fem låtar från olika årtionden. Alla får samma omgång under ett svenskt kalenderdygn. Varje låt ger högst 100 poäng med 10 poängs avdrag per år fel. Lägsta poäng är noll.
- I **Dagens fem** och **Egen mix** kan du välja **Spela här** och sedan en ljudfil eller din musikmapp. Beatline matchar exempelvis `Artist/Album/03 Titel.m4a` från iTunes och `Artist – Titel.mp3`. Vid osäkra träffar kan du välja en enskild fil för den aktuella låten. Tryck på skivan för att spela eller pausa. Valda filer stannar i fliken tills du kopplar från dem, laddar om eller stänger fliken.
- Delningslänken innehåller datum och poäng. Gamla utmaningar och träning påverkar inte dagsstatistiken. Resultaten sparas i webbläsaren.
- Under **Mixar** kan du spara egna kombinationer av filter på enheten. De fungerar både lokalt och när du skapar ett rum. Nyligen dragna låtar placeras sist när korten blandas.
- När ett ljudklipp saknas kan du visa artist och titel och spela vidare.

## Spela med mobiler

Spelledaren öppnar **Med mobiler**, väljer en rumskod och håller lobbyn öppen. Gästerna skriver in samma kod, väljer **Gå med** och trycker på **Jag är redo**. Vid avbrott kan en spelare återansluta från samma webbläsare.

PeerJS förmedlar kontakten mellan enheterna. Om WebRTC dröjer mer än 3,5 sekunder försöker spelet även nå motparten via en tillfällig WebSocket-kanal på [itty.ws](https://ittysockets.com/). Det kräver en uppdaterad version på båda enheterna. Varje försök använder en ny slumpmässig kanal och en separat AES-GCM-nyckel som delas via PeerJS. Reservtjänsten får krypterade meddelanden och anslutningsuppgifter som IP-adress. Använd smeknamn och dela bara rumskoden med deltagarna.

Gästen väntar på både spelarlistan med sin egen plats och spelets aktuella läge. Utan svar avbryts försöket efter 11 sekunder och upprepas en gång. Därefter kan man välja **Återanslut** eller **Ändra rumskod**.

## Tester

Kör `npm test`, `npx tsc --noEmit` och `npm run build`. För en manuell kontroll av utmaningar, öppna en delad länk i en annan webbläsarprofil och jämför låtordningen. Kontrollera även att en revansch behåller spelare och filter.
