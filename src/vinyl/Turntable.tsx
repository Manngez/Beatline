import { memo, useEffect, useId, useRef, useState } from "react";
import { countCenterTap } from "./centerTap";
import { playMechanicalSound } from "../utils/sounds";
import "./turntable.css";

export function motionEnabled() {
  const preferred = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const setting = localStorage.getItem("beatline.vinyl.motion");
    return setting === null ? preferred : setting === "on";
  } catch { return preferred; }
}

function RecordLabel({ side }: { side: number }) {
  const clipId = useId();
  return <svg viewBox="0 0 320 320" width="100%" height="100%" aria-hidden="true">
      <defs><clipPath id={clipId}><circle cx="160" cy="160" r="159"/></clipPath></defs>
      <g clipPath={"url(#"+clipId+")"}>
        <rect fill="var(--paper)" width="320" height="320"/>
        <path fill="var(--stripe)" d="M0 125H320V195H0z"/>
        <path fill="#f3a332" d="M0 138H320V182H0z"/>
        <path fill="#fbe4b0" d="M0 149H320V171H0z"/>
        <circle cx="160" cy="160" r="152" fill="none" stroke="#351b13" strokeOpacity=".4" strokeWidth="2.8"/>
        <circle cx="160" cy="160" r="51" fill="var(--paper)" stroke="#341710" strokeOpacity=".32" strokeWidth="3"/>
        <g textAnchor="middle" fill="var(--letter)">
          <text x="158" y="94" style={{font:"italic 700 50px Fraunces",letterSpacing:"-3px"}}>Beatline</text>
          <text x="160" y="252" style={{font:"700 33px Barlow",letterSpacing:"5px"}}>STEREO</text>
          <text x="160" y="284" style={{font:"700 21px DM",letterSpacing:"2px"}}>SIDA {String.fromCharCode(65 + side)}</text>
        </g>
      </g>
    </svg>;
}

// Only the label and faint surface marks rotate. The reflections and
// spindle stay fixed. Accelerate to 33 1/3 rpm and coast when switched off.
function useMotor(on: boolean, motion: boolean, track: string) {
  const rotor = useRef<HTMLSpanElement>(null);
  const phase = useRef({ track, speed: 0, angle: 0 });
  useEffect(() => {
    const el = rotor.current;
    if (!el) return;
    if (phase.current.track !== track || !motion) {
      phase.current = { track, speed: 0, angle: 0 };
      el.style.transform = "rotate(0deg)";
    }
    if (!motion) return;
    const motor = phase.current;
    let previous = performance.now(), frame: number;
    function spin(time: number) {
      const dt = Math.max(0, Math.min(60, time - previous));
      previous = time;
      motor.speed = Math.max(0, Math.min(1, motor.speed + dt / (on ? 580 : -550)));
      motor.angle = (motor.angle + 0.2 * dt * motor.speed) % 360;
      el!.style.transform = "rotate(" + motor.angle + "deg)";
      if (on || motor.speed) frame = requestAnimationFrame(spin);
    }
    frame = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frame);
  }, [on, motion, track]);
  return rotor;
}

interface Props {
  track: string;
  side?: number;
  playing: boolean;
  motion?: boolean;
  controlsAudio?: boolean;
  toggle?: () => void;
}

export const Turntable = memo(function Turntable({
  track, side = 0, playing, motion = motionEnabled(), controlsAudio = false, toggle,
}: Props) {
  const taps = useRef<number[]>([]);
  const [disc, setDisc] = useState({ track, side });
  const changing = disc.track !== track && motion;
  const on = playing && !changing && motion;
  const rotor = useMotor(on, motion, disc.track);
  const interactive = !!toggle;
  const [arm, setArm] = useState("");

  useEffect(() => {
    if (disc.track === track) return;
    // Leave the previous label in place until the arm clears the platter.
    const swap = window.setTimeout(() => setDisc({ track, side }), changing ? 930 : 0);
    return () => window.clearTimeout(swap);
  }, [disc.track, track, side, changing]);

  useEffect(() => {
    if (!on) { setArm(""); return; }
    const cue = window.setTimeout(() => setArm("down"), 355);
    const lower = window.setTimeout(() => {
      setArm("down tracking");
      if (interactive && !controlsAudio) playMechanicalSound("stylus");
    }, 1180);
    return () => {
      window.clearTimeout(cue);
      window.clearTimeout(lower);
    };
  }, [on, interactive, controlsAudio]);

  const className = ["vt-deck", on && "on", arm, !motion && "still", changing && "changing"].filter(Boolean).join(" ");
  const parts = <>
    <span className="vt-light" />
    <span className="vt-disc">
      <span className="vt-grooves" />
      <span className="vt-rotor" ref={rotor}>
        <span className="vt-label" data-side={disc.side}>
          <RecordLabel side={disc.side} />
        </span>
      </span>
      <span className="vt-shine" />
    </span>
    <span className="vt-spindle" />
    <span className="vt-rest" />
    <span className="vt-arm" />
  </>;
  return toggle
    ? <button type="button" className={className} aria-pressed={playing && (controlsAudio || motion)}
        aria-label={controlsAudio ? (playing ? "Pausa låten" : "Spela låten") :
          playing && motion ? "Pausa skivspelaren" : "Sätt fart på skivspelaren"}
        style={{touchAction: "manipulation"}}
        onClick={event => {
          if (track === "intro" && !controlsAudio && event.detail > 0) {
            const disc = event.currentTarget.querySelector(".vt-disc")?.getBoundingClientRect();
            if (disc && countCenterTap(taps.current, performance.now(), disc, event.clientX, event.clientY)) {
              window.location.assign("https://beatline-spelstatistik.mangelindkvist.chatgpt.site/");
              return;
            }
          }
          toggle();
        }}>{parts}</button>
    : <div className={className} aria-hidden="true">{parts}</div>;
});
