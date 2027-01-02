import { invitePart, readInvite, type Invite } from "./invites";
import type { Song } from "../types";
import { getSongsForCategory, shuffleDeck } from "./songs";

export const FIRST_YEAR = 1950;
export const LAST_YEAR = 2026;
export const ROUND_SIZE = 5;
export const PERFECT_SCORE = ROUND_SIZE * 100;
export const LOG_KEY = "beatline.five.v2";
const DAY = 86_400_000;
const stockholm = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit",
});

export function today(date = new Date()) {
  return stockholm.format(date);
}

export function dateLabel(day: string) {
  return new Date(day + "T12:00Z").toLocaleDateString("sv-SE", {
    timeZone: "Europe/Stockholm", day: "numeric", month: "long",
  });
}

function validDay(day: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day;
}

export const mixKeys = ["hit", "rockhits", "swedishhits", "dancefloor", "1980", "1990"] as const;
export type Mix = typeof mixKeys[number];
export const mixes: Record<Mix, string> = {
  hit: "Välkända hits", rockhits: "Rockklassiker", swedishhits: "Svenska hits",
  dancefloor: "Dansgolvet", "1980": "80-talet", "1990": "90-talet",
};
export function mixPool(mix: Mix) {
  return getSongsForCategory("mixed", { collection: [mix] }).filter(song =>
    song.year >= FIRST_YEAR && song.year <= LAST_YEAR && song.title.split(" (")[0].length <= 49);
}
export function mixRound(mix: Mix, exclude: string[] = []) {
  const pool = mixPool(mix);
  const fresh = pool.filter(song => !exclude.includes(song.id));
  return shuffleDeck(fresh.length >= ROUND_SIZE ? fresh : pool).slice(0, ROUND_SIZE);
}

// Keep a custom round across a trip to Spotify without affecting daily scores.
export function saveMix(mix: Mix, songs: Song[], guesses: number[]) {
  try {
    sessionStorage.setItem("beatline.mix.v1." + mix, JSON.stringify({ ids: songs.map(s => s.id), guesses }));
  } catch { /* Optional on restricted browsers. */ }
}
export function readMix(mix: Mix) {
  try {
    const data = JSON.parse(sessionStorage.getItem("beatline.mix.v1." + mix) ?? "null");
    if (!Array.isArray(data?.ids) || data.ids.length !== ROUND_SIZE || new Set(data.ids).size !== ROUND_SIZE ||
      !Array.isArray(data.guesses) || data.guesses.length >= ROUND_SIZE ||
      !data.guesses.every((g: number) => Number.isInteger(g) && g >= FIRST_YEAR && g <= LAST_YEAR)) return;
    const pool = mixPool(mix);
    const songs = (data.ids as string[]).map(id => pool.find(s => s.id === id));
    if (songs.every((s): s is Song => !!s)) return { songs, guesses: data.guesses as number[] };
  } catch { /* Fall back to a new mix. */ }
}

export type Challenge = { day: string; target?: number; invite?: Invite; mix?: Mix };

export function parseChallenge(hash: string, current = today()): Challenge | null {
  if (hash === "#dagens") return { day: current };
  const mix = mixKeys.find(key => hash === "#mix/" + key);
  if (mix) return { day: current, mix };
  if (hash.startsWith("#dagens/v3/")) {
    const [, , day, score, ...rest] = hash.split("/");
    const invite = readInvite(rest.join("/"));
    if (!invite || !validDay(day) || day > current || !/^\d{1,3}$/.test(score)) return null;
    const target = Number(score);
    return target <= PERFECT_SCORE && target % 10 === 0 ? {day, target, invite} : null;
  }
  const match = /^#dagens\/(?:v2\/)?(\d{4}-\d\d-\d\d)\/(\d{1,3})$/.exec(hash);
  if (!match || !validDay(match[1]) || match[1] > current) return null;
  const target = Number(match[2]);
  if (target > PERFECT_SCORE || target % 10 !== 0) return null;
  // Old links can open the same date, but their scores were earned on different cards.
  return hash.startsWith("#dagens/v2/") ? { day: match[1], target } : { day: match[1] };
}

export function shareText(day: string, score: number, url: string, invite?: Invite) {
  const link = new URL(url);
  link.search = "";
  link.hash = invite ? "dagens/v3/" + day + "/" + score + "/" + invitePart(invite) : "dagens/v2/" + day + "/" + score;
  const intro = invite?.nick ? invite.nick + " utmanar dig!\n" : "";
  return intro + "Beatline · Dagens fem · " + dateLabel(day) + "\nJag fick " + score +
    " av " + PERFECT_SCORE + " poäng. " +
    (score === PERFECT_SCORE ? "Får du också full pott?" : "Slår du mig?") + "\n" + link.href;
}

// Daily rounds use familiar cards within the range of the year selector.
const allHits = getSongsForCategory("mixed", { difficulty: ["level1"] }).filter(song =>
  song.year >= FIRST_YEAR && song.year <= LAST_YEAR &&
  song.title.split(" (")[0].length <= 45 && song.artist.length <= 36 &&
  !/\b(19|20)\d{2}\b|remaster|\blive\b/i.test(song.title));
// Preserve in-progress scores and previously shared rounds when the catalog grows.
const jan2Hits = allHits.filter(song => Number(song.id.slice(5)) <= 353);
const dec29Hits = allHits.filter(song => Number(song.id.slice(5)) <= 351 && song.title.length <= 45);
const previousHits = dec29Hits.filter(song => song.id !== "card-289" && Number(song.id.slice(5)) <= 313);

export function makeRound(seed: number, exclude: string[] = [], pool = allHits): Song[] {
  const swedish = pool.filter(song => song.category === "swedish");
  // A fixed sequence keeps the draw independent of browser, locale and match history.
  let value = seed >>> 0;
  function index(size: number) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return Math.floor((value / 4294967296) * size);
  }
  const picked: Song[] = [];
  function pick(candidates: Song[]) {
    const available = candidates.filter(s => !exclude.includes(s.id) &&
      !picked.some(p => p.decade === s.decade || p.artist === s.artist || p.title === s.title));
    picked.push(available[index(available.length)]);
  }
  pick(swedish.some(s => !exclude.includes(s.id)) ? swedish : pool);
  pick(pool.filter(s => s.year < 1990));
  pick(pool.filter(s => s.year >= 1990 && s.year < 2010));
  pick(pool.filter(s => s.year >= 2010));
  pick(pool);
  for (let i = picked.length - 1; i > 0; i--) {
    const j = index(i + 1);
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

export function dailyRound(day: string) {
  const dayNumber = Math.floor(Date.parse(day) / DAY);
  const pool = day < "2026-12-29" ? previousHits : day === "2026-12-29" ? dec29Hits : day <= "2027-01-02" ? jan2Hits : allHits;
  return makeRound(Math.imul(dayNumber, 2654435761), [], pool);
}

export function points(year: number, guess: number) {
  return Math.max(0, 100 - 10 * Math.abs(year - guess));
}

export function total(songs: Song[], guesses: number[]) {
  return guesses.reduce((sum, guess, i) => sum + points(songs[i].year, guess), 0);
}

export type DailyRecord = { guesses: number[]; score?: number };
export type Log = Record<string, DailyRecord>;

export function readLog(key = LOG_KEY): Log {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    const log: Log = {};
    for (const [day, entry] of Object.entries(data)) {
      if (!validDay(day) || !entry || typeof entry !== "object" || !("guesses" in entry)) continue;
      const guesses = entry.guesses;
      if (!Array.isArray(guesses) || guesses.length > ROUND_SIZE ||
          !guesses.every(y => Number.isInteger(y) && y >= FIRST_YEAR && y <= LAST_YEAR)) continue;
      const score = "score" in entry ? entry.score : undefined;
      log[day] = { guesses };
      if (guesses.length === ROUND_SIZE && typeof score === "number" &&
          Number.isInteger(score) && score >= 0 && score <= PERFECT_SCORE && score % 10 === 0)
        log[day].score = score;
    }
    return log;
  } catch {
    return {};
  }
}

export function stats(log: Log, day: string) {
  const scores = Object.values(log).flatMap(entry => entry.score === undefined ? [] : [entry.score]);
  let cursor = Date.parse(day) - (log[day]?.score === undefined ? DAY : 0);
  let streak = 0;
  while (log[new Date(cursor).toISOString().slice(0, 10)]?.score !== undefined) {
    streak++;
    cursor -= DAY;
  }
  return { streak, played: scores.length, best: Math.max(0, ...scores) };
}
