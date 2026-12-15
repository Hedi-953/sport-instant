import Board from "./Board";

export default function Hero({ m }) {
  return (
    <section className="hero" aria-label="Match à la une">
      <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Stade de football illuminé la nuit">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#041a12" /><stop offset="1" stopColor="#0d4a35" /></linearGradient>
          <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b7a45" /><stop offset="1" stopColor="#0f5e33" /></linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe0" stopOpacity=".5" /><stop offset="1" stopColor="#fffbe0" stopOpacity="0" /></linearGradient>
          <pattern id="crowd" width="9" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="#1d3b30" /><circle cx="7.5" cy="5.5" r="1.4" fill="#2a5242" /></pattern>
        </defs>
        <rect width="800" height="400" fill="url(#sky)" />
        <path d="M0 150 Q400 95 800 150 L800 230 L0 230Z" fill="#0a2a1e" />
        <path d="M0 160 Q400 108 800 160 L800 230 L0 230Z" fill="url(#crowd)" />
        <path d="M0 210 Q400 180 800 210 L800 236 L0 236Z" fill="#06201a" />
        <g fill="#0a1611"><rect x="60" y="20" width="8" height="160" /><rect x="732" y="20" width="8" height="160" /><rect x="30" y="8" width="68" height="22" rx="3" /><rect x="702" y="8" width="68" height="22" rx="3" /></g>
        <g fill="#fffbe0">{[40, 56, 72, 88, 712, 728, 744, 760].map(x => <circle key={x} cx={x} cy="19" r="5" />)}</g>
        <polygon points="30,30 98,30 420,330 -120,330" fill="url(#beam)" />
        <polygon points="702,30 770,30 920,330 380,330" fill="url(#beam)" />
        <polygon points="90,236 710,236 860,400 -60,400" fill="url(#grass)" />
        <g fill="#ffffff" opacity=".05"><polygon points="152,236 214,236 186,400 74,400" /><polygon points="276,236 338,236 334,400 222,400" /><polygon points="462,236 524,236 578,400 466,400" /><polygon points="586,236 648,236 726,400 614,400" /></g>
        <g fill="none" stroke="#e9fff2" strokeWidth="2" opacity=".8">
          <polygon points="110,244 690,244 820,394 -20,394" />
          <line x1="400" y1="244" x2="400" y2="394" />
          <ellipse cx="400" cy="306" rx="70" ry="20" />
          <polygon points="80,270 190,270 160,360 30,360" />
          <polygon points="610,270 720,270 770,360 640,360" />
        </g>
        <ellipse cx="470" cy="352" rx="14" ry="4" fill="#062a17" opacity=".6" />
        <circle cx="466" cy="342" r="9" fill="#fff" />
        <path d="M462 338 l5 -2 l4 4 l-2 5 l-5 0 z" fill="#1b2a22" />
      </svg>
      <Board m={m} />
    </section>
  );
}
