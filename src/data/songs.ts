import type { Song, SongCategory } from "../types";
import library from "./musicLibrary.json";
import { songTags } from "./songTags";

type Group = {key:string; label:string; options:Record<string,string>};
export type Filters = Record<string,string[]>;

export const hitGroup = { key: "selection", label: "Urval", options: { hit: "Välkända hits" } };
export const featuredLists = {
  hitparad: "Hitparaden", afterparty: "Efterfest", secretpop: "Smygfavoriter",
  rockstage: "Rockscenen", bingomix: "Bingomix", classics: "Klassiker",
};
export const originalLists = {
  radiohits: "Radiofavoriter", swedishhits: "Svenska hits", dancefloor: "Dansgolvet", rockhits: "Rockklassiker",
};
export const filterGroups: Group[] = [
  { key:"collection", label:"Låtlistor", options:{ ...featuredLists, ...originalLists } },
  { key:"genre", label:"Genre", options:{
    pop:"Pop", rock:"Rock", metal:"Hårdrock & metal", rap:"Hiphop & rap",
    country:"Country", disco:"Disco & funk", edm:"EDM & house",
    reggae:"Reggae & dancehall", soul:"R&B & soul", indie:"Indie & alternativt", oldies:"Före 1970"
  }},
  { key:"decade", label:"Årtionde", options:{
    early: "Före 1960",
    ...Object.fromEntries(Array.from({length:7},(_,i)=>[String(1960+i*10), (1960+i*10)+"-talet"]))
  }},
  { key:"theme", label:"Fest & special", options:{
    sw:"Svenska artister", film:"Film & TV", sing:"Karaoke", party:"Förfest",
    arena:"Hockey & arena", ballad:"Ballader", guilty:"Guilty pleasures", family:"Föräldrar mot barn"
  }},
  { key:"difficulty", label:"Svårighetsgrad", options:{
    level1:"Enkel",level2:"Normal",level3:"Svår"
  }}
];
export const groups: Group[] = [hitGroup, ...filterGroups];

const tags = new Map<string, Set<string>>();
export const ALL_SONGS: Song[] = library.map(({card, title, artist, year}) => {
  const id = "card-" + card;
  const decade = Math.floor(year/10)*10;
  const keys = new Set(Object.keys(songTags).filter(key => songTags[key].includes(card)));
  keys.add(year < 1960 ? "early" : String(decade));
  if (!keys.has("level3")) keys.add(keys.has("hit") ? "level1" : "level2");

  if (keys.has("hit") && keys.has("pop")) keys.add("hitparad");
  if (keys.has("party")) keys.add("afterparty");
  if (keys.has("guilty")) keys.add("secretpop");
  if (keys.has("rock")) keys.add("rockstage");
  if (year < 1980) keys.add("classics");
  if (keys.has("hit") && year >= 1990) keys.add("radiohits");
  if (keys.has("sw")) keys.add("swedishhits");
  if (keys.has("edm") || keys.has("disco")) keys.add("dancefloor");
  if (keys.has("rock") && year < 2000) keys.add("rockhits");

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
