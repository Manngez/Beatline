import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dailyRound, FIRST_YEAR, LAST_YEAR, makeRound, parseChallenge, PERFECT_SCORE, points, readLog,
  mixKeys, mixPool, mixRound, readMix, ROUND_SIZE, saveMix, shareText, stats, today, total,
} from "./five";
import { ALL_SONGS } from "./songs";
import { musicDeck, readRecent, rememberDraw } from "./rotation";

afterEach(() => vi.unstubAllGlobals());

function mockStorage(initial = "") {
  let value = initial;
  vi.stubGlobal("localStorage", {
    getItem: () => value,
    setItem: (_key: string, stored: string) => { value = stored; },
  });
}

describe("Dagens fem", () => {
  const day = "2026-12-26";
  it("uses Stockholm midnight in winter and summer", () => {
    expect(today(new Date("2026-12-25T22:59Z"))).toBe("2026-12-25");
    expect(today(new Date("2026-12-25T23:00Z"))).toBe(day);
    expect(today(new Date("2026-06-30T22:00Z"))).toBe("2026-07-01");
  });
  it("draws the same five artists and decades across devices and includes Swedish music", () => {
    for (let i = 0; i < 365; i++) {
      const date = new Date(Date.parse(day) + i * 86400000).toISOString().slice(0, 10);
      const songs = dailyRound(date);
      expect(songs).toHaveLength(ROUND_SIZE);
      expect(new Set(songs.map(s => s.artist)).size).toBe(ROUND_SIZE);
      expect(new Set(songs.map(s => s.decade)).size).toBe(ROUND_SIZE);
      expect(songs.some(s => s.category === "swedish")).toBe(true);
      expect(songs.every(s => s.year >= FIRST_YEAR && s.year <= LAST_YEAR)).toBe(true);
    }
    // A shared link must still draw the same cards after catalog additions.
    expect(dailyRound(day).map(s => s.id)).toEqual(["card-18", "card-149", "card-150", "card-23", "card-213"]);
    expect(dailyRound("2026-12-29").map(s => s.id)).toEqual(["card-319", "card-171", "card-290", "card-201", "card-137"]);
    expect(dailyRound(day)).not.toEqual(dailyRound("2026-12-27"));
  });
  it("does not reuse today's cards for practice", () => {
    const ids = dailyRound(day).map(s => s.id);
    expect(makeRound(30, ids).some(song => ids.includes(song.id))).toBe(false);
  });
  it("awards points in either direction and never takes away earned points", () => {
    const songs = dailyRound(day);
    expect(total(songs, songs.map(s => s.year))).toBe(PERFECT_SCORE);
    expect(points(2000, 2001)).toBe(90);
    expect(points(2000, 1996)).toBe(60);
    expect(points(2000, 2010)).toBe(0);
    expect(points(2000, 1950)).toBe(0);
  });
  it("shares the date and score with no query parameters, previous hash or answer data", () => {
    const text = shareText(day, 320, "https://example.com/Beatline/?old=test#dagens");
    const link = new URL(text.split("\n").at(-1)!);
    expect(link.href).toBe("https://example.com/Beatline/#dagens/v2/2026-12-26/320");
    expect(parseChallenge("#dagens/2026-12-26/320", day)).toEqual({ day });
    expect(parseChallenge(link.hash, "2026-12-29")).toEqual({ day, target: 320 });
    expect(parseChallenge("#dagens", day)).toEqual({ day });
    expect(shareText(day, 500, link.href)).toContain("full pott");
    for (const hash of ["#dagens/2026-02-31/0", "#dagens/2026-12-27/0", "#dagens/2026-12-26/501",
      "#dagens/2026-12-26/19", "#dagens/2026-12-26/40/x", "#unknown"]) {
      expect(parseChallenge(hash, day)).toBeNull();
    }
  });
  it("restores ongoing play, counts zero points, handles gaps and ignores corrupted records", () => {
    const full = [1970, 1990, 2000, 2010, 2020];
    mockStorage(JSON.stringify({
      "2026-12-22": { guesses: full, score: 470 },
      "2026-12-24": { guesses: full, score: 50 },
      "2026-12-25": { guesses: full, score: 0 },
      [day]: { guesses: [1970, 1980], score: 500 },
      "2026-12-19": { guesses: [9999] },
      invalid: { guesses: full, score: 500 },
    }));
    const log = readLog();
    expect(log[day]).toEqual({ guesses: [1970, 1980] });
    expect(Object.keys(log)).toHaveLength(4);
    expect(stats(log, day)).toEqual({ played: 3, best: 470, streak: 2 });
    expect(stats(log, "2026-12-27").streak).toBe(0);
    mockStorage("corrupt");
    expect(readLog()).toEqual({});
  });
});

describe("Egen mix", () => {
  const day = "2026-12-30";
  it.each(mixKeys)("draws five distinct songs from %s and rotates the next five", mix => {
    const pool = mixPool(mix);
    const first = mixRound(mix);
    expect(parseChallenge("#mix/" + mix, day)).toEqual({ day, mix });
    expect(new Set(first.map(s => s.id)).size).toBe(ROUND_SIZE);
    expect(first.every(s => pool.some(p => p.id === s.id))).toBe(true);
    const ids = first.map(s => s.id);
    const next = mixRound(mix, ids);
    expect(next).toHaveLength(ROUND_SIZE);
    expect(next.every(s => !ids.includes(s.id))).toBe(true);
  });
  it("only resumes valid, unfinished rounds in the same category, independently of daily scores", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    mockStorage(JSON.stringify({ [day]: { guesses: [1970] } }));
    const songs = mixRound("1980");
    saveMix("1980", songs, [1984, 1989]);
    expect(readMix("1980")).toEqual({ songs, guesses: [1984, 1989] });
    expect(readMix("1990")).toBeUndefined();
    saveMix("1990", songs, []);
    expect(readMix("1990")).toBeUndefined();
    saveMix("1980", songs, [9999]);
    expect(readMix("1980")).toBeUndefined();
    saveMix("1980", songs, songs.map(s => s.year));
    expect(readMix("1980")).toBeUndefined();
    expect(readLog()).toEqual({ [day]: { guesses: [1970] } });
    expect(parseChallenge("#mix/__proto__", day)).toBeNull();
  });
});

describe("Music rotation", () => {
  it("moves only recent tracks to the back and preserves all available cards", () => {
    const source = ALL_SONGS.slice(0, 25);
    const recent = source.slice(3, 10).map(song => song.id);
    const deck = musicDeck(source, [...recent, "unknown", ...recent]);
    expect(deck).toHaveLength(source.length);
    expect(new Set(deck)).toEqual(new Set(source));
    expect(new Set(deck.slice(-recent.length).map(song => song.id))).toEqual(new Set(recent));
  });
  it("can still play small filters after seeing every song, oldest first", () => {
    const two = ALL_SONGS.slice(0, 2);
    expect(musicDeck(two, [two[1].id, two[0].id])).toEqual([two[1], two[0]]);
  });
  it("remembers at most 250 unique draws and tolerates blocked storage", () => {
    mockStorage();
    rememberDraw(ALL_SONGS.slice(0, 300).map(s => s.id));
    rememberDraw(["card-80", "card-80"]);
    expect(readRecent()).toHaveLength(250);
    expect(readRecent().at(-1)).toBe("card-80");
    expect(readRecent()[0]).toBe("card-51");
    vi.stubGlobal("localStorage", undefined);
    expect(readRecent()).toEqual([]);
    expect(() => rememberDraw(["card-1"])).not.toThrow();
    expect(readLog()).toEqual({});
  });
});
