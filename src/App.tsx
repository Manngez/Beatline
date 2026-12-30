import { DjOption } from "./components/DjPanel";
import { turnDj, type DjAction } from "./utils/participantState";
import { DailyFive } from "./components/DailyFive";
import { reportMatch } from "./data/spread";
import { parseChallenge } from "./data/five";
import type { RoomLink } from "./utils/roomLink";
import { getStoredPlayerId, hostRoom, joinHost, normalizeRoomCode, type LobbyPlayer, type NetworkMessage, type RemoteAction } from "./utils/rooms";
import { rememberDraw } from "./data/rotation";
import { Marquee } from "./vinyl/Vinyl";
import { MusicFilters } from "./components/MusicFilters";
import { getSongsForCategory, type Filters } from "./data/songs";
import { StartOverlay } from "./components/StartOverlay";
import { useCallback, useMemo, useEffect, useRef, useState } from "react";
import { GameBoard } from "./components/GameBoard";
import { ParticipantBoard } from "./components/ParticipantBoard";
import { MusicPlayer, primeRemoteAudioPlayback } from "./components/MusicPlayer";
import { SetupScreen } from "./components/SetupScreen";
import { type AudioTarget } from "./components/SongQrCard";
import { useGame } from "./hooks/useGame";
import { HISTORY_CATEGORY_META, type GameContentMode, type GameState, type HistoryCategory } from "./types";

type PlayMode = "chooser" | "local" | "online";
type OnlineRole = "offline" | "host" | "guest";
type OnlineStatus = "idle" | "connecting" | "connected" | "error";

const HISTORY_CATEGORIES: HistoryCategory[] = ["all", "world", "sweden", "science", "culture", "sport", "society"];

const matchKey = "beatline.local.v1";

function readMatch(): GameState | undefined {
  try {
    const saved = JSON.parse(sessionStorage.getItem(matchKey) ?? "null");
    // A v1 music save contains the entire retired deck. History saves remain valid.
    if (saved?.contentMode !== "history" &&
        !saved?.players?.[0]?.timeline?.[0]?.id?.startsWith("card-")) return;
    if (saved?.players?.[saved.currentPlayerIndex] && Array.isArray(saved.deck) &&
        Array.isArray(saved.workingTimeline) && Array.isArray(saved.roundCards) &&
        ((saved.phase === "listening" && saved.currentSong) ||
         (saved.phase === "result" && saved.revealedSong))) return saved;
  } catch { /* Storage is optional in private browsing. */ }
}

export default function App() {
  const [challenge, setChallenge] = useState(() => parseChallenge(location.hash));
  // Keep only user-selected files in memory, separate from saved and shared game data.
  const [musicFiles, setMusicFiles] = useState(() => new Map<string, File>());
  useEffect(() => {
    const sync = () => setChallenge(parseChallenge(location.hash));
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const [saved] = useState(readMatch);
  const { state, startGame, placeCard, continueRound, bankAndEnd, skipSong, redrawAudioFail, setRemoteState, reset, djAction } = useGame(saved);
  const [playMode, setPlayMode] = useState<PlayMode>(saved ? "local" : "chooser");
  const [previous, setPrevious] = useState<GameState | undefined>();
  useEffect(() => {
    if (playMode !== "local") return;
    try {
      if (state.phase === "listening" || state.phase === "result")
        sessionStorage.setItem(matchKey, JSON.stringify(state));
      else sessionStorage.removeItem(matchKey);
    } catch { /* Keep playing even when storage is unavailable. */ }
  }, [playMode, state]);
  const [audioTarget, setAudioTarget] = useState<AudioTarget>("both");
  const [role, setRole] = useState<OnlineRole>("offline");
  // A restored match already started. Only the host reports room transitions.
  const lastPhase = useRef(state.phase);
  useEffect(() => {
    const previous = lastPhase.current;
    lastPhase.current = state.phase;
    void reportMatch(previous, state.phase, state.players.length, role === "guest");
  }, [state.phase, state.players.length, role]);
  useEffect(() => {
    if (role !== "guest" && state.contentMode === "music" && state.players.length &&
        state.players.every(player => player.timeline.length === 1)) {
      rememberDraw(state.players.map(player => player.timeline[0].id));
    }
  }, [state.players, role, state.contentMode]);
  const drawnId = state.currentSong?.id;
  useEffect(() => {
    if (drawnId && role !== "guest" && state.contentMode === "music")
      rememberDraw([drawnId]);
  }, [drawnId, role, state.contentMode]);
  const [status, setStatus] = useState<OnlineStatus>("idle");
  const [progress, setProgress] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [onlineError, setOnlineError] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayer[]>([]);
  const [filters,setFilters]=useState<Filters>({});
  const matches=useMemo(()=>getSongsForCategory("mixed",filters).length,[filters]);
  const [contentMode, setContentMode] = useState<GameContentMode>("music");
  const [historyCategory, setHistoryCategory] = useState<HistoryCategory>("all");
  const [rotatingDj, setRotatingDj] = useState(false);
  const [useTokens, setUseTokens] = useState(true);
  const [pendingAction, setPendingAction] = useState(false);
  const [remoteAudioRequest, setRemoteAudioRequest] = useState<{ songId: string; requestId: number } | null>(null);

  const hostRef = useRef<ReturnType<typeof hostRoom> | null>(null);
  const hostConnectionRef = useRef<RoomLink | null>(null);
  const stopGuestRef = useRef<(() => void) | null>(null);
  const stateRef = useRef(state);
  const lobbyRef = useRef(lobbyPlayers);
  stateRef.current = state;

  const onLobby = useCallback((players: LobbyPlayer[]) => {
    lobbyRef.current = players;
    setLobbyPlayers(players);
  }, []);
  const onError = useCallback((message: string) => {
    setStatus("error");
    setPendingAction(false);
    setOnlineError(message);
  }, []);
  const onProgress = useCallback((text: string) => {
    setStatus("connecting");
    setOnlineError("");
    setProgress(text);
  }, []);
  const closeTransport = useCallback(() => {
    stopGuestRef.current?.();
    stopGuestRef.current = null;
    hostConnectionRef.current = null;
    hostRef.current?.stop();
    hostRef.current = null;
  }, []);
  useEffect(() => closeTransport, [closeTransport]);

  const currentTurnPlayerId = state.phase === "setup" ? "" : state.players[state.currentPlayerIndex]?.id ?? "";
  const dj = turnDj(state);
  const waitingForDj = dj && state.phase === "listening" && !state.djReady;
  const djSeat = waitingForDj && lobbyPlayers.find(player => player.id === dj.id);
  const currentLobbyPlayer = djSeat && !djSeat.connected ? djSeat :
    lobbyPlayers.find((player) => player.id === currentTurnPlayerId);
  const currentPlayerConnected = role === "offline" || currentLobbyPlayer?.connected === true;
  const isMyTurn = role === "offline" || (currentTurnPlayerId === playerId && status === "connected");
  const myPlayerIndex = Math.max(0, state.players.findIndex((player) => player.id === playerId));

  const applyRemoteAction = useCallback((action: RemoteAction, senderId: string) => {
    const activeId = stateRef.current.players[stateRef.current.currentPlayerIndex]?.id;
    if (action.type === "RESET") { if (senderId === "host") reset(); return; }
    if (!activeId || !lobbyRef.current.find((player) => player.id === senderId)?.connected) return;
    if (action.type === "DJ") {
      if (turnDj(stateRef.current)?.id === senderId) djAction(action);
      return;
    }
    if (senderId !== activeId) return;
    switch (action.type) {
      case "PLACE_CARD": if (action.slotIndex <= stateRef.current.workingTimeline.length) placeCard(action.slotIndex); break;
      case "CONTINUE_ROUND": continueRound(); break;
      case "BANK_AND_END": bankAndEnd(); break;
      case "SKIP_SONG": skipSong(); break;
      case "REDRAW_AUDIO_FAIL": redrawAudioFail(); break;
    }
  }, [bankAndEnd, continueRound, djAction, placeCard, redrawAudioFail, reset, skipSong]);

  const openHostTransport = useCallback((code: string) => {
    closeTransport();
    hostRef.current = hostRoom(code, lobbyRef.current, {
      state: () => stateRef.current, onAction: applyRemoteAction, onProgress, onError, onLobby,
      onOpen: () => setStatus("connected"),
    });
  }, [applyRemoteAction, closeTransport, onError, onLobby, onProgress]);

  const finishOnline = useCallback((edit: boolean) => {
    if (role === "guest" && playerId && hostConnectionRef.current?.open)
      hostConnectionRef.current.send({ type: "LEAVE", playerId } satisfies NetworkMessage);
    closeTransport();
    setRole("offline");
    setStatus("idle");
    if (!edit) { setRoomCode(""); setJoinCode(""); }
    onLobby([]);
    setPlayerId("");
    setOnlineError("");
    setPendingAction(false);
    setRemoteAudioRequest(null);
    setPlayMode(edit ? "online" : "chooser");
    reset();
  }, [closeTransport, onLobby, playerId, reset, role]);
  const leaveOnline = () => finishOnline(false);

  const createRoom = useCallback(() => {
    const code = normalizeRoomCode(roomCode);
    if (!playerName.trim()) { setOnlineError("Skriv ditt namn först."); return; }
    if (!code) { setOnlineError("Skriv en rumskod först."); return; }
    reset();
    setRotatingDj(false);
    setRole("host");
    setRoomCode(code);
    setPlayerId("host");
    onLobby([{ id: "host", name: playerName.trim(), ready: true, isHost: true, connected: true }]);
    openHostTransport(code);
  }, [onLobby, openHostTransport, playerName, reset, roomCode]);

  const connectGuest = useCallback((code: string, id: string) => {
    closeTransport();
    setRole("guest");
    setJoinCode(code);
    setPlayerId(id);
    setPendingAction(false);
    stopGuestRef.current = joinHost(code, id, playerName.trim(), {
      onProgress, onError, onLobby, onAudio: setRemoteAudioRequest,
      onState: remote => { setRemoteState(remote); setPendingAction(false); },
      onOpen: link => { hostConnectionRef.current = link; setStatus("connected"); },
    });
  }, [closeTransport, onError, onLobby, onProgress, playerName, setRemoteState]);

  const joinRoom = useCallback(() => {
    const code = normalizeRoomCode(joinCode);
    if (!playerName.trim()) { setOnlineError("Skriv ditt namn först."); return; }
    if (!code) { setOnlineError("Skriv rumskoden först."); return; }
    connectGuest(code, getStoredPlayerId(code));
  }, [connectGuest, joinCode, playerName]);
  const reconnectRoom = useCallback(() => {
    if (status !== "error") return;
    if (role === "host") openHostTransport(roomCode);
    if (role === "guest") connectGuest(joinCode, playerId);
  }, [connectGuest, joinCode, openHostTransport, playerId, role, roomCode, status]);

  useEffect(() => {
    if (role === "host" && status === "connected") hostRef.current?.publish(state);
  }, [role, state, status]);
  useEffect(() => {
    if (status !== "error" || role !== "guest" || !hostConnectionRef.current) return;
    const recover = () => { if (document.visibilityState === "visible") reconnectRoom(); };
    document.addEventListener("visibilitychange", recover);
    window.addEventListener("online", recover);
    return () => {
      document.removeEventListener("visibilitychange", recover);
      window.removeEventListener("online", recover);
    };
  }, [reconnectRoom, role, status]);

  const sendOrRun = useCallback((action: RemoteAction, localAction: () => void) => {
    if (action.type !== "RESET") {
      if (!currentPlayerConnected || status !== "connected") return;
      if (action.type === "DJ" ? dj?.id !== playerId : !isMyTurn) return;
    }
    if (role === "guest") {
      if (pendingAction || !hostConnectionRef.current?.open) return;
      setPendingAction(true);
      hostConnectionRef.current.send({ type: "ACTION", action, playerId } satisfies NetworkMessage);
      return;
    }
    localAction();
  }, [currentPlayerConnected, dj?.id, isMyTurn, pendingAction, playerId, role, status]);
  const presentTrack = waitingForDj && dj.id === playerId
    ? (action: DjAction) => sendOrRun(action, () => djAction(action))
    : undefined;
  const me = lobbyPlayers.find((player) => player.id === playerId);
  const allReady = lobbyPlayers.length >= 2 && lobbyPlayers.every((player) => player.connected && player.ready);
  const toggleReady = () => { if (role !== "guest" || !me || !hostConnectionRef.current?.open) return; const ready = !me.ready; if (ready) void primeRemoteAudioPlayback(); setLobbyPlayers((players) => players.map((player) => player.id === playerId ? { ...player, ready } : player)); hostConnectionRef.current.send({ type: "READY", ready } satisfies NetworkMessage); };
  const playOnCurrentPlayer = useCallback(() => {
    const song = stateRef.current.currentSong;
    const targetId = stateRef.current.players[stateRef.current.currentPlayerIndex]?.id;
    if (!song || !targetId || targetId === "host") return;
    hostRef.current?.send(targetId, { type: "PLAY_AUDIO", songId: song.id, requestId: Date.now() });
  }, []);
  const canPlayOnCurrentPlayer = role === "host" && status === "connected" && currentTurnPlayerId !== "host" && currentPlayerConnected && state.contentMode === "music" && state.phase === "listening";

  const statusLabel = status === "connected" ? "Ansluten" : status === "connecting" ? progress : "Frånkopplad";
  const statusDot = status === "connected" ? "bg-emerald-400" : status === "connecting" ? "bg-amber-400 animate-pulse" : "bg-rose-500";
  const onlineLobby = role !== "offline" && state.phase === "setup" && status === "connected";
  const showConnectionBar = playMode === "online" && role !== "offline" && state.phase !== "setup";

  const connectionBar = showConnectionBar ? <div className="sticky top-0 z-50 border-b border-white/10 bg-black/90 px-3 py-2 backdrop-blur-xl"><div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-2"><div><div className="text-sm font-bold">Rum: {role === "host" ? roomCode : joinCode}</div><div className="mt-1 flex items-center gap-2 text-xs text-white/65"><span className={`h-2.5 w-2.5 rounded-full ${statusDot}`} />{statusLabel}</div></div><div className="flex gap-2"><button onClick={reconnectRoom} disabled={status === "connecting" || status === "connected"} className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-bold disabled:bg-white/10 disabled:text-white/45">{status === "connecting" ? "Återansluter…" : status === "connected" ? "Ansluten" : "Återanslut"}</button><button onClick={leaveOnline} className="rounded-xl border border-white/15 px-3 py-2 text-sm">Lämna</button></div></div>{onlineError && <p className="mx-auto mt-2 max-w-xl text-sm text-rose-200" role="alert">{onlineError}</p>}{!currentPlayerConnected && currentLobbyPlayer && <div className="mx-auto mt-2 max-w-xl rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">Spelet är pausat – {currentLobbyPlayer.name} är frånkopplad.</div>}</div> : null;

  if (challenge && role === "offline") {
    return <div className="jb-room min-h-screen">
      <DailyFive key={challenge.invite?.id ?? challenge.mix ?? challenge.day} {...challenge} files={musicFiles} setFiles={setMusicFiles} leave={() => {
        if (history.state?.fromBeatline) history.back();
        else {
          history.replaceState(null, "", location.pathname + location.search);
          setChallenge(null);
        }
      }} />
    </div>;
  }

  return (
    <div className="jb-room min-h-screen text-white">
      {connectionBar}

      <div className="relative z-10">
        {playMode === "chooser" ? <StartOverlay choose={(mode, mix) => {
          if (mode === "daily") {
            history.pushState({ fromBeatline: true }, "", mix ? "#mix/" + mix : "#dagens");
            setChallenge(parseChallenge(location.hash));
          } else setPlayMode(mode);
        }} quickStart={() => {
          setPlayMode("local");
          startGame(["Spelare 1", "Spelare 2"], true, "mixed", undefined, "music", "all", { selection: ["hit"] });
        }} />
        : playMode === "local" ? (state.phase === "setup" ? <><button onClick={() => setPlayMode("chooser")} className="fixed left-4 top-4 z-40 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm">← Spelsätt</button><SetupScreen previous={previous} onStart={startGame} /></> : <GameBoard state={state} sharedDevice onDjAction={djAction} onPlace={placeCard} onContinue={continueRound} onBank={bankAndEnd} onSkip={skipSong} onRedrawAudioFail={redrawAudioFail} onReset={() => { setPrevious(state); reset(); }}
          onRematch={() => startGame(state.players.map(p => p.name), state.useTokens, state.category, undefined, state.contentMode, state.historyCategory, state.filters, state.rotatingDj)}
          audioTarget={audioTarget} onAudioTargetChange={setAudioTarget} />)
        : role === "offline" ? <main className="jb-online mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-12"><button onClick={() => setPlayMode("chooser")} className="mb-5 self-start text-sm text-white/55">← Tillbaka</button><div className="glass-panel rounded-[2rem] p-6"><Marquee /><h2 className="mt-5 text-2xl">Skapa eller gå med i ett rum</h2><input value={playerName} onChange={(event) => setPlayerName(event.target.value.slice(0, 16))} placeholder="Ditt namn" className="mt-6 w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3" /><div className="mt-4 grid gap-4 sm:grid-cols-2"><div><input value={roomCode} onChange={(event) => setRoomCode(event.target.value.slice(0, 40))} autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Välj rumskod" className="mb-2 w-full rounded-xl border border-white/15 bg-black/25 px-3 py-3" /><button onClick={createRoom} className="primary w-full rounded-xl py-3 font-bold">Skapa rum</button></div><div><input value={joinCode} onChange={(event) => setJoinCode(event.target.value.slice(0, 40))} autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Skriv rumskoden" className="mb-2 w-full rounded-xl border border-white/15 bg-black/25 px-3 py-3" /><button onClick={joinRoom} className="w-full rounded-xl bg-white/10 py-3 font-bold">Gå med</button></div></div>{onlineError && <p className="mt-4 text-red-300">{onlineError}</p>}</div></main>
        : onlineLobby ? <div className="jb-lobby mx-auto max-w-xl px-4 py-8"><button onClick={leaveOnline} className="mb-4 text-sm text-white/55">← Lämna rummet</button><div className="glass-panel rounded-[1.75rem] p-5"><h1 className="text-3xl font-black">{role === "host" ? "Förbered matchen" : "Du är med i lobbyn"}</h1><p className="mt-2 text-white/55">Rum: <strong>{role === "host" ? roomCode : joinCode}</strong></p>{role === "host" ? <p className="mt-1 text-sm text-white/65">Håll lobbyn öppen medan spelarna ansluter.</p> : hostConnectionRef.current?.relayed && <p className="mt-1 text-sm text-emerald-300">Ansluten via reservanslutningen</p>}<div className="mt-5 space-y-2">{lobbyPlayers.map((player) => <div key={player.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4"><div><strong>{player.name}</strong><div className={`text-xs ${player.connected ? "text-emerald-300" : "text-rose-300"}`}>{player.connected ? "Ansluten" : "Frånkopplad"}</div></div><span>{player.ready ? "✓ Redo" : "Väntar"}</span></div>)}</div>{role === "guest" && <button onClick={toggleReady} className="mt-5 w-full rounded-2xl bg-violet-600 py-4 font-black">{me?.ready ? "Jag är inte redo" : "Jag är redo"}</button>}{role === "host" && <div className="mt-6 space-y-4"><div className="grid grid-cols-2 gap-2"><button aria-pressed={contentMode==="music"} onClick={() => setContentMode("music")} className={`rounded-xl border p-3 font-bold ${contentMode === "music" ? "border-fuchsia-400 bg-fuchsia-500/15" : "border-white/10"}`}>🎵 Musik</button><button aria-pressed={contentMode==="history"} onClick={() => setContentMode("history")} className={`rounded-xl border p-3 font-bold ${contentMode === "history" ? "border-amber-400 bg-amber-500/15" : "border-white/10"}`}>📚 Historia</button></div>{contentMode === "music" ? <>
              <DjOption active={rotatingDj} change={setRotatingDj} />
              <MusicFilters value={filters} change={setFilters} count={matches} players={lobbyPlayers.length} />
            </> : <select value={historyCategory} onChange={(event) => setHistoryCategory(event.target.value as HistoryCategory)} className="w-full rounded-xl border border-white/15 bg-black/60 px-4 py-3">{HISTORY_CATEGORIES.map((key) => <option key={key} value={key}>{HISTORY_CATEGORY_META[key].label}</option>)}</select>}<label className="flex items-center gap-3"><input type="checkbox" checked={useTokens} onChange={(event) => setUseTokens(event.target.checked)} /> Använd tokens</label><button onClick={() => allReady && startGame(lobbyPlayers.map((player) => player.name), useTokens, "mixed", lobbyPlayers.map((player) => player.id), contentMode, historyCategory, filters, rotatingDj)} disabled={!allReady || (contentMode==="music" && matches<=lobbyPlayers.length)} className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-4 font-black disabled:opacity-35">{allReady ? `Starta ${contentMode === "history" ? "historiamatchen" : "musikmatchen"}` : "Väntar tills alla är redo"}</button></div>}</div></div>
        : state.phase === "setup" ? <main className="jb-online mx-auto max-w-xl px-5 py-20 text-center">
          <div className="glass-panel grid gap-5 rounded-2xl p-5">
            <Marquee />
            <p className="break-all text-sm text-white/75">Rum <strong className="text-white">{role === "host" ? roomCode : joinCode}</strong></p>
            {status === "error" ? <>
              <p role="alert">{onlineError || "Anslutningen till rummet bröts."}</p>
              <button onClick={reconnectRoom} className="rounded-xl bg-violet-600 px-4 py-3 font-bold">Återanslut</button>
            </> : <p role="status" className="font-bold">{progress}</p>}
            <button onClick={() => finishOnline(true)} className="rounded-xl border border-white/15 px-5 py-3">
              {status === "error" ? "Ändra rumskod" : "Avbryt"}
            </button>
          </div>
        </main>
        : role === "guest" ? <>{!state.rotatingDj && <MusicPlayer song={state.currentSong} active={state.phase === "listening" && remoteAudioRequest?.songId === state.currentSong?.id} playLocal playRequest={remoteAudioRequest?.requestId} headless showExternalLinks={false} />}<div className={pendingAction ? "pointer-events-none opacity-70" : ""}><ParticipantBoard state={state} onDjAction={presentTrack} isMyTurn={isMyTurn && currentPlayerConnected} myPlayerIndex={myPlayerIndex} onPlace={(slot) => sendOrRun({ type: "PLACE_CARD", slotIndex: slot }, () => placeCard(slot))} onContinue={() => sendOrRun({ type: "CONTINUE_ROUND" }, continueRound)} onBank={() => sendOrRun({ type: "BANK_AND_END" }, bankAndEnd)} onSkip={() => sendOrRun({ type: "SKIP_SONG" }, skipSong)} /></div></>
        : <div className={!currentPlayerConnected ? "pointer-events-none opacity-65" : ""}><GameBoard state={state} onDjAction={presentTrack} waitingForGuest={!isMyTurn} onPlace={(slot) => sendOrRun({ type: "PLACE_CARD", slotIndex: slot }, () => placeCard(slot))} onContinue={() => sendOrRun({ type: "CONTINUE_ROUND" }, continueRound)} onBank={() => sendOrRun({ type: "BANK_AND_END" }, bankAndEnd)} onSkip={() => sendOrRun({ type: "SKIP_SONG" }, skipSong)} onRedrawAudioFail={redrawAudioFail} onReset={() => sendOrRun({ type: "RESET" }, reset)} audioTarget={audioTarget} onAudioTargetChange={setAudioTarget} onPlayOnCurrentPlayer={playOnCurrentPlayer} canPlayOnCurrentPlayer={canPlayOnCurrentPlayer} /></div>}
      </div>
    </div>
  );
}
