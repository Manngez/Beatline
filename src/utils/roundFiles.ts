import type { Song } from "../types";
import { trackKey } from "./musicPreview";

const trackNumber = /^(?:\d{1,2}-)?\d{1,2}[.)]?\s+/;

function fileKeys(file: File) {
  const name = file.name.replace(/\.[^.]+$/, "");
  const keys = new Set<string | undefined>();
  const path = file.webkitRelativePath?.split("/") ?? [];
  // Typical iTunes Media layout: Music/Artist/Album/1-03 Track.m4a.
  if (path.length >= 3) {
    const artist = path[path.length - 3];
    keys.add(trackKey(name, artist));
    keys.add(trackKey(name.replace(trackNumber, ""), artist));
  }
  for (const dash of name.matchAll(/\s+[-–—]\s+/g)) {
    const left = name.slice(0, dash.index);
    const right = name.slice(dash.index! + dash[0].length);
    for (const credit of [left, left.replace(trackNumber, "")]) {
      keys.add(trackKey(right, credit));
      keys.add(trackKey(credit, right));
    }
  }
  return keys;
}

// Index once, then inspect only the names and relative paths of the chosen files.
// A folder containing just one file still requires both artist and title.
export function filesForRound(files: File[], songs: Song[], current?: Song) {
  const assigned = new Map<string, File>();
  if (current && files.length === 1 && !files[0].webkitRelativePath) return assigned.set(current.id, files[0]);
  const index = new Map<string, Set<string>>();
  for (const song of songs) {
    for (const title of [song.title, song.title.split(" (")[0]]) {
      const key = trackKey(title, song.artist);
      if (!key) continue;
      const ids = index.get(key) ?? new Set<string>();
      index.set(key, ids.add(song.id));
    }
  }

  const duplicates = new Set<string>();
  for (const file of files) {
    if (/\.m4p$/i.test(file.name)) continue;
    if (!/\.(?:m4a|mp3|wav|aac|ogg|opus|flac|aiff?|weba|webm)$/i.test(file.name) &&
        !file.type.startsWith("audio/")) continue;
    const matches = new Set<string>();
    for (const key of fileKeys(file)) {
      if (key) index.get(key)?.forEach(id => matches.add(id));
    }
    if (matches.size !== 1) continue;
    const [id] = matches;
    if (assigned.has(id)) duplicates.add(id);
    assigned.set(id, file);
  }
  for (const id of duplicates) assigned.delete(id);
  return assigned;
}
