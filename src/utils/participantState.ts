import type { GameState } from "../types";

// Guests only need the number of draws left to enable Skip and Continue.
// Keeping the unplayed deck on the host also avoids resending thousands of cards.
export function participantState(state: GameState): GameState {
  return { ...state, remainingCards: state.deck.length, deck: [] };
}
