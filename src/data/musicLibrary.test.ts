import { describe, expect, it } from "vitest";
import library from "./musicLibrary.json";
import { songTags } from "./songTags";
import { ALL_SONGS, featuredLists, getSongsForCategory, groups, optionCounts, originalLists } from "./songs";

const sorted = (ids: number[]) => [...ids].sort((a,b) => a - b);

describe("Beatline music library", () => {
  it("uses distinct numbered cards and preserves every supplied ID", () => {
    const ids = library.map(s => s.card);
    expect(sorted(ids)).toEqual(Array.from({ length: library.length }, (_, i) => i + 1));
    expect(new Set(library.map(s => [s.artist,s.title].join("|").toLowerCase())).size).toBe(library.length);
    expect(ALL_SONGS).toHaveLength(library.length);
    for (const [i, row] of library.entries()) {
      expect(Object.keys(row).sort()).toEqual(["artist", "card", "title", "year"]);
      expect(row.artist.trim() && row.title.trim()).toBeTruthy();
      expect(Number.isInteger(row.year) && row.year >= 1900 && row.year <= 2026).toBe(true);
      const { card, ...song } = row;
      expect(ALL_SONGS[i]).toMatchObject({ ...song, id: "card-" + card });
    }
  });

  it("keeps the truncated import row, accented names, commas and distinct songs with the same title", () => {
    const song = (card: number) => ALL_SONGS.find(s => s.id === "card-" + card);
    expect(song(30)?.title).toBe("Bad, Bad Leroy Brown");
    expect(song(44)?.artist).toBe("Céline Dion");
    expect(song(308)).toMatchObject({ title: "Firework", artist: "Katy Perry", year: 2010 });
    expect(ALL_SONGS.filter(s => s.title === "Dynamite").map(s => s.artist).sort()).toEqual(["BTS","Taio Cruz"]);
    expect(ALL_SONGS.filter(s => s.title === "Holiday").map(s => s.artist).sort()).toEqual(["Green Day","Madonna"]);
  });

  it("includes Cheek to Cheek once in the Swedish rock selection", () => {
    const songs = getSongsForCategory("mixed", { theme: ["sw"], collection: ["rockstage"], decade: ["2000"] });
    const matches = songs.filter(s => s.title === "Cheek to Cheek" && s.artist === "Sahara Hotnights");
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ id: "card-309", year: 2007 });
  });

  it("keeps all six requested tracks exactly once, including existing cards", () => {
    for (const [title, artist, year] of [
      ["Sabotage", "Beastie Boys", 1994], ["One", "Metallica", 1988],
      ["Karma Chameleon", "Culture Club", 1983], ["Stairway to Heaven", "Led Zeppelin", 1971],
      ["Respect", "Aretha Franklin", 1967], ["In the Ghetto", "Elvis Presley", 1969],
    ]) {
      const songs = ALL_SONGS.filter(s => s.title === title && s.artist === artist);
      expect(songs.map(s => s.year)).toEqual([year]);
    }
  });

  it("includes the twenty requested hits once each, including the nine earlier cards", () => {
    const ids = [90, 74, 119, 41, 44, 46, 167, 253, 149, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324];
    const hits = getSongsForCategory("mixed", { selection: ["hit"] });
    expect(hits.filter(s => ids.includes(Number(s.id.slice(5))))).toHaveLength(20);
    expect(ALL_SONGS).toHaveLength(library.length);
    expect(library.length).toBeGreaterThanOrEqual(324);
  });

  it("keeps all ten party tracks in hits and uses the original recording decades", () => {
    const ids = [227, 325, 326, 327, 328, 329, 330, 45, 331, 190];
    const hits = getSongsForCategory("mixed", { selection: ["hit"], genre: ["oldies"] });
    const tracks = hits.filter(s => ids.includes(Number(s.id.slice(5))));
    expect(tracks).toHaveLength(10);
    expect(tracks.filter(s => s.year < 1960).map(s => s.title)).toEqual(["Wake Up Little Susie"]);
  });

  it("includes the nine identified seventies tracks in hits with their recording artists", () => {
    const ids = [279, 289, 332, 333, 334, 335, 336, 337, 338];
    const hits = getSongsForCategory("mixed", { selection: ["hit"], decade: ["1970"] });
    const tracks = hits.filter(s => ids.includes(Number(s.id.slice(5))));
    expect(tracks).toHaveLength(9);
    expect(tracks).toContainEqual(expect.objectContaining({ title: "I Will Always Love You", artist: "Dolly Parton", year: 1974 }));
    expect(tracks).toContainEqual(expect.objectContaining({ title: "Hooked on a Feeling", artist: "Blue Swede & Björn Skifs", year: 1973 }));
  });

  it("includes the four eighties hits with the requested artists and version years", () => {
    const hits = getSongsForCategory("mixed", { selection: ["hit"], decade: ["1980"] });
    expect(hits.filter(s => ["card-339","card-340","card-341","card-342"].includes(s.id))
      .map(s => [s.title, s.artist, s.year])).toEqual([
        ["Unchain My Heart", "Joe Cocker", 1987],
        ["She Drives Me Crazy", "Fine Young Cannibals", 1988],
        ["Don't You (Forget About Me)", "Simple Minds", 1985],
        ["Red Red Wine", "UB40", 1983],
      ]);
  });

  it("includes the nine identified nineties hip-hop cards once", () => {
    const tracks = getSongsForCategory("mixed", { genre: ["rap"], decade: ["1990"] });
    const requested = tracks.filter(s => /^card-(34[3-9]|35[01])$/.test(s.id));
    expect(requested.map(s => [s.title, s.artist, s.year])).toEqual([
      [
        "Jump Around",
        "House of Pain",
        1992
      ],
      [
        "No Diggity",
        "Blackstreet (feat. Dr. Dre & Queen Pen)",
        1996
      ],
      [
        "Shoop",
        "Salt-N-Pepa",
        1993
      ],
      [
        "Dead Presidents",
        "JAY-Z",
        1996
      ],
      [
        "Ready or Not",
        "Fugees",
        1996
      ],
      [
        "I'll Be Missing You",
        "Diddy (feat. Faith Evans & 112)",
        1997
      ],
      [
        "Hypnotize",
        "The Notorious B.I.G.",
        1997
      ],
      [
        "Intergalactic",
        "Beastie Boys",
        1998
      ],
      [
        "Killing Me Softly With His Song",
        "Fugees",
        1996
      ]
    ]);
  });

  it("includes both Thin Lizzy singles in seventies rock hits", () => {
    const rock = getSongsForCategory("rock", { selection: ["hit"], decade: ["1970"], collection: ["rockhits"] });
    expect(rock.filter(s => s.artist === "Thin Lizzy").map(s => [s.title, s.year])).toEqual([
      ["Dancing in the Moonlight (It's Caught Me in Its Spotlight)", 1977],
      ["The Boys Are Back in Town", 1976],
    ]);
  });

  it("applies spelling fixes and the year of the artist's original release", () => {
    expect(ALL_SONGS).toEqual(expect.arrayContaining([
      expect.objectContaining({ title: "Counting Stars", artist: "OneRepublic", year: 2013 }),
      expect.objectContaining({ title: "Believe", artist: "Cher", year: 1998 }),
      expect.objectContaining({ title: "Faith", artist: "George Michael", year: 1987 }),
      expect.objectContaining({ title: "Twist And Shout", artist: "The Isley Brothers", year: 1962 }),
      expect.objectContaining({ title: "What I've Done", artist: "Linkin Park", year: 2007 }),
    ]));
  });

  it("keeps every tag in range and every visible preset playable", () => {
    const cards = new Set(library.map(s => s.card));
    for (const ids of Object.values(songTags)) {
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.every(id => cards.has(id))).toBe(true);
    }
    for (const {key,options} of groups) {
      const counts=optionCounts({},key);
      for (const option of Object.keys(options)) {
        const size=getSongsForCategory("mixed",{[key]:[option]}).length;
        expect(size, option).toBeGreaterThanOrEqual(7);
        expect(size).toBe(counts[option]);
      }
    }
  });

  it("covers every card with the new lists, decades, genres and difficulty levels", () => {
    const collection = Object.keys(featuredLists);
    expect(collection).toHaveLength(6);
    expect(getSongsForCategory("mixed", { collection })).toEqual(ALL_SONGS);
    expect(getSongsForCategory("mixed", { collection: [...collection,...Object.keys(originalLists)] })).toEqual(ALL_SONGS);
    for (const group of groups.filter(g => ["difficulty","decade","genre"].includes(g.key))) {
      const options = Object.keys(group.options);
      expect(getSongsForCategory("mixed", { [group.key]: options })).toEqual(ALL_SONGS);
      if (group.key !== "genre") {
        expect(options.reduce((n,k) => n + getSongsForCategory("mixed",{[group.key]:[k]}).length,0)).toBe(library.length);
      }
    }
    expect(getSongsForCategory("mixed", { decade:["early"] })).toEqual(ALL_SONGS.filter(s => s.year < 1960));
  });

  it("adds three cards per artist without replacing earlier picks", () => {
    const artists = ["Frank Zappa","Bruce Springsteen","KISS","Lynyrd Skynyrd","Red Hot Chili Peppers","Destiny's Child","Eminem","Bananarama","Blur","Lil' Kim","Titiyo"];
    const added = library.filter(s => s.card >= 401 && s.card <= 433);
    for (const artist of artists) {
      expect(added.filter(s => s.artist === artist), artist).toHaveLength(3);
    }
    expect(added.find(s => s.card === 430)).toMatchObject({title: "Crush on You (Remix)", year: 1997});
  });

  it("keeps all eleven additional classics in quick play with their selected years", () => {
    const hits = getSongsForCategory("mixed", {selection:["hit"]});
    const classics = hits.filter(s => Number(s.id.slice(5)) >= 434 && Number(s.id.slice(5)) <= 444);
    expect(classics.map(s => [s.title, s.year])).toEqual([
      ["What a Wonderful World", 1967],
      ["Fly Me to the Moon", 1964],
      ["Mack the Knife", 1959],
      ["Sommar, sommar, sommar", 1952],
      ["Hey Jude", 1968],
      ["(I Can't Get No) Satisfaction", 1965],
      ["Visa vid vindens ängar", 1966],
      ["Öppna landskap", 1982],
      ["Moviestar", 1975],
      ["Like a Virgin", 1984],
      ["Anti-Hero", 2022],
    ]);
  });

  it("mixes lists without duplicating cards and combines filters across groups", () => {
    const first = getSongsForCategory("mixed", {collection:["afterparty"]});
    const second = getSongsForCategory("mixed", {collection:["rockstage"]});
    const combined = getSongsForCategory("mixed", {collection:["afterparty","rockstage"]});
    expect(combined.length).toBeLessThan(first.length + second.length);
    expect(new Set(combined)).toEqual(new Set([...first,...second]));
    const hits = getSongsForCategory("mixed", { selection:["hit"] });
    expect(hits.length).toBe(298);
    expect(getSongsForCategory("mixed", { difficulty:["level1"] })).toEqual(hits);
    const filters = {selection:["hit"], decade:["1990"]};
    const subset = getSongsForCategory("mixed", {...filters, theme:["sw"]});
    expect(subset).toEqual(hits.filter(s=>s.category==="swedish" && s.year>=1990 && s.year<2000));
    expect(subset).toContainEqual(expect.objectContaining({title:"Joyride",artist:"Roxette"}));
    expect(optionCounts(filters,"theme").sw).toBe(subset.length);
    expect(getSongsForCategory("mixed", { selection: [] })).toEqual(ALL_SONGS);
  });
});
