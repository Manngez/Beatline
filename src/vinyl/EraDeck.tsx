import {useId} from "react";
import {useDeckTime, type DeckClockProps} from "./useDeckTime";

type Model = "walkman"|"car"|"ipod"|"mp3"|"gramophone";
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const finishes={
 metal:["#565657","#f5f4e9","#a5a7a5","#777c7d","#f9f8f2","#828280","#404144"],
 white:["#fff","#ededeb","#c2c1bc"], black:["#57585c","#242629","#121316","#343539","#090b0e"],
 blue:["#557f9b","#183e61","#37668b","#10203c"], glass:["#ffffff77","#ffffff08","#0002","#ffffff22"],
 brass:["#6d3309","#f3ac42","#fff1ac","#b0691d","#ffd15f","#734108"],
 wood:["#38160e","#ad5529","#582110","#813315","#321109"],
 lcd:["#1a4f92","#4699dc","#80dcff"], ivory:["#fdfaf0","#b1b2b5","#fcfaf6"],
 gold:["#fee494","#f59815","#941f00"],paper:["#e3cf9d","#fff3d4","#a29367"]
};
type Paint=(key:keyof typeof finishes|"bell")=>string;
function Bars({n,w,h,color}:{n:number;w:number;h:number;color:string}){
 return <g fill={color}>{seq(n).map(i=><rect className="level" key={i} x={i*w/n} width={w/n*.72} y={-h} height={h}
 style={{animationDuration:(.36+i%5*.086)+"s",animationDelay:-i*.213+"s"}}/>)}</g>
}
function Hubs({paint:p}:{paint:Paint}){
 return <>{[-1,1].map(k=><g key={k} transform={`translate(${k*62} 0)`}>
  <circle r={k===1?45:53} fill="#281813" stroke="#0f0d0e" strokeWidth="5"/>
  {seq(5).map(i=><circle key={i} r={25+i*4} fill="none" stroke="#664531"/>)}
  <circle r="23" fill={p("ivory")}/><circle r="17" fill="#222"/>
  <g className="spin"><circle r="12" stroke="#efeada" strokeWidth="8" strokeDasharray="5 7.566" fill="none"/>
  <circle r="6" fill={p("metal")}/></g>
 </g>)}</>
}
function Walkman({p,on}:{p:Paint;on:boolean}){
 return <g transform="rotate(-6 0 245)">
  <path d="M92 80C98 -40 311 44 259 157S189 351 322 364" fill="none" stroke="#0a0b0d" strokeWidth="11"/>
  <path d="M92 80C98 -40 311 44 259 157S189 351 322 364" fill="none" stroke="#8887" strokeWidth="2"/>
  <rect x="76" y="12" width="32" height="65" rx="8" fill={p("black")}/>
  <rect x="-169" y="45" width="351" height="403" rx="21" fill={p("black")}/>
  {["Ⅱ","◄◄","►►","►"].map((v,i)=><g key={v} transform={`translate(${on&&i===3?164:174} ${105+i*64})`}>
   <rect width="37" height="56" rx="5" fill={i===3?p("gold"):p("metal")} stroke="#171819" strokeWidth="3"/>
   <text x="20" y="34" fontSize="13">{v}</text></g>)}
  <rect x="-175" y="38" width="350" height="400" rx="16" fill={p("metal")}/>
  <rect x="-169" y="44" width="338" height="388" rx="12" fill={p("blue")}/>
  <text x="-143" y="83" textAnchor="start" fill="#fff" fontSize="24" letterSpacing="3">BEATLINE</text>
  <circle cx="142" cy="73" r="7" fill={on?"#ff5527":"#461812"}/>
  <rect x="-151" y="105" width="302" height="211" rx="12" fill="#0b1016" stroke="#7ea4bb" strokeWidth="4"/>
  <rect x="-136" y="119" width="272" height="179" rx="11" fill={p("paper")}/>
  <path d="M-131 155H131M-131 274H131" stroke="#ce551b" strokeWidth="9"/>
  <text y="143" fontSize="17">A　•　STEREO　•　C 90</text>
  <g transform="translate(0 214)"><Hubs paint={p}/></g>
  <rect x="-147" y="108" width="294" height="205" rx="9" fill={p("glass")}/>
  <path d="M-145 110H-24L-132 311H-145Z" fill="#fff2"/>
  <text y="368" fontSize="40" fill="#ffb535" letterSpacing="1" fontStyle="italic">WALKMAN</text>
  <text y="398" fontSize="13" fill="#d2e7fb" letterSpacing="4">STEREO CASSETTE</text>
  {[-148,148].map(x=><circle key={x} cx={x} cy="410" r="5" fill={p("metal")}/>)}
 </g>
}
function Car({p,clip,motion,time}:{p:Paint;clip:string;motion:boolean;time:string}){
 return <g>
  <rect x="-343" y="141" width="686" height="235" rx="19" fill={p("black")} stroke="#08080a" strokeWidth="9"/>
  <rect x="-330" y="151" width="660" height="207" rx="12" fill="#191a1c" stroke="#515259" strokeWidth="3"/>
  <rect x="-176" y="172" width="352" height="25" rx="7" fill="#020304" stroke="#65666a" strokeWidth="3"/>
  {motion&&<g clipPath={`url(#${clip})`}><g className="insert">
    <rect x="-142" y="83" width="284" height="102" rx="10" fill={p("ivory")} stroke="#151516" strokeWidth="5"/>
    <rect x="-135" y="99" width="270" height="60" fill="#cc5025"/>
    <g transform="translate(0 128) scale(.63)"><Hubs paint={p}/></g>
    <path d="M-135 171H135" stroke="#222" strokeWidth="7"/>
  </g></g>}
  <text x="-245" y="192" fontSize="20" fill="#eee" fontStyle="italic">BEATLINE</text>
  <text x="247" y="191" fontSize="16" fill="#ffa542">▲ EJECT</text>
  <rect x="-194" y="210" width="388" height="86" rx="7" fill="#2c1107" stroke="#0a0909" strokeWidth="7"/>
  <text x="-82" y="267" fontSize="35" fontFamily="monospace" fill="#ff9926">TAPE A</text>
  <g transform="translate(0 280)"><Bars n={12} w={84} h={51} color="#ff871c"/></g>
  <text x="137" y="263" fontSize="25" fontFamily="monospace" fill="#ffbe54">{time}</text>
  <path d="M-190 214H190V235L-190 262Z" fill="#fff1"/>
  {[-264,264].map(x=><g key={x} transform={`translate(${x} 255)`}>
    <circle r="52" fill={p("metal")} stroke="#080809" strokeWidth="7"/>
    <circle r="44" fill={p("black")} stroke="#ff8b22" strokeWidth="4"/>
    <path d="M9 -22L16 -38" stroke="#ffbf5d" strokeWidth="5"/>
    <text y="11" fontSize="15" fill="#eee">{x<0?"VOL":"TUNE"}</text>
  </g>)}
  {["◄◄","1","2","3","4","5","6","►►"].map((v,i)=><g key={i} transform={`translate(${i*77-269} 325)`}>
   <rect x="-35" y="-16" width="70" height="34" rx="6" fill={p("black")} stroke="#060607" strokeWidth="3"/>
   <text y="7" fill="#ffab47" fontSize="18">{v}</text>
  </g>)}
 </g>
}
function Digital({p,ipod,time,progress,on}:{p:Paint;ipod:boolean;time:string;progress:number;on:boolean}){
 const symbol=on?"►":"Ⅱ";
 return ipod?<g>
  <rect x="-144" y="14" width="288" height="452" rx="38" fill={p("metal")}/>
  <rect x="-138" y="17" width="276" height="441" rx="33" fill={p("white")} stroke="#fff" strokeWidth="3"/>
  <rect x="-115" y="44" width="230" height="175" rx="8" fill="#0a0c11"/>
  <rect x="-108" y="51" width="216" height="161" rx="3" fill="#eff3f9"/>
  <rect x="-108" y="51" width="216" height="28" fill={p("ivory")}/>
  <text y="71" fontSize="16" fill="#213145">{on?"Spelas nu":"Paus"}</text>
  <rect x="73" y="60" width="25" height="11" fill="#75b839" stroke="#233d19"/>
  <text x="-90" y="71" fill="#147aca" fontSize="16">{symbol}</text>
  <g transform="translate(-90 146)"><Bars n={11} w={63} h={54} color="#287dca"/></g>
  <text x="37" y="118" fontSize="24" fill="#233345">Beatline</text>
  <text x="37" y="141" fontSize="15" fill="#556576">Musikquiz</text>
  <rect x="-92" y="165" width="184" height="11" rx="4" fill="#b9c0cc"/>
  <rect x="-92" y="165" width={progress*184} height="11" rx="4" fill={p("lcd")}/>
  <text y="199" fontFamily="monospace" fontSize="18" fill="#222">{time}</text>
  <circle cy="334" r="102" fill={p("metal")}/>
  <circle cy="334" r="100" fill="#fafafa"/>
  <g transform="translate(0 334)" fontSize="17" fill="#737477">
   <text y="-68">MENU</text><text x="-74" y="6">|◄◄</text><text x="74" y="6">►►|</text><text y="80">► Ⅱ</text>
   <g className="wheel"><circle r="96" fill="none" stroke="#90c8ef" strokeWidth="5" strokeDasharray="44 559"/></g>
   <circle r="42" fill={p("white")} stroke="#ccc" strokeWidth="2"/>
  </g>
 </g>:<g transform="rotate(-9 0 240)">
  <rect x="-317" y="190" width="115" height="100" rx="5" fill={p("metal")} stroke="#676865" strokeWidth="4"/>
  {[208,253].map(y=><rect key={y} x="-289" y={y} width="29" height="19" fill="#111"/>)}
  <rect x="-230" y="143" width="548" height="204" rx="99" fill={p("metal")}/>
  <rect x="-223" y="146" width="533" height="185" rx="90" fill={p("black")}/>
  <rect x="-164" y="179" width="266" height="113" rx="14" fill={p("lcd")} stroke="#060c16" strokeWidth="8"/>
  <g fill="#e1fbff" fontFamily="monospace">
   <text x="-36" y="216" fontSize="24">{symbol} BEATLINE　MP3</text>
   <text x="-91" y="267" fontSize="36">{time}</text>
   <g transform="translate(-17 268)"><Bars n={13} w={102} h={37} color="#e0ffff"/></g>
  </g>
  <path d="M-157 185H95V208L-157 248Z" fill="#fff2"/>
  <circle cx="202" cy="239" r="76" fill={p("metal")}/>
  <circle cx="202" cy="239" r="67" fill={p("black")}/>
  <circle cx="202" cy="239" r="34" fill={p("metal")} stroke="#62ccff" strokeWidth="3"/>
  <text x="202" y="247" fontSize="22">{symbol}</text>
  <g fontSize="21" fill="#ddd"><text x="202" y="195">+</text><text x="202" y="299">−</text><text x="151" y="246">◄</text><text x="254" y="246">►</text></g>
  <text x="-33" y="316" fontSize="14" fill="#aaa" letterSpacing="5">DIGITAL • 128 MB</text>
 </g>
}
function Gramophone({p}:{p:Paint}){
 return <g>
  <rect x="-177" y="338" width="370" height="100" rx="8" fill={p("wood")} stroke="#32170a" strokeWidth="5"/>
  {seq(8).map(i=><path key={i} d={`M-171 ${354+i*9}q150 -7 355 0`} stroke="#260c0855" fill="none" strokeWidth="3"/>)}
  {[338,432].map(y=><rect key={y} x="-198" y={y} width="410" height="21" rx="6" fill={p("wood")} stroke="#371407" strokeWidth="3"/>)}
  <rect x="-92" y="373" width="176" height="43" rx="12" fill={p("brass")} stroke="#360e00" strokeWidth="4"/>
  <text x="-4" y="403" fontFamily="Georgia,serif" fontStyle="italic" fontSize="27" fill="#4a2106">Beatline</text>
  <path d="M182 387H237" stroke="#bc802d" strokeWidth="15"/>
  <g transform="translate(237 387) scale(.43 1)">
    <g className="spin">
      <circle r="33" fill="transparent"/>
      <path d="M0 0V-29" stroke="#e0aa53" strokeWidth="13"/>
      <circle cy="-29" r="7" fill="#ffdb88"/>
    </g>
  </g>
  <g className="crank"><rect x="232" y="377" width="70" height="22" rx="11" fill={p("wood")} stroke="#451f07" strokeWidth="3"/></g>
  <ellipse cy="307" rx="195" ry="43" fill="#25140c" stroke={p("brass")} strokeWidth="7"/>
  <g transform="translate(0 300) scale(1 .23)">
   <circle r="184" fill="#0c0a0c"/>
   {seq(13).map(i=><circle key={i} r={62+i*9} stroke="#393733" strokeWidth="3" fill="none"/>)}
   <path d="M0 0L-170 -64L-130 -129ZM0 0L170 64L130 129Z" fill="#ffffff38"/>
   <g className="spin"><circle r="58" fill="#9d2015" stroke="#ffd573" strokeWidth="5"/><path d="M-39 -12Q0 -49 39 -12" fill="none" stroke="#ffd474" strokeWidth="14"/></g>
  </g>
  <path d="M167 303V226Q251 205 201 139" stroke={p("brass")} strokeWidth="25" fill="none"/>
  <path d="M168 248L101 268L92 300" stroke={p("brass")} strokeWidth="15" fill="none"/>
  <circle cx="94" cy="275" r="20" fill={p("metal")} stroke="#58310d" strokeWidth="6"/>
  <g className="horn">
    <path d="M-81 17Q76 163 212 125Q249 155 218 175Q104 154 -14 251Z" fill={p("brass")} stroke="#542305" strokeWidth="5"/>
    <g transform="translate(-69 135) rotate(12) scale(1 .71)">
      {seq(14).map(i=><path key={i} transform={`rotate(${i*360/14})`} d="M0 0L-34 -154Q0 -188 36 -154Z" fill={p("bell")} stroke="#edba5e" strokeWidth="4"/>)}
      <ellipse cx="9" rx="44" ry="43" fill={p("bell")}/>
    </g>
  </g>
 </g>
}
export function EraDeck({format,...props}:DeckClockProps & {format:Model}){
 const id=useId();
 const p:Paint=key=>"url(#"+id+key+")";
 const {seconds,fraction}=useDeckTime(props);
 const time=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
 return <svg className="bl-era" width="100%" aria-hidden="true" viewBox="-360 0 720 480" fontFamily="Arial,sans-serif" textAnchor="middle" fontWeight="bold">
  <defs>
   {Object.entries(finishes).map(([key,stops])=><linearGradient key={key} id={id+key} x2={key==="brass"?"1":".28"} y2={key==="brass"?".15":"1"}>
     {stops.map((color,i)=><stop key={i} offset={i/(stops.length-1)} stopColor={color}/>)}
   </linearGradient>)}
   <radialGradient id={id+"bell"} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="174">
     {["#160601","#502203","#a4520b","#e49931","#fff1a1"].map((color,i)=><stop key={i} offset={i/4} stopColor={color}/>)}
   </radialGradient>
   <clipPath id={id+"slot"}><rect x="-170" width="340" height="185"/></clipPath>
  </defs>
  {format==="walkman"?<Walkman p={p} on={props.playing}/>:format==="car"?<Car p={p} clip={id+"slot"} motion={props.motion} time={time}/>:format==="gramophone"?<Gramophone p={p}/>:<Digital p={p} time={time} ipod={format==="ipod"} on={props.playing} progress={Math.min(1,Math.max(0,fraction))}/>}
 </svg>
}
