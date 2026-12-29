import { describe, expect, it } from "vitest";
import { ALL_SONGS } from "../data/songs";
import { filesForRound } from "./roundFiles";
import { spotifyAppUrl } from "./songLinks";

const card = (n: number) => ALL_SONGS.find(s => s.id === "card-" + n)!;
const song = card(352);
const round = [song, card(113), card(149), card(319), card(137)];
const audio = (name: string) => new File([], name + ".wav", { type: "audio/wav" });

describe("music for daily questions", () => {
  it("uses a single file for the selected card without requiring a filename format", () => {
    const file = audio("Egen inspelning");
    expect(filesForRound([file], round, song).get(song.id)).toBe(file);
  });

  it("matches titles with numbers, subtitles and track numbers in a batch", () => {
    const files = [audio("Thin Lizzy – Dancing in the Moonlight"), audio("7 Years - Lukas Graham"),
      audio("03. ABBA - Dancing Queen"), audio("Another artist - Flowers")];
    const matched = filesForRound(files, round, song);
    expect([...matched.keys()]).toEqual(["card-352", "card-113", "card-319"]);
    expect(matched.get(song.id)).toBe(files[0]);
  });

  it("rejects duplicates, wrong recordings and other artists", () => {
    const files = [audio("Toploader - Dancing in the Moonlight"), audio("Thin Lizzy - Dancing in the Moonlight (Live)"),
      audio("Miley Cyrus - Flowers"), audio("Flowers - Miley Cyrus")];
    expect(filesForRound(files, round, song).size).toBe(0);
  });

  it("keeps the artist in the search even with a long subtitle", () => {
    expect(decodeURIComponent(spotifyAppUrl(song))).toBe("https://open.spotify.com/search/Dancing in the Moonlight Thin Lizzy");
  });
});
