# Beatlines låtkatalog

Den aktiva katalogen i `musicLibrary.json` innehåller 444 låtar. Varje kort har fyra fält.

| Fält | Innehåll |
| --- | --- |
| card | Kortnummer i listan. Behåll numret om en titel eller ett år rättas. |
| title | Låtens titel |
| artist | Artist eller grupp, inklusive angivna gästartister |
| year | Årtalet för den aktuella artistens version |

Kort 1–308 kommer från den första listan. Kort 309 är [Cheek to Cheek av Sahara Hotnights](https://music.apple.com/us/song/1073986323) från 2007. Länkar, videotitlar, kontrollsummor och ljud ingår inte i katalogen. Spelkorten använder `card-` följt av kortnumret. Låtar med samma titel och olika artister har egna kort.

## Spotify

I `spotifyTracks.json` finns ett spår-id per kombination av artist och titel. Använd exakt samma stavning som i låtkatalogen och skilj fälten med ` – `. När en låt läggs till eller ändras, kontrollera artist och version och kopiera de 22 tecknen efter `/track/` i delningslänken. Utelämna frågetecknet och allt som följer.

Knappar, kopierade länkar och QR-koder använder samma spår. Om en spelledare har en äldre version av spelet och får en okänd låt från värden visas en sökning som reserv.

## Årtal och namn

Stavning, artistuppgifter och årtal har jämförts med utgivningsuppgifter. Utgångspunkten är den tidigaste kända utgåvan av artistens version på singel, album eller soundtrack. Årtalet kan därför skilja sig från genombrottsåret och årtalet på en nyutgåva.

- För *Heaven* gäller soundtracket från 1983. För *Faith* gäller 1987.
- För *Guajira Guantanamera* har listans år 1929 behållits. Uppgifterna om när sången först framfördes och spelades in går isär.
- För *La donna è mobile* gäller [Carusos inspelning från 1908 hos Library of Congress](https://www.loc.gov/item/jukebox-126158/).
- Underlaget för enskilda rättningar omfattar även metadata i Spotify, originalalbum och diskografier. Vid osäkerhet om versionen behöver en rättning knytas till ett specifikt kortnummer.

## Urval

Snabbstart använder 298 låtar från **Välkända hits**. I **På en enhet** och **Med mobiler** kan alla 444 kort dras. **Rensa** återställer hela urvalet. Svårighet och genrer är uppskattningar. **Före 1960** samlar de tidigaste årtiondena.

I `songTags.ts` finns kortnummer för teman och nivåer. I `songs.ts` kombineras de till låtlistor och filter. Val i samma grupp breddar urvalet. Val i olika grupper begränsar det. Samma kort räknas bara en gång även om det ingår i flera listor.

## Versionsbyte

Tidigare musikmatcher innehåller sina egna kortlekar och återupptas därför inte efter bytet. Historiska spel berörs inte. Dagens fem använder ett nytt urval och ett eget versionsnummer för delning och sparade gissningar. Tidigare resultat kan räknas i statistiken. Äldre utmaningslänkar öppnar samma datum utan att jämföra poäng från olika låtar.

Efter ändringar kör du `npm test`, `npx tsc --noEmit` och `npm run build`.

För kort 320 och 322 används utgivningsåren för Thriller (1982) respektive singeln Rolling in the Deep (2010). Kort 321 avser nyinspelningen av Take On Me från 1985. Kort 315 behåller listans år 1947 eftersom uppgifterna om första utgåvan varierar.

Kort 437 avser Sten Carlbergs melodi Sommar, sommar, sommar från 1952. Spotify-länken går till en senare tolkning med Göteborg Wind Orchestra och Jerker Johansson. Kort 440 avser Mats Paulsons Visa vid vindens ängar från 1966.
