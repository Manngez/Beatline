import { MusicPlayer } from "./MusicPlayer";
import { SongQrCard, type AudioTarget } from "./SongQrCard";
import { Turn } from "./Turn";
import type { GameState } from "../types";
import type { DjAction } from "../utils/participantState";
interface GameBoardProps {
  state: GameState;
  onPlace: (slot: number) => void;
  onContinue: () => void;
  onBank: () => void;
  onSkip: () => void;
  onRedrawAudioFail: () => void;
  onRematch?: () => void;
  onReset: () => void;
  audioTarget: AudioTarget;
  onAudioTargetChange: (target: AudioTarget) => void;
  waitingForGuest?: boolean;
  sharedDevice?: boolean;
  onDjAction?: (action: DjAction) => void;
  onPlayOnCurrentPlayer?: () => void;
  canPlayOnCurrentPlayer?: boolean;
}

type IconProps = { className?: string };



function TrophyIcon({ className = "h-20 w-20" }: IconProps) {
  return <svg viewBox="0 0 64 64" className={className} fill="none"><path d="M20 10h24v12c0 11-5 18-12 18s-12-7-12-18V10Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/><path d="M20 16H10v4c0 8 5 13 12 14M44 16h10v4c0 8-5 13-12 14M32 40v9M23 55h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>;
}



export function GameBoard({ state, onPlace, onContinue, onBank, onSkip, onRedrawAudioFail, onReset, onRematch, audioTarget, onAudioTargetChange, waitingForGuest, sharedDevice, onDjAction, onPlayOnCurrentPlayer, canPlayOnCurrentPlayer = false }: GameBoardProps) {
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isGameOver = state.phase === "game-over";
  if (isGameOver) {
    const winner = state.players.find((player) => player.id === state.winnerId);
    return <main className="relative mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center overflow-hidden px-4 py-14 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_24%,_rgba(245,158,11,0.20),_transparent_35%),radial-gradient(circle_at_50%_70%,_rgba(217,70,239,0.14),_transparent_45%)]" />
      <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/10 text-amber-300 shadow-[0_0_60px_rgba(245,158,11,0.28)]"><TrophyIcon /></div>
      <p className="relative mt-7 text-xs font-black uppercase tracking-[0.3em] text-amber-200/70">Matchen är slut</p>
      <h1 className="brand-text brand-glow relative mt-3 text-5xl font-black sm:text-6xl">{winner?.name ?? "Vinnare"}</h1>
      <p className="relative mt-3 text-white/55">{state.message}</p>
      <div className="relative mt-8 w-full space-y-3">{state.players.slice().sort((a, b) => b.timeline.length - a.timeline.length).map((player, index) => <div key={player.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-4 backdrop-blur-xl"><div className="flex items-center gap-3"><span className={`flex h-9 w-9 items-center justify-center rounded-full font-black ${index === 0 ? "bg-amber-400 text-black" : "bg-white/10"}`}>{index + 1}</span><span className="font-bold">{player.name}</span></div><span className="font-black text-fuchsia-200">{player.timeline.length} kort</span></div>)}</div>
      {onRematch && <button className="primary relative mt-6" onClick={onRematch}>Revansch med samma spelare</button>}
      <button type="button" onClick={onReset} className="relative mt-8 w-full rounded-2xl border border-fuchsia-300/50 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-10 py-4 text-lg font-black shadow-[0_0_32px_rgba(217,70,239,0.30)]">{onRematch ? "Ändra inställningar" : "Spela igen"}</button>
    </main>;
  }

  const local = audioTarget !== "scan";
  return <Turn state={state} waitingForGuest={waitingForGuest} sharedDevice={sharedDevice} onDjAction={onDjAction} onPlace={onPlace} onSkip={onSkip} onBank={onBank} onContinue={onContinue} onReset={onReset}>
    {local && <MusicPlayer song={state.currentSong} active autoPlay={false} playLocal
      onRequestNewCard={onRedrawAudioFail} canRequestNewCard={state.deck.length > 0}
      showExternalLinks={audioTarget === "local"} />}
    {onPlayOnCurrentPlayer && canPlayOnCurrentPlayer && <button onClick={onPlayOnCurrentPlayer}>
      Spela på {currentPlayer.name}s mobil
    </button>}
    <details open={!local}>
      <summary>QR-kod och ljudinställningar</summary>
      <SongQrCard song={state.currentSong} active audioTarget={audioTarget} onAudioTargetChange={onAudioTargetChange} />
    </details>
  </Turn>;
}
