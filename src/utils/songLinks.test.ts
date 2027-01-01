import { describe, expect, it } from "vitest";
import { ALL_SONGS } from "../data/songs";
import spotifyTracks from "../data/spotifyTracks.json";
import { qrImageUrl, songLinkForService, spotifyAppUrl } from "./songLinks";

describe("Spotify track links", () => {
  it("opens a distinct track for every card, including DJ cues and QR links", () => {
    const urls = new Set<string>();
    for (const song of ALL_SONGS) {
      const { artist, title } = song;
      const link = spotifyAppUrl(song);
      expect(link, song.id).toMatch(/^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]{22}$/);
      expect(spotifyAppUrl({ artist, title })).toBe(link);
      expect(songLinkForService(song, "spotify")).toBe(link);
      expect(new URL(qrImageUrl(link)).searchParams.get("data")).toBe(link);
      urls.add(link);
    }
    expect(urls.size).toBe(ALL_SONGS.length);
    expect(Object.keys(spotifyTracks)).toHaveLength(ALL_SONGS.length);
  });

  it.each([
    [40, "5QDLhrAOJJdNAmCTJ8xMyW"], [236, "2CEgGE6aESpnmtfiZwYlbV"],
    [221, "4sG4g4Mi9nq3S6PKpgcNaV"], [242, "5vfjUAhefN7IjHbTvVCT4Z"],
    [196, "6bNB5gxFX6Q87DbQWb8OWZ"], [317, "7pKfPomDEeI4TPT6EOYjn9"],
    [352, "6BmzbaB08O0FjHXeS0cR5b"],
  ] as const)("keeps the selected recording for card %i", (card, track) => {
    const song = ALL_SONGS.find(s => s.id === "card-" + card)!;
    expect(spotifyAppUrl(song)).toBe("https://open.spotify.com/track/" + track);
  });

  it("keeps the artist in the fallback for an unknown cue with a long subtitle", () => {
    const song = { title: "Dancing in the Moonlight (It's Caught Me in Its Spotlight)", artist: "Other Artist" };
    expect(decodeURIComponent(spotifyAppUrl(song))).toBe("https://open.spotify.com/search/Dancing in the Moonlight Other Artist");
  });
});
