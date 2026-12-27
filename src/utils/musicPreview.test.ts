import { afterEach, describe, expect, it, vi } from "vitest";
import { resolvePreview, scoreMatch } from "./musicPreview";
import type { Song } from "../types";

const card: Song = {
  id: "test", artist: "Grupp A", title: "Låten", year: 1995, category: "pop", decade: "1990s",
};

describe("preview metadata", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["Låten", "Grupp B"],
    ["Låten", "Grupp AB"],
    ["En helt annan titel", "Grupp A"],
    ["Låten om sommaren", "Grupp A"],
    ["Låten (Live)", "Grupp A"],
    ["Låten - Remix", "Grupp A"],
    ["Låten", "Grupp A Tribute Band"],
    ["Låten", ""],
    ["", "Grupp A"],
  ])("rejects mismatched or incomplete credits for %s / %s", (title, artist) => {
    expect(scoreMatch(card, title, artist)).toBe(0);
  });

  it("allows typography and standard remaster credits but prefers the exact version", () => {
    const score = scoreMatch(card, "LATEN (2012 Remaster)", "GRUPP A");
    expect(score).toBeGreaterThan(0);
    expect(scoreMatch(card, card.title, card.artist)).toBeGreaterThan(score);
    expect(scoreMatch(card, "Låten (feat. B)", "Grupp A")).toBeGreaterThan(0);
  });

  it("preserves compound artist names", () => {
    for (const artist of ["AC/DC", "Simon & Garfunkel", "Earth, Wind & Fire"]) {
      expect(scoreMatch({ ...card, artist }, card.title, artist)).toBeGreaterThan(0);
      expect(scoreMatch({ ...card, artist }, card.title, artist.split(/[,/&]/)[0])).toBe(0);
    }
  });

  it("returns no match when neither source has both the correct title and artist", async () => {
    const fake = vi.fn(async () => ({
      ok: true, json: async () => ({
        results: [{ trackName: card.title, artistName: "Grupp B", previewUrl: "mock-a" }],
        data: [{ title: "Annan låt", artist: { name: card.artist }, preview: "mock-b" }],
      }),
    }));
    vi.stubGlobal("fetch", fake);
    expect(await resolvePreview(card)).toBeNull();
    expect(fake).toHaveBeenCalled();
  });
});
