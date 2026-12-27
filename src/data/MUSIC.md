# Beatlines låtkatalog

Den aktiva katalogen är musicLibrary.json. Varje rad innehåller titel, artist, år, mellanslagsseparerade taggar och uppskattad svårighetsgrad från 1 till 4. Filerna catalog.ts, catalogRap.ts och catalogSwedish.ts är äldre underlag. Lägg till nya rader sist för att behålla nuvarande kort-ID:n.

Samma låt kan förekomma i flera urval. Filter inom en grupp fungerar som ELLER. Grupperna kombineras med OCH. En tom grupp begränsar inte urvalet. Antalet vid ett alternativ tar hänsyn till övriga grupper. Ett kort krävs per spelare plus minst ett kort att gissa på.

## Välkända hits

Knappen Välkända hits begränsar urvalet till 400 handplockade låtar från 1950-talet till 2020-talet. Hundra av dem ingår i Svenska favoriter. Urvalet bygger på igenkänning i en svensk publik med blandade åldrar. Det omfattar bland annat radiohits, allsång, schlager och rockklassiker. Vilka låtar man känner igen är individuellt.

Taggen `hit` har en egen filtergrupp, `selection`, och kan kombineras med alla andra filter. Den sparas med mixen. Både enskilt spel och rum använder samma urval. Urvalet ligger direkt i Beatlines katalog och kräver ingen inloggning hos Spotify.

Årtalen i urvalet har justerats för [The House of the Rising Sun](https://www.grammy.com/news/the-making-of-the-animals-the-house-of-the-rising-sun/), [Mr. Brightside](https://www.officialcharts.com/songs/killers-mr-brightside/) och [Goliat på albumet Colors](https://www.swedishcharts.com/showitem.asp?cat=a&interpret=Laleh&titel=Colors).

## Låtlistor

I **Nya listor** finns Hitparaden (184), Efterfest (169), Smygfavoriter (170), Rockscenen (181), Bingomix (135) och Mellofest (103). Varje val använder kort ur Beatlines katalog. Urvalen bygger på gemensamma artister och låttitlar i sex svenska och nordiska Spotifylistor och Beatline. Låtar utan säker motsvarighet i katalogen ingår inte. Korten behåller sina årtal även när en senare utgåva finns på Spotify.

**Välj alla sex** ger 922 unika kort innan andra filter används. Samma kort kan ingå i flera listor. Spelet filtrerar varje kort en gång och blandar sedan resultatet. När du avmarkerar de sex ligger dina val under **Originalmixar** kvar.

Radiofavoriter, Svensk allsång, Dansgolvet och Rockklassiker har 100 låtar var. Alla 400 är valda ur Beatlines befintliga katalog. Varje låt ingår i högst en av de fyra listorna. Taggarna `radiohits`, `allsang`, `dancefloor` och `rockhits` tillhör gruppen `collection`.

Välj flera listor för att blanda dem. Välkända hits och andra filter begränsar sedan urvalet. Om du till exempel väljer Svensk allsång och Välkända hits får du de låtar som finns i båda urvalen.

## Underlag

- Tidigare Beatline-katalog och manuella tillägg.
- [FiveThirtyEight, Classic Rock](https://github.com/fivethirtyeight/data/tree/master/classic-rock) för uppgifter om rocklåtar.
- [TidyTuesday, Spotify Songs](https://github.com/rfordatascience/tidytuesday/tree/master/data/2020/2020-01-21) för artist, titel, utgåva, spellistegenre och popularitet.
- [TidyTuesday, Eurovision](https://github.com/rfordatascience/tidytuesday/tree/master/data/2022/2022-05-17) för tävlingsbidrag.
- [Most Streamed Spotify Songs 2024](https://github.com/datatechworld/Most-Streamed-Spotify-Songs-2024) för nyare inspelningar.
- [SVT, Melodifestivalen 2026](https://www.svt.se/kultur/melodifestivalen-2026?inlagg=84d70f8889cb8a36914696821b3aadc8) för finalbidrag.

Årtalet avser i första hand artistens utgåva. Albumår, singelår och tävlingsår kan skilja sig. Svårighet uppskattas från bland annat popularitet, listplaceringar och manuella bedömningar. Teman och genrer är ungefärliga spelurval. Föräldrar mot barn blandar välkända låtar från olika generationer och är inget filter för explicit språk. Ljud ingår inte i katalogen.

Kör npm test och npm run build efter ändringar.

## Utökning av mindre kategorier

Nya poster ligger efter den ursprungliga katalogen. Tidigare kort har fått kompletterande taggar och vissa felaktiga årtal och förkortade titlar har rättats. Testerna kontrollerar minst 100 träffar per enskilt filter. Kombinerade val kan ge färre träffar.

Underlaget omfattar även följande diskografier och referenslistor.

- [Vikingarna](https://sv.wikipedia.org/wiki/Vikingarna_(musikgrupp)), [Sven-Ingvars](https://sv.wikipedia.org/wiki/Sven-Ingvars), [Lasse Stefanz](https://sv.wikipedia.org/wiki/Lasse_Stefanz)
- [Hooja](https://en.wikipedia.org/wiki/Hooja), [Bolaget](https://sv.wikipedia.org/wiki/Bolaget_(musikgrupp)), [Elov & Beny](https://sv.wikipedia.org/wiki/Elov_%26_Beny), [Rasmus Gozzi](https://sv.wikipedia.org/wiki/Rasmus_Gozzi)
- [Sahara Hotnights](https://sv.wikipedia.org/wiki/Sahara_Hotnights), [Lisa Miskovsky](https://sv.wikipedia.org/wiki/Lisa_Miskovsky), [Annika Norlin](https://sv.wikipedia.org/wiki/Annika_Norlin), [Bo Kaspers Orkester](https://sv.wikipedia.org/wiki/Bo_Kaspers_Orkester)
- [Hov1](https://sv.wikipedia.org/wiki/Hov1), [Timbuktu](https://sv.wikipedia.org/wiki/Timbuktu_(artist))
- [Reggae](https://jamaicans.com/the-top-200-reggae-songs-from-1962-2022/), [Disco](https://irp-cdn.multiscreensite.com/85856bcd/files/uploaded/top%20100%20disco%20songs.pdf), [Afterski](https://www.akaskidor.se/artiklar/artiklar/nyheter/20090223/varldens-basta-afterskilatar/)

Årtal avser ibland singelåret eller året på Svensktoppen. One-hit wonders är en blandning av olika marknader och artister som förknippas starkt med en särskild låt. Alla inspelningar har inte provspelats.

## Stickprov för Dagens fem

Sju kort har fått korrigerade uppgifter eller bytts ut på samma position i katalogen. Underlaget för Miriam Bryant är [Swedish Charts](https://swedishcharts.com/artist/miriam-bryant-191407), [Bad Taste Empire](https://www.badtasteempire.com/artists/miriam-bryant-2/) och singeluppgifter för [Under någon ny](https://music.apple.com/us/album/under-n%C3%A5gon-ny-single/1659907321) och [Gråter om du vill](https://music.apple.com/us/album/gr%C3%A5ter-om-du-vill-single/1600947975). Artistuppgiften för [Den glider in](https://music.apple.com/us/album/den-glider-in-single/761230639) omfattar även Tre Kronor.
