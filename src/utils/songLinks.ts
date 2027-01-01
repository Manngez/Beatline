import spotifyTracks from "../data/spotifyTracks.json";
import type { Song } from "../types";

export type SongLinkService = "spotify" | "youtube" | "apple";

// A remote DJ gets only title and artist. Use the same exact pair everywhere,
// including for titles shared by multiple artists.
const spotifyIds = new Map(Object.entries(spotifyTracks));
type Track = Pick<Song, "title" | "artist">;

export function spotifyTrackId(song: Track) {
  return spotifyIds.get(`${song.artist} – ${song.title}`);
}

export function spotifyAppUrl(song: Track): string {
  const id = spotifyTrackId(song);
  if (id) return `https://open.spotify.com/track/${id}`;

  // A host with a newer catalogue may send an unknown track to an older DJ.
  const title = song.title.length > 45 ? song.title.split(" (")[0] : song.title;
  const q = encodeURIComponent(`${title} ${song.artist}`);
  return `https://open.spotify.com/search/${q}`;
}

export function youtubeSearchUrl(song: Song): string {
  const q = encodeURIComponent(`${song.artist} ${song.title} audio`);
  return `https://www.youtube.com/results?search_query=${q}`;
}

export function appleMusicSearchUrl(song: Song): string {
  const q = encodeURIComponent(`${song.artist} ${song.title}`);
  return `https://music.apple.com/search?term=${q}`;
}

export function songLinkForService(song: Song, service: SongLinkService): string {
  switch (service) {
    case "spotify":
      return spotifyAppUrl(song);
    case "youtube":
      return youtubeSearchUrl(song);
    case "apple":
      return appleMusicSearchUrl(song);
  }
}

export function qrImageUrl(data: string, size = 240): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=12&data=${encodeURIComponent(data)}`;
}

export const LINK_SERVICE_META: Record<
  SongLinkService,
  { label: string; emoji: string; color: string; hint: string }
> = {
  spotify: {
    label: "Spotify",
    emoji: "🟢",
    color: "#1DB954",
    hint: "Öppnar låten i Spotify. Tryck på spela om den inte startar direkt.",
  },
  youtube: {
    label: "YouTube",
    emoji: "▶️",
    color: "#FF0000",
    hint: "Öppnar sökresultat för låten på YouTube",
  },
  apple: {
    label: "Apple Music",
    emoji: "🍎",
    color: "#fc3c44",
    hint: "Öppnar sök i Apple Music",
  },
};
