import { useEffect, useRef, useState } from "react";
import {
  dailyRound, dateLabel, FIRST_YEAR, LAST_YEAR, LOG_KEY, makeRound,
  PERFECT_SCORE, points, readLog, ROUND_SIZE, shareText, stats, today, total,
  type Challenge, type DailyRecord,
} from "../data/five";
import type { Song } from "../types";
import { DailyListen } from "./DailyListen";
import "./daily.css";

const decades = Array.from({ length: 8 }, (_, i) => FIRST_YEAR + 10 * i);
const offset = (year: number) => (year - FIRST_YEAR) * 100 / (LAST_YEAR - FIRST_YEAR) + "%";
const dialKey = "beatline.five.dial.v1";

// The OS may unload this tab when the player opens Spotify. A pending
// year belongs to a single question and must never count as a guess.
function savedYear(day: string, song?: Song): number {
  try {
    const dial = JSON.parse(sessionStorage.getItem(dialKey) ?? "null");
    if (song && dial?.day === day && dial.song === song.id && Number.isInteger(dial.year)
      && dial.year >= FIRST_YEAR && dial.year <= LAST_YEAR) return dial.year;
  } catch { /* Storage is optional. */ }
  return 1990;
}

function Tuner({ year, tune }: { year: number; tune: (year: number) => void }) {
  return <div className="five-tuner">
    <div className="five-digits">
      <button aria-label="Ett år tidigare" disabled={year <= FIRST_YEAR}
        onClick={() => tune(year - 1)}>−</button>
      <output htmlFor="five-year">{year}</output>
      <button aria-label="Ett år senare" disabled={year >= LAST_YEAR}
        onClick={() => tune(year + 1)}>+</button>
    </div>
    <div className="five-scale">
      <div aria-hidden="true">
        {decades.map(d => <span key={d} style={{ left: offset(d) }}>{String(d).slice(2)}</span>)}
        <i style={{ left: offset(year) }} />
      </div>
      <input type="range" id="five-year" aria-label="Gissa utgivningsår" min={FIRST_YEAR}
        max={LAST_YEAR} step="1" value={year} onChange={event => tune(event.target.valueAsNumber)} />
    </div>
  </div>;
}

function RecordLabel({ song, number }: { song: Song; number: number }) {
  return <div className="five-song" key={song.id}>
    <div className="five-vinyl" aria-hidden="true"><span>45</span></div>
    <div>
      <small>Låt {number} av {ROUND_SIZE}</small>
      <h2>{song.title}</h2>
      <p>{song.artist}</p>
    </div>
  </div>;
}

function ResultShare({ day, score }: { day: string; score: number }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const text = shareText(day, score, location.href);
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch { setStatus("manual"); }
  }
  return <>
    <button className="primary five-share" onClick={share}>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2"/>
      </svg>
      Utmana en vän
    </button>
    <p role="status">{status === "copied" ? "Resultat och länk kopierade!" :
      status === "manual" ? "Markera och kopiera utmaningen." : "Dela poäng och länk utan att avslöja svaren."}</p>
    {status === "manual" && <textarea readOnly aria-label="Kopiera utmaning" rows={4}
      onFocus={event => event.target.select()} value={text} />}
  </>;
}

function Results({ songs, guesses, score }: { songs: Song[]; guesses: number[]; score: number }) {
  return <div className="five-ticket">
    <div className="five-total"><b>{score}</b> av {PERFECT_SCORE} poäng</div>
    <table>
      <thead><tr><th>Låt</th><th>Du</th><th>Facit</th><th>Poäng</th></tr></thead>
      <tbody>{songs.map((song, i) =>
        <tr key={song.id}>
          <td><strong>{song.title}</strong><small>{song.artist}</small></td>
          <td>{guesses[i]}</td>
          <td>{song.year}</td>
          <td>{points(song.year, guesses[i])}</td>
        </tr>)}</tbody>
    </table>
  </div>;
}

export function DailyFive({ day, target, leave }: Challenge & { leave: () => void }) {
  const [log, setLog] = useState(readLog);
  const [songs, setSongs] = useState(() => dailyRound(day));
  const [guesses, setGuesses] = useState<number[]>(() => log[day]?.guesses ?? []);
  const [practice, setPractice] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [year, setYear] = useState(() => savedYear(day, songs[guesses.length]));
  const [saveError, setSaveError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const position = guesses.length - (reveal ? 1 : 0);
  const song = songs[position];
  const finished = position === ROUND_SIZE;
  const score = total(songs, guesses);
  // Count completed earlier days without applying old guesses to new cards.
  const [previousLog] = useState(() => readLog("beatline.five.v1"));
  const { streak, played, best } = stats({ ...previousLog, ...log }, today());
  const difference = reveal ? guesses[position] - song.year : 0;
  const challenge = !practice && target !== undefined;
  const isToday = day === today();

  useEffect(() => {
    if (practice || reveal || !song) return;
    try {
      sessionStorage.setItem(dialKey, JSON.stringify({ day, song: song.id, year }));
    } catch { /* The tuner still works without session storage. */ }
  }, [day, song, year, practice, reveal]);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [position, practice]);

  // A second tab opening a shared challenge should show the same progress.
  useEffect(() => {
    if (practice) return;
    function sync(event: StorageEvent) {
      if (event.key !== LOG_KEY) return;
      const latest = readLog();
      setLog(latest);
      const saved = latest[day]?.guesses;
      if (saved && saved.length > guesses.length) {
        setGuesses(saved);
        setReveal(false);
        setYear(1990);
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [day, guesses.length, practice]);

  function submit() {
    if (finished || reveal) return;
    const updated = [...guesses, year];
    setGuesses(updated);
    setReveal(true);
    if (practice) return;
    const record: DailyRecord = { guesses: updated };
    if (updated.length === ROUND_SIZE && day === today()) record.score = total(songs, updated);
    const latest = readLog();
    const next = { ...latest, [day]: record };
    setLog(next);
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(next));
    } catch { setSaveError(true); }
  }

  function train() {
    const exclude = [...dailyRound(day), ...songs].map(s => s.id);
    setSongs(makeRound(Math.floor(Math.random() * 4294967296), exclude));
    setPractice(true);
    setGuesses([]);
    setYear(1990);
    setReveal(false);
  }

  const title = practice ? "Träning" : isToday ? "Dagens fem" : "Fem låtar";
  return <div className="five-page">
    <main className="five">
      <div className="five-top">
        <button onClick={leave}>‹ Meny</button>
        <span>✦ BEATLINE ✦</span>
        <b>{practice ? "Övning" : dateLabel(day)}</b>
      </div>
      <div className="five-case">
        <div className="five-inner">
          <div className="five-banner">
            <h1 ref={heading} tabIndex={-1}>{title}<span className="sr-only">
              {finished ? " · Resultat" : " · Låt " + (position + 1) + " av " + ROUND_SIZE}
            </span></h1>
            {!finished && <b>{score} p</b>}
          </div>
          {challenge && <p className="five-target">
            {!finished ? (target === PERFECT_SCORE ? "Kan du också få full pott?" : "Kan du slå " + target + " poäng?") :
              score === target ? "Oavgjort! Ni fick lika många poäng." :
              score > target ? "Du vann med " + (score - target) + " poäng!" :
              "Din vän vann med " + (target - score) + " poäng."}
          </p>}
          {!finished ? <>
            <div className="five-lights" aria-hidden="true">
              {songs.map((s, i) => <span key={s.id}
                className={i < guesses.length ? "lit" : i === position ? "now" : ""} />)}
            </div>
            <RecordLabel song={song} number={position + 1} />
            <DailyListen song={song} songs={songs} />
            {!reveal ? <>
              <h3>Vilket år kom låten?</h3>
              <Tuner year={year} tune={setYear} />
              <p>Dra för att välja år. Finjustera med − och +.</p>
              <button className="primary" onClick={submit}>Gissa på {year}</button>
              <p>Rätt år ger 100 poäng. Varje år fel kostar 10.</p>
            </> : <>
              <div role="status" className="five-reveal">
                <h3>{!difference ? "Mitt i prick!" : Math.abs(difference) + " år för " +
                  (difference > 0 ? "sent" : "tidigt")}</h3>
                <div><span>Du gissade<b>{guesses[position]}</b></span>
                  <span>Rätt år<b>{song.year}</b></span></div>
                <strong>+{points(song.year, guesses[position])} poäng</strong>
              </div>
              <button className="primary" onClick={() => { setYear(1990); setReveal(false); }}>
                {guesses.length === ROUND_SIZE ? "Visa resultat" : "Nästa låt"} ›
              </button>
            </>}
          </> : <>
            <Results songs={songs} guesses={guesses} score={score} />
            {!practice && <ResultShare day={day} score={score} />}
            <div className="five-actions">
              <button onClick={train}>{practice ? "Träna igen" : "Träna på fem nya"}</button>
              <button onClick={leave}>Till menyn</button>
            </div>
          </>}
          {saveError && <p role="alert">Webbläsaren kan inte spara dina svar på den här enheten.</p>}
        </div>
        <div className="jb-grille">
          {!practice && isToday && !saveError ? <dl>
            <div><dt>Speldagar</dt><dd>{played}</dd></div>
            <div><dt>Dagar i rad</dt><dd>{streak}</dd></div>
            <div><dt>Rekord</dt><dd>{best} p</dd></div>
          </dl> : <p>{practice ? "Träning påverkar inte ditt dagsresultat." :
            isToday ? "Du kan spela klart ändå." : "Tidigare utmaningar påverkar inte din statistik."}</p>}
        </div>
      </div>
      {!practice && isToday && <p>Fem nya låtar vid midnatt svensk tid.</p>}
    </main>
  </div>;
}
