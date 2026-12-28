import { Turn } from "./Turn";
import type { GameState } from "../types";
import type { DjAction } from "../utils/participantState";
type ParticipantBoardProps = {
  state: GameState;
  isMyTurn: boolean;
  myPlayerIndex: number;
  onPlace: (slot: number) => void;
  onContinue: () => void;
  onBank: () => void;
  onSkip: () => void;
  onDjAction?: (action: DjAction) => void;
};

type IconProps = { className?: string };

function MusicIcon({ className = "h-10 w-10" }: IconProps) {
  return <svg viewBox="0 0 64 64" className={className} fill="none"><path d="M24 46V18l26-5v27" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><circle cx="17" cy="47" r="8" stroke="currentColor" strokeWidth="4"/><circle cx="43" cy="41" r="8" stroke="currentColor" strokeWidth="4"/><path d="M24 27l26-5" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>;
}
function HistoryIcon({ className = "h-10 w-10" }: IconProps) {
  return <svg viewBox="0 0 64 64" className={className} fill="none"><path d="M10 20h44M15 20l17-10 17 10M16 24v22m11-22v22m10-22v22m11-22v22M10 50h44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function TrophyIcon({ className = "h-16 w-16" }: IconProps) {
  return <svg viewBox="0 0 64 64" className={className} fill="none"><path d="M20 10h24v12c0 11-5 18-12 18s-12-7-12-18V10Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/><path d="M20 16H10v4c0 8 5 13 12 14M44 16h10v4c0 8-5 13-12 14M32 40v9M23 55h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>;
}
function TokenIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg viewBox="0 0 64 64" className={className} fill="none"><circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="4"/><path d="m32 18 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1 4-9Z" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round"/></svg>;
}


export function ParticipantBoard({ state, isMyTurn, myPlayerIndex, onPlace, onContinue, onBank, onSkip, onDjAction }: ParticipantBoardProps) {
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isGameOver = state.phase === "game-over";
  if (isGameOver) {
    const winner = state.players.find((player) => player.id === state.winnerId);
    return <main className="relative mx-auto flex min-h-[82vh] max-w-lg flex-col items-center justify-center overflow-hidden px-4 py-10 text-center"><div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,_rgba(245,158,11,0.20),_transparent_38%),radial-gradient(circle_at_50%_75%,_rgba(217,70,239,0.12),_transparent_45%)]"/><div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/10 text-amber-300 shadow-[0_0_48px_rgba(245,158,11,0.25)]"><TrophyIcon /></div><p className="relative mt-6 text-xs font-black uppercase tracking-[0.28em] text-amber-200/70">Matchen är slut</p><h1 className="brand-text relative mt-3 text-4xl font-black">{winner?.name ?? "Vinnare"}</h1><div className="relative mt-8 w-full space-y-3">{state.players.slice().sort((a, b) => b.timeline.length - a.timeline.length).map((player, index) => <div key={player.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-4"><div className="flex items-center gap-3"><span className={`flex h-9 w-9 items-center justify-center rounded-full font-black ${index === 0 ? "bg-amber-400 text-black" : "bg-white/10"}`}>{index + 1}</span><span className="font-bold">{player.name}</span></div><strong className="text-fuchsia-200">{player.timeline.length} kort</strong></div>)}</div><p className="relative mt-6 text-sm text-white/45">Den som skapade rummet startar nästa match.</p></main>;
  }

  const me = state.players[myPlayerIndex];
  const isHistory = state.contentMode === "history";
  if (!isMyTurn && !state.rotatingDj) {
    return <main className="relative mx-auto flex min-h-[82vh] max-w-lg flex-col justify-center overflow-hidden px-4 py-8"><div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,_rgba(139,92,246,0.22),_transparent_45%)]"/><div className="relative rounded-[2rem] border border-violet-400/20 bg-black/30 p-7 text-center shadow-[0_0_36px_rgba(139,92,246,0.12)] backdrop-blur-xl"><div className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full border ${isHistory ? "border-violet-400/40 bg-violet-500/10 text-violet-300" : "border-fuchsia-400/40 bg-fuchsia-500/10 text-fuchsia-300"}`}>{isHistory ? <HistoryIcon className="h-12 w-12"/> : <MusicIcon className="h-12 w-12"/>}</div><p className="mt-6 text-xs font-black uppercase tracking-[0.25em] text-white/40">Vänta på din tur</p><h1 className="mt-3 text-3xl font-black">{currentPlayer?.name ?? "Nästa spelare"} spelar</h1><p className="mt-3 text-white/55">Din mobil aktiveras automatiskt när det är din tur.</p>{me && <div className="mt-6 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"><div className="text-xs uppercase tracking-[0.18em] text-white/35">Kort</div><div className="mt-2 text-3xl font-black text-fuchsia-200">{me.timeline.length}</div></div><div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"><div className="text-xs uppercase tracking-[0.18em] text-white/35">Tokens</div><div className="mt-2 flex items-center justify-center gap-2 text-3xl font-black text-violet-200"><TokenIcon className="h-6 w-6"/>{state.useTokens ? me.tokens : "Av"}</div></div></div>}</div></main>;
  }

  return <Turn state={state} waitingForGuest={!isMyTurn} onDjAction={onDjAction}
    onPlace={onPlace} onSkip={onSkip} onBank={onBank} onContinue={onContinue} />
}
