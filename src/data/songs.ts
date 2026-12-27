import type { Song, SongCategory } from "../types";
import library from "./musicLibrary.json";

type Group = {key:string; label:string; options:Record<string,string>};

// Keep this independent of genre, theme and difficulty so hits always narrow a mix.
export const hitGroup = { key: "selection", label: "Urval", options: { hit: "Välkända hits" } };
// Both shelves belong to the same group so a mix can use songs from either.
export const featuredLists = {
  hitparad: "Hitparaden", afterparty: "Efterfest", secretpop: "Smygfavoriter",
  rockstage: "Rockscenen", bingomix: "Bingomix", mellofest: "Mellofest",
};
export const originalLists = {
  radiohits: "Radiofavoriter", allsang: "Svensk allsång", dancefloor: "Dansgolvet", rockhits: "Rockklassiker",
};
export const filterGroups: Group[] = [
  { key:"collection", label:"Låtlistor", options:{ ...featuredLists, ...originalLists } },
  { key:"genre", label:"Genre", options:{
    pop:"Pop", rock:"Rock", metal:"Hårdrock & metal", rap:"Hiphop & rap",
    country:"Country", dans:"Dansband", disco:"Disco & funk", edm:"EDM & house",
    reggae:"Reggae", soul:"R&B & soul", punk:"Punk & grunge", indie:"Indie & alternativt"
  }},
  { key:"decade", label:"Årtionde", options:Object.fromEntries(
    Array.from({length:8},(_,i)=>[String(1950+i*10), (1950+i*10)+"-talet"])) },
  { key:"sweden", label:"Svenska favoriter", options:{
    sw:"Alla svenska", classic:"Svenska klassiker", swrock:"Svensk rock", swrap:"Svensk hiphop",
    mello:"Melodifestivalen", summer:"Sommarplågor", epa:"EPA-dunk", swpop:"Svensk pop", north:"Norrlandshits"
  }},
  { key:"theme", label:"Fest & special", options:{
    one:"One-hit wonders", esc:"Eurovision", film:"Film & TV", disney:"Disney",
    sing:"Karaoke", party:"Förfest", ski:"After ski", arena:"Hockey & arena", ballad:"Powerballader",
    viral:"TikTok-hits", christmas:"Julmusik", guilty:"Guilty pleasures", family:"Föräldrar mot barn",
    intro:"Introlåtar", cover:"Covers & original"
  }},
  { key:"difficulty", label:"Svårighetsgrad", options:{
    level1:"Enkel",level2:"Normal",level3:"Svår",level4:"Expert"
  }}
];
export const groups: Group[] = [hitGroup, ...filterGroups];

export type Filters = Record<string,string[]>;
const tags = new Map<string,Set<string>>();
export const ALL_SONGS: Song[] = library.map((row,i) => {
  const [title,artist,year,labels,level] = row as [string,string,number,string,number];
  const id = "lib-"+i;
  const decade = Math.floor(year/10)*10;
  const keys = new Set([...labels.split(" "),String(decade),"level"+level]);
  tags.set(id,keys);
  return {id,title,artist,year,decade:decade+"s",
    category:keys.has("sw") ? "swedish" : keys.has("rock") ? "rock" : keys.has("rap") ? "rap" : "pop"};
});

export const SONGS_BY_CATEGORY = {
  pop: ALL_SONGS.filter(s=>tags.get(s.id)!.has("pop")),
  rock: ALL_SONGS.filter(s=>tags.get(s.id)!.has("rock")),
  rap: ALL_SONGS.filter(s=>tags.get(s.id)!.has("rap")),
  swedish: ALL_SONGS.filter(s=>tags.get(s.id)!.has("sw"))
};

export function getSongsForCategory(category:SongCategory, filters:Filters = {}):Song[] {
  const source = category === "mixed" ? ALL_SONGS : SONGS_BY_CATEGORY[category];
  const active = Object.values(filters).filter(keys=>keys.length);
  if (!active.length) return source;
  return source.filter(song=>active.every(keys=>keys.some(key=>tags.get(song.id)!.has(key))));
}

export function optionCounts(filters:Filters, group:string) {
  const counts:Record<string,number> = {};
  for (const song of getSongsForCategory("mixed",{...filters,[group]:[]})) {
    for (const key of tags.get(song.id)!) counts[key]=(counts[key]??0)+1;
  }
  return counts;
}
export function getCategoryCounts():Record<SongCategory,number> {
  const {pop,rock,rap,swedish}=SONGS_BY_CATEGORY;
  return {mixed:ALL_SONGS.length,pop:pop.length,rock:rock.length,rap:rap.length,swedish:swedish.length};
}
export function shuffleDeck(songs: Song[]): Song[] {
  const deck = [...songs];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
