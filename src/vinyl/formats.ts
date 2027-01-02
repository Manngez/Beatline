export const formats = ["vinyl", "cassette", "cd", "winamp", "minidisc", "reel", "jukebox", "boom", "walkman", "car", "ipod", "mp3", "gramophone"] as const;
export type Format = typeof formats[number];
export const names: Record<Format, string> = {
  vinyl: "Skivspelare", cassette: "Kassettband", cd: "CD-skiva", winamp: "Winamp", minidisc: "MiniDisc", reel: "Rullbandspelare",
  jukebox: "Jukebox", boom: "Bergsprängare",
  walkman: "Walkman", car: "Bilradio", ipod: "iPod Classic", mp3: "MP3-spelare", gramophone: "Trattgrammofon",
};

const key = "beatline.player.format";

export function readFormat(): Format {
  try {
    const saved = localStorage.getItem(key);
    return formats.find(value => value === saved) ?? "vinyl";
  } catch { return "vinyl"; }
}

export function saveFormat(value: Format) {
  try { localStorage.setItem(key, value); } catch { /* Use in-memory selection. */ }
}

export function stepFormat(current: Format, step: number) {
  return formats[(formats.indexOf(current) + step + formats.length) % formats.length];
}

// Ignore tap jitter and predominantly vertical page scrolling.
export function swipeStep(dx: number, dy: number, width: number) {
  const threshold = Math.max(28, Math.min(60, width * .14));
  return Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.4
    ? dx < 0 ? 1 : -1
    : 0;
}
