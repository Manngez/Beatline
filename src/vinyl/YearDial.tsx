import { useEffect, useRef, useState } from "react";
import { FIRST_YEAR, LAST_YEAR } from "../data/five";
import { playMechanicalSound } from "../utils/sounds";
import { motionEnabled } from "./Turntable";

const step = 16;
const clamp = (year: number) => Math.max(FIRST_YEAR, Math.min(LAST_YEAR, Math.round(year)));
const marks = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => {
  const y = FIRST_YEAR + index;
  const major = y % 5 === 0 || y === LAST_YEAR;
  const label = y === LAST_YEAR || (major && LAST_YEAR - y >= 4);
  return <i key={y} className={major ? "major" : ""} style={{ left: index * step }}>{label && <span>{y}</span>}</i>;
});

function Knob({ direction, disabled, move }: { direction: number; disabled: boolean; move: () => void }) {
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const step = useRef(move);
  step.current = move;
  function stop() { window.clearTimeout(timer.current); }
  useEffect(() => {
    window.addEventListener("blur", stop);
    return () => { stop(); window.removeEventListener("blur", stop); };
  }, []);
  useEffect(() => { if (disabled) stop(); }, [disabled]);
  function repeat() {
    held.current = true;
    step.current();
    timer.current = window.setTimeout(repeat, 85);
  }
  return <button className="knob" aria-label={direction < 0 ? "Ett år tidigare" : "Ett år senare"} disabled={disabled}
    onPointerDown={e => {
      if (e.button !== 0 || !e.isPrimary) return;
      stop();
      held.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      timer.current = window.setTimeout(repeat, 390);
    }}
    onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
    onClick={e => { if (!held.current || !e.detail) move(); held.current = false; }}>
    {direction < 0 ? "−" : "+"}
  </button>;
}

interface Props { year: number; tune: (year: number) => void; answer?: number }

export function YearDial({ year, tune, answer }: Props) {
  const [offset, setOffset] = useState(0);
  const lastTick = useRef(0);
  const drag = useRef<{ id: number; start: number; first: number; moved: boolean } | null>(null);
  const locked = answer !== undefined;
  const displayed = locked ? year + offset : year;
  useEffect(() => {
    if (answer === undefined || answer === year) return;
    if (!motionEnabled()) { setOffset(answer - year); return; }
    const start = performance.now();
    let frame: number;
    function sweep(t: number) {
      const p = Math.max(0, Math.min(1, (t - start) / 680));
      setOffset((answer! - year) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(sweep);
    }
    frame = requestAnimationFrame(sweep);
    return () => cancelAnimationFrame(frame);
  }, [answer, year]);

  function select(value: number) {
    const next = clamp(value);
    if (locked || next === year) return;
    if (performance.now() - lastTick.current > 40) {
      playMechanicalSound("tick");
      lastTick.current = performance.now();
    }
    tune(next);
  }
  return <div id="radio">
    <div className="readout">
      <Knob direction={-1} disabled={locked || year <= FIRST_YEAR} move={() => select(year - 1)} />
      <output id="year" htmlFor="five-year" aria-live="off">{Math.round(displayed)}</output>
      <Knob direction={1} disabled={locked || year >= LAST_YEAR} move={() => select(year + 1)} />
    </div>
    <div id="scale" aria-disabled={locked} onPointerDown={e => {
      if (locked || drag.current || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, start: e.clientX, first: year, moved: false };
    }} onPointerMove={e => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = d.start - e.clientX;
      if (Math.abs(dx) > 4) d.moved = true;
      if (d.moved) select(d.first + dx / step);
    }} onPointerUp={e => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved) {
        const box = e.currentTarget.getBoundingClientRect();
        select(d.first + (e.clientX - box.left - box.width / 2) / step);
      }
      drag.current = null;
    }} onLostPointerCapture={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <div id="ticks" aria-hidden="true" style={{ transform: "translateX(" + (FIRST_YEAR - displayed) * step + "px)" }}>{marks}</div>
      <em aria-hidden="true" />
      <input id="five-year" type="range" min={FIRST_YEAR} max={LAST_YEAR} aria-label="Gissa utgivningsår"
        disabled={locked} value={Math.round(displayed)} onChange={e => select(e.target.valueAsNumber)} />
    </div>
  </div>;
}
