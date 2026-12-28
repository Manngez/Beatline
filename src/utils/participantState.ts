import type { GameState } from "../types";

// The last guesser presents the next player's whole turn, including bonus cards.
// The room owner is independent of this role.
export function turnDj(state: GameState) {
  const { players, currentPlayerIndex } = state;
  if (!state.rotatingDj || state.contentMode !== "music" || players.length < 2) return;
  return players[(currentPlayerIndex + players.length - 1) % players.length];
}

export type DjAction = { type: "DJ"; command: "ready" | "redraw"; remaining: number };

// Guests only need the number of draws left to enable Skip and Continue.
// Keeping the unplayed deck on the host also avoids resending thousands of cards.
export function participantState(state: GameState, viewerId?: string): GameState {
  const snapshot: GameState = { ...state, remainingCards: state.deck.length, deck: [] };
  const dj = turnDj(state);
  if (dj) {
    snapshot.currentSong = null;
    delete snapshot.djTrack;
    if (dj.id === viewerId && state.phase === "listening" && !state.djReady && state.currentSong) {
      const { title, artist } = state.currentSong;
      snapshot.djTrack = { title, artist };
    }
  }
  return snapshot;
}
