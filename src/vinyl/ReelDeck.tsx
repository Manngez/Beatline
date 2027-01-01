import { useEffect, useRef } from "react";
import type { DeckClockProps } from "./useDeckTime";

export function ReelDeck({ playing, motion, audioRef }: DeckClockProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const demo = useRef(0);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const draw = makeRenderer(context);
    const audio = audioRef?.current;
    let frame = 0,
      last = performance.now();
    function paint() {
      const seconds = audio?.currentTime ?? demo.current;
      draw(motion ? seconds : 0, playing ? 2 : seconds ? 3 : 1);
    }
    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        if (!audioRef) demo.current += (now - last) / 1000;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    paint();
    if (playing && motion) frame = requestAnimationFrame(tick);
    audio?.addEventListener("seeked", paint);
    audio?.addEventListener("ended", paint);
    return () => {
      cancelAnimationFrame(frame);
      audio?.removeEventListener("seeked", paint);
      audio?.removeEventListener("ended", paint);
    };
  }, [playing, motion, audioRef]);
  return (
    <canvas
      aria-hidden="true"
      ref={canvas}
      width={720}
      height={720}
      style={{ display: "block", width: "66.6667%", height: "auto" }}
    />
  );
}

function makeRenderer(c: CanvasRenderingContext2D) {
  const tau = Math.PI * 2;

  function grad(
    x: number,
    y: number,
    w: number,
    h: number,
    ...colors: string[]
  ) {
    let g = c.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function metal(y: number, h: number) {
    return grad(0, y, 0, h, "#fff", "#999b99", "#dadcd6", "#777a79");
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    f: string | CanvasGradient,
  ) {
    c.fillStyle = f;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x: number, y: number, r: number, f: string | CanvasGradient) {
    c.fillStyle = f;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function line(f: string | CanvasGradient, w: number, ...p: number[]) {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  function label(
    s: string,
    x: number,
    y: number,
    size: number,
    color = "#212224",
    font = "Arial",
  ) {
    c.font = "bold " + size + "px " + font;
    c.textAlign = "center";
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  function steel(x: number, y: number) {
    let g = c.createConicGradient(0.2, x, y);
    [
      "#929593",
      "#faf9ee",
      "#868684",
      "#e2e4df",
      "#767876",
      "#fff",
      "#929593",
    ].forEach((v, i) => g.addColorStop(i / 6, v));
    return g;
  }
  function knob(x: number, y: number, r: number) {
    dot(x, y + 3, r + 2, "#101214");
    dot(x, y, r, metal(y - r, r * 2));
    dot(x, y, r - 3, steel(x, y));
  }
  function reel(x: number, r: number, a: number) {
    c.save();
    c.translate(x, 218);
    dot(0, 5, 143, "#0006");
    dot(0, 0, 142, "#252629");
    dot(0, 0, 140, steel(0, 0));
    dot(0, 0, 135, "#131517");
    dot(0, 0, r, "#4e3428");
    for (let j = 49; j < r; j += 2) {
      c.beginPath();
      c.arc(0, 0, j, 0, tau);
      c.strokeStyle = "#19131199";
      c.lineWidth = 0.8;
      c.stroke();
    }
    let sheen = steel(0, 0);
    c.rotate(a);
    let p = new Path2D();
    p.arc(0, 0, 132, 0, tau);
    for (let i = 0; i < 3; i++) {
      let b = (i * tau) / 3;
      p.moveTo(117 * Math.cos(b - 0.58), 117 * Math.sin(b - 0.58));
      p.arc(0, 0, 117, b - 0.58, b + 0.58);
      p.arc(0, 0, 55, b + 0.37, b - 0.37, true);
      p.closePath();
    }
    c.fillStyle = sheen;
    c.fill(p, "evenodd");
    c.strokeStyle = "#ffffff99";
    c.lineWidth = 2;
    c.stroke(p);
    for (let i = 0; i < 3; i++) {
      dot(-95, 0, 5, "#373734");
      dot(-95, 0, 3, "#999");
      c.rotate(tau / 3);
    }
    box(-131, -4, 23, 8, 2, "#ef5825");
    dot(0, 0, 46, "#222427");
    dot(0, 0, 42, "#0e1114");
    knob(0, 0, 22);
    dot(0, 0, 8, "#202224");
    c.restore();
  }
  function meter(x: number, t: number, on: boolean) {
    box(x - 5, 443, 194, 94, 8, "#090a0b");
    c.save();
    c.shadowColor = "#ffad45";
    c.shadowBlur = 22;
    box(
      x,
      448,
      184,
      84,
      5,
      grad(0, 448, 0, 84, "#c27b32", "#ffe39b", "#ffca68"),
    );
    c.restore();
    c.save();
    c.beginPath();
    c.rect(x, 448, 184, 84);
    c.clip();
    c.translate(x + 92, 555);
    for (let i = 0; i <= 30; i++) {
      let a = (i - 15) * 0.047,
        s = Math.sin(a),
        q = -Math.cos(a),
        f = i > 20 ? "#bb351a" : "#35261c";
      line(
        f,
        i > 20 ? 3 : 1.6,
        s * 84,
        q * 84,
        s * (i % 5 ? 89 : 94),
        q * (i % 5 ? 89 : 94),
      );
      if (i % 5 === 0)
        label(
          ["−20", "10", "5", "3", "0", "+1", "+3"][i / 5],
          s * 74,
          q * 74 + 3,
          10,
          f,
        );
    }
    label("VU", 0, -35, 14);
    let a = on
      ? 0.08 +
        0.27 * Math.sin(t * 7 + x) +
        0.14 * Math.sin(t * 15) +
        0.09 * Math.sin(t * 27 + x)
      : -0.72;
    line("#812417", 2, 0, 0, Math.sin(a) * 97, -Math.cos(a) * 97);
    c.restore();
  }

  return function draw(t: number, m: number) {
    c.clearRect(0, 0, 720, 720);
    c.shadowBlur = 14;
    c.shadowColor = "#000";
    box(30, 34, 660, 648, 14, "#090a0d");
    c.shadowBlur = 0;
    for (let x of [30, 654]) {
      box(
        x,
        31,
        36,
        644,
        8,
        grad(x, 0, 36, 0, "#472313", "#ba7040", "#7e4226", "#3c2117"),
      );
      for (let i = 1; i < 35; i++)
        line(
          "#2a110c44",
          0.7,
          x + i,
          36,
          x + i + 2 * Math.sin(i),
          320,
          x + i,
          669,
        );
    }
    box(
      65,
      32,
      590,
      640,
      3,
      grad(0, 30, 0, 650, "#e1e2dd", "#a9acab", "#deded8", "#8e9193"),
    );
    for (let i = 35; i < 670; i += 2) line("#ffffff20", 1, 66, i, 654, i);
    for (let x of [81, 639])
      for (let y of [51, 650]) {
        dot(x, y, 6, "#555");
        dot(x, y, 5, steel(x, y));
        line("#333", 2, x - 3, y + 2, x + 3, y - 2);
      }
    label("B E A T L I N E", 360, 73, 23);
    label("BL – 77    /    STEREO TAPE DECK", 360, 93, 10);
    let r = Math.sqrt(113 ** 2 - (t % 120) * 53),
      s = Math.sqrt(78 ** 2 + (t % 120) * 53);
    for (let [x, v, k] of [
      [214, r, -1],
      [506, s, 1],
    ]) {
      let a = Math.asin((v - 15) / Math.hypot(69, 164)) + Math.atan2(69, 164);
      line(
        "#372014",
        4,
        x + k * v * Math.cos(a),
        218 + v * Math.sin(a),
        x + k * (69 + 15 * Math.cos(a)),
        382 + 15 * Math.sin(a),
        x + k * 69,
        397,
        360,
        397,
      );
    }
    reel(214, r, 12 * (r - 113));
    reel(506, s, 12 * (78 - s));
    for (let x of [145, 575]) {
      knob(x, 382, 16);
      dot(x, 382, 5, "#333");
    }
    box(214, 364, 292, 57, 9, "#171819");
    box(
      217,
      365,
      286,
      49,
      7,
      grad(0, 365, 0, 49, "#55585a", "#25272a", "#17181b"),
    );
    label("B E A T L I N E", 305, 396, 14, "#eee");
    box(388, 374, 92, 29, 4, "#080909");
    label(
      String(Math.floor(t * 10) % 10000).padStart(4, "0"),
      434,
      396,
      23,
      "#ff9944",
      "monospace",
    );
    box(67, 431, 586, 117, 1, "#282a2c");
    for (let x of [115, 605]) {
      knob(x, 487, 31);
      line("#222", 3, x + 10, 475, x + 17, 466);
      label(x === 115 ? "INPUT" : "OUTPUT", x, 535, 10, "#eee");
    }
    meter(164, t, m === 2);
    meter(372, t, m === 2);
    for (let i = 0; i < 4; i++) {
      let x = 179 + i * 92,
        y = 566 + (i === m ? 4 : 0);
      box(x - 3, 562, 92, 66, 4, "#17181a");
      box(x, y, 86, 54, 3, metal(y, 60));
      box(x + 1, y + 1, 84, 45, 2, grad(0, y, 0, 45, "#fcfcf6", "#b7b8b5"));
      c.save();
      c.translate(x + 43, y + 23);
      if (i === 1) box(-9, -9, 18, 18, 1, "#222");
      else if (i === 3) {
        for (let j of [-9, 3]) box(j, -9, 6, 18, 0, "#222");
      } else {
        c.fillStyle = "#222";
        if (!i) c.scale(-0.75, 0.8);
        for (let j of i ? [0] : [-9, 9]) {
          c.beginPath();
          c.moveTo(j - 8, -11);
          c.lineTo(j + 10, 0);
          c.lineTo(j - 8, 11);
          c.fill();
        }
      }
      c.restore();
      label(["REW", "STOP", "PLAY", "PAUSE"][i], x + 43, 649, 11);
      if (i === m) {
        c.shadowBlur = 13;
        c.shadowColor = "#ff5a00";
        box(x + 29, 613, 28, 5, 2, "#ff6319");
        c.shadowBlur = 0;
      }
    }
    for (let x of [119, 601])
      for (let i = 0; i < 9; i++) box(x - 25, 570 + i * 6, 50, 3, 1, "#353638");
  };
}
