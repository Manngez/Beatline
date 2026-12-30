import { useEffect, useState } from "react";
import { dateLabel, LOG_KEY, mixKeys, mixPool, mixes, readLog, readMix, ROUND_SIZE, stats, today, type Mix } from "../data/five";
import { CARDS_TO_WIN } from "../types";
import { Icon, Sheet, Vinyl } from "../vinyl/Vinyl";

type Mode = "local" | "online" | "daily";
interface Props {
  quickStart: () => void;
  choose: (mode: Mode, mix?: Mix) => void;
}

export function StartOverlay({ choose, quickStart }: Props) {
  const [day, setDay] = useState(today);
  const [log, setLog] = useState(readLog);
  const [sheet, setSheet] = useState<"mix" | "stats" | null>(null);
  useEffect(() => {
    const refresh = () => { setDay(today()); setLog(readLog()); };
    const update = (e: StorageEvent) => { if (e.key === LOG_KEY) refresh(); };
    const timer = window.setInterval(() => setDay(today()), 15000);
    window.addEventListener("storage", update);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", update);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const record = log[day];
  const scores = sheet === "stats" ? { ...readLog("beatline.five.v1"), ...log } : {};
  const history = Object.entries(scores).filter(([,r]) => r.score !== undefined).sort(([a],[b]) => b.localeCompare(a));
  const { played, best, streak } = stats(scores, day);
  const action = record?.score !== undefined ? "Visa resultat" : record?.guesses.length ? "Fortsätt" : "Spela nu";
  return <Vinyl>
    <div id="front">
      <div className="stamp">Musikspelet</div>
      <h2>När kom låten?</h2>
      <p id="subtitle">Först till {CARDS_TO_WIN} kort på tidslinjen vinner.</p>
      <button className="v-key primary" id="start" onClick={() => choose("local")}>
        <Icon><path d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z" fill="currentColor" stroke="none"/></Icon>
        <span>Spela Beatline<small>1–6 spelare på en enhet</small></span>
      </button>
      <div className="pair">
        <button className="v-key" onClick={() => choose("online")} title="Skapa eller gå med i rum">
          <Icon><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/></Icon>
          Med mobiler
        </button>
        <button className="v-key" onClick={quickStart} title="Välkända hits för två">
          <Icon><path d="M2 5l10 7-10 7zM12 5l10 7-10 7z" fill="currentColor" stroke="none"/></Icon>
          Snabbstart
        </button>
      </div>
      <nav className="modes" aria-label="Fler spelsätt och resultat">
        <button onClick={() => choose("daily")} aria-label={"Dagens fem · " + action}>
          Dagens fem
          {record?.score !== undefined ? <small>{record.score} p</small> :
            record?.guesses.length ? <small>{record.guesses.length}/{ROUND_SIZE}</small> : null}
        </button>
        <button onClick={() => setSheet("mix")}>Egen mix</button>
        <button onClick={() => setSheet("stats")}>Resultat</button>
      </nav>
    </div>
    {sheet === "mix" && <Sheet title="Egen mix" close={() => setSheet(null)}>
      <p>Öva på fem låtar utan att påverka dagens resultat.</p>
      {mixKeys.map(mix => {
        const answered = readMix(mix)?.guesses.length;
        return <button className="row" key={mix} onClick={() => choose("daily", mix)}>
          <span>{mixes[mix]}</span><b>{answered ? "Fortsätt " + answered + "/5" : mixPool(mix).length + " låtar"}</b>
        </button>;
      })}
    </Sheet>}
    {sheet === "stats" && <Sheet title="Dina resultat" close={() => setSheet(null)}>
      {history.length ? <>
        <p>{played} speldagar · {streak} dagar i rad<br/>Rekord <strong>{best} p</strong></p>
        {history.map(([d,r]) => <div key={d} className="row"><span>{dateLabel(d)} {d.slice(0,4)}</span><b>{r.score} p</b></div>)}
      </> : <>
        <p>Här sparas poängen på den här enheten när du har spelat klart Dagens fem.</p>
        <button className="v-key" onClick={() => choose("daily")}>{action}</button>
      </>}
    </Sheet>}
  </Vinyl>;
}
