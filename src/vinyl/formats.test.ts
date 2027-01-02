import { afterEach, expect, it, vi } from "vitest";
import { readFormat, saveFormat, stepFormat, swipeStep } from "./formats";

afterEach(() => vi.unstubAllGlobals());

it("swipes in both directions and wraps at either end", () => {
  const left = swipeStep(-80, 10, 340);
  const right = swipeStep(80, 10, 340);
  expect(stepFormat("vinyl", left)).toBe("cassette");
  expect(stepFormat("cassette", left)).toBe("cd");
  expect(stepFormat("cd", left)).toBe("winamp");
  expect(stepFormat("winamp", left)).toBe("minidisc");
  expect(stepFormat("minidisc", left)).toBe("reel");
  expect(stepFormat("reel", left)).toBe("jukebox");
  expect(stepFormat("jukebox", left)).toBe("boom");
  const last = ["boom", "walkman", "car", "ipod", "mp3", "gramophone", "vinyl"] as const;
  for (const [i, name] of last.slice(1).entries()) {
    expect(stepFormat(last[i], left)).toBe(name);
    expect(stepFormat(name, right)).toBe(last[i]);
  }
  expect(stepFormat("boom", right)).toBe("jukebox");
  expect(stepFormat("jukebox", right)).toBe("reel");
  expect(stepFormat("reel", right)).toBe("minidisc");
  expect(stepFormat("minidisc", right)).toBe("winamp");
  expect(stepFormat("winamp", right)).toBe("cd");
  expect(stepFormat("cd", right)).toBe("cassette");
  expect(stepFormat("cassette", right)).toBe("vinyl");
});

it("allows a shorter swipe on the game board and ignores taps and page scrolls", () => {
  expect(swipeStep(36, 7, 210)).toBe(-1);
  expect(swipeStep(36, 7, 400)).toBe(0);
  expect(swipeStep(-10, 3, 210)).toBe(0);
  expect(swipeStep(85, 140, 320)).toBe(0);
  expect(swipeStep(-91, 87, 320)).toBe(0);
});

it("remembers a valid choice and falls back to vinyl when storage is invalid or blocked", () => {
  const values = new Map<string,string>();
  vi.stubGlobal("localStorage", {
    getItem: (key:string) => values.get(key),
    setItem: (key:string, value:string) => values.set(key, value),
  });
  expect(readFormat()).toBe("vinyl");
  saveFormat("cd");
  expect(readFormat()).toBe("cd");
  saveFormat("winamp");
  expect(readFormat()).toBe("winamp");
  saveFormat("minidisc");
  expect(readFormat()).toBe("minidisc");
  saveFormat("reel");
  expect(readFormat()).toBe("reel");
  for (const item of ["walkman", "car", "ipod", "mp3", "gramophone"] as const) {
    saveFormat(item);
    expect(readFormat()).toBe(item);
  }
  values.set("beatline.player.format", "invalid");
  expect(readFormat()).toBe("vinyl");
  vi.stubGlobal("localStorage", undefined);
  expect(() => saveFormat("cassette")).not.toThrow();
  expect(readFormat()).toBe("vinyl");
});
