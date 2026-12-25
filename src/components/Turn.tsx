import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CARDS_TO_WIN, type GameState } from "../types";
import { playClickSound } from "../utils/sounds";
import { Timeline, RevealedCard } from "./Timeline";
import { HistoryExplanation } from "./HistoryCard";

interface Props {
  state: GameState;
  onPlace: (index: number) => void;
  onSkip: () => void;
  onBank: () => void;
  onContinue: () => void;
  onReset?: () => void;
  children?: ReactNode;
}

export function Turn({ state, onPlace, onSkip, onBank, onContinue, onReset, children }: Props) {
  const { players, currentPlayerIndex, workingTimeline: cards, currentSong, revealedSong, roundCards } = state;
  const player = players[currentPlayerIndex];
  const pot = roundCards.length;
  const history = state.contentMode === "history";
  const correct = state.lastResult === "correct";
  const solo = players.length === 1;
  const next = players[(currentPlayerIndex + 1) % players.length];
  const [slot, select] = useState<number | null>(null);
  const top = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    select(null);
    if (top.current && top.current.getBoundingClientRect().top < 0)
      top.current.scrollIntoView({block: "start"});
  }, [currentSong?.id, currentPlayerIndex, state.phase]);
  const intervals = Array.from({ length: cards.length + 1 }, (_, i) => {
    if (!cards.length) return "Första kortet";
    if (!i) return "Före " + cards[0].year;
    if (i === cards.length) return "Efter " + cards[i-1].year;
    return cards[i-1].year + " – " + cards[i].year;
  });
  const won = player.timeline.length + pot >= CARDS_TO_WIN;
  return <main className="turn" ref={top}>
    <header>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <small>{onReset ? "På tur" : "Din tur"} · {history ? "Historia" : "Musik"}</small>
          <h1 className="text-2xl font-black break-words">{player.name}</h1>
        </div>
        {onReset && <button className="px-3 text-sm" onClick={() => {
          if (window.confirm("Avsluta matchen? Alla poäng försvinner.")) onReset();
        }}>Avsluta</button>}
      </div>
      <div className="flex justify-between mt-2 text-sm">
        <b>{player.timeline.length} av {CARDS_TO_WIN} kort</b>
        <b className="text-amber-200">Pott +{pot}</b>
      </div>
      <div className="flex gap-1 mt-2" aria-hidden="true">
        {Array.from({length: CARDS_TO_WIN}, (_, i) => <span key={i} className={"h-2 flex-1 rounded " +
          (i < player.timeline.length ? "bg-emerald-300" : i < cards.length ? "bg-amber-300" : "bg-white/15")} />)}
      </div>
    </header>
    {state.phase === "listening" && currentSong && <>
      {history ? <section className="text-center">
        <small>När hände detta?</small>
        <h2 className="text-xl font-bold my-2">{currentSong.icon} {currentSong.title}</h2>
        <p>{currentSong.artist}</p>
      </section> : children ?? <p className="text-center">Lyssna på låten och välj en plats.</p>}
      <section>
        <h2 className="text-lg font-bold">{history ? "Var passar händelsen?" : "När kom låten?"}</h2>
        <p className="text-sm mb-3 text-amber-100/80">Välj en plats. Samma år räknas också som rätt.</p>
        <div className="intervals">
          {intervals.map((label, i) => <button key={i} aria-pressed={slot === i}
            onClick={() => select(i)}>{slot === i && "✓ "}{label}</button>)}
        </div>
        <button className="primary mt-3" disabled={slot === null} onClick={() => {
          if (slot !== null) { playClickSound(); onPlace(slot); select(null); }
        }}>{slot === null ? "Välj en plats först" : "Bekräfta · " + intervals[slot]}</button>
        {state.useTokens && <button className="w-full mt-2 text-sm" onClick={onSkip}
          disabled={!player.tokens || !state.deck.length}>Hoppa över (−1) · {player.tokens} kvar</button>}
      </section>
    </>}
    {state.phase === "result" && revealedSong && <section key={revealedSong.id} className="text-center">
      <p role="status" className={correct ? "text-emerald-200" : "text-rose-200"}>{state.message}</p>
      <div className="flex justify-center my-3"><RevealedCard song={revealedSong} result={state.lastResult} /></div>
      {correct ? <>
        <button className="primary" onClick={onBank}>{won ? "Säkra segern" : "Säkra " + pot + " kort" + (solo ? "" : " och lämna över")}</button>
        <button className="mt-2 w-full" onClick={onContinue} disabled={!state.deck.length}>Fortsätt och riskera {pot} kort</button>
      </> : <button className="primary" onClick={onBank}>{solo ? "Nästa runda" : "Nästa spelare · " + next.name}</button>}
      {history && <div className="mt-4"><HistoryExplanation event={revealedSong} /></div>}
    </section>}
    <details key={currentPlayerIndex}>
      <summary>Tidslinje · {player.name} ({cards.length})</summary>
      <Timeline player={player} cards={cards} isActive showYears highlightIds={roundCards.map(c => c.id)} />
    </details>
    {!solo && <details>
      <summary>Ställning · {players.length} spelare</summary>
      {players.slice().sort((a,b) => b.timeline.length - a.timeline.length).map(p =>
        <details key={p.id}><summary>{p.name} · {p.timeline.length} kort</summary><Timeline player={p} showYears /></details>)}
    </details>}
  </main>;
}
