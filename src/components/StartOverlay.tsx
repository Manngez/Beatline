import { useEffect, useState } from "react";
import { LOG_KEY, readLog, ROUND_SIZE, today } from "../data/five";
import { Marquee, Mechanism } from "./Jukebox";
import { CARDS_TO_WIN } from "../types";

type Mode = "local" | "online" | "daily";

export function StartOverlay({ choose, quickStart }: { quickStart: () => void; choose: (mode: Mode) => void }) {
  const [record, setRecord] = useState(() => readLog()[today()]);
  useEffect(() => {
    const refresh = () => setRecord(readLog()[today()]);
    const update = (event: StorageEvent) => { if (event.key === LOG_KEY) refresh(); };
    window.addEventListener("storage", update);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const dailyText = record?.score !== undefined ? "Ditt resultat · " + record.score + " poäng" :
    record?.guesses.length ? "Fortsätt · " + record.guesses.length + " av " + ROUND_SIZE + " klara" :
      "Gissa årtal · Utmana en vän";
  return (
    <div className="beatline-start-overlay">
      <main className="jb-cabinet">
        <h1><Marquee /></h1>
        <Mechanism demo />
        <div className="jb-menu">
          <div className="jb-script">Välj spel</div>
          {[
            { key: "A", title: "Snabbstart", subtitle: "Välkända hits · 2 spelare", click: quickStart, style: "quick" },
            { key: "B", title: "På en enhet", subtitle: "1–6 spelare · Musik eller historia", click: () => choose("local") },
            { key: "C", title: "Med mobiler", subtitle: "Skapa eller gå med i rum", click: () => choose("online") },
            { key: "D", title: "Dagens fem", subtitle: dailyText, click: () => choose("daily"), style: "daily" },
          ].map(({ key, title, subtitle, click, style }) =>
            <button type="button" className={"jb-key " + (style ?? "")} key={key} onClick={click}>
              <b aria-hidden>{key}</b><span><strong>{title}</strong><small>{subtitle}</small></span>
              <i aria-hidden>›</i>
            </button>)}
        </div>
        <div className="jb-grille">
        <details className="rules">
          <summary>Så spelar ni</summary>
          <p><b>Dagens fem</b> visar artist och titel. Starta låten i Spotify eller välj en egen ljudfil. Gissa året för upp till 100 poäng per låt.</p>
          <p><b>Tidslinjen</b> · Lyssna på låten eller läs händelsen. Välj var den passar bland dina årtal och bekräfta. Samma år går bra på båda sidor.</p>
          <p>Vid rätt svar kan du säkra potten och lämna över turen eller försöka igen. Vid fel förlorar du bara potten.</p>
          <p><b>Turas om som spelledare</b> går att välja för musik med minst två spelare. Spelledaren startar låten i Spotify och döljer den i Beatline. När turen går vidare blir den som gissade ny spelledare.</p>
          <b>Först till {CARDS_TO_WIN} säkra kort vinner.</b>
        </details>
        </div>
      </main>
    </div>
  );
}
