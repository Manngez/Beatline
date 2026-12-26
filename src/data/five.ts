import type { Song } from "../types";
import { getSongsForCategory } from "./songs";

export const FIRST_YEAR = 1950;
export const LAST_YEAR = 2026;
export const ROUND_SIZE = 5;
export const PERFECT_SCORE = ROUND_SIZE * 100;
export const LOG_KEY = "beatline.five.v1";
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

export type Challenge = { day: string; target?: number };

export function parseChallenge(hash: string, current = today()): Challenge | null {
  if (hash === "#dagens") return { day: current };
  const match = /^#dagens\/(\d{4}-\d\d-\d\d)\/(\d{1,3})$/.exec(hash);
  if (!match || !validDay(match[1]) || match[1] > current) return null;
  const target = Number(match[2]);
  return target <= PERFECT_SCORE && target % 10 === 0 ? { day: match[1], target } : null;
}

export function shareText(day: string, score: number, url: string) {
  const link = new URL(url);
  link.search = "";
  link.hash = "dagens/" + day + "/" + score;
  return "Beatline · Dagens fem · " + dateLabel(day) + "\nJag fick " + score +
    " av " + PERFECT_SCORE + " poäng. " +
    (score === PERFECT_SCORE ? "Får du också full pott?" : "Slår du mig?") + "\n" + link.href;
}

// Keep v1 links stable when more rows are appended to the library.
const pool = getSongsForCategory("mixed", { difficulty: ["level1"] }).filter(song =>
  Number(song.id.slice(4)) < 6837 && song.year >= FIRST_YEAR && song.year <= LAST_YEAR &&
  song.title.length <= 45 && song.artist.length <= 36 &&
  !/\b(19|20)\d{2}\b|remaster|\blive\b/i.test(song.title));
const swedish = pool.filter(song => song.category === "swedish");

export function makeRound(seed: number, exclude: string[] = []): Song[] {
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
  pick(swedish);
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
  return makeRound(Math.imul(dayNumber, 2654435761));
}

export function points(year: number, guess: number) {
  return Math.max(0, 100 - 10 * Math.abs(year - guess));
}

export function total(songs: Song[], guesses: number[]) {
  return guesses.reduce((sum, guess, i) => sum + points(songs[i].year, guess), 0);
}

export type DailyRecord = { guesses: number[]; score?: number };
export type Log = Record<string, DailyRecord>;

export function readLog(): Log {
  try {
    const data = JSON.parse(localStorage.getItem(LOG_KEY) || "{}");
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
