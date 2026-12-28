import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CARDS_TO_WIN, type GameState } from "../types";
import { playClickSound } from "../utils/sounds";
import { Timeline } from "./Timeline";
import { HistoryExplanation } from "./HistoryCard";
import { DjPanel } from "./DjPanel";
import { turnDj, type DjAction } from "../utils/participantState";

interface Props {
  state: GameState;
  onPlace: (index: number) => void;
  onSkip: () => void;
  onBank: () => void;
  onContinue: () => void;
  waitingForGuest?: boolean;
  sharedDevice?: boolean;
  onDjAction?: (action: DjAction) => void;
  onReset?: () => void;
  children?: ReactNode;
}

export function Turn({ state, waitingForGuest, sharedDevice = false, onDjAction, onPlace, onSkip, onBank, onContinue, onReset, children }: Props) {
  const { players, currentPlayerIndex, workingTimeline: cards, currentSong, revealedSong, roundCards } = state;
  const player = players[currentPlayerIndex];
  const pot = roundCards.length;
  const cardsLeft = state.remainingCards ?? state.deck.length;
  const history = state.contentMode === "history";
  const dj = turnDj(state);
  const correct = state.lastResult === "correct";
  const solo = players.length === 1;
  const next = players[(currentPlayerIndex + 1) % players.length];
  const [slot, select] = useState<number | null>(null);
  const top = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    select(null);
    if (top.current && top.current.getBoundingClientRect().top < 64) window.scrollTo(0, 0);
  }, [currentSong?.id, currentPlayerIndex, state.phase, cardsLeft, state.djReady]);
  const intervals = Array.from({ length: cards.length + 1 }, (_, i) => {
    if (!cards.length) return "Första kortet";
    if (!i) return "Före " + cards[0].year;
    if (i === cards.length) return "Efter " + cards[i-1].year;
    return cards[i-1].year + " – " + cards[i].year;
  });
  const reference = state.missedTimeline ?? cards.filter(card => card.id !== revealedSong?.id);
  const lost = reference.length - player.timeline.length;
  const year = revealedSong?.year ?? 0;
  const before = reference.filter(card => card.year < year).at(-1);
  const after = reference.find(card => card.year > year);
  const position = reference.some(card => card.year === year) ? "Samma år som ett av dina kort" :
    before && after ? "Mellan " + before.year + " och " + after.year :
    before ? "Efter " + before.year : after ? "Före " + after.year : "";
  const won = player.timeline.length + pot >= CARDS_TO_WIN;
  return <main className="turn" ref={top}>
    <header>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <small>{onReset || waitingForGuest ? "På tur" : "Din tur"} · {history ? "Historia" : "Musik"}</small>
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
    {state.phase === "listening" && dj && !state.djReady &&
      <DjPanel key={cardsLeft} dj={dj.name} guesser={player.name} shared={sharedDevice}
        track={onDjAction ? state.djTrack ?? currentSong ?? undefined : undefined}
        remaining={cardsLeft} onAction={onDjAction} />}
    {state.phase === "listening" && (dj ? state.djReady : currentSong) && <>
      {dj ? <p className="text-center text-sm text-amber-100">{dj.name} är spelledare · {player.name} gissar</p> :
      history && currentSong ? <section className="text-center">
        <small>När hände detta?</small>
        <h2 className="text-xl font-bold my-2">{currentSong.icon} {currentSong.title}</h2>
        <p>{currentSong.artist}</p>
      </section> : children ?? <p className="text-center">Lyssna på låten och välj en plats.</p>}
      <section className="question">
        {waitingForGuest ? <p className="text-center font-bold" role="status">
          {player.name} väljer årtal på sin mobil.
        </p> : <>
        <h2 className="text-lg font-bold">{history ? "Var passar händelsen?" : "När kom låten?"}</h2>
        <p className="text-sm mb-3 text-amber-100/80">Samma år räknas också som rätt.</p>
        {cards.length === 1 && <div className="anchor-card">
          <strong>{cards[0].year}</strong>
          <div><b>{cards[0].title}</b><br />{cards[0].artist}</div>
        </div>}
        <div className="intervals">
          {intervals.map((label, i) => <button key={i} aria-pressed={slot === i}
            onClick={() => select(i)}>{slot === i && "✓ "}{label}</button>)}
        </div>
        <button className="primary confirm mt-3" disabled={slot === null} onClick={() => {
          if (slot !== null) { playClickSound(); onPlace(slot); select(null); }
        }}>{slot === null ? "Välj en plats först" : "Bekräfta · " + intervals[slot]}</button>
        {state.useTokens && <button className="w-full mt-2 text-sm" onClick={onSkip}
          disabled={!player.tokens || !cardsLeft}>{player.tokens ? "Hoppa över · " + player.tokens + (player.tokens === 1 ? " byte kvar" : " byten kvar") : "Inga byten kvar"}</button>}
        </>}
      </section>
    </>}
    {state.phase === "result" && revealedSong && <section key={revealedSong.id} className="text-center">
      <div role="status" className={correct ? "answer right" : "answer wrong"}>
        <strong>{correct ? "✓ Rätt!" : "Fel svar"}</strong>
        <h2>{revealedSong.title}</h2>
        <p>{revealedSong.artist}</p>
        <b>{year}</b>
        <p>{position}</p>
      </div>
      {!correct && <p className="mb-3 text-sm">{lost > 0 ?
        "Du förlorar " + lost + " kort i potten." :
        "Du behåller dina säkra kort."}</p>}
      {dj && cardsLeft > 0 && !won && <p className="mb-3 text-sm text-amber-100">
        När turen går vidare spelar {player.name} musik åt {next.name}.
      </p>}
      {waitingForGuest ? <p role="status">{player.name} fortsätter på sin mobil.</p> : correct ? <>
        <button className="primary" onClick={onBank}>{won ? "Säkra segern" : "Säkra " + pot + " kort" + (solo ? "" : " och lämna över")}</button>
        {!won && cardsLeft > 0 && <button className="mt-2 w-full" onClick={onContinue}>Fortsätt och riskera {pot} kort</button>}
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
