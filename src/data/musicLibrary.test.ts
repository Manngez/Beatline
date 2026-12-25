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
});
