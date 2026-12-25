import { useId } from "react";

export function Marquee() {
  return <div className="jb-sign"><span aria-hidden>✦</span>BEATLINE<span aria-hidden>✦</span></div>;
}

export function Mechanism({playing=false, demo=false}:{playing?:boolean;demo?:boolean}) {
  const uid=useId().replace(/[^a-z0-9]/gi,"");
  const paint=(id:string)=>"url(#"+uid+id+")";
  return <div className={'jb-window'+(playing?' spinning':'')+(demo?' demo':'')} aria-hidden="true">
    <svg viewBox="0 0 500 182" width="100%" role="presentation">
      <defs>
        {Object.entries({
          gold:["#613319","#d3933b","#ffefac","#af6523","#f1bd61","#774018"],
          chrome:["#273337","#f5ffff","#829595","#303738","#cedcd9","#fff","#303d43"],
          ivory:["#9c8156","#fff8d8","#f4e3b6","#c59d62"],
          vinyl:["#080e13","#41434a","#0b1014","#060c0e","#383939","#070a0d"],
          backdrop:["#281815","#a26024","#f5b946","#9f5a21","#291511"],
        }).map(([id,colors])=><linearGradient key={id} id={uid+id} x2={id==="chrome"?"0":"1"} y2={id==="chrome"?"1":"0"}>
          {colors.map((c,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={c}/>)}
        </linearGradient>)}
        <pattern id={uid+"grain"} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="5.6" fill="#712b0833" stroke="#ffe8ac66"/>
          <path d="M2 6Q3 2 7 2" fill="none" stroke="#fff4b6aa"/>
        </pattern>
        <radialGradient id={uid+"light"}><stop stopColor="#fffcc2"/><stop offset="1" stopColor="#ffba3600"/></radialGradient>
      </defs>
      <rect width="500" height="182" fill={paint("backdrop")}/>
      <rect width="500" height="182" fill={paint("grain")}/>
      <ellipse cx="250" cy="0" rx="226" ry="115" fill={paint("light")}/>
      <path d="M40 166V79Q40 16 114 16H386Q460 16 460 79V166Z" fill={paint("ivory")} stroke={paint("gold")} strokeWidth="6"/>
      {[28,33,38,43,48].map(y=><path key={y} d={'M90 '+y+'H410'} stroke="#a58044" opacity=".54"/>)}
      <rect x="57" y="52" width="386" height="122" rx="45" fill="#182224" stroke={paint('chrome')} strokeWidth="6"/>
      <path d="M0 148H500V182H0Z" fill={paint('gold')}/>
      <ellipse cx="348" cy="116" rx="84" ry="75" fill={paint("chrome")} stroke="#342015" strokeWidth="4"/>
      <circle cx="348" cy="108" r="73" fill="#17181a" stroke={paint("gold")} strokeWidth="3"/>
      {Array.from({length:16},(_,i)=><g key={i} transform={'translate('+(70+i*5.2)+' 103) rotate('+(i-15)*1.25+')'}>
        <ellipse rx="39" ry="70" fill={paint("vinyl")} stroke={i%5===0?"#52cbb5":i===8?"#ed6143":"#aaa68d"} strokeWidth={i%5===0?3:1.2}/>
      </g>)}
      <circle cx="152" cy="103" r="67" fill={paint("vinyl")} stroke="#afaaa0"/>
      <g className="jb-carrier">
        <g className="jb-disc">
          <circle cx="152" cy="103" r="66" fill={paint("vinyl")} stroke="#b8bbae" strokeWidth="1.5"/>
          {Array.from({length:15},(_,i)=><circle key={i} cx="152" cy="103" r={27+i*2.5} fill="none" stroke="#ffffff" opacity={i%4===0?.28:.12} strokeWidth=".8"/>)}
          <path fill="#fff" opacity=".12" d="M152 103L104 61Q113 49 130 43L152 103L200 145Q191 157 174 163Z"/>
          <circle cx="152" cy="103" r="24" fill="#c64226" stroke="#f6bf66" strokeWidth="2"/>
          <path d="M132 100Q152 62 172 100Z" fill="#ffce78"/>
          <circle cx="152" cy="103" r="6" fill={paint("chrome")}/>
          <text x="152" y="119" fontSize="8" fill="#ffe2ab" textAnchor="middle" fontWeight="bold">45</text>
        </g>
        <path d="M234 195L144 113Q130 100 145 92Q152 88 164 98L263 173Z" stroke="#65421b" strokeWidth="2" fill={paint("gold")}/>
        <path d="M157 104L249 187" stroke="#ffe3a2" strokeWidth="4"/>
        <circle cx="152" cy="103" r="10" stroke="#745620" fill={paint("chrome")}/>
      </g>
      <path d="M204 182L219 147Q250 124 281 147L296 182" fill={paint('ivory')} stroke={paint('gold')} strokeWidth="3"/>
      <circle cx="250" cy="166" r="19" fill={paint("chrome")} stroke="#6c4a28" strokeWidth="3"/>
      <circle cx="250" cy="166" r="9" fill="#23403d" stroke="#ffd573" strokeWidth="2"/>
      <g className="jb-stylus">
        <path d="M432 53L444 117L440 135" fill="none" stroke="#251814" strokeWidth="14" opacity=".6"/>
        <path d="M432 49L444 113L440 131" fill="none" stroke={paint("ivory")} strokeWidth="12" strokeLinejoin="round"/>
        <rect x="430" y="119" width="18" height="23" rx="4" fill="#a02a1c" stroke="#ffa370" transform="rotate(16 440 130)"/>
      </g>
      <circle cx="432" cy="49" r="16" stroke="#643e23" strokeWidth="2" fill={paint("chrome")}/>
      <circle cx="432" cy="49" r="7" fill={paint("gold")}/>
      <g transform="translate(250 35)">
        <rect x="-48" y="-15" width="96" height="30" rx="15" fill="#104240" stroke={paint("gold")} strokeWidth="3"/>
        <text fill="#fff0bd" fontSize="20" textAnchor="middle" y="7" fontFamily="Georgia,serif" fontStyle="italic" fontWeight="bold">Hi-Fi</text>
      </g>
      {[12,488].map(x=><g key={x}>
        <rect x={x-6} y="0" width="12" height="182" fill={paint('ivory')}/>
        {Array.from({length:10},(_,i)=><circle key={i} cx={x} cy={10+i*18} r="4" fill="#fffbd0"/>)}
      </g>)}
      <rect y="172" width="500" height="10" fill={paint("chrome")}/>
    </svg>
  </div>;
}
