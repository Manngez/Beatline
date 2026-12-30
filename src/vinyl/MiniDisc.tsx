import { memo, useId, useState } from "react";
import { useDeckTime, type DeckClockProps } from "./useDeckTime";
import "./minidisc.css";

type Props = DeckClockProps & { side: number };
type Paint = (name: string) => string;

function Finishes({id}: {id:string}) {
  const finishes = {
    titanium: ["#929ca7","#fafcff","#e0e6ea","#bcc5ce","#eef1f3","#b2bbc4"],
    steel: ["#161e28","#818d99","#eef7ff","#8d96a0","#44505b","#141c23","#89919b"],
    rim: ["#faffff","#bcc3c8","#323943","#57606c","#eff7ff","#858e95","#34363c"],
    key: ["#fff","#ced4db","#a0a9b5","#dce2e7"],
    amber: ["#fff2bb","#ffb33f","#ff7814","#ad4106"],
    ink: ["#56606c","#131921","#06090e","#363c47"],
    blue: ["#43dbff","#0962a3","#0b4577","#0e92ce","#11406c"],
    foil: ["#497f9d","#82d5e0","#e4faff","#5999cd","#da9cbd","#ffc98f","#80dfed","#437cb9"],
    lcd: ["#42afc8","#9cfaff","#70e5f7"],
  };
  return <defs>
    {Object.entries(finishes).map(([name, colors]) => <linearGradient key={name} id={id+name}
      x2={["amber","key","ink","lcd","steel"].includes(name) ? 0 : 1} y2={name==="rim" ? .75 : 1}>
      {colors.map((color,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={color}/>)}
    </linearGradient>)}
    <pattern id={id+"grain"} width="8" height="5" patternUnits="userSpaceOnUse">
      <path d="M0 0H8" stroke="#fff" strokeOpacity=".24"/>
      <path d="M0 2H8" stroke="#142537" strokeOpacity=".085"/>
    </pattern>
    <pattern id={id+"mesh"} width="8" height="7" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="3" r="2.6" fill="#060911"/>
      <path d="M2 5Q4 7 6 5" stroke="#9cabb7" fill="none"/>
    </pattern>
    <mask id={id+"lid"}>
      <path d="M76 415V98Q76 40 136 40H548Q606 40 606 98V415Z" fill="white"/>
      <circle cx="341" cy="232" r="137" fill="black"/>
    </mask>
  </defs>;
}

function Earphones({paint}: {paint:Paint}) {
  return <g>
    <g fill="none" strokeLinecap="round">
      {[["#03080a",14],["#2e3642",10],["#505968",3]].map(([color,width]) =>
        <path key={color} d="M653 488C757 496 742 586 819 550S753 447 764 390C774 342 720 297 703 228M764 390C754 337 828 355 826 324"
          stroke={String(color)} strokeWidth={width}/>)}
    </g>
    <rect x="601" y="470" width="56" height="36" rx="8" fill={paint("ink")} stroke="#05080a" strokeWidth="3"/>
    <rect x="614" y="469" width="12" height="38" fill={paint("rim")}/>
    <path d="M648 474v28m-8-28v28" stroke="#02070d" strokeWidth="4"/>
    <rect x="751" y="368" width="25" height="47" rx="9" fill={paint("ink")} stroke="#070809" strokeWidth="3"/>
    {["L","R"].map((letter,i) =>
      <g key={letter} transform={i?"translate(826 325) rotate(-5)":"translate(703 230) rotate(1)"}>
        <rect x="-12" y="-62" width="24" height="68" rx="8" fill={paint("ink")}/>
        <rect x="-19" y="-154" width="38" height="136" rx="13" fill={paint("titanium")} stroke="#222934" strokeWidth="3"/>
        <path d="M-17-31h34" stroke={i?"#b93119":"#2762ad"} strokeWidth="6"/>
        <text y="-45" textAnchor="middle" fill="#253340" style={{font:"bold 22px Barlow"}}>{letter}</text>
        <circle cy="-135" r="59" fill={paint("steel")} stroke="#151b24" strokeWidth="4"/>
        <circle cy="-135" r="51" fill="#3c444b" stroke="#0a0d10" strokeWidth="9"/>
        <circle cy="-135" r="41" fill={paint("mesh")} stroke="#aab4bb" strokeWidth="2"/>
        <path d="M-43-160Q-23-195 17-182" stroke="#fff" strokeOpacity=".45" strokeWidth="4" fill="none"/>
      </g>)}
  </g>;
}

function Readout({side,playing,motion,audioRef}: Props) {
  const {seconds} = useDeckTime({playing,motion,audioRef});
  const time = String(Math.floor(seconds/60)).padStart(2,"0") + ":" + String(seconds%60).padStart(2,"0");
  return <g className="md-readout" fill="#0c3947">
    <text x="127" y="501" style={{font:"400 40px Mono"}}>{String(side+1).padStart(2,"0")}</text>
    <text x="197" y="501" style={{font:"400 40px Mono"}}>{time}</text>
    <path d={playing?"M107 474l16 13-16 13Z":"M105 476h6v22h-6zM115 476h6v22h-6z"}/>
    <path d="M186 466v41" stroke="#28697a" strokeWidth="2"/>
    <path d="M106 448h24v10h-24zM132 451h3v4h-3z" fill="none" stroke="#0c3947" strokeWidth="2"/>
    <path d="M109 451h4v4h-4zm7 0h4v4h-4zm7 0h4v4h-4z"/>
    <text x="142" y="460" style={{font:"700 17px Barlow",letterSpacing:1}}>TRK</text>
    {Array.from({length:14},(_,i)=><rect className="md-level" key={i} x={199+i*8.4} y="448" width="6" height="11"
      opacity={i<9?1:.15} style={{animationDelay:(-720+42*i)+"ms"}}/>)}
  </g>;
}

function Console({paint,playing}: {paint:Paint; playing:boolean}) {
  return <g>
    <Earphones paint={paint}/>
    <rect x="58" y="48" width="563" height="518" rx="68" fill={paint("steel")} stroke="#151921" strokeWidth="5"/>
    <rect x="58" y="34" width="563" height="520" rx="68" fill={paint("rim")} stroke="#171e28" strokeWidth="4"/>
    <rect x="66" y="37" width="548" height="506" rx="62" fill={paint("titanium")} stroke="#fcffff" strokeWidth="3"/>
    <rect x="66" y="37" width="548" height="506" rx="62" fill={paint("grain")}/>
    <path d="M73 419V95Q73 38 134 38H549Q609 38 609 95V419Z" fill={paint("ink")} stroke="#3b4550" strokeWidth="4"/>
    <rect x="148" y="53" width="386" height="353" rx="20" fill="#161c27" stroke="#67727b" strokeWidth="7"/>
    <circle cx="341" cy="232" r="155" stroke="#080f18" strokeWidth="12" fill="#292e36"/>
    <circle cx="341" cy="232" r="34" fill={paint("steel")}/>
    <path d="M175 70h335M174 394h336" stroke="#808996" strokeWidth="9" strokeDasharray="50 25"/>
    <rect x="85" y="426" width="254" height="103" rx="22" fill={paint("steel")}/>
    <rect x="91" y="431" width="242" height="92" rx="17" fill="#17222f"/>
    <rect x="97" y="438" width="230" height="77" rx="12" fill="#778c8a"/>
    <rect className="md-readout" x="97" y="438" width="230" height="77" rx="12" fill={paint("lcd")}/>
    <g transform="translate(405 476)">
      <circle r="56" fill={paint("rim")} stroke="#283342" strokeWidth="3"/>
      <circle r="49" fill="#191f28"/>
      <circle r="41" fill={paint("amber")} stroke="#7b4618" strokeWidth="2"/>
      <path d={playing?"M-14-14h10v28h-10zM4-14h10v28H4Z":"M-10-17L17 0L-10 17Z"} fill="#382616"/>
    </g>
    <rect x="473" y="446" width="125" height="62" rx="30" fill="#283444" stroke="#fcffff" strokeWidth="3"/>
    <rect x="478" y="451" width="115" height="50" rx="24" fill={paint("key")}/>
    <path d="M535 451v50" stroke="#485564" strokeWidth="3"/>
    <path d="M497 465h5v22h-5zM502 476l15-11v22zM568 465h5v22h-5zM568 476l-15-11v22z" fill="#293340"/>
  </g>;
}

function Cartridge({paint}: {paint:Paint}) {
  return <svg className="md-card" viewBox="0 0 360 350">
    <path d="M7 16Q7 6 19 6H303L353 52V334Q353 345 341 345H19Q7 345 7 333Z"
      fill={paint("blue")} stroke="#052e58" strokeWidth="7"/>
    <path d="M15 325V17H299L345 57V329H27" fill="none" stroke="#90e6ff" strokeWidth="3" opacity=".8"/>
    <circle cx="180" cy="175" r="152" fill={paint("foil")} stroke="#054377" strokeWidth="7"/>
    <circle cx="180" cy="175" r="119" fill="none" stroke="#d7f3ff" strokeOpacity=".33" strokeWidth="32" strokeDasharray="1 1.5"/>
    <g transform="translate(180 175)">
      <g className="md-rotor">
        <path d="M0 0L-140-48A148 148 0 0 1-104-105ZM0 0L140 48A148 148 0 0 1 104 105Z" fill="#fffffb" opacity=".39"/>
        <path d="M0 0L-95 110L-115 91ZM0 0L95-110L115-91Z" fill="#ffb5a4" opacity=".44"/>
        <circle r="77" stroke="#86edff" strokeWidth="4" fill="#07558a"/>
        <circle r="69" fill="#06345e" stroke="#349ec1" strokeWidth="2"/>
        <text y="-34" textAnchor="middle" fill="#f3f8ff" style={{font:"italic 700 24px Fraunces"}}>Beatline</text>
        <path d="M-44 34h88l-9 10h-70Z" fill="#ff9143"/>
        <circle r="26" fill={paint("rim")} stroke="#111b2d" strokeWidth="5"/>
        <circle r="10" fill="#071729"/>
      </g>
    </g>
    <path d="M14 43V13H299L332 43Z" fill={paint("rim")}/>
    <rect x="36" y="14" width="247" height="27" rx="4" fill="#ecf1f0"/>
    <text x="52" y="36" fill="#203044" style={{font:"700 25px Barlow",letterSpacing:2}}>MIX  •  80 MIN</text>
    <text x="331" y="327" fill="#cafaff" textAnchor="end" style={{font:"italic 700 29px Arial"}}>MD</text>
    <path d="M32 290v34l22-17Z" fill="#c6f4ff"/>
  </svg>;
}

function Cover({paint}: {paint:Paint}) {
  return <svg className="md-cover" viewBox="0 0 900 600">
    <g mask={paint("lid")}>
      <rect x="76" y="40" width="530" height="375" fill={paint("titanium")}/>
      <rect x="76" y="40" width="530" height="375" fill={paint("grain")}/>
      <path d="M80 410V100Q80 45 136 45H550Q602 45 602 100V411" stroke="#fff" strokeWidth="5" fill="none"/>
      <path d="M76 410H606" stroke="#7f8994" strokeWidth="9"/>
    </g>
    <g fill="#283747">
      <text x="103" y="102" style={{font:"italic 700 39px Fraunces",letterSpacing:-2}}>Beatline</text>
      <text x="575" y="100" textAnchor="end" style={{font:"italic 900 47px Arial",letterSpacing:-4}}>MD</text>
      <text x="573" y="124" textAnchor="end" style={{font:"700 19px Barlow",letterSpacing:2}}>MINIDISC</text>
      <text x="104" y="383" style={{font:"700 19px Barlow",letterSpacing:2}}>MD–01</text>
      <text x="578" y="383" textAnchor="end" style={{font:"700 19px Barlow",letterSpacing:2}}>STEREO</text>
    </g>
    <circle cx="341" cy="232" r="148" fill="none" stroke={paint("rim")} strokeWidth="26"/>
    <circle cx="341" cy="232" r="136" fill="none" stroke="#1b2737" strokeWidth="14"/>
    <circle cx="341" cy="232" r="129" stroke="#6cdbfa" strokeWidth="3" fill="#005490" opacity=".36"/>
    <path d="M213 234A128 128 0 0 1 419 130L246 317Q214 286 213 234ZM266 336L439 149L453 171L290 349Z" fill="#e1faff" opacity=".15"/>
    <path d="M218 185Q247 111 323 102" stroke="#fff" opacity=".65" strokeWidth="4" fill="none"/>
    {[107,551].map(x=><rect key={x} x={x} y="401" width="39" height="20" rx="4" fill={paint("steel")}/>)}
  </svg>;
}

export const MiniDisc = memo(function MiniDisc({side,playing,motion,audioRef}: Props) {
  const id = useId();
  const paint: Paint = name => "url(#"+id+name+")";
  const [loading,setLoading] = useState(motion);
  return <span aria-hidden="true" className={"md-unit" + (loading ? " md-loading" : "")}>
    <svg className="md-console" viewBox="0 0 900 600">
      <Finishes id={id}/>
      <Console paint={paint} playing={playing}/>
      <Readout playing={playing} side={side} motion={motion && !loading} audioRef={audioRef}/>
    </svg>
    <span className="md-door" onAnimationEnd={event=>{
      if (event.animationName === "md-hinge") setLoading(false);
    }}>
      <Cartridge paint={paint}/>
      <Cover paint={paint}/>
    </span>
  </span>;
});
