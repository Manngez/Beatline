import { describe, expect, it, vi } from "vitest";
import { participantState, turnDj } from "../utils/participantState";
import { getHistoryEvents } from "../data/history";
import { getSongsForCategory } from "../data/songs";
import type { GameState, Player, Song } from "../types";
import { gameReducer, isValidPlacement } from "./useGame";

vi.mock("../utils/sounds", () => ({
  playBankSound: vi.fn(),
  playSuccessSound: vi.fn(),
  playWinSound: vi.fn(),
  playWrongSound: vi.fn(),
}));

const song = (id: string, year: number): Song => ({ id, title: id, artist: "Test", year, decade: `${Math.floor(year / 10) * 10}-tal`, category: "pop", contentType: "music" });
const player = (id: string, timeline: Song[], tokens = 2): Player => ({ id, name: id, color: "#fff", timeline, tokens });
const listeningState = (overrides: Partial<GameState> = {}): GameState => {
  const base = song("base", 2000);
  return {
    phase: "listening",
    players: [player("stable-a", [base]), player("stable-b", [song("b", 1990)])],
    deck: [song("next", 2010)],
    currentPlayerIndex: 0,
    currentSong: song("guess", 2005),
    placementSlot: null,
    roundCards: [],
    workingTimeline: [base],
    useTokens: true,
    category: "mixed",
    contentMode: "music",
    historyCategory: "all",
    winnerId: null,
    message: "",
    lastResult: null,
    streak: 0,
    revealedSong: null,
    ...overrides,
  };
};

describe("separate content databases", () => {
  it("never includes historical events in the mixed music deck", () => {
    expect(getSongsForCategory("mixed").every((card) => card.contentType !== "history")).toBe(true);
  });

  it("returns only history records from the history database", () => {
    const events = getHistoryEvents("all");
    expect(events.length).toBeGreaterThanOrEqual(500);
    expect(new Set(events.map((card) => card.id)).size).toBe(events.length);
    expect(events.every((card) => card.contentType === "history")).toBe(true);
    expect(Math.min(...events.map((card) => card.year))).toBe(1900);
    expect(Math.max(...events.map((card) => card.year))).toBe(2025);
  });

  it("starts a history match with stable supplied player IDs", () => {
    const next = gameReducer(listeningState({ phase: "setup", players: [], deck: [], currentSong: null, workingTimeline: [] }), {
      type: "START_GAME",
      players: [{ id: "host", name: "Anna" }, { id: "guest-1", name: "Bertil" }],
      useTokens: true,
      category: "mixed",
      contentMode: "history",
      historyCategory: "all",
    });
    expect(next.contentMode).toBe("history");
    expect(next.players.map((item) => item.id)).toEqual(["host", "guest-1"]);
    expect(next.players.every((item) => item.timeline[0].contentType === "history")).toBe(true);
  });
});

describe("room messages", () => {
  it("keeps all upcoming cards on the host while preserving the player's controls", () => {
    const host = listeningState({ deck: getSongsForCategory("mixed") });
    const data = participantState(host);
    const guest = gameReducer(listeningState(), { type: "SET_REMOTE_STATE", state: data });
    expect(guest.deck).toEqual([]);
    expect(guest.remainingCards).toBe(host.deck.length);
    expect(guest.currentSong).toEqual(host.currentSong);
    expect(guest.workingTimeline).toEqual(host.workingTimeline);
    expect(JSON.stringify(guest).length).toBeLessThan(2000);
    expect(guest.remainingCards).toBeGreaterThanOrEqual(309);
    expect(participantState(listeningState({ deck: [] })).remainingCards).toBe(0);
  });
});

describe("rotating music presenter", () => {
  const start = () => listeningState({
    rotatingDj: true,
    deck: [song("next", 2010), song("last", 1980)],
  });
  const ready = (s: GameState) => gameReducer(s, { type: "DJ", command: "ready", remaining: s.deck.length });

  it("only sends the title and artist to the presenter, then reveals the result to all", () => {
    const state = start();
    expect(turnDj(state)?.id).toBe("stable-b");
    const cue = participantState(state, "stable-b");
    expect(cue.currentSong).toBeNull();
    expect(cue.djTrack).toEqual({ title: "guess", artist: "Test" });
    for (const id of ["stable-a", "other", undefined]) {
      expect(JSON.stringify(participantState(state, id))).not.toContain("guess");
    }
    const live = ready(state);
    expect(participantState(live, "stable-b").djTrack).toBeUndefined();
    const result = gameReducer(live, { type: "PLACE_CARD", slotIndex: 1 });
    expect(participantState(result, "stable-a").revealedSong).toEqual(state.currentSong);
  });

  it("blocks early guesses, repeated handovers and late ready messages after a redraw", () => {
    const state = start();
    expect(gameReducer(state, { type: "PLACE_CARD", slotIndex: 0 })).toBe(state);
    expect(gameReducer(state, { type: "SKIP_SONG" })).toBe(state);
    expect(gameReducer(state, { type: "REDRAW_AUDIO_FAIL" })).toBe(state);
    const newSong = gameReducer(state, { type: "DJ", command: "redraw", remaining: 2 });
    expect(newSong.currentSong?.id).toBe("next");
    expect(newSong.players[0].tokens).toBe(2);
    expect(gameReducer(newSong, { type: "DJ", command: "ready", remaining: 2 })).toBe(newSong);
    const live = ready(newSong);
    expect(ready(live)).toBe(live);
    const skipped = gameReducer(live, { type: "SKIP_SONG" });
    expect(skipped.players[0].tokens).toBe(1);
    expect(skipped.djReady).toBe(false);
    expect(turnDj(skipped)?.id).toBe("stable-b");
    expect(gameReducer(skipped, { type: "DJ", command: "redraw", remaining: 0 })).toBe(skipped);
  });

  it("retains the presenter on a streak and rotates after banking or a miss", () => {
    const first = gameReducer(ready(start()), { type: "PLACE_CARD", slotIndex: 1 });
    const bonus = gameReducer(first, { type: "CONTINUE_ROUND" });
    expect(bonus.djReady).toBe(false);
    expect(turnDj(bonus)?.id).toBe("stable-b");
    for (const slotIndex of [0, 2]) {
      const result = gameReducer(ready(bonus), { type: "PLACE_CARD", slotIndex });
      const next = gameReducer(result, { type: "BANK_AND_END" });
      expect(next.players[0].timeline.length).toBe(slotIndex ? 3 : 1);
      expect(next.currentPlayerIndex).toBe(1);
      expect(next.djReady).toBe(false);
      expect(turnDj(next)?.id).toBe("stable-a");
    }
  });

  it("enables the option only in multiplayer music", () => {
    for (const contentMode of ["history", "music"] as const) {
      for (const count of [1, 2]) {
        const match = gameReducer(start(), {
          type: "START_GAME", category: "mixed", players: start().players.slice(0, count),
          contentMode, historyCategory: "all", rotatingDj: true, useTokens: false,
        });
        expect(!!turnDj(match)).toBe(contentMode === "music" && count > 1);
      }
    }
  });
});

describe("isValidPlacement", () => {
  const timeline = [song("a", 1990), song("b", 2000)];
  it("accepts valid positions before, between and after cards", () => {
    expect(isValidPlacement(timeline, song("x", 1980), 0)).toBe(true);
    expect(isValidPlacement(timeline, song("x", 1995), 1)).toBe(true);
    expect(isValidPlacement(timeline, song("x", 2010), 2)).toBe(true);
  });
  it("accepts cards with the same year on either adjacent slot", () => {
    expect(isValidPlacement(timeline, song("x", 2000), 1)).toBe(true);
    expect(isValidPlacement(timeline, song("x", 2000), 2)).toBe(true);
  });
  it("rejects negative, fractional and out-of-range positions", () => {
    expect(isValidPlacement(timeline, song("x", 1995), -1)).toBe(false);
    expect(isValidPlacement(timeline, song("x", 1995), 1.5)).toBe(false);
    expect(isValidPlacement(timeline, song("x", 1995), 3)).toBe(false);
  });
});

describe("gameReducer", () => {
  it("ignores an invalid placement action", () => {
    const state = listeningState();
    expect(gameReducer(state, { type: "PLACE_CARD", slotIndex: 99 })).toBe(state);
  });
  it("clears the round pot after a wrong answer", () => {
    const safe = song("safe", 2000); const potCard = song("pot", 2005);
    const state = listeningState({ currentSong: song("wrong", 1980), roundCards: [potCard], workingTimeline: [safe, potCard], streak: 1 });
    const next = gameReducer(state, { type: "PLACE_CARD", slotIndex: 2 });
    expect(next.lastResult).toBe("wrong"); expect(next.roundCards).toEqual([]); expect(next.workingTimeline).toEqual(state.players[0].timeline);
  });
  it("banks cards, awards a streak token and ends the turn", () => {
    const banked = song("banked", 2000); const earned = song("earned", 2005);
    const state = listeningState({ phase: "result", currentSong: null, players: [player("stable-a", [banked], 2), player("stable-b", [song("b", 1990)])], workingTimeline: [banked, earned], roundCards: [earned], lastResult: "correct", streak: 3, revealedSong: earned });
    const next = gameReducer(state, { type: "BANK_AND_END" });
    expect(next.players[0].timeline).toEqual([banked, earned]); expect(next.players[0].tokens).toBe(3); expect(next.currentPlayerIndex).toBe(1);
  });
  it("declares a winner when banking the tenth card", () => {
    const nine = Array.from({ length: 9 }, (_, index) => song(`s${index}`, 1980 + index)); const tenth = song("tenth", 2000);
    const state = listeningState({ phase: "result", currentSong: null, players: [player("stable-a", nine), player("stable-b", [song("b", 1970)])], workingTimeline: [...nine, tenth], roundCards: [tenth], lastResult: "correct", streak: 1, revealedSong: tenth });
    const next = gameReducer(state, { type: "BANK_AND_END" });
    expect(next.phase).toBe("game-over"); expect(next.winnerId).toBe("stable-a");
  });
  it("keeps stable player IDs through a turn transition", () => {
    const state = listeningState({ phase: "result", currentSong: null, lastResult: "wrong", revealedSong: song("wrong", 1980) });
    const next = gameReducer(state, { type: "BANK_AND_END" });
    expect(next.players.map((item) => item.id)).toEqual(["stable-a", "stable-b"]); expect(next.currentPlayerIndex).toBe(1);
  });
});
