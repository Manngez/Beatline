import { randomCode } from "./invites";
import type { GamePhase } from "../types";

const endpoint = "https://beatline-spelstatistik.mangelindkvist.chatgpt.site/tick";

// A fresh key for each POST, reused only on retry. Never store it on the device.
async function count(mode: "five" | "match", step: "start" | "finish", seats: number) {
  try {
    const body = ["v2", randomCode(), mode, step, seats].join("|");
    for (let attempt=0; attempt<3; attempt++) {
      if (attempt) await new Promise(resolve=>setTimeout(resolve, attempt*1200));
      try {
        const response = await fetch(endpoint, {method:"POST", body, credentials:"omit",
          referrerPolicy:"no-referrer", redirect:"error", keepalive:true,
          signal:typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(6000) : undefined});
        if (response.ok || (response.status>=400 && response.status<500)) return;
      } catch { /* Retry temporary failures without delaying play. */ }
    }
  } catch { /* Never block the game if browser APIs are missing. */ }
}

export function report(guesses: number) {
  if (guesses === 1) return count("five", "start", 1);
  if (guesses === 5) return count("five", "finish", 0);
}

export function reportMatch(previous: GamePhase, phase: GamePhase, seats: number, guest: boolean) {
  if (guest || previous === phase) return;
  if (phase === "listening" && (previous === "setup" || previous === "game-over"))
    return count("match", "start", seats);
  if (phase === "game-over" && (previous === "listening" || previous === "result"))
    return count("match", "finish", 0);
}
