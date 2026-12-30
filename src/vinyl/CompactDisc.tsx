import { useId } from "react";

// The light source stays fixed while the printed face rotates beneath it.
export function CompactDisc({ side }: { side: number }) {
  const arc = useId();
  return <span className="cd-disc" aria-hidden="true">
    <span className="cd-silver" />
    <svg viewBox="0 0 600 600" className="cd-print">
      <defs><path id={arc} d="M37 300a263 263 0 1 1 526 0a263 263 0 1 1-526 0"/></defs>
      <g fill="#22242c" textAnchor="middle">
        <circle cx="300" cy="300" r="278" fill="none" stroke="#262633" strokeWidth="2"/>
        <text x="295" y="156" style={{font:"italic 700 85px Fraunces",letterSpacing:"-6px"}}>Beatline</text>
        <g transform="translate(177 174) skewX(-20)">
          <path d="M0 0h250" stroke="#cf3d27" strokeWidth="7"/>
          <path d="M0 10h250" stroke="#ed852b" strokeWidth="7"/>
          <path d="M0 20h250" stroke="#f0ba4b" strokeWidth="7"/>
        </g>
        <g style={{font:"700 17px DM",letterSpacing:"2px"}}>
          <text x="111" y="293">STEREO</text>
          <text x="111" y="320">44.1 kHz</text>
          <text x="489" y="293">DISC 0{side+1}</text>
          <text x="489" y="320">74 MIN</text>
        </g>
        <text x="300" y="461" style={{font:"700 52px Barlow",letterSpacing:"-1px"}}>COMPACT</text>
        <path d="M205 468H395V498H205Z"/>
        <text x="301" y="490" fill="#ecedef" style={{font:"700 20px DM",letterSpacing:"2px"}}>DIGITAL AUDIO</text>
        <text style={{font:"400 13px Mono",letterSpacing:"3px"}}>
          <textPath href={"#"+arc} startOffset="75%">BEATLINE • DIGITAL MASTER • BL–CD–00{side+1} • 16 BIT PCM</textPath>
        </text>
      </g>
    </svg>
    <span className="cd-hub" />
  </span>;
}
