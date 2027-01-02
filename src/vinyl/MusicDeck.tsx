import { memo, useRef, useState, type RefObject, type MouseEvent, type PointerEvent } from "react";
import { playMechanicalSound } from "../utils/sounds";
import { countCenterTap } from "./centerTap";
import { formats, names, readFormat, saveFormat, stepFormat, swipeStep, type Format } from "./formats";
import { Turntable, motionEnabled } from "./Turntable";
import { Stereo } from "./Stereo";
import { Winamp } from "./Winamp";
import { MiniDisc } from "./MiniDisc";
import { ReelDeck } from "./ReelDeck";
import { RetroDeck } from "./RetroDeck";
import { EraDeck } from "./EraDeck";
import "./media.css";

interface Props {
  track: string;
  side?: number;
  playing: boolean;
  motion?: boolean;
  audioRef?: RefObject<HTMLAudioElement | null>;
  controlsAudio?: boolean;
  toggle?: () => void;
}

export const MusicDeck = memo(function MusicDeck({
  track, side = 0, playing, motion = motionEnabled(), controlsAudio = false, audioRef, toggle,
}: Props) {
  const [format, setFormat] = useState(readFormat);
  const [reload, setReload] = useState(0);
  const surface = useRef<HTMLDivElement>(null);
  const taps = useRef<number[]>([]);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const moved = useRef(false);

  const canReload = motion && (format === "cd" || format === "cassette" || format === "minidisc" || format === "car");

  function choose(next: Format, direction: number) {
    if (format === next) {
      if (canReload) setReload(n => n + 1);
      return;
    }
    taps.current.length = 0;
    setFormat(next);
    saveFormat(next);
    if (motion) surface.current?.animate([
      { opacity: 0, transform: "translateX(" + direction * 24 + "%) scale(.92)" },
      { opacity: 1, transform: "translateX(0) scale(1)" },
    ], { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    moved.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    // Capture on the button itself so a normal tap still reaches it.
    (event.target as Element).setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from || from.id !== event.pointerId) return;
    const dx = event.clientX - from.x, dy = event.clientY - from.y;
    if (Math.hypot(dx, dy) > 10) moved.current = true;
    if (motion && moved.current && Math.abs(dx) > Math.abs(dy)) {
      event.currentTarget.style.translate = Math.max(-48, Math.min(48, dx * .32)) + "px";
    }
  }
  function finish(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from || from.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.style.translate = "";
    if (event.type !== "pointerup") { moved.current = true; return; }
    const dx = event.clientX - from.x, dy = event.clientY - from.y;
    const step = swipeStep(dx, dy, event.currentTarget.clientWidth);
    if (Math.hypot(dx, dy) > 10) moved.current = true;
    if (step) choose(stepFormat(format, step), step);
  }
  function activate(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail > 0 && moved.current) return;
    if (track === "intro" && !controlsAudio && event.detail > 0) {
      const area = event.currentTarget.querySelector(".vt-disc") ?? event.currentTarget;
      if (countCenterTap(taps.current, performance.now(), area.getBoundingClientRect(), event.clientX, event.clientY)) {
        window.location.assign("https://beatline-spelstatistik.mangelindkvist.chatgpt.site/");
        return;
      }
    }
    playMechanicalSound("key");
    toggle?.();
  }

  const running = playing && motion;
  const loadKey = [format, track, motion, reload].join(":");
  const playerProps = { side, playing, motion };
  function renderPlayer() {
    switch (format) {
      case "vinyl":
        return <Turntable {...playerProps} track={track} stylusSound={!!toggle && !controlsAudio}/>;
      case "winamp":
        return <Winamp {...playerProps} key={track} audioRef={audioRef}/>;
      case "walkman":
      case "car":
      case "ipod":
      case "mp3":
      case "gramophone":
        return <EraDeck key={loadKey} format={format} playing={playing} motion={motion} audioRef={audioRef}/>;
      case "jukebox":
      case "boom":
        return <RetroDeck key={loadKey} format={format} {...playerProps} audioRef={audioRef}/>;
      case "reel":
        return <ReelDeck key={track} playing={playing} motion={motion} audioRef={audioRef}/>;
      case "minidisc":
        return <MiniDisc {...playerProps} key={loadKey} audioRef={audioRef}/>;
      default:
        return <Stereo {...playerProps} key={loadKey} format={format}/>;
    }
  }
  const content = renderPlayer();
  const label = controlsAudio ? (playing ? "Pausa låten" : "Spela låten")
    : (running ? "Pausa " : "Sätt fart på ") + {vinyl:"skivspelaren",cassette:"kassettspelaren",cd:"CD-spelaren",winamp:"Winamp",minidisc:"MiniDisc-spelaren",reel:"rullbandspelaren",jukebox:"jukeboxen",boom:"bergsprängaren",walkman:"Walkman",car:"bilradion",ipod:"iPod Classic",mp3:"MP3-spelaren",gramophone:"trattgrammofonen"}[format];

  return <div className="media-picker" role="group" aria-label="Välj musikformat"
    data-format={format} data-running={running}
    onKeyDown={event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = stepFormat(format, direction);
      choose(next, direction);

    }}>
    <div className="media-surface" ref={surface} onPointerDown={start} onPointerMove={move}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
      {toggle
        ? <button type="button" className="media-toggle" onClick={activate}
            aria-label={label} aria-pressed={playing && (controlsAudio || motion)}>{content}</button>
        : <div role="img" aria-label={names[format]}>{content}</div>}
    </div>
    <div className="model-nav">
      <button type="button" aria-label="Föregående spelare" onClick={()=>choose(stepFormat(format,-1),-1)}>‹</button>
      <select aria-label="Musikspelare" value={format} onKeyDown={e=>e.stopPropagation()}
        onChange={e=>{const next=e.target.value as Format; choose(next,Math.sign(formats.indexOf(next)-formats.indexOf(format)));}}>
        {formats.map(item=><option key={item} value={item}>{names[item]}</option>)}
      </select>
      {canReload && <button type="button" aria-label="Visa inmatningen igen" onClick={()=>choose(format,0)}>↻</button>}
      <button type="button" aria-label="Nästa spelare" onClick={()=>choose(stepFormat(format,1),1)}>›</button>
    </div>
  </div>;
});
