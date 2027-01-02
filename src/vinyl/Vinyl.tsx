import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { CARDS_TO_WIN } from "../types";
import { motionEnabled } from "./Turntable";
import { MusicDeck } from "./MusicDeck";
import { playMechanicalSound, setVinylSound, vinylSoundEnabled } from "../utils/sounds";

export function Marquee() {
  return <div className="v-brand"><i /><h1>Beatline</h1><i /></div>;
}

export function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" className="v-icon" aria-hidden="true">{children}</svg>;
}

export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = ref.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="modalHeading" onCancel={close} onClick={event => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) close();
  }}>
    <div className="dialog-top">
      <h2 id="modalHeading">{title}</h2>
      <button className="tool" aria-label="Stäng" onClick={close}>×</button>
    </div>
    <div id="content">{children}</div>
  </dialog>;
}

interface Props {
  leave?: () => void;
  track?: string;
  side?: number;
  finished?: boolean;
  player?: { ref: RefObject<HTMLAudioElement | null>; playing: boolean; toggle: () => void };
  children: ReactNode;
}

export function Vinyl({ children, leave, track = "intro", side = 0, finished = false, player }: Props) {
  const [sound, setSound] = useState(vinylSoundEnabled);
  const [motion, setMotion] = useState(motionEnabled);
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(false);

  function switchSound() {
    setVinylSound(!sound);
    setSound(!sound);
    if (!sound) playMechanicalSound("key");
  }
  function switchMotion(value: boolean) {
    setMotion(value);
    setPaused(false);
    try { localStorage.setItem("beatline.vinyl.motion", value ? "on" : "off"); }
    catch { /* The preference still works in this view. */ }
  }

  return <div role="main" className={"vinyl" + (leave ? " playing five" : "") + (!motion ? " still" : "")}
    onClickCapture={event => {
      if ((event.target as Element).closest("button:not(.knob,#sound,.media-toggle)")) playMechanicalSound("key");
    }}>
    <div id="stage">
      <header>
        {leave ? <button className="tool" aria-label="Meny" onClick={leave}>
          <Icon><path d="m3 11 9-8 9 8v9h-6v-6H9v6H3Z"/></Icon>
        </button> : <button className="tool" id="sound" onClick={switchSound} aria-pressed={sound}
          aria-label={sound ? "Stäng av ljudeffekter" : "Slå på ljudeffekter"}>
          <Icon><path d="M3 9h4l5-4v14l-5-4H3Z"/>{sound
            ? <path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>
            : <path d="M16 9l6 6m-6 0 6-6"/>}</Icon>
        </button>}
        <Marquee />
        <button className="tool" aria-label="Så spelar du" onClick={() => setHelp(true)}>
          <Icon><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 0 1 6 0c0 2.7-3 2.5-3 4.8m0 3v.2"/></Icon>
        </button>
      </header>
      <div className="v-layout">
        <div className="machine">
          <MusicDeck track={track} side={side} playing={player?.playing ?? (!paused && !finished)}
            motion={motion} controlsAudio={!!player} audioRef={player?.ref}
            toggle={finished ? undefined : player?.toggle ?? (() => motion ? setPaused(v => !v) : switchMotion(true))} />
        </div>
        <div id="controls">{children}</div>
      </div>
    </div>
    {help && <Sheet title="Så spelar du" close={() => setHelp(false)}>
      <details open={!leave}>
        <summary>Spela Beatline</summary>
        <p>Välj <strong>Spela Beatline</strong> för musik eller historia på en enhet. Välj <strong>Med mobiler</strong> för att skapa eller gå med i ett rum. <strong>Snabbstart</strong> ger två spelare välkända hits.</p>
        <p>Placera kortet på tidslinjen. Samma år går bra på båda sidor. Vid rätt svar kan du säkra potten eller fortsätta. Vid fel förlorar du bara potten. Först till {CARDS_TO_WIN} säkra kort vinner.</p>
        <p>I musikläget finns en spelare för iTunes-klipp direkt på spelplanen när klipp är tillgängliga. Låt ”Turas om som spelledare” vara av för att använda den.</p>
        <p>Med minst två spelare kan ni turas om som spelledare. Spelledaren startar låten i Spotify och döljer svaret. Nästa tur blir den som gissade ny spelledare.</p>
      </details>
      <details open={!!leave}>
        <summary>Dagens fem och Egen mix</summary>
        <p><strong>Dagens fem</strong> ger dig fem nya låtar vid midnatt svensk tid. Välj <strong>Egen mix</strong> för att öva på en kategori.</p>
        <p>Välj <strong>Spela här</strong> för att använda egna musikfiler eller din iTunes-mapp. Tryck på spelaren för att spela eller pausa. Du kan också öppna låten i Spotify.</p>
        <p>Dra skalan eller håll inne plus och minus för att välja år.</p>
        <p>Rätt år ger 100 poäng. Varje år du missar kostar 10 poäng. Du får som lägst noll.</p>
        <p>Utan en vald ljudfil styr spelaren bara animationen.</p>
      </details>
      <p>Beatline räknar automatiskt starter och avslut i matcher och Dagens fem. För matcher räknas också antalet deltagare. Matchernas spelarnamn skickas inte till räknaren.</p>
      <p>Svep åt sidan på spelaren för att växla mellan vinyl, kassett, CD, Winamp, MiniDisc, rullbandspelare, jukebox och bergsprängare. Du kan också välja med prickarna. Tryck på samma prick igen för att se CD:n, kassetten eller MiniDisc-skivan matas in på nytt.</p>
      <label className="check"><input type="checkbox" checked={sound} onChange={switchSound}/>Ljudeffekter</label>
      <label className="check"><input type="checkbox" checked={motion} onChange={e => switchMotion(e.target.checked)}/>Animationer</label>
      <a className="v-text" href={(document.getElementById("beatline-bug-report") as HTMLAnchorElement | null)?.href ?? "https://github.com/Manngez/Beatline/issues/new"}
        target="_blank" rel="noreferrer">Rapportera ett fel</a>
    </Sheet>}
  </div>;
}
