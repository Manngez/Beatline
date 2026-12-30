import { enabled, report, setCounting } from "../data/spread";
import { useEffect, useRef, useState } from "react";
import {
  dailyRound, dateLabel, FIRST_YEAR, LAST_YEAR, LOG_KEY, makeRound,
  PERFECT_SCORE, points, readLog, ROUND_SIZE, shareText, stats, today, total,
  mixes, mixRound, readMix, saveMix, type Challenge, type DailyRecord,
} from "../data/five";
import type { Song } from "../types";
import { DailyListen, useLocalPlayer, type LibraryProps } from "./DailyListen";
import { Vinyl } from "../vinyl/Vinyl";
import { YearDial } from "../vinyl/YearDial";
import "./daily.css";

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
    <button className="v-key primary five-share" onClick={share}>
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

export function DailyFive({ day, target, mix, leave, files, setFiles }: Challenge & LibraryProps & { leave: () => void }) {
  const [counting, setLocalCounting] = useState(enabled);
  const [log, setLog] = useState(readLog);
  const [custom] = useState(() => mix ? readMix(mix) : undefined);
  const [songs, setSongs] = useState(() => mix ? custom?.songs ?? mixRound(mix) : dailyRound(day));
  const [guesses, setGuesses] = useState<number[]>(() => mix ? custom?.guesses ?? [] : log[day]?.guesses ?? []);
  const [practice, setPractice] = useState(!!mix);
  const dialId = mix ? "mix/" + mix : day;
  const [reveal, setReveal] = useState(false);
  const [year, setYear] = useState(() => savedYear(dialId, songs[guesses.length]));
  const [saveError, setSaveError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const position = guesses.length - (reveal ? 1 : 0);
  const song = songs[position];
  const player = useLocalPlayer(song?.id, song && files.get(song.id));
  const finished = position === ROUND_SIZE;
  const score = total(songs, guesses);
  // Count completed earlier days without applying old guesses to new cards.
  const [previousLog] = useState(() => readLog("beatline.five.v1"));
  const { streak, played, best } = stats({ ...previousLog, ...log }, today());
  const difference = reveal ? guesses[position] - song.year : 0;
  const challenge = !practice && target !== undefined;
  const isToday = day === today();

  useEffect(() => {
    if (mix) saveMix(mix, songs, guesses);
  }, [mix, songs, guesses]);

  useEffect(() => {
    if ((practice && !mix) || reveal || !song) return;
    try {
      sessionStorage.setItem(dialKey, JSON.stringify({ day: dialId, song: song.id, year }));
    } catch { /* The tuner still works without session storage. */ }
  }, [dialId, mix, song, year, practice, reveal]);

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
    report(day, updated.length);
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
    setSongs(mix ? mixRound(mix, songs.map(s => s.id)) : makeRound(Math.floor(Math.random() * 4294967296), exclude));
    setPractice(true);
    setGuesses([]);
    setYear(1990);
    setReveal(false);
  }

  const title = mix ? mixes[mix] : practice ? "Träning" : isToday ? "Dagens fem" : "Fem låtar";
  return <Vinyl leave={leave} track={(song ?? songs[ROUND_SIZE - 1]).id}
    side={Math.min(position, ROUND_SIZE - 1)} finished={finished} player={player}>
    <h2 className="sr-only" ref={heading} tabIndex={-1}>{title}
      {finished ? " · Resultat" : " · Låt " + (position + 1) + " av " + ROUND_SIZE}
    </h2>
    {challenge && <p className="five-target">
      {!finished ? (target === PERFECT_SCORE ? "Kan du också få full pott?" : "Kan du slå " + target + " poäng?") :
        score === target ? "Oavgjort! Ni fick lika många poäng." :
        score > target ? "Du vann med " + (score - target) + " poäng!" :
          "Din vän vann med " + (target - score) + " poäng."}
    </p>}
    {!finished ? <div id="game" className={reveal ? "answer" : ""}>
      <div className="info five-banner">
        <span>Låt {position + 1} av {ROUND_SIZE}</span>
        <span id="lamps" aria-hidden="true">
          {songs.map((s, i) => <i key={s.id}
            className={i < guesses.length ? "lit" : i === position ? "now" : ""} />)}
        </span>
        <b id="score">{score} p</b>
      </div>
      {(practice || !isToday) && <div className="round-title">{practice ? title : dateLabel(day)}</div>}
      <div className="five-song" id="track" key={song.id} aria-live="polite">
        <h2 id="song" className={song.title.length > 27 ? "long" : ""}>{song.title}</h2>
        <p id="artist">{song.artist}</p>
      </div>
      <DailyListen key={"audio-" + song.id} song={song} player={player} files={files} setFiles={setFiles} />
      {reveal ? <p id="prompt" role="status" className="five-reveal">
        {difference ? "Rätt år " + song.year + " · Du valde " + guesses[position] : "Mitt i prick!"}
        {" · "}<strong>+{points(song.year, guesses[position])} poäng</strong>
      </p> : <p id="prompt">Vilket år kom låten?</p>}
      <YearDial key={"dial-" + song.id} year={year} tune={setYear} answer={reveal ? song.year : undefined} />
      <button id="guess" className="v-key primary" onClick={reveal ? () => { setYear(1990); setReveal(false); } : submit}>
        {!reveal ? "Gissa på " + year : guesses.length === ROUND_SIZE ? "Visa resultat" : "Nästa låt"}
      </button>
    </div> : <div id="finish">
      <div className="stamp">{title}</div>
      <Results songs={songs} guesses={guesses} score={score} />
      {!practice && <ResultShare day={day} score={score} />}
      <div className="five-actions">
        <button className={"v-key " + (practice ? "primary" : "")} onClick={train}>
          {mix ? "Spela fem till" : practice ? "Träna igen" : "Träna på fem nya"}
        </button>
        <button className="v-text" onClick={leave}>Till menyn</button>
      </div>
      {!practice && isToday && !saveError ? <dl>
        <div><dt>Speldagar</dt><dd>{played}</dd></div>
        <div><dt>Dagar i rad</dt><dd>{streak}</dd></div>
        <div><dt>Rekord</dt><dd>{best} p</dd></div>
      </dl> : <p>{practice ? "Träning påverkar inte ditt dagsresultat." :
        isToday ? "Du kan spela klart ändå." : "Tidigare utmaningar påverkar inte din statistik."}</p>}
    </div>}
    {!practice && <details style={{fontSize:"0.9rem",lineHeight:1.45,marginTop:"1rem"}}>
      <summary style={{cursor:"pointer"}}>Frivillig spelstatistik{counting ? " · På" : " · Av"}</summary>
      <p>Hjälp oss räkna spelare och omgångar. Om du vill sparar vi en slumpkod i den här webbläsaren.
        Koden, utmaningens datum och uppgift om start eller avslut skickas till Beatlines räknare.
        Du kan stänga av när som helst. Då tas koden bort här och tidigare statistik finns kvar.</p>
      <label className="check"><input type="checkbox" checked={counting}
        onChange={event => setLocalCounting(setCounting(event.target.checked))}/> Räkna mina spel</label>
    </details>}
    {saveError && <p role="alert">Webbläsaren kan inte spara dina svar på den här enheten.</p>}
  </Vinyl>;
}
