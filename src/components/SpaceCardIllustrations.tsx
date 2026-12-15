export function CourtsSpotIllustration() {
  return (
    <div
      className="w-full aspect-[16/10] bg-light-surface flex items-center justify-center px-6 pt-6 pb-2 select-none"
      role="img"
      aria-label="Animated editorial illustration of Volea's indoor pickleball paddle, court net, and rallying ball"
    >
      <svg
        viewBox="0 0 280 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[240px] max-h-[156px] overflow-visible"
        aria-hidden="true"
      >
        {/* Organic soft terracotta blush blob backdrop */}
        <path
          className="spot-blob-float"
          d="M66 44C98 20 176 16 210 46C240 72 246 122 212 146C178 170 96 170 60 144C28 121 34 68 66 44Z"
          fill="#FFF1EB"
        />
        <ellipse cx="224" cy="44" rx="14" ry="10" fill="#FFE4D6" />
        <ellipse cx="48" cy="140" rx="18" ry="11" fill="#FFE4D6" />

        {/* Subtle court net silhouette on the right */}
        <g opacity="0.9">
          <line
            x1="132"
            y1="138"
            x2="232"
            y2="138"
            stroke="#1C1917"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="140"
            y="104"
            width="84"
            height="34"
            rx="3"
            fill="#F7F5F0"
            stroke="#1C1917"
            strokeWidth="2"
          />
          <line x1="140" y1="115" x2="224" y2="115" stroke="#DDD6CC" strokeWidth="1.4" />
          <line x1="140" y1="126" x2="224" y2="126" stroke="#DDD6CC" strokeWidth="1.4" />
          <line x1="161" y1="104" x2="161" y2="138" stroke="#DDD6CC" strokeWidth="1.4" />
          <line x1="182" y1="104" x2="182" y2="138" stroke="#DDD6CC" strokeWidth="1.4" />
          <line x1="203" y1="104" x2="203" y2="138" stroke="#DDD6CC" strokeWidth="1.4" />
          <line x1="140" y1="104" x2="224" y2="104" stroke="#1C1917" strokeWidth="3.2" strokeLinecap="round" />
        </g>

        {/* Ground shadow synced to rallying ball */}
        <ellipse
          className="spot-ball-shadow"
          cx="178"
          cy="146"
          rx="16"
          ry="4.5"
          fill="#1C1917"
          opacity="0.12"
        />

        {/* Matte espresso & terracotta pickleball paddle with rhythmic tap */}
        <g className="spot-paddle-swing">
          {/* Handle */}
          <rect
            x="79"
            y="112"
            width="14"
            height="34"
            rx="6"
            transform="rotate(-24 79 112)"
            fill="#1C1917"
          />
          <line
            x1="84"
            y1="122"
            x2="96"
            y2="117"
            stroke="#57534E"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1="88"
            y1="131"
            x2="100"
            y2="126"
            stroke="#57534E"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Paddle face */}
          <rect
            x="48"
            y="44"
            width="58"
            height="74"
            rx="22"
            transform="rotate(-24 48 44)"
            fill="#C2410C"
            stroke="#1C1917"
            strokeWidth="2.4"
          />
          {/* Inner court-line graphic detail on paddle */}
          <rect
            x="57"
            y="53"
            width="40"
            height="56"
            rx="15"
            transform="rotate(-24 57 53)"
            fill="none"
            stroke="#FDBA74"
            strokeWidth="1.6"
            opacity="0.7"
          />
        </g>

        {/* Perforated cream pickleball rallying over the net */}
        <g className="spot-ball-arc">
          <circle
            cx="148"
            cy="72"
            r="14"
            fill="#F7F5F0"
            stroke="#1C1917"
            strokeWidth="2.2"
          />
          <circle cx="144" cy="68" r="2" fill="#57534E" />
          <circle cx="152" cy="67" r="2" fill="#57534E" />
          <circle cx="148" cy="75" r="2" fill="#57534E" />
          <circle cx="154" cy="75" r="1.7" fill="#78716C" />
        </g>
      </svg>
    </div>
  );
}

export function WellnessSpotIllustration() {
  return (
    <div
      className="w-full aspect-[16/10] bg-light-surface flex items-center justify-center px-6 pt-6 pb-2 select-none"
      role="img"
      aria-label="Animated editorial illustration of Volea's pale oak Reformer Pilates machine gliding in soft morning light"
    >
      <svg
        viewBox="0 0 280 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[240px] max-h-[156px] overflow-visible"
        aria-hidden="true"
      >
        {/* Organic soft muted sage & warm sand blob backdrop */}
        <path
          className="spot-blob-float-slow"
          d="M62 46C96 18 176 22 214 48C246 70 246 124 208 148C170 172 94 166 58 140C26 117 28 74 62 46Z"
          fill="#E7ECE5"
        />
        <ellipse cx="222" cy="136" rx="18" ry="11" fill="#EFECE6" />
        <circle cx="56" cy="48" r="10" fill="#EFECE6" />

        {/* Subtle sunlit studio window arch breathing gently behind */}
        <path
          className="spot-sun-breathe"
          d="M112 36C112 24 122 18 140 18C158 18 168 24 168 36V102H112V36Z"
          fill="#FFFFFF"
          opacity="0.72"
        />

        {/* Pale oak Reformer frame */}
        <g>
          {/* Legs */}
          <rect x="60" y="122" width="12" height="24" rx="3" fill="#DDD6CC" stroke="#1C1917" strokeWidth="2" />
          <rect x="208" y="122" width="12" height="24" rx="3" fill="#DDD6CC" stroke="#1C1917" strokeWidth="2" />
          {/* Main oak rail */}
          <rect
            x="52"
            y="108"
            width="176"
            height="18"
            rx="6"
            fill="#EFECE6"
            stroke="#1C1917"
            strokeWidth="2.2"
          />
          {/* Footbar on left */}
          <path
            d="M66 108L56 76H76"
            stroke="#1C1917"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Riser posts on right */}
          <line x1="214" y1="108" x2="214" y2="74" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="214" cy="74" r="3.5" fill="#C2410C" />
        </g>

        {/* Terracotta resistance spring stretching smoothly */}
        <rect
          className="spot-reformer-spring"
          x="74"
          y="114"
          width="36"
          height="6"
          rx="3"
          fill="#C2410C"
        />

        {/* Matte espresso padded carriage gliding smoothly along rails */}
        <g className="spot-reformer-carriage">
          {/* Carriage base */}
          <rect
            x="104"
            y="95"
            width="74"
            height="15"
            rx="5"
            fill="#1C1917"
          />
          {/* Shoulder blocks */}
          <rect
            x="156"
            y="84"
            width="11"
            height="12"
            rx="3"
            fill="#57534E"
            stroke="#1C1917"
            strokeWidth="1.8"
          />
          {/* Subtle headrest */}
          <rect
            x="169"
            y="90"
            width="9"
            height="6"
            rx="2"
            fill="#57534E"
          />
          {/* Strap connecting to right riser */}
          <path
            d="M178 96Q196 102 214 75"
            stroke="#57534E"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}

export function CafeSpotIllustration() {
  return (
    <div
      className="w-full aspect-[16/10] bg-light-surface flex items-center justify-center px-6 pt-6 pb-2 select-none"
      role="img"
      aria-label="Animated editorial illustration of Volea's specialty espresso cup with rising steam and ceremonial matcha bowl"
    >
      <svg
        viewBox="0 0 280 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[240px] max-h-[156px] overflow-visible"
        aria-hidden="true"
      >
        {/* Organic warm sand & terracotta tint blob backdrop */}
        <path
          className="spot-blob-float"
          d="M68 42C106 18 182 22 214 52C244 80 240 128 202 150C164 172 90 168 58 140C28 114 32 66 68 42Z"
          fill="#EFECE6"
        />
        <ellipse cx="222" cy="54" rx="14" ry="10" fill="#FFF1EB" />
        <ellipse cx="52" cy="134" rx="16" ry="10" fill="#FFE4D6" />

        {/* Three silky rising steam curls */}
        <path
          className="spot-steam spot-steam-1"
          d="M108 78C104 68 114 62 110 50"
          stroke="#C2410C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          className="spot-steam spot-steam-2"
          d="M124 76C120 64 130 58 126 44"
          stroke="#78716C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          className="spot-steam spot-steam-3"
          d="M140 78C136 68 146 62 142 50"
          stroke="#C2410C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Handmade ceramic espresso cup & terracotta saucer */}
        <g className="spot-cup-float">
          {/* Saucer */}
          <ellipse
            cx="124"
            cy="142"
            rx="50"
            ry="9"
            fill="#C2410C"
            stroke="#1C1917"
            strokeWidth="2.2"
          />
          {/* Cup handle */}
          <path
            d="M158 98H166C174 98 178 104 178 111C178 118 173 124 165 124H155"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Ceramic cup body */}
          <path
            d="M88 90H160V116C160 131 146 140 124 140C102 140 88 131 88 116V90Z"
            fill="#F7F5F0"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Espresso crema ellipse */}
          <ellipse
            cx="124"
            cy="90"
            rx="36"
            ry="7.5"
            fill="#1C1917"
            stroke="#1C1917"
            strokeWidth="2"
          />
          <ellipse cx="124" cy="90" rx="28" ry="4.5" fill="#C2410C" opacity="0.85" />
          {/* Handmade ceramic speckle dots */}
          <circle cx="104" cy="112" r="1.5" fill="#78716C" />
          <circle cx="136" cy="122" r="1.4" fill="#78716C" />
          <circle cx="118" cy="126" r="1.2" fill="#78716C" />
        </g>

        {/* Small ceremonial matcha chawan accent on the right */}
        <g>
          <path
            d="M174 124H218V134C218 143 209 148 196 148C183 148 174 143 174 134V124Z"
            fill="#FFFFFF"
            stroke="#1C1917"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="196"
            cy="124"
            rx="22"
            ry="5"
            fill="#E7ECE5"
            stroke="#1C1917"
            strokeWidth="2"
          />
          <ellipse cx="196" cy="124" rx="16" ry="3" fill="#89D7A2" />
        </g>
      </svg>
    </div>
  );
}
