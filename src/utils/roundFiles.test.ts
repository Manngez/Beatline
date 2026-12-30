import { describe, expect, it } from "vitest";
import { ALL_SONGS } from "../data/songs";
import { filesForRound } from "./roundFiles";
import { spotifyAppUrl } from "./songLinks";

const card = (n: number) => ALL_SONGS.find(s => s.id === "card-" + n)!;
const song = card(352);
const round = [song, card(113), card(149), card(319), card(137)];
const audio = (name: string) => new File([], name + ".wav", { type: "audio/wav" });
const inFolder = (path: string) => Object.defineProperty(new File([], path.split("/").at(-1)!),
  "webkitRelativePath", { value: "iTunes Media/Music/" + path });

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

  it("recognises track and disc numbers in local iTunes folders", () => {
    const files = [inFolder("ABBA/Arrival/02 Dancing Queen.m4a"),
      inFolder("Thin Lizzy/Greatest Hits/1-07 Dancing in the Moonlight.mp3"),
      inFolder("Lukas Graham/Lukas Graham/01 7 Years.m4a")];
    const matches = filesForRound(files, ALL_SONGS);
    expect(matches.get("card-319")).toBe(files[0]);
    expect(matches.get("card-352")).toBe(files[1]);
    expect(matches.get("card-113")).toBe(files[2]);
  });

  it("does not bind a one-file directory to the active card, or match artwork, covers or duplicates", () => {
    const track = inFolder("ABBA/Arrival/02 Dancing Queen.m4a");
    const selected = filesForRound([track], round, song);
    expect([...selected.keys()]).toEqual(["card-319"]);
    expect(filesForRound([audio("Other song")], round).size).toBe(0);
    expect(filesForRound([inFolder("ABBA/Arrival/Dancing Queen.jpg"),
      inFolder("Toploader/Onka/01 Dancing in the Moonlight.m4a"),
      inFolder("ABBA/Live/01 Dancing Queen (Live).m4a")], round).size).toBe(0);
    expect(filesForRound([track, inFolder("ABBA/Gold/01 Dancing Queen.m4a")], round).size).toBe(0);
  });

  it("keeps the artist in the search even with a long subtitle", () => {
    expect(decodeURIComponent(spotifyAppUrl(song))).toBe("https://open.spotify.com/search/Dancing in the Moonlight Thin Lizzy");
  });
});
