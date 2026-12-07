/**
 * Decorative sunrise scene: Himalayan peaks, a stepped temple, a domed
 * monument and a dotted route joining two numbered stops.
 * Original artwork drawn with SVG paths, so it is free to use and loads fast.
 */
export function HeroArt() {
  return (
    <svg
      viewBox="0 0 1440 520"
      className="block h-auto w-full"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="roamio-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1d30" />
          <stop offset="0.45" stopColor="#123a58" />
          <stop offset="0.72" stopColor="#8f4f56" />
          <stop offset="0.9" stopColor="#e08a3c" />
          <stop offset="1" stopColor="#f4a300" />
        </linearGradient>
      </defs>

      <rect width="1440" height="520" fill="url(#roamio-sky)" />

      {/* Sun */}
      <circle cx="1010" cy="380" r="150" fill="#fbb92f" fillOpacity="0.22" />
      <circle cx="1010" cy="380" r="76" fill="#ffd166" />

      {/* Far peaks */}
      <path
        d="M0 400 L90 330 L150 365 L260 270 L340 350 L430 300 L520 380 L640 310 L740 380 L860 330 L960 395 L1080 345 L1180 392 L1300 320 L1440 380 V520 H0 Z"
        fill="#2a5d7c"
      />
      <g fill="#dbe8ee" fillOpacity="0.85">
        <polygon points="260,270 238,298 252,292 262,304 276,292 288,298" />
        <polygon points="430,300 412,322 424,317 432,327 444,317 456,322" />
        <polygon points="1300,320 1282,342 1294,337 1302,347 1314,337 1326,342" />
      </g>

      {/* Nearer hills */}
      <path
        d="M0 440 C160 400 300 430 460 425 S760 395 960 430 S1280 415 1440 435 V520 H0 Z"
        fill="#0f3350"
      />

      {/* Stepped temple */}
      <g fill="#081a2b">
        <polygon points="190,472 200,440 212,436 220,410 232,404 240,378 250,404 262,410 270,436 282,440 292,472" />
        <rect x="238" y="358" width="4" height="22" />
      </g>

      {/* Domed monument with minarets */}
      <g fill="#081a2b">
        <rect x="1120" y="420" width="140" height="54" />
        <path d="M1130 420 C1130 372 1160 350 1190 322 C1220 350 1250 372 1250 420 Z" />
        <rect x="1188" y="296" width="4" height="28" />
        <rect x="1096" y="360" width="10" height="114" />
        <circle cx="1101" cy="356" r="7" />
        <rect x="1274" y="360" width="10" height="114" />
        <circle cx="1279" cy="356" r="7" />
      </g>
      <path d="M1175 474 V447 a15 15 0 0 1 30 0 V474 Z" fill="#17405f" />

      {/* Ground */}
      <path
        d="M0 470 C240 458 480 480 720 470 S1200 462 1440 472 V520 H0 Z"
        fill="#081a2b"
      />

      {/* Dotted route between two numbered stops */}
      <path
        className="route-march"
        d="M72 498 C330 478 520 512 760 494 S1060 504 1196 490"
        fill="none"
        stroke="#ffd166"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="1 16"
      />
      <g stroke="#0a1d30" strokeWidth="4">
        <circle cx="72" cy="498" r="20" fill="#fbb92f" />
        <circle cx="1196" cy="490" r="20" fill="#fbb92f" />
      </g>
      <g fill="#0a1d30" fontSize="20" fontWeight="700" textAnchor="middle">
        <text x="72" y="505">1</text>
        <text x="1196" y="497">2</text>
      </g>
    </svg>
  );
}
