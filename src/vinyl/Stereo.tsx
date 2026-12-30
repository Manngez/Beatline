import { memo, useId, useState, type CSSProperties } from "react";
import { Cassette } from "./Cassette";
import { CompactDisc } from "./CompactDisc";
import "./stereo.css";

type PlayerProps = { side: number; motion: boolean; playing: boolean; format: "cd" | "cassette" };
const series = (length: number) => Array.from({ length }, (_, i) => i);

// Both front panels use the same 960 × 640 coordinates as the moving parts.
function Finishes({ id }: { id: string }) {
  const finishes = {
    alloy: ["#888985","#f9f8ef","#b1b1aa","#808385","#eeede9","#9b9d9c","#5a5a58"],
    black: ["#6a6d70","#323539","#242629","#141618","#0b0c0e"],
    brushed: ["#f4f2e8","#bfbeb6","#d9d7cb","#a7a69d","#e0ded3","#acaea8"],
    key: ["#818586","#393d3f","#26292c","#1a1b1d"],
    glass: ["#080e10","#0e1e21","#101819","#040a0d"],
    gold: ["#fff4c9","#b9945d","#765229","#d7ba82"],
    bars: ["#ff643a","#ffbd3e","#abff84","#43f8cd","#3bd3ea","#1ca2da"],
  };
  return <defs>
    {Object.entries(finishes).map(([name, stops]) =>
      <linearGradient key={name} id={id+name} x2={name==="brushed" ? 1 : 0} y2={name==="brushed" ? .2 : 1}>
        {stops.map((color,i)=><stop key={i} offset={i/(stops.length-1)} stopColor={color}/>)}
      </linearGradient>)}
    <radialGradient id={id+"cone"} cx=".56" cy=".64" r=".65">
      <stop stopColor="#5d6164"/><stop offset=".44" stopColor="#35383c"/>
      <stop offset=".78" stopColor="#191c20"/><stop offset="1" stopColor="#08090b"/>
    </radialGradient>
    <radialGradient id={id+"dome"} cx=".32" cy=".19" r=".82">
      <stop stopColor="#84878b"/><stop offset=".22" stopColor="#46484b"/><stop offset=".84" stopColor="#0d0e0e"/><stop offset="1" stopColor="#232427"/>
    </radialGradient>
    <radialGradient id={id+"foam"}>
      <stop offset=".78" stopColor="#070708"/><stop offset=".87" stopColor="#393c41"/>
      <stop offset=".9" stopColor="#282a2d"/><stop offset=".99" stopColor="#060709"/>
    </radialGradient>
    <pattern id={id+"mesh"} width="7" height="7" patternUnits="userSpaceOnUse">
      <path d="M0 0H7V7H0Z" fill="#17181a" opacity=".54"/>
      <circle cx="3.5" cy="3.5" r="2.6" fill="#030305"/>
      <path d="M1 4Q3 8 6 4" stroke="#fff" opacity=".23" fill="none"/>
    </pattern>
    <pattern id={id+"lines"} width="3" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 1h3" stroke="#101214" strokeOpacity=".19"/><path d="M0 3h3" stroke="#fff" strokeOpacity=".08"/>
    </pattern>
  </defs>;
}

function Driver({ id, x, y, radius, cover=false }: { id:string; x:number; y:number; radius:number; cover?:boolean }) {
  const paint = (name:string) => "url(#"+id+name+")";
  return <g transform={`translate(${x} ${y}) scale(${radius/100})`}>
    <circle r="100" fill="#0b0d0f" stroke={paint("alloy")} strokeWidth="3"/>
    <circle r="94" fill={paint("foam")} stroke="#454749" strokeWidth="2"/>
    <circle r="74" fill={paint("cone")} stroke="#030405" strokeWidth="3"/>
    {[41,45,49,53,57,61,65,69].map(r=><circle key={r} r={r} fill="none" stroke="#060607" strokeOpacity=".24" strokeWidth="1.5"/>)}
    <circle r="35" fill={paint("dome")} stroke="#040406" strokeWidth="3"/>
    {cover ? <circle r="96" fill={paint("mesh")} opacity=".76"/> :
      series(4).map(n=><g key={n} transform={`rotate(${45+n*90})`}>
        <circle cy="-94" r="5" fill="#111" stroke="#666" strokeWidth="1.4"/>
        <path d="M-2.5-94h5m-2.5-2.5v5" stroke="#777" strokeWidth="1.3"/>
      </g>)}
  </g>;
}

function Speakers({id}: {id:string}) {
  return <>{[5,729].map(x=><g key={x} transform={`translate(${x} 0)`}>
    <rect x="16" y="550" width="195" height="30" rx="8" fill="#0a0a0c"/>
    <path d="M1 75L24 42H209L225 75" fill={`url(#${id}black)`} stroke="#48494a" strokeWidth="3"/>
    <rect x="1" y="69" width="224" height="497" rx="15" fill={`url(#${id}black)`} stroke="#111215" strokeWidth="4"/>
    <rect x="10" y="76" width="206" height="480" rx="12" fill="#17191c" stroke="#55595d" strokeWidth="2"/>
    <rect x="12" y="79" width="202" height="475" rx="10" fill={`url(#${id}lines)`}/>
    <rect x="38" y="102" width="150" height="128" rx="45" fill="#0a0a0a" stroke="#414144" strokeWidth="3"/>
    <Driver id={id} x={113} y={166} radius={54} cover/>
    <Driver id={id} x={113} y={352} radius={102}/>
    <rect x="44" y="480" width="138" height="32" rx="15" fill="#030406" stroke="#474749" strokeWidth="4"/>
    <path d="M79 535H147" stroke={`url(#${id}gold)`} strokeWidth="6"/>
  </g>)}</>;
}

function Display({id, side, playing}: {id:string; side:number; playing:boolean}) {
  const peaks=[5,7,9,6,5,4,6,5,7,8,6,5,4,3];
  return <g>
    <rect x="259" y="145" width="442" height="139" rx="12" fill={`url(#${id}glass)`} stroke="#070809" strokeWidth="6"/>
    <path d="M269 282H690" stroke="#565960" strokeWidth="3"/>
    <g fill="#89f8eb" style={{font:"700 18px Barlow",letterSpacing:"2px"}}>
      <text x="281" y="180">CD</text><text x="350" y="180">TRACK</text>
      <text x="470" y="180" fill="#c0ddcd">SPECTRUM</text>
      <text x="641" y="180" fill="#ffb452">EQ</text>
      <text className="hi-read" x="283" y="248" style={{font:"400 49px Mono"}}>LOAD</text>
      <g className="hi-track">
        <text x="321" y="252" fill="#8affef" style={{font:"400 72px Mono"}}>0{side+1}</text>
        {playing ? <path d="M283 207l25 18-25 18Z"/> : <path d="M282 208h9v34h-9zM299 208h9v34h-9z"/>}
      </g>
    </g>
    <path d="M434 166v93" stroke="#476363" strokeWidth="2"/>
    {peaks.map((h,i)=><g key={i} transform={`translate(${461+15.4*i} 192)`}>
      <rect width="12" height="69" fill="#15302f"/>
      <rect width="12" height="69" className="hi-level" fill={`url(#${id}bars)`}
        style={{"--peak":h/9, animationDuration: (390+(i*137)%520)+"ms",animationDelay: (-i*187)+"ms"} as CSSProperties}/>
    </g>)}
    {series(8).map(i=><path key={i} d={`M459 ${198+8*i}h220`} stroke="#081214" strokeWidth="2.5"/>)}
    <path d="M267 149H540L390 279H266Z" fill="#ecffff" opacity=".055"/>
  </g>;
}

function HiFi({ id, side, playing }: { id:string; side:number; playing:boolean }) {
  const paint=(name:string)=>"url(#"+id+name+")";
  return <>
    <Speakers id={id}/>
    <rect x="266" y="552" width="428" height="30" rx="6" fill="#0c0d0f"/>
    <path d="M234 80L253 39H707L726 80Z" fill={paint("black")} stroke="#191919" strokeWidth="4"/>
    {series(5).map(i=><path key={i} d={`M332 ${45+i*5}h296`} stroke="#111315" strokeWidth="3"/>)}
    <rect x="233" y="71" width="494" height="495" rx="16" fill={paint("black")} stroke="#090a0d" strokeWidth="5"/>
    <rect x="243" y="79" width="474" height="477" rx="11" fill={paint("key")} stroke="#737678" strokeWidth="2"/>
    <rect x="246" y="84" width="468" height="466" rx="9" fill={paint("lines")}/>
    <text x="265" y="125" style={{font:"italic 700 41px Fraunces",letterSpacing:"-3px"}} fill="#f3ebd5">Beatline</text>
    <text x="689" y="119" textAnchor="end" fill="#d2c19e" style={{font:"700 18px Barlow",letterSpacing:"2px"}}>DIGITAL HI-FI</text>
    <Display id={id} side={side} playing={playing}/>
    <path d="M246 296H714M246 413H714" stroke="#08090b" strokeWidth="6"/>
    <path d="M246 300H714M246 417H714" stroke="#747579" strokeWidth="2"/>
    <g fill={paint("key")} stroke="#0a0b0b" strokeWidth="4">
      <rect x="268" y="322" width="62" height="64" rx="16"/>
      {[355,424,493].map(x=><rect key={x} x={x} y="329" width="66" height="48" rx="9"/>)}
    </g>
    <circle cx="299" cy="342" r="6" fill={playing?"#ff724b":"#b93118"}/>
    <path fill="#d7ded9" d="M371 353l16-10v20zM388 353l16-10v20zM510 343l16 10-16 10zM527 343l16 10-16 10z"/>
    <path d="M444 341l17 12-17 12zm20 0h5v24h-5z" fill="#66e5c7"/>
    <path d="M283 367h32" stroke="#929495" strokeWidth="3"/>
    <path d="M582 384a60 60 0 1 1 105 0" fill="none" stroke="#babbb8" strokeWidth="5" strokeDasharray="2 7"/>
    <circle cx="634" cy="356" r="52" fill={paint("alloy")} stroke="#101111" strokeWidth="5"/>
    <circle cx="634" cy="356" r="43" fill={paint("dome")} stroke="#444343" strokeWidth="3"/>
    <path d="M605 328l12 12" stroke="#ffaf59" strokeWidth="5"/>
    <rect x="255" y="427" width="400" height="62" fill="#040405" rx="5"/>
    <rect x="661" y="432" width="43" height="54" rx="6" fill={paint("key")} stroke="#080809" strokeWidth="4"/>
    <path d="M671 462l11-13 11 13zm0 4h22v4h-22z" fill="#ddddda"/>
    <rect x="267" y="503" width="427" height="37" rx="7" fill="#0b0d0d" stroke="#494b4e" strokeWidth="2"/>
    <circle cx="289" cy="522" r="10" fill="#050607" stroke={paint("alloy")} strokeWidth="5"/>
    <text x="479" y="528" textAnchor="middle" fill="#b5ac99" style={{font:"700 17px Barlow",letterSpacing:"3px"}}>BASS REFLEX SYSTEM</text>
    <path d="M635 522h33" stroke="#e87b41" strokeWidth="6"/>
  </>;
}

function Tray({ side }: { side: number }) {
  return <span className="hi-opening">
    <span className="hi-tray">
      <CompactDisc side={side}/>
      <span className="hi-front">COMPACT DISC</span>
    </span>
  </span>;
}

function Boombox({id}: {id:string}) {
  const paint=(name:string)=>"url(#"+id+name+")";
  return <>
    <path d="M153 167V62Q153 37 178 37H782Q807 37 807 62V167" fill="none" stroke="#131419" strokeWidth="43"/>
    <path d="M153 144V62Q153 37 178 37H782Q807 37 807 62V144" fill="none" stroke={paint("alloy")} strokeWidth="29"/>
    <rect x="227" y="12" width="506" height="48" rx="14" fill={paint("black")} stroke="#0a0a0b" strokeWidth="4"/>
    <rect x="237" y="19" width="486" height="35" rx="10" fill={paint("lines")}/>
    <rect x="45" y="572" width="870" height="40" rx="9" fill="#141619"/>
    <path d="M12 160L44 123H916L948 160Z" fill={paint("brushed")} stroke="#656362" strokeWidth="5"/>
    {[55,850].map(x=><rect key={x} x={x} y="108" width="55" height="29" rx="6" fill={paint("black")}/>)}
    {series(6).map(i=><g key={i} transform={`translate(${295+i*63} 0)`}>
      <rect x="0" y={i===1?116:99} width="59" height="50" rx="4" fill={i ? paint("black") : "#b02b19"} stroke="#0d0e0e" strokeWidth="3"/>
      <path d={i===1?"M4 123h51":"M4 106h51"} stroke="#ffffff70" strokeWidth="4"/>
    </g>)}
    <rect x="7" y="141" width="946" height="452" rx="19" fill={paint("brushed")} stroke="#181716" strokeWidth="7"/>
    <rect x="15" y="148" width="930" height="435" rx="14" fill={paint("lines")} stroke="#fff9de" strokeWidth="2"/>
    <rect x="26" y="161" width="908" height="103" rx="8" fill={paint("glass")} stroke="#4d4d47" strokeWidth="4"/>
    <text x="44" y="218" fill="#f3e5c4" style={{font:"italic 700 46px Fraunces",letterSpacing:"-3.5px"}}>Beatline</text>
    {["#df4525","#f18b30","#f9c95e"].map((fill,i)=><rect key={i} x="46" y={228+i*6} width="159" height="5" fill={fill}/>)}
    <path d="M223 174V250M849 174V250" stroke="#68675e" strokeWidth="3"/>
    <g fill="#fbd181" style={{font:"700 23px Barlow"}}>
      <text x="240" y="200">FM</text>
      {["88","90","92","94","96","98","100","104","108"].map((n,i)=><text key={n} x={302+63*i} y="200" textAnchor="middle">{n}</text>)}
    </g>
    <g fill="#d2c8a9" style={{font:"400 15px Mono"}}>
      <text x="240" y="246">AM</text>
      {[54,60,70,80,100,120,140,160].map((n,i)=><text key={n} x={301+72*i} y="246" textAnchor="middle">{n}</text>)}
    </g>
    {series(81).map(i=><path key={i} d={`M${302+6.3*i} 206v${i%5 ? 10 : 18}`} stroke="#e9ce93" strokeWidth={i%5?2:3}/>)}
    <path d="M547 168v88" stroke="#ff4f30" strokeWidth="6"/>
    <path d="M33 166H693L498 255H32Z" fill="#fff" opacity=".055"/>
    <circle cx="891" cy="213" r="32" fill={paint("alloy")} stroke="#08080a" strokeWidth="5"/>
    <circle cx="891" cy="213" r="23" fill={paint("black")}/>
    <path d="M904 194l-7 12" stroke="#efe2c7" strokeWidth="4"/>
    {[148,812].map(x=><g key={x}>
      <rect x={x-121} y="280" rx="10" width="242" height="289" fill="#212223" stroke="#63615e" strokeWidth="4"/>
      <Driver id={id} x={x} y={408} radius={115} cover/>
      <rect x={x-76} y="537" width="152" height="14" rx="7" fill="#080909" stroke="#555552" strokeWidth="2"/>
    </g>)}
    <rect x="283" y="281" width="394" height="248" rx="10" fill="#060709" stroke="#585a5b" strokeWidth="5"/>
    <rect x="301" y="292" width="358" height="218" rx="9" fill={paint("black")}/>
    {[408,552].map(x=><circle key={x} cx={x} cy="400" r="18" stroke="#555" strokeWidth="7" fill="#141517"/>)}
    <rect x="284" y="538" width="392" height="33" rx="4" fill="#131619"/>
    {series(2).map(row=><g key={row} transform={`translate(${301+196*row} 547)`}>
      {series(12).map(i=><rect key={i} x={i*12} width="9" height="14" rx="1" className="hi-lamp"
        style={{ animationDelay:(-720+row*90+i*36)+"ms",animationDuration:row?"820ms":"680ms" }}
        fill={i<7?"#94e4a8":i<10?"#ffbb47":"#ff5934"}/>)}
    </g>)}
  </>;
}

function TapeDoor({side}: {side:number}) {
  return <span className="hi-door">
    <span className="hi-band"><Cassette side={side}/></span>
    <span className="hi-window"/>
    <span className="hi-door-base">AUTO REVERSE</span>
  </span>;
}

export const Stereo = memo(function Stereo({format, side, motion, playing}: PlayerProps) {
  const id = useId();
  const [loading, setLoading] = useState(motion);
  return <span aria-hidden="true" className={"hi-set" + (loading ? " hi-load" : "")}
    onAnimationEnd={event => {
      if (event.animationName === "hi-rails" || event.animationName === "hi-hinge") setLoading(false);
    }}>
    <svg className="hi-unit" viewBox="0 0 960 640">
      <Finishes id={id}/>
      {format === "cd" ? <HiFi id={id} side={side} playing={playing}/> : <Boombox id={id}/>}
    </svg>
    {format === "cd" ? <Tray side={side}/> : <TapeDoor side={side}/>}
  </span>;
});
