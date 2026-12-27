import type { Song } from "../types";
import { shuffleDeck } from "./songs";

const KEY = "beatline.recent.v2";
const LIMIT = 250;

// Only songs actually drawn on this device are stored, oldest first.
export function readRecent(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(ids)) return ids.filter(id => typeof id === "string").slice(-LIMIT);
  } catch { /* Optional storage. */ }
  return [];
}

export function rememberDraw(ids: string[]) {
  const recent = new Set(readRecent());
  for (const id of ids) {
    recent.delete(id);
    recent.add(id);
  }
  try {
    localStorage.setItem(KEY, JSON.stringify([...recent].slice(-LIMIT)));
  } catch { /* Private browsing can block storage. */ }
}

export function musicDeck(source: Song[], recent: string[] = []) {
  if (!recent.length) return shuffleDeck(source);
  const remaining = new Map(source.map(song => [song.id, song]));
  const repeats: Song[] = [];
  for (const id of recent) {
    const song = remaining.get(id);
    if (song) {
      repeats.push(song);
      remaining.delete(id);
    }
  }
  const deck = shuffleDeck([...remaining.values()]);
  // Preserve even a tiny filtered deck. Mix older repeats before newer ones.
  const size = Math.max(1, Math.ceil(repeats.length / 3));
  for (let i = 0; i < repeats.length; i += size)
    deck.push(...shuffleDeck(repeats.slice(i, i + size)));
  return deck;
}
