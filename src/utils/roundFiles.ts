import type { Song } from "../types";
import { scoreMatch } from "./musicPreview";

// A single choice explicitly belongs to the current card. In a batch, require
// both artist and title and ignore ambiguous matches. No file leaves the device.
export function filesForRound(files: File[], songs: Song[], current: Song) {
  const assigned = new Map<string, File>();
  if (files.length === 1) return assigned.set(current.id, files[0]);
  const duplicates = new Set<string>();
  for (const file of files) {
    const name = file.name.replace(/\.[^.]+$/, "");
    const matches = songs.filter(song => {
      const short = { artist: song.artist, title: song.title.split(" (")[0] };
      for (const dash of name.matchAll(/\s+[-–—]\s+/g)) {
        const left = name.slice(0, dash.index);
        const right = name.slice(dash.index! + dash[0].length);
        for (const credit of [left, left.replace(/^\d{1,2}[.)]?\s+/, "")]) {
          if (scoreMatch(song, right, credit) || scoreMatch(song, credit, right) ||
              scoreMatch(short, right, credit) || scoreMatch(short, credit, right)) return true;
        }
      }
      return false;
    });
    if (matches.length !== 1) continue;
    const id = matches[0].id;
    if (assigned.has(id)) duplicates.add(id);
    assigned.set(id, file);
  }
  for (const id of duplicates) assigned.delete(id);
  return assigned;
}
