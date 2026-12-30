import { useEffect, useState } from "react";
import { dateLabel, LOG_KEY, mixKeys, mixPool, mixes, readLog, readMix, ROUND_SIZE, stats, today, type Mix } from "../data/five";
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
      <div className="stamp">{new Date(day + "T12:00Z").toLocaleDateString("sv-SE", {
        timeZone: "Europe/Stockholm", weekday:"long", day:"numeric", month:"long",
      })}</div>
      <h2>Dagens fem</h2>
      <p id="subtitle">{record?.score !== undefined ? "Du fick " + record.score + " av 500 poäng." :
        record?.guesses.length ? record.guesses.length + " av " + ROUND_SIZE + " låtar klara" : "Fem låtar. Vilka år kom de?"}</p>
      <button className="v-key primary" id="start" onClick={() => choose("daily")} aria-label={action + " · Dagens fem"}>
        <Icon><path d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z" fill="currentColor" stroke="none"/></Icon>
        {action}
      </button>
      <div className="pair">
        <button className="v-key" onClick={() => setSheet("mix")}>
          <Icon><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.7"/><path d="M5.5 12A6.5 6.5 0 0 1 12 5.5M18.5 12A6.5 6.5 0 0 1 12 18.5"/></Icon>
          Egen mix
        </button>
        <button className="v-key" onClick={() => setSheet("stats")}>
          <Icon><path d="M3 20V10H8V20M10 20V4H15V20M17 20V14H22V20M2 20H23"/></Icon>
          Resultat
        </button>
      </div>
      <nav className="modes" aria-label="Fler spelsätt">
        <button onClick={quickStart} title="Välkända hits för två">Snabbstart</button>
        <button onClick={() => choose("local")} title="Musik eller historia för 1–6 spelare">På en enhet</button>
        <button onClick={() => choose("online")} title="Skapa eller gå med i rum">Med mobiler</button>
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
