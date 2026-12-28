import Peer from "peerjs";
import { RoomLink } from "./roomLink";
import { relayTicket } from "./roomRelay";
import { participantState, type DjAction } from "./participantState";
import type { GameState } from "../types";

export type LobbyPlayer = { id: string; name: string; ready: boolean; isHost: boolean; connected: boolean };
export type RemoteAction =
  | DjAction
  | { type: "PLACE_CARD"; slotIndex: number }
  | { type: "CONTINUE_ROUND" }
  | { type: "BANK_AND_END" }
  | { type: "SKIP_SONG" }
  | { type: "REDRAW_AUDIO_FAIL" }
  | { type: "RESET" };
export type NetworkMessage =
  | { type: "STATE"; state: GameState }
  | { type: "ACTION"; action: RemoteAction; playerId: string }
  | { type: "JOIN"; name: string; playerId: string }
  | { type: "LEAVE"; playerId: string }
  | { type: "IDENTITY"; playerId: string }
  | { type: "DENIED"; reason: "full" | "started" | "invalid" }
  | { type: "READY"; ready: boolean }
  | { type: "PLAY_AUDIO"; songId: string; requestId: number }
  | { type: "LOBBY"; players: LobbyPlayer[] };

const ACTION_TYPES = new Set(["CONTINUE_ROUND", "BANK_AND_END", "SKIP_SONG", "REDRAW_AUDIO_FAIL", "RESET"]);
const SERVICE_ERROR = "Ingen kontakt med rumstjänsten. Kontrollera internetanslutningen och försök igen.";
const BROWSER_ERROR = "Öppna Beatline direkt i Chrome eller Safari och försök igen.";
const NO_ANSWER = "Ingen kontakt med spelledaren. Öppna den senaste versionen av Beatline på båda enheterna och kontrollera att lobbyn är öppen.";
const options = { config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] } };

export function normalizeRoomCode(value: string) { return value.normalize("NFC").trim().replace(/\s+/g, " "); }
export function roomPeerId(code: string) {
  const bytes = new TextEncoder().encode(normalizeRoomCode(code).toLocaleLowerCase("sv-SE"));
  const id = "beatline-" + btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  // Preserve existing IDs except where the encoded characters are invalid in PeerJS.
  if (/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(id)) return id;
  return "beatlinex-" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function makePlayerId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `guest-${crypto.randomUUID()}`;
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
export function getStoredPlayerId(code: string) {
  const key = "beatline-player-" + roomPeerId(code);
  const created = makePlayerId();
  try {
    const stored = localStorage.getItem(key);
    if (stored?.startsWith("guest-")) return stored;
    localStorage.setItem(key, created);
  } catch { /* Private browsing may disable storage. */ }
  return created;
}
function isRemoteAction(value: unknown): value is RemoteAction {
  if (!value || typeof value !== "object" || !("type" in value) || typeof value.type !== "string") return false;
  if (value.type === "DJ") return "command" in value && (value.command === "ready" || value.command === "redraw")
    && "remaining" in value && Number.isInteger(value.remaining) && Number(value.remaining) >= 0;
  if (value.type === "PLACE_CARD") return "slotIndex" in value && Number.isInteger(value.slotIndex) && Number(value.slotIndex) >= 0;
  return ACTION_TYPES.has(value.type);
}

type Events = {
  onProgress: (text: string) => void;
  onError: (message: string) => void;
  onLobby: (players: LobbyPlayer[]) => void;
};

export function hostRoom(code: string, initial: LobbyPlayer[], events: Events & {
  state: () => GameState;
  onAction: (action: RemoteAction, id: string) => void;
  onOpen: () => void;
}) {
  const peer = new Peer(roomPeerId(code), options);
  const pending = new Set<RoomLink>();
  const guests = new Map<string, RoomLink>();
  let lobby = initial;
  let stopped = false;
  let opened = false;
  let retrying = false;
  let timer: ReturnType<typeof setTimeout>;
  function broadcast(message: NetworkMessage) {
    guests.forEach(link => link.send(message));
  }
  function update(players: LobbyPlayer[]) {
    lobby = players;
    events.onLobby(players);
    broadcast({ type: "LOBBY", players });
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    pending.forEach(link => link.close());
    guests.forEach(link => link.close());
    guests.clear();
    peer.destroy();
  }
  function fail(message: string) {
    if (stopped) return;
    stop();
    // A failed host restart cannot leave "ready" ghosts in the lobby.
    events.onLobby(events.state().phase === "setup" ? lobby.filter(p => p.isHost)
      : lobby.map(p => p.isHost ? p : { ...p, ready: false, connected: false }));
    events.onError(message);
  }
  function watch() { timer = setTimeout(() => fail(SERVICE_ERROR), 11000); }
  watch();
  events.onProgress("Öppnar rummet…");
  peer.on("open", () => {
    if (stopped) return;
    clearTimeout(timer);
    opened = true;
    retrying = false;
    events.onOpen();
  });
  peer.on("disconnected", () => {
    if (stopped) return;
    if (!opened || retrying || peer.destroyed) return fail(SERVICE_ERROR);
    retrying = true;
    events.onProgress("Återansluter rummet…");
    timer = setTimeout(() => {
      if (stopped) return;
      watch();
      try { peer.reconnect(); } catch { fail(SERVICE_ERROR); }
    }, 850);
  });
  peer.on("error", err => {
    if (err.type === "unavailable-id") fail("Rumskoden används redan. Välj en annan kod.");
    else if (err.type === "browser-incompatible") fail(BROWSER_ERROR);
    else if (err.type === "invalid-id") fail("Välj en annan rumskod.");
    // PeerJS emits 'disconnected' after a signalling outage. Negotiation
    // errors for a single guest must not bring the other players down.
    else if (!opened && err.type !== "webrtc") fail(SERVICE_ERROR);
  });

  peer.on("connection", direct => {
    if (stopped || pending.size >= 8) { direct.close(); return; }
    const link = new RoomLink(direct, "host");
    pending.add(link);
    let id: string | undefined;
    link.onClose = () => {
      pending.delete(link);
      if (stopped || !id || guests.get(id) !== link) return;
      guests.delete(id);
      update(events.state().phase === "setup" ? lobby.filter(p => p.id !== id)
        : lobby.map(p => p.id === id ? { ...p, connected: false, ready: false } : p));
    };
    link.onData = raw => {
      if (stopped || !raw || typeof raw !== "object") return;
      const message = raw as NetworkMessage;
      if (!id && message.type === "JOIN") {
        const { playerId, name } = message;
        const existing = lobby.find(p => p.id === playerId);
        const reason = typeof playerId !== "string" || !playerId.startsWith("guest-") ||
          playerId.length > 100 || typeof name !== "string" || !name.trim() ? "invalid"
          : existing ? undefined : events.state().phase !== "setup" ? "started"
          : lobby.length >= 6 ? "full" : undefined;
        if (reason) {
          link.send({ type: "DENIED", reason } satisfies NetworkMessage);
          link.onData = undefined;
          return;
        }
        // Replace the mapping *before* closing an old connection so its
        // close event cannot remove the reconnected player.
        id = playerId;
        const previous = guests.get(id);
        guests.set(id, link);
        previous?.close();
        pending.delete(link);
        link.confirm();
        link.send({ type: "IDENTITY", playerId: id } satisfies NetworkMessage);
        const player = { id, name: name.trim().slice(0, 16), ready: existing?.ready ?? false, isHost: false, connected: true };
        update(existing ? lobby.map(p => p.id === id ? player : p) : [...lobby, player]);
        link.send({ type: "STATE", state: participantState(events.state(), id) } satisfies NetworkMessage);
        return;
      }
      if (!id || guests.get(id) !== link) return;
      if (message.type === "LEAVE" && message.playerId === id) link.close();
      if (message.type === "READY" && typeof message.ready === "boolean")
        update(lobby.map(p => p.id === id ? { ...p, ready: message.ready } : p));
      if (message.type === "ACTION" && message.playerId === id && isRemoteAction(message.action))
        events.onAction(message.action, id);
    };
  });

  return {
    stop,
    publish: (state: GameState) => guests.forEach((link, id) =>
      link.send({ type: "STATE", state: participantState(state, id) } satisfies NetworkMessage)),
    send: (id: string, message: NetworkMessage) => guests.get(id)?.send(message),
  };
}

export function joinHost(code: string, id: string, name: string, events: Events & {
  onOpen: (link: RoomLink) => void;
  onState: (state: GameState) => void;
  onAudio: (request: { songId: string; requestId: number }) => void;
}) {
  let cancel = () => {};
  function start(attempt: number) {
    // The persistent player ID survives retries. The short-lived PeerJS ID
    // skips a separate HTTP request for an ID and never collides on reload.
    const peer = new Peer("beatline-" + makePlayerId(), options);
    let link: RoomLink | undefined;
    let stopped = false;
    let accepted = false;
    let state: GameState | undefined;
    let lobby: LobbyPlayer[] | undefined;
    let error = SERVICE_ERROR;
    const progress = (text: string) => events.onProgress(text + " · Försök " + attempt + " av 2");
    progress("Kontaktar rumstjänsten");
    const timer = setTimeout(() => fail(error), 11000);
    cancel = () => {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      link?.close();
      peer.destroy();
    };
    function fail(message: string, retry = true) {
      if (stopped) return;
      cancel();
      if (retry && !accepted && attempt === 1) {
        const retryTimer = setTimeout(() => start(2), 500);
        cancel = () => clearTimeout(retryTimer);
      } else events.onError(message);
    }
    peer.on("error", err => {
      if (stopped || accepted) return;
      if (err.type === "peer-unavailable") fail("Rummet hittades inte. Kontrollera rumskoden och att spelledaren har lobbyn öppen.", false);
      else if (err.type === "browser-incompatible") fail(BROWSER_ERROR, false);
      else if (!link) fail(SERVICE_ERROR);
    });
    peer.on("open", () => {
      if (stopped || link) return;
      progress("Ansluter till spelledaren");
      error = NO_ANSWER;
      try {
        const direct = peer.connect(roomPeerId(code), {
          reliable: true, metadata: { beatline: relayTicket() }
        });
        link = new RoomLink(direct, "guest");
      } catch { fail(BROWSER_ERROR); return; }
      const current = link;
      current.onRelay = () => progress("Provar en reservanslutning");
      current.onOpen = () => {
        if (stopped) return;
        progress("Väntar på bekräftelse från spelledaren");
        current.send({ type: "JOIN", name, playerId: id } satisfies NetworkMessage);
      };
      current.onClose = () => fail(accepted ? "Anslutningen bröts. Tryck på Återanslut." : error);
      current.onData = raw => {
        if (stopped || !raw || typeof raw !== "object") return;
        const message = raw as NetworkMessage;
        if (message.type === "DENIED") {
          fail(message.reason === "full" ? "Rummet är fullt. Högst sex spelare kan vara med."
            : message.reason === "started" ? "Matchen har redan börjat. Vänta till nästa match."
            : "Kunde inte gå med. Kontrollera ditt namn och försök igen.", false);
          return;
        }
        if (message.type === "LOBBY" && Array.isArray(message.players)) {
          lobby = message.players;
          if (accepted) events.onLobby(lobby);
        }
        if (message.type === "STATE" && Array.isArray(message.state?.players)) {
          state = message.state;
          if (accepted) events.onState(state);
        }
        // Older hosts send a preliminary snapshot before processing JOIN.
        // Do not display a lobby or a match until we have our own seat.
        if (!accepted && state && lobby?.some(p => p.id === id && p.connected && !p.isHost)) {
          accepted = true;
          clearTimeout(timer);
          current.confirm();
          events.onOpen(current);
          events.onLobby(lobby);
          events.onState(state);
        }
        if (accepted && message.type === "PLAY_AUDIO" && typeof message.songId === "string" && typeof message.requestId === "number")
          events.onAudio({ songId: message.songId, requestId: message.requestId });
      };
    });
  }
  start(1);
  return () => cancel();
}
