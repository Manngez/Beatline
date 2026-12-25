import { Marquee, Mechanism } from "./Jukebox";
import { CARDS_TO_WIN } from "../types";

type Mode = "local" | "online";

export function StartOverlay({ choose, quickStart }: { quickStart: () => void; choose: (mode: Mode) => void }) {
  return (
    <div className="beatline-start-overlay">
      <main className="jb-cabinet">
        <h1><Marquee /></h1>
        <Mechanism demo />
        <div className="jb-menu">
          <div className="jb-script">Välj spel</div>
          {[
            ["Snabbstart", "Blandad musik · 2 spelare"],
            ["På en enhet", "Musik eller historia · 1–6 spelare"],
            ["Med mobiler", "Skapa rum eller ange en kod"]
          ].map(([title,subtitle],i)=>
            <button type="button" className={"jb-key "+(i===0?"quick":"")} key={title}
              onClick={()=>i===0?quickStart():choose(i===1?"local":"online")}>
              <b aria-hidden>{"ABC"[i]}</b><span><strong>{title}</strong><small>{subtitle}</small></span>
              <i aria-hidden>›</i>
            </button>)}
        </div>
        <div className="jb-grille">
        <details className="rules">
          <summary>Så spelar ni</summary>
          <p>Lyssna på låten eller läs händelsen. Välj var den passar bland dina årtal och bekräfta. Samma år går bra på båda sidor.</p>
          <p>Vid rätt svar kan du säkra potten och lämna över turen eller försöka igen. Vid fel förlorar du bara potten.</p>
          <b>Först till {CARDS_TO_WIN} säkra kort vinner.</b>
        </details>
        </div>
      </main>
    </div>
  );
}
