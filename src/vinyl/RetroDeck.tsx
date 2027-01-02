import {useId} from "react";
import {useDeckTime, type DeckClockProps} from "./useDeckTime";

const range = (n:number) => Array.from({length:n},(_,i)=>i);
const finishes = {
  chrome:["#65606b","#fffbea","#aba6a2","#414046","#ede4d6","#fff","#756d67"],
  ruby:["#550f1b","#da343a","#801b26","#410d1b"],
  steel:["#faf8ed","#b3b0a7","#d1d1cb","#7d807e"],
  amber:["#fb6151","#ffdf7b","#fffee0","#fd8e38","#de3836"],
  aqua:["#056268","#60ffff","#edffff","#38e0e3","#004343"]
};
type Props = DeckClockProps & {format:"jukebox"|"boom"};
export function RetroDeck({format, ...props}:Props){
  const id=useId();
  const paint=(key:string)=>"url(#"+id+key+")";
  const {seconds}=useDeckTime(props);
  const chrome=paint("chrome"), steel=paint("steel");
  const count=String(seconds%1000).padStart(3,"0");
  const arch="M-183 425V209A183 183 0 0 1 183 209V425";
  return <svg aria-hidden="true" className="bl-retro" viewBox="-360 0 720 480" width="100%" fontFamily="Arial,sans-serif" textAnchor="middle" fontWeight="bold">
    <defs>
      {Object.entries(finishes).map(([key,stops])=><linearGradient key={key} id={id+key} x2={key==="steel"?"0":"1"} y2={key==="steel"?"1":"0"}>
        {stops.map((color,i)=><stop key={i} offset={i/(stops.length-1)} stopColor={color}/>)}
      </linearGradient>)}
      <radialGradient id={id+"cone"}>
        {["#0c0d0e","#5c5b5e","#252524","#101010","#494849","#111"].map((color,i)=><stop key={i} offset={[0,.52,.76,.8,.9,1][i]} stopColor={color}/>)}
      </radialGradient>
      <pattern id={id+"mesh"} width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="2" fill="#060708" opacity=".8"/>
      </pattern>
      <pattern id={id+"diamonds"} width="40" height="50" patternUnits="userSpaceOnUse">
        <path d="M0 25L20 0L40 25L20 50Z" fill="none" stroke="#f8c17a" strokeWidth="4"/>
      </pattern>
    </defs>
    {format==="jukebox"?<g>
      <path d={arch+"Z"} fill={paint("ruby")} stroke="#200f11" strokeWidth="50"/>
      {[46,38,28,21].map((w,i)=><path key={w} d={arch} fill="none" stroke={[chrome,"#482626","#de4724",paint("amber")][i]} strokeWidth={w}/>)}
      <path className="bl-lamp" d={arch} fill="none" stroke="#fffeda" strokeWidth="10" strokeDasharray="16 36"/>
      <path d="M-147 425V211a147 147 0 0 1 294 0v214Z" fill="#101620" stroke={chrome} strokeWidth="10"/>
      {range(21).map(i=><circle key={i} transform={`rotate(${i*9-90} 0 210)`} cy="81" r="5" fill={i%2?"#ffbb6e":"#5efdf0"} className="bl-glow" style={{animationDelay:-i*.12+"s"}}/>)}
      <g transform="translate(0 185)">
        <circle r="82" fill="#070609" stroke="#7d777a" strokeWidth="3"/>
        {range(8).map(i=><circle key={i} r={37+i*5} fill="none" stroke="#393137" strokeWidth="2"/>)}
        <path d="M0 0L-71 -40A82 82 0 0 1 -40 -71ZM0 0L71 40A82 82 0 0 1 40 71Z" fill="#fff" opacity=".15"/>
        <g className="bl-spin">
          <circle r="34" fill="#f54242" stroke="#ffdf91" strokeWidth="3"/>
          <path d="M-22 -8Q0 -32 22 -8" fill="none" stroke="#ffe187" strokeWidth="7"/>
          <circle r="6" fill={chrome}/>
        </g>
        <path d="M109 26V-29L62 -18" fill="none" stroke="#f2dec1" strokeWidth="8"/>
        <circle cx="109" cy="26" r="12" fill={chrome}/>
      </g>
      <rect x="-134" y="266" width="268" height="159" rx="8" fill="#421821"/>
      <rect x="-134" y="266" width="268" height="159" fill={paint("diamonds")}/>
      {[-1,1].map(k=><g key={k} transform={`translate(${k*182} 0)`}>
        <rect x="-26" y="214" width="52" height="217" rx="13" fill={chrome}/>
        <rect x="-18" y="226" width="36" height="190" rx="15" fill={paint("aqua")}/>
        {range(4).map(i=><rect key={i} x="-27" y={232+i*57} width="54" height="8" fill={chrome}/>)}
      </g>)}
      <path d="M-151 220H151L134 281H-134Z" fill="#9d1621" stroke={chrome} strokeWidth="8"/>
      <text y="257" fill="#fff5c3" fontSize="36" fontFamily="Georgia,serif" fontStyle="italic">Beatline</text>
      {range(13).map(i=><rect key={i} x={i*19-122} y="291" width="16" height="19" rx="3" fill={i%2?"#ffc469":"#fff7d6"}/>)}
      <path d="M-115 340L0 362L115 340L0 397Z" fill={chrome}/>
      <circle cy="365" r="38" fill="#761323" stroke={chrome} strokeWidth="7"/>
      <text y="374" fill="#ffe480" fontFamily="monospace" fontSize="26">{count}</text>
      <rect x="-218" y="420" width="436" height="37" rx="10" fill={chrome} stroke="#36221d" strokeWidth="5"/>
      <rect x="-200" y="432" width="400" height="9" rx="4" fill="#342425"/>
    </g>:<g>
      <path d="M-263 109V41H263V109" fill="none" stroke="#17181a" strokeWidth="27" strokeLinejoin="round"/>
      <path d="M-263 100V32H263V100" fill="none" stroke="#989590" strokeWidth="4"/>
      <rect x="-160" y="24" width="320" height="35" rx="9" fill="#303036"/>
      {range(42).map(i=><path key={i} d={`M${i*7-143} 28v26`} stroke="#101214" strokeWidth="3"/>)}
      {range(6).map(i=><rect key={i} x={i*36-106} y="80" width="32" height="31" rx="4" fill={i===5?"#e74724":chrome}/>)}
      <rect x="-348" y="100" width="696" height="336" rx="16" fill={steel} stroke="#222326" strokeWidth="9"/>
      <rect x="-332" y="115" width="664" height="77" rx="5" fill="#1b1c20"/>
      <text x="-244" y="152" fontSize="27" fontStyle="italic" fill="#fff5dc">BEATLINE</text>
      <text x="-244" y="174" fontSize="12" letterSpacing="3" fill="#ffa445">STEREO 88</text>
      <rect x="-155" y="128" width="395" height="49" rx="4" fill="#36201c"/>
      {range(61).map(i=><path key={i} d={`M${i*6.2-143} 135v${i%5?7:15}`} stroke="#ffc98a" strokeWidth="2"/>)}
      <text x="42" y="169" fontFamily="monospace" fontSize="15" fill="#ffbf6f">FM　88　 92　 96　 100　 104　 108</text>
      <path d="M84 129v48" stroke="#ff5c34" strokeWidth="5"/>
      <circle cx="285" cy="154" r="32" fill={chrome}/><circle cx="285" cy="154" r="25" fill="#232528"/><path d="M289 145l7 -13" stroke="white" strokeWidth="4"/>
      {[-1,1].map(k=><g key={k} transform={`translate(${k*219} 311)`}>
        <circle r="113" fill="#18191c" stroke="#626668" strokeWidth="4"/>
        <circle r="102" fill={paint("cone")} stroke="#ea5826" strokeWidth="5"/>
        <g className="bl-bass"><circle r="65" fill={paint("cone")}/><circle r="36" fill={chrome} stroke="#131517" strokeWidth="6"/></g>
        <circle r="98" fill={paint("mesh")}/>
        {[-1,1].map(a=>[-1,1].map(b=><circle key={a+":"+b} cx={100*a} cy={99*b} r="6" fill="#48494b"/>))}
      </g>)}
      <rect x="-96" y="205" width="192" height="212" rx="5" fill="#191a1c"/>
      {range(16).map(i=><rect key={i} x={i*11-86} y="218" width="8" height="40" className="bl-eq" style={{animationDuration:(.28+i%5*.08)+"s",animationDelay:-i*.135+"s"}} fill={i%8>=6?"#ff5323":"#ffba36"}/>)}
      <rect x="-86" y="269" width="172" height="99" rx="6" fill="#353638" stroke="#aaa79d" strokeWidth="3"/>
      <rect x="-72" y="283" width="144" height="68" rx="5" fill="#e1d6b8"/>
      <rect x="-72" y="304" width="144" height="30" fill="#e75522"/>
      <rect x="-57" y="300" width="114" height="38" rx="16" fill="#151518"/>
      {[-36,36].map(x=><circle key={x} className="bl-spin" cx={x} cy="319" r="11" stroke="#fff9df" strokeWidth="8" strokeDasharray="6 5.52"/>)}
      <text y="402" fontSize="23" letterSpacing="5" fill="#ffab51" fontFamily="monospace">{props.playing?"▶":"Ⅱ"} {count}</text>
    </g>}
  </svg>
}
