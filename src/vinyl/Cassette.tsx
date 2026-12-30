import { useId } from "react";

// Coordinates follow a compact cassette, with a fixed shell and independent hubs.
export function Cassette({ side }: { side: number }) {
  const id = useId();
  const url = (part: string) => "url(#" + id + part + ")";
  const screws = [[45,53],[855,53],[45,545],[855,545],[450,474]];
  return <svg className="tape" viewBox="0 0 900 600" aria-hidden="true">
    <defs>
      <linearGradient id={id+"plastic"} x2=".28" y2="1">
        <stop stopColor="#515154"/><stop offset=".18" stopColor="#292928"/>
        <stop offset=".6" stopColor="#161718"/><stop offset=".88" stopColor="#292a2b"/><stop offset="1" stopColor="#151518"/>
      </linearGradient>
      <linearGradient id={id+"rim"} x2=".3" y2="1">
        <stop stopColor="#a19c90"/><stop offset=".15" stopColor="#555452"/>
        <stop offset=".6" stopColor="#171311"/><stop offset="1" stopColor="#575556"/>
      </linearGradient>
      <linearGradient id={id+"ivory"} x2="1" y2=".6">
        <stop stopColor="#fff5d5"/><stop offset=".46" stopColor="#f4e3bf"/><stop offset="1" stopColor="#e9d8b7"/>
      </linearGradient>
      <linearGradient id={id+"glass"} x2=".38" y2="1">
        <stop stopColor="#fdf2d5" stopOpacity=".4"/><stop offset=".35" stopColor="#c6d1bc" stopOpacity=".05"/>
        <stop offset=".36" stopColor="#010409" stopOpacity=".25"/><stop offset="1" stopColor="#fdf2d5" stopOpacity=".08"/>
      </linearGradient>
      <radialGradient id={id+"metal"} cx=".37" cy=".28">
        <stop stopColor="#fff"/><stop offset=".36" stopColor="#dfd8c5"/><stop offset=".78" stopColor="#958d79"/><stop offset="1" stopColor="#534f46"/>
      </radialGradient>
      <pattern id={id+"knurl"} width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 0l7 7M7 0L0 7" stroke="#000" opacity=".52" strokeWidth="1.5"/>
        <path d="M1 3l2 2" stroke="#fff" opacity=".2" strokeWidth="1.5"/>
      </pattern>
      <pattern id={id+"ribs"} width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0H8" stroke="#080709" strokeWidth="5"/><path d="M0 3H8" stroke="#555354" strokeWidth="1.5"/>
      </pattern>
      <clipPath id={id+"label"}><rect x="67" y="67" width="766" height="340" rx="25"/></clipPath>
      <clipPath id={id+"window"}><rect x="361" y="222" width="178" height="82" rx="10"/></clipPath>
    </defs>
    <rect x="6" y="20" width="888" height="566" rx="42" fill="#060608"/>
    <rect x="8" y="14" width="884" height="560" rx="40" fill={url("plastic")} stroke={url("rim")} strokeWidth="6"/>
    <rect x="18" y="23" width="864" height="542" rx="32" fill={url("knurl")} stroke="#0c0b0c" strokeWidth="3"/>
    <rect x="49" y="48" width="802" height="376" rx="40" stroke={url("rim")} strokeWidth="6" fill="#0b0a0a"/>
    <rect x="60" y="59" width="780" height="356" rx="32" stroke="#414141" strokeWidth="3" fill="#171719"/>
    <g clipPath={url("label")}>
      <rect x="67" y="67" width="766" height="340" fill={url("ivory")}/>
      <path d="M60 196H840V384H60Z" fill="#e6a32f"/>
      <path d="M60 228H840V353H60Z" fill="#ed6426"/>
      <path d="M60 261H840V320H60Z" fill="#b8321d"/>
      <path d="M60 353H840V407H60Z" fill="#252626"/>
      <path d="M67 350H833" stroke="#ffe8bc" strokeWidth="6"/>
      <g fill="#242425">
        <rect x="91" y="92" width="82" height="80" rx="9"/>
        <text x="132" y="155" textAnchor="middle" fill="#fff0d0" style={{font:"700 63px DM"}}>{side % 2 ? "B" : "A"}</text>
        <text x="202" y="153" style={{font:"italic 700 76px Fraunces",letterSpacing:"-6px"}}>Beatline</text>
        <path d="M202 169H649M490 128H649" stroke="#5b5040" strokeWidth="2"/>
        <text x="810" y="163" textAnchor="end" style={{font:"700 97px Barlow",letterSpacing:"-3px"}}>C90</text>
      </g>
      <g fill="#ffefcb" style={{font:"700 25px Barlow",letterSpacing:"3px"}}>
        <text x="94" y="389">NORMAL BIAS</text>
        <text x="450" y="389" textAnchor="middle">TYPE I</text>
        <text x="806" y="389" textAnchor="end">STEREO</text>
      </g>
    </g>
    <rect x="197" y="184" width="506" height="159" rx="77" fill="#0c0b0c" stroke="#131212" strokeWidth="8"/>
    <rect x="201" y="188" width="498" height="151" rx="74" fill={url("plastic")} stroke={url("rim")} strokeWidth="4"/>
    <g clipPath={url("window")}>
      <rect x="361" y="222" width="178" height="82" fill="#938773"/>
      <circle cx="284" cy="263" r="152" fill="#241412" stroke="#070708" strokeWidth="6"/>
      <circle cx="616" cy="263" r="112" fill="#241412" stroke="#070708" strokeWidth="6"/>
      <rect x="361" y="222" width="178" height="82" fill={url("glass")}/>
      {Array.from({length:17}, (_,i) => <path key={i} d={`M${370+i*10} 302v-${i%4 ? 9:17}`} stroke="#fff7d9" strokeWidth="3" opacity=".85"/>)}
    </g>
    <rect x="361" y="222" width="178" height="82" rx="10" stroke="#080708" strokeWidth="5" fill="none"/>
    <text x="450" y="321" textAnchor="middle" fill="#dbceb6" style={{font:"400 13px Mono",letterSpacing:"3px"}}>100 · 50 · 0</text>
    {[284,616].map(x=><g key={x} transform={`translate(${x} 263)`}>
      <circle r="65" fill="#080708" stroke="#58504c" strokeWidth="3"/>
      <circle r="58" fill="#111212" stroke="#040405" strokeWidth="5"/>
      <g className={x === 284 ? "tape-reel" : "tape-reel take-up"}>
        <circle r="48" fill="none" stroke={url("ivory")} strokeWidth="17"/>
        <circle r="56" fill="none" stroke="#b1a68d" strokeWidth="3"/>
        {Array.from({length:6},(_,i)=><g key={i} transform={`rotate(${i*60})`}>
          <path d="M-9-46H9L7-28H-7Z" fill="#f3e7cc"/>
          <path d="M-7-28H7L9-40" fill="none" stroke="#a39884" strokeWidth="2.5"/>
          <circle cx="24" cy="-41" r="4.3" fill="#afaa95"/>
        </g>)}
      </g>
      <circle r="20" fill="#09090b" stroke="#242424" strokeWidth="3"/>
    </g>)}
    <path d="M33 166v182m834 0V166" stroke="#0d0e0e" strokeWidth="16" strokeLinecap="round"/>
    {[29,757].map(x=><rect key={x} x={x} y="436" width="114" height="77" rx="9" fill={url("ribs")} stroke="#0e0e10" strokeWidth="4"/>)}
    <path d="M145 574l37-125q3-10 14-10h508q11 0 14 10l37 125Z" fill="#070708" stroke="#060607" strokeWidth="7"/>
    <path d="M149 575l36-122q3-10 14-10h502q11 0 14 10l36 122Z" fill={url("plastic")} stroke={url("rim")} strokeWidth="4"/>
    <path d="M163 564l32-111H705l32 111Z" fill={url("knurl")} opacity=".38"/>
    {[240,336,564,660].map((x,i)=><rect key={x} x={x-20} y={i===0||i===3?508:495} width="40" height={i===0||i===3?40:54} rx="20" fill="#050508" stroke={url("rim")} strokeWidth="5"/>)}
    <path d="M409 542h82l-41-19z" fill="#141517" stroke={url("rim")} strokeWidth="2"/>
    {screws.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
      <circle r="23" fill="#080809" stroke={url("rim")} strokeWidth="3"/>
      <circle r="15" fill={url("metal")}/>
      <path d="M-10 0h20M0-10v20" stroke="#282424" strokeWidth="5" transform={`rotate(${i*23+18})`}/>
    </g>)}
  </svg>;
}
