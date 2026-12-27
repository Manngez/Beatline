import { describe, expect, it } from "vitest";
import { ALL_SONGS, featuredLists, getSongsForCategory, groups, optionCounts, originalLists } from "./songs";

describe("Beatline music library", () => {
  it("has at least 6800 distinct artist and title pairs", () => {
    const keys = ALL_SONGS.map(s => [s.artist,s.title].join("|").toLowerCase());
    expect(new Set(keys).size).toBe(ALL_SONGS.length);
    expect(keys.length).toBeGreaterThanOrEqual(6800);
    expect(ALL_SONGS.every(s => s.title && s.artist && Number.isInteger(s.year) && s.year>=1900 && s.year<=2026)).toBe(true);
  });
  it("keeps at least 100 tracks in every individual preset and counts it accurately", () => {
    for (const {key,options} of groups) {
      const counts=optionCounts({},key);
      for (const option of Object.keys(options)) {
        const size=getSongsForCategory("mixed",{[key]:[option]}).length;
        expect(size).toBeGreaterThanOrEqual(100);
        expect(size).toBe(counts[option]);
      }
    }
  });
  it("combines groups and accepts any chosen option within a group", () => {
    const filters={genre:["rock"],sweden:["sw"],decade:["1990"]};
    const songs=getSongsForCategory("mixed",filters);
    expect(songs.some(s=>s.title==="Joyride" && s.artist==="Roxette")).toBe(true);
    expect(songs.every(s=>s.year>=1990 && s.year<2000)).toBe(true);
    expect(getSongsForCategory("mixed",{...filters,decade:["1980","1990"]}).length).toBeGreaterThan(songs.length);
    expect(getSongsForCategory("mixed",{...filters,theme:["disney"]})).toHaveLength(0);
  });
  it("keeps a dedicated hits selection across eight decades with Swedish and international choices", () => {
    const hits = getSongsForCategory("mixed", { selection: ["hit"] });
    expect(new Set(hits.map(s => s.id)).size).toBeGreaterThanOrEqual(400);
    expect(new Set(hits.map(s => s.artist)).size).toBeGreaterThanOrEqual(300);
    expect(new Set(hits.map(s => s.decade)).size).toBe(8);
    expect(hits.filter(s => s.category === "swedish").length).toBeGreaterThanOrEqual(100);
    expect(hits).toEqual(expect.arrayContaining([
      expect.objectContaining({ title: "Sommartider", artist: "Gyllene Tider" }),
      expect.objectContaining({ title: "Billie Jean", artist: "Michael Jackson" }),
      expect.objectContaining({ title: "Bara bada bastu", artist: "KAJ" }),
    ]));
  });
  it("mixes four distinct 100-song collections and respects other filters", () => {
    const collection = ["radiohits", "allsang", "dancefloor", "rockhits"];
    const counts = optionCounts({}, "collection");
    for (const key of collection) expect(counts[key]).toBe(100);
    const combined = getSongsForCategory("mixed", { collection });
    expect(new Set(combined.map(s => s.id)).size).toBe(400);
    const swedish = getSongsForCategory("mixed", { collection: ["allsang"] });
    expect(swedish.every(s => s.category === "swedish")).toBe(true);
    const pair = { collection: ["radiohits", "rockhits"] };
    const songs = getSongsForCategory("mixed", pair);
    expect(songs).toHaveLength(200);
    const nineties = getSongsForCategory("mixed", { ...pair, decade: ["1990"] });
    expect(nineties).toEqual(songs.filter(s => s.year >= 1990 && s.year < 2000));
    const hits = { selection: ["hit"] };
    const hitsOnly = getSongsForCategory("mixed", { ...hits, ...pair });
    const hitCounts = optionCounts(hits, "collection");
    expect(hitsOnly.length).toBe(hitCounts.radiohits + hitCounts.rockhits);
    expect(hitsOnly.length).toBeGreaterThan(0);
    expect(hitsOnly.length).toBeLessThan(songs.length);
  });
  it("keeps all six new lists selectable and deals shared tracks only once", () => {
    const collection = Object.keys(featuredLists);
    const available = groups.find(g => g.key === "collection")?.options;
    expect(available).toEqual({ ...featuredLists, ...originalLists });
    expect(collection).toHaveLength(6);
    const separate = collection.flatMap(key => getSongsForCategory("mixed", { collection: [key] }));
    const combined = getSongsForCategory("mixed", { collection });
    const unique = new Set(separate.map(s => s.id));
    expect(unique.size).toBeGreaterThanOrEqual(922);
    expect(unique.size).toBeLessThan(separate.length);
    expect(combined).toHaveLength(unique.size);
    expect(new Set(combined.map(s => s.id))).toEqual(unique);
    const mixed = getSongsForCategory("mixed", { collection: [...collection, "radiohits"] });
    expect(mixed.length).toBeGreaterThan(combined.length);
    expect(mixed.length).toBeLessThan(combined.length + 100);
    expect(getSongsForCategory("mixed", { collection: ["mellofest"] })
      .every(s => s.category === "swedish")).toBe(true);
    const filters = { selection: ["hit"], decade: ["1990"] };
    const counts = optionCounts(filters, "collection");
    for (const key of collection) {
      const songs = getSongsForCategory("mixed", { ...filters, collection: [key] });
      expect(songs.length).toBe(counts[key] ?? 0);
    }
  });
  it("restricts other filters to hits and updates counts without widening the selection", () => {
    const hits = getSongsForCategory("mixed", { selection: ["hit"] });
    const swedish = { selection: ["hit"], sweden: ["sw"] };
    const mix = getSongsForCategory("mixed", { ...swedish, decade: ["1990"] });
    expect(mix).toEqual(hits.filter(s => s.category === "swedish" && s.year >= 1990 && s.year < 2000));
    expect(mix.length).toBeGreaterThan(15);
    expect(optionCounts(swedish, "decade")["1990"]).toBe(mix.length);
    expect(getSongsForCategory("mixed", { selection: [] })).toEqual(ALL_SONGS);
  });
});
