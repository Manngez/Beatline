# Beatlines låtkatalog

Den aktiva katalogen är musicLibrary.json. Varje rad innehåller titel, artist, år, mellanslagsseparerade taggar och uppskattad svårighetsgrad från 1 till 4. Filerna catalog.ts, catalogRap.ts och catalogSwedish.ts är äldre underlag. Lägg till nya rader sist för att behålla nuvarande kort-ID:n.

Samma låt kan förekomma i flera urval. Filter inom en grupp fungerar som ELLER. Grupperna kombineras med OCH. En tom grupp begränsar inte urvalet. Antalet vid ett alternativ tar hänsyn till övriga grupper. Ett kort krävs per spelare plus minst ett kort att gissa på.

## Underlag

- Tidigare Beatline-katalog och manuella tillägg.
- [FiveThirtyEight, Classic Rock](https://github.com/fivethirtyeight/data/tree/master/classic-rock) för uppgifter om rocklåtar.
- [TidyTuesday, Spotify Songs](https://github.com/rfordatascience/tidytuesday/tree/master/data/2020/2020-01-21) för artist, titel, utgåva, spellistegenre och popularitet.
- [TidyTuesday, Eurovision](https://github.com/rfordatascience/tidytuesday/tree/master/data/2022/2022-05-17) för tävlingsbidrag.
- [Most Streamed Spotify Songs 2024](https://github.com/datatechworld/Most-Streamed-Spotify-Songs-2024) för nyare inspelningar.
- [SVT, Melodifestivalen 2026](https://www.svt.se/kultur/melodifestivalen-2026?inlagg=84d70f8889cb8a36914696821b3aadc8) för finalbidrag.

Årtalet avser i första hand artistens utgåva. Albumår, singelår och tävlingsår kan skilja sig. Svårighet uppskattas från bland annat popularitet, listplaceringar och manuella bedömningar. Teman och genrer är ungefärliga spelurval. Föräldrar mot barn blandar välkända låtar från olika generationer och är inget filter för explicit språk. Ljud ingår inte i katalogen.

Kör npm test och npm run build efter ändringar.
