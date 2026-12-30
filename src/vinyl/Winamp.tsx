import { memo, useEffect, useId, useState, type RefObject } from "react";
import "./winamp.css";

type AudioRef = RefObject<HTMLAudioElement | null>;
type Props = { playing: boolean; motion: boolean; side: number; audioRef?: AudioRef };

const lime = "#39ff43";
const bands = ["60", "170", "310", "600", "1K", "3K", "6K", "12K", "14K", "16K"];
const sliders = [0, -11, -7, -3, 4, 8, 6, 1, -6, -9, -11];
const segments = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const strokes = [
  "M2 0H14L12 3H4Z", "M15 1V11L12 13V4Z", "M15 13V23L12 20V14Z",
  "M14 24H2L4 21H12Z", "M1 23V13L4 14V20Z", "M1 11V1L4 4V10Z", "M2 12L4 10.5H12L14 12L12 13.5H4Z",
];

function Clock({ playing, motion, audioRef }: Omit<Props, "side">) {
  const [time, setTime] = useState({ seconds: 0, fraction: 0 });
  useEffect(() => {
    // Read the existing element only. The silent home screen has its own demo clock.
    if (!audioRef) {
      if (!motion || !playing) return;
      const timer = window.setInterval(() => setTime(prev => {
        const seconds = (prev.seconds + 1) % 220;
        return { seconds, fraction: seconds / 220 };
      }), 1000);
      return () => clearInterval(timer);
    }
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => {
      const t = audio.ended ? 0 : audio.currentTime;
      setTime({ seconds: Math.floor(t), fraction: audio.duration ? t / audio.duration : 0 });
    };
    update();
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("ended", update);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("ended", update);
    };
  }, [audioRef, playing, motion]);

  const digits = [Math.floor(time.seconds/600)%10, Math.floor(time.seconds/60)%10, Math.floor(time.seconds/10)%6, time.seconds%10];
  return <g fill={lime} className="wa-clock">
    {digits.map((digit,i) => <g key={i} transform={`translate(${42+i*18+(i>1?6:0)} 27)`}>
      {strokes.map((d,k) => <path key={k} d={d} fill={segments[digit].includes("abcdefg"[k]) ? lime : "#092912"}/>)}
    </g>)}
    <path d="M78 32h3v3h-3zm0 10h3v3h-3z"/>
    <g transform={`translate(${14+Math.round(270*time.fraction)} 84)`}>
      <rect width="32" height="10" fill="#16151d"/>
      <path d="M1 1h30v8H1Z" fill="#be7917"/>
      <path d="M1 9V1h30v2H3v6Z" fill="#fff1a7"/>
      <path stroke="#513216" strokeWidth="2" d="M11 3v5m5-5v5m5-5v5"/>
    </g>
  </g>;
}

function Caption({ y, title }: {y:number; title:string}) {
  const gap = title.length * 4 + 8;
  return <g transform={`translate(0 ${y})`}>
    {[0,3,6,9].map(n => <g key={n} transform={`translate(0 ${4+n})`}>
      <path d={`M18 1H${165-gap}M${165+gap} 1H296`} stroke="#171725" strokeWidth="2"/>
      <path d={`M18 0H${165-gap}M${165+gap} 0H296`} stroke={n>5?"#bc8739":"#ffe797"} strokeWidth="1.5"/>
    </g>)}
    <text x="165" y="13" textAnchor="middle" fill="#fff" style={{font:"bold 11px Arial,sans-serif",letterSpacing:"1.3px"}}>{title}</text>
    <path fill="#fcb630" d="M8 3H15L10 8H14L5 16L8 10H4Z"/>
    <path d="M300 4h7v8h-7zM310 4h7v8h-7zM320 4h7v8h-7z" fill="#e1dcaf"/>
    <path d="M301 10h5m5-3h5m5-2 5 6m-5 0 5-6" stroke="#181624" strokeWidth="1.5"/>
  </g>;
}

function Key({ x, y, w, h, label, active }: {x:number;y:number;w:number;h:number;label?:string;active?:boolean}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} fill="#090912"/>
    <rect x="1" y="1" width={w-2} height={h-2} fill={active?"#8e98ac":"#c3cad8"}/>
    <path d={`M1 ${h-1}V1H${w-1}l-2 2H3V${h-3}Z`} fill={active?"#44475c":"#f5f8ff"}/>
    <path d={`M1 ${h-1}H${w-1}V1l-2 2V${h-3}H3Z`} fill={active?"#e6e9ff":"#62677c"}/>
    {label && <text x={w/2} y={h/2+3.3} fill="#191a2b" textAnchor="middle" letterSpacing=".35">{label}</text>}
  </g>;
}

const Equalizer = memo(function Equalizer({id}: {id:string}) {
  return <g transform="translate(0 129)">
    <rect width="330" height="91" fill={`url(#${id}panel)`} stroke="#11101c" strokeWidth="3"/>
    <Caption y={0} title="EQUALIZER"/>
    <Key x={11} y={19} w={28} h={13} label="ON" active/>
    <Key x={39} y={19} w={37} h={13} label="AUTO"/>
    <Key x={262} y={19} w={55} h={13} label="PRESETS"/>
    <rect x="83" y="18" width="172" height="16" stroke="#68687a" fill="#080a0b"/>
    <path d="M85 26H253" stroke="#777" strokeDasharray="1 2"/>
    <path d="M86 20Q114 21 135 28T187 28T232 21L252 20" fill="none" stroke="#9cfa25" strokeWidth="2"/>
    <path d="M12 56H317" stroke="#808094" strokeDasharray="1 2"/>
    <g fill="#e4e6f4" textAnchor="middle">
      <text x="46" y="44">+12</text><text x="46" y="59">0</text><text x="46" y="74">−12</text>
      {sliders.map((offset,i) => <g key={i} transform={`translate(${i===0?21:48+i*26} 0)`}>
        <rect x="-7" y="37" width="14" height="38" stroke="#6e738e" fill="#10111d"/>
        <rect x="-3" y="39" width="6" height="34" fill={`url(#${id}heat)`}/>
        <Key x={-10} y={51+offset} w={20} h={10}/>
        <path d={`M-7 ${56+offset}h14`} stroke="#263350" strokeWidth="2"/>
        <text y="85">{i===0?"PREAMP":bands[i-1]}</text>
      </g>)}
    </g>
  </g>;
});

const transport = [
  "M-6-5h2V5h-2ZM-3 0L5-6V6Z", "M-4-6L6 0L-4 6Z", "M-5-5H-1V5H-5ZM1-5H5V5H1Z",
  "M-5-5H5V5H-5Z", "M4-5h2V5H4ZM3 0L-5-6V6Z", "M-6 2L0-5L6 2ZM-6 4H6V6H-6Z",
];

function Transport({playing}: {playing:boolean}) {
  return <g transform="translate(12 99)">
    {transport.map((d,i) => {
      const down = i === (playing?1:2);
      return <g key={i} transform={`translate(${i*26+(i===5?6:0)} 0)`}>
        <Key x={0} y={0} w={26} h={21} active={down}/>
        <path transform={`translate(13 ${down?12:10})`} d={d} fill="#1e243b"/>
      </g>;
    })}
    <Key x={170} y={2} w={60} h={17} label="SHUFFLE"/>
    <Key x={231} y={2} w={28} h={17}/>
    <path d="M250 10v3h-11V7h10m-3-3 4 3-4 3" fill="none" stroke="#171622" strokeWidth="1.8"/>
    <path d="M273 17l10-14 7 11 8-11 6 14" stroke="#14131f" strokeWidth="5" fill="none"/>
    <path d="M287 0h9l-7 9h6l-16 15 6-12h-6Z" fill="#ffb01c" stroke="#221524"/>
  </g>;
}

// Decorative spectrum. Never route cross-origin playback through Web Audio.
const Spectrum = memo(function Spectrum({id}: {id:string}) {
  const heights = [12,16,19,17,14,9,13,16,12,10,7,9,12,15,12,7,5,8,10,6,9,6,4];
  return <g clipPath={`url(#${id}scope)`}>
    {heights.map((height,i) => <g key={i} transform={`translate(${30+i*4} ${76-height})`}>
      <g className="wa-bar" style={{animationDuration: (460+i*71%480)+"ms",animationDelay: (-173*i)+"ms"}}>
        <rect width="3.3" height="22" fill={`url(#${id}levels)`}/>
        <rect width="3.3" height="1" y="-2" fill="#ecfbe7"/>
      </g>
    </g>)}
    {Array.from({length:7},(_,i)=><path key={i} d={`M30 ${56+i*3}H122`} stroke="#060909" strokeWidth=".8"/>)}
  </g>;
});

export const Winamp = memo(function Winamp({ playing, motion, side, audioRef }: Props) {
  const id = useId();
  return <svg viewBox="0 0 330 220" aria-hidden="true" className="wa-player" data-motion={motion} data-playing={playing}>
    <defs>
      <linearGradient id={id+"panel"} x2=".28" y2="1">
        <stop stopColor="#616378"/><stop offset=".45" stopColor="#34354a"/><stop offset="1" stopColor="#23233a"/>
      </linearGradient>
      <linearGradient id={id+"heat"} x2="0" y2="1">
        <stop stopColor="#f33c1c"/><stop offset=".37" stopColor="#ffe623"/><stop offset=".55" stopColor="#66f507"/><stop offset="1" stopColor="#028119"/>
      </linearGradient>
      <linearGradient id={id+"levels"} x2="0" y2="1">
        <stop stopColor="#ff4414"/><stop offset=".26" stopColor="#ffda0e"/><stop offset=".62" stopColor="#59ff19"/><stop offset="1" stopColor="#08bd24"/>
      </linearGradient>
      <clipPath id={id+"scope"}><rect x="30" y="54" width="93" height="22"/></clipPath>
      <clipPath id={id+"ticker"}><rect x="141" y="24" width="172" height="17"/></clipPath>
    </defs>
    <rect width="330" height="128" fill={`url(#${id}panel)`} stroke="#12111f" strokeWidth="3"/>
    <path d="M2 126V2H328M3 17H327M3 125H327" stroke="#828398" fill="none"/>
    <Caption y={1} title="WINAMP"/>
    <g fill="#040805" stroke="#76778c" strokeWidth="1.3">
      <rect x="12" y="22" width="116" height="57"/>
      <rect x="137" y="22" width="181" height="21"/>
      <rect x="137" y="46" width="27" height="13"/>
      <rect x="191" y="46" width="20" height="13"/>
      <rect x="12" y="83" width="306" height="12"/>
    </g>
    <path d={playing?"M22 30L34 38L22 46Z":"M21 31h4v14h-4zM29 31h4v14h-4z"} fill={lime}/>
    <text x="16" y="60" fill="#f3bd48">L</text><text x="16" y="74" fill="#f3bd48">R</text>
    <Spectrum id={id}/>
    <g clipPath={`url(#${id}ticker)`}>
      <g className="wa-scroll" fill={lime} style={{font:"bold 13px Mono,monospace",letterSpacing:".8px",whiteSpace:"pre"}}>
        {[0,324].map(x=><text key={x} x={142+x} y="37" textLength="296" lengthAdjust="spacingAndGlyphs">0{side+1}. BEATLINE   ***   MUSIKSPELET</text>)}
      </g>
    </g>
    <g fill="#eeeefe">
      <text x="140" y="56" fill={lime}>128</text><text x="166" y="56">kbps</text>
      <text x="195" y="56" fill={lime}>44</text><text x="213" y="56">kHz</text>
      <text x="239" y="56" fill="#9596a8">mono</text><text x="272" y="56" fill={lime} letterSpacing="1.3">stereo</text>
    </g>
    <path d="M139 70h113" stroke="#12121c" strokeWidth="8"/>
    <path d="M141 70h69" stroke="#ffa123" strokeWidth="4"/>
    <path d="M219 70h31" stroke="#30de18" strokeWidth="4"/>
    <Key x={186} y={64} w={15} h={12}/><Key x={227} y={64} w={15} h={12}/>
    <Key x={259} y={63} w={29} h={15} label="EQ" active/><Key x={288} y={63} w={29} h={15} label="PL"/>
    <Clock playing={playing} motion={motion} audioRef={audioRef}/>
    <Transport playing={playing}/>
    <Equalizer id={id}/>
  </svg>;
});
