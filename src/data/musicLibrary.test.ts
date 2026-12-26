import { describe, expect, it } from "vitest";
import { ALL_SONGS, getSongsForCategory, groups, optionCounts } from "./songs";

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
