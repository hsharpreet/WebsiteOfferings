/**
 * The three peeking characters, drawn in code so they stay sharp, light and easy to recolour.
 * Each one does something that fits its section:
 * - plans:    Sol the shopkeeper, waving over the plan cards with a lit lantern (the "window").
 * - showcase: Pip the phone, a booking just confirmed (a tick pops above it).
 * - footer:   Hoot the night owl, who keeps the shop open after hours and waves goodbye.
 * Shading uses gradients and a top highlight so they read as small 3D toys, not flat icons.
 * Motion lives in app/styles/after-hours/motion.css (.ah-ch-*) and stops for reduced motion.
 */
export type CharacterSlot = "plans" | "showcase" | "footer";

export function Character({ slot }: { slot: CharacterSlot }) {
  if (slot === "plans") return <Sol />;
  if (slot === "showcase") return <Pip />;
  return <Hoot />;
}

function Sol() {
  return (
    <svg className="ah-ch ah-ch-sol" viewBox="0 0 256 312" width={256} height={312} focusable="false">
      <defs>
        <radialGradient id="sol-skin" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#f6cfa6" />
          <stop offset="0.6" stopColor="#e2a676" />
          <stop offset="1" stopColor="#b97a4c" />
        </radialGradient>
        <linearGradient id="sol-shirt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f8f8a" />
          <stop offset="1" stopColor="#14514f" />
        </linearGradient>
        <linearGradient id="sol-apron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc443" />
          <stop offset="1" stopColor="#d98a00" />
        </linearGradient>
        <radialGradient id="sol-hat" cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#e2553b" />
          <stop offset="1" stopColor="#8e2614" />
        </radialGradient>
        <radialGradient id="sol-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.45" stopColor="#ffc443" stopOpacity="0.85" />
          <stop offset="1" stopColor="#f0a202" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="ah-ch-bob">
        {/* body */}
        <path d="M54 312 C54 248 86 212 128 212 C170 212 202 248 202 312 Z" fill="url(#sol-shirt)" />
        <path d="M96 236 C108 228 148 228 160 236 L166 312 L90 312 Z" fill="url(#sol-apron)" />
        <rect x="112" y="258" width="32" height="20" rx="5" fill="#b86f00" opacity="0.55" />
        <circle cx="128" cy="244" r="3.5" fill="#fff4d6" />
        {/* lantern arm */}
        <g className="ah-ch-lantern">
          <path d="M74 236 C58 230 48 214 46 196" stroke="#14514f" strokeWidth="18" strokeLinecap="round" fill="none" />
          <circle cx="46" cy="190" r="10" fill="url(#sol-skin)" />
          <circle cx="46" cy="222" r="40" fill="url(#sol-glow)" className="ah-ch-glow" />
          <path d="M46 192 v10" stroke="#3a3328" strokeWidth="3" />
          <rect x="30" y="204" width="32" height="40" rx="7" fill="#ffd970" stroke="#3a3328" strokeWidth="4" />
          <path d="M46 212 v24 M38 224 h16" stroke="#f0a202" strokeWidth="3" />
          <rect x="28" y="200" width="36" height="8" rx="3" fill="#3a3328" />
          <rect x="28" y="242" width="36" height="7" rx="3" fill="#3a3328" />
        </g>
        {/* head */}
        <circle cx="128" cy="140" r="64" fill="url(#sol-skin)" />
        <ellipse cx="104" cy="112" rx="20" ry="12" fill="#fff" opacity="0.28" />
        {/* hat */}
        <path d="M66 126 C66 72 190 72 190 126 C170 112 86 112 66 126 Z" fill="url(#sol-hat)" />
        <rect x="62" y="118" width="132" height="14" rx="7" fill="#f6f1e8" />
        <circle cx="128" cy="72" r="10" fill="#f6f1e8" />
        {/* face */}
        <g className="ah-ch-blink">
          <ellipse cx="106" cy="150" rx="8" ry="10" fill="#1c1f22" />
          <ellipse cx="150" cy="150" rx="8" ry="10" fill="#1c1f22" />
          <circle cx="109" cy="146" r="3" fill="#fff" />
          <circle cx="153" cy="146" r="3" fill="#fff" />
        </g>
        <ellipse cx="92" cy="172" rx="10" ry="6" fill="#f07f6a" opacity="0.6" />
        <ellipse cx="164" cy="172" rx="10" ry="6" fill="#f07f6a" opacity="0.6" />
        <path d="M112 176 C120 188 136 188 144 176" stroke="#5a2a18" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* waving arm */}
        <g className="ah-ch-wave">
          <path d="M184 236 C206 222 216 200 218 180" stroke="#14514f" strokeWidth="18" strokeLinecap="round" fill="none" />
          <circle cx="218" cy="172" r="14" fill="url(#sol-skin)" />
          <path d="M210 160 v-10 M218 158 v-12 M226 160 v-10" stroke="#e2a676" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

function Pip() {
  return (
    <svg className="ah-ch ah-ch-pip" viewBox="0 0 256 312" width={256} height={312} focusable="false">
      <defs>
        <linearGradient id="pip-case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7a52" />
          <stop offset="0.55" stopColor="#e4572e" />
          <stop offset="1" stopColor="#a63a18" />
        </linearGradient>
        <linearGradient id="pip-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f1e6cf" />
        </linearGradient>
        <radialGradient id="pip-tick" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#5fd38a" />
          <stop offset="1" stopColor="#1f8a4c" />
        </radialGradient>
      </defs>
      <g className="ah-ch-bob">
        {/* arms */}
        <g className="ah-ch-tap">
          <path d="M80 226 C58 228 46 240 42 258" stroke="#a63a18" strokeWidth="12" strokeLinecap="round" fill="none" />
          <circle cx="42" cy="262" r="12" fill="#ffd970" />
        </g>
        <g className="ah-ch-wave">
          <path d="M178 214 C200 206 210 190 212 172" stroke="#a63a18" strokeWidth="12" strokeLinecap="round" fill="none" />
          <circle cx="212" cy="166" r="13" fill="#ffd970" />
          <path d="M206 154 v-8 M214 152 v-10" stroke="#e8b84a" strokeWidth="5" strokeLinecap="round" />
        </g>
        {/* phone */}
        <rect x="76" y="96" width="104" height="240" rx="26" fill="url(#pip-case)" />
        <rect x="88" y="112" width="80" height="210" rx="16" fill="url(#pip-screen)" />
        <rect x="114" y="102" width="28" height="5" rx="2.5" fill="#6e2510" />
        <path d="M84 116 C84 104 92 100 104 100" stroke="#fff" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* calendar strip on the screen */}
        <rect x="96" y="124" width="64" height="16" rx="4" fill="#f0a202" />
        <circle cx="106" cy="132" r="2.5" fill="#fff" />
        <circle cx="150" cy="132" r="2.5" fill="#fff" />
        {/* face */}
        <g className="ah-ch-blink">
          <ellipse cx="112" cy="170" rx="7" ry="9" fill="#1c1f22" />
          <ellipse cx="144" cy="170" rx="7" ry="9" fill="#1c1f22" />
          <circle cx="114" cy="166" r="2.6" fill="#fff" />
          <circle cx="146" cy="166" r="2.6" fill="#fff" />
        </g>
        <ellipse cx="102" cy="188" rx="7" ry="4.5" fill="#f07f6a" opacity="0.55" />
        <ellipse cx="154" cy="188" rx="7" ry="4.5" fill="#f07f6a" opacity="0.55" />
        <path d="M116 190 C122 200 134 200 140 190 Z" fill="#7a2a14" />
        {/* booked slot rows */}
        <rect x="98" y="214" width="60" height="10" rx="5" fill="#d9cdb4" />
        <rect x="98" y="232" width="60" height="10" rx="5" fill="#2f8f8a" />
        <rect x="98" y="250" width="44" height="10" rx="5" fill="#d9cdb4" />
      </g>
      {/* the confirmation tick that pops */}
      <g className="ah-ch-pop">
        <circle cx="196" cy="70" r="26" fill="url(#pip-tick)" />
        <ellipse cx="188" cy="60" rx="9" ry="5" fill="#fff" opacity="0.35" />
        <path d="M184 70 l9 9 l16 -18" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </svg>
  );
}

function Hoot() {
  return (
    <svg className="ah-ch ah-ch-hoot" viewBox="0 0 256 312" width={256} height={312} focusable="false">
      <defs>
        <radialGradient id="hoot-body" cx="38%" cy="28%" r="80%">
          <stop offset="0" stopColor="#a7754f" />
          <stop offset="0.6" stopColor="#7a4b2c" />
          <stop offset="1" stopColor="#4a2a16" />
        </radialGradient>
        <radialGradient id="hoot-belly" cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fbe7c2" />
          <stop offset="1" stopColor="#d9b483" />
        </radialGradient>
        <radialGradient id="hoot-iris" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffd970" />
          <stop offset="1" stopColor="#d98a00" />
        </radialGradient>
        <linearGradient id="hoot-wing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a3c" />
          <stop offset="1" stopColor="#3f2312" />
        </linearGradient>
      </defs>
      <g className="ah-ch-bob">
        {/* ear tufts */}
        <path d="M60 104 L72 52 L104 92 Z" fill="#5a341c" />
        <path d="M196 104 L184 52 L152 92 Z" fill="#5a341c" />
        {/* body */}
        <ellipse cx="128" cy="200" rx="88" ry="120" fill="url(#hoot-body)" />
        <ellipse cx="98" cy="118" rx="26" ry="14" fill="#fff" opacity="0.18" />
        <ellipse cx="128" cy="250" rx="54" ry="74" fill="url(#hoot-belly)" />
        <path
          d="M108 232 q6 6 12 0 M136 232 q6 6 12 0 M120 256 q6 6 12 0 M104 278 q6 6 12 0 M140 278 q6 6 12 0"
          stroke="#b88a57"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        {/* left wing resting, right wing waving */}
        <ellipse cx="46" cy="232" rx="20" ry="52" fill="url(#hoot-wing)" transform="rotate(12 46 232)" />
        <g className="ah-ch-wave ah-ch-wing">
          <ellipse cx="210" cy="212" rx="20" ry="52" fill="url(#hoot-wing)" transform="rotate(-28 210 212)" />
        </g>
        {/* eyes */}
        <circle cx="96" cy="150" r="32" fill="#f6f1e8" />
        <circle cx="160" cy="150" r="32" fill="#f6f1e8" />
        <g className="ah-ch-look">
          <circle cx="98" cy="152" r="18" fill="url(#hoot-iris)" />
          <circle cx="158" cy="152" r="18" fill="url(#hoot-iris)" />
          <circle cx="98" cy="152" r="9" fill="#14171a" />
          <circle cx="158" cy="152" r="9" fill="#14171a" />
          <circle cx="102" cy="147" r="3.5" fill="#fff" />
          <circle cx="162" cy="147" r="3.5" fill="#fff" />
        </g>
        {/* eyelids close for a slow blink */}
        <g className="ah-ch-lids">
          <path d="M64 150 A32 32 0 0 1 128 150 Z" fill="#7a4b2c" />
          <path d="M128 150 A32 32 0 0 1 192 150 Z" fill="#7a4b2c" />
        </g>
        <path d="M118 176 L138 176 L128 196 Z" fill="#f0a202" stroke="#b86f00" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
