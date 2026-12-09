export function BrandFeatherIcon({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="featherGrad" x1="12" y1="8" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A979FF" />
          <stop offset="55%" stopColor="#7242E8" />
          <stop offset="100%" stopColor="#4522B4" />
        </linearGradient>
      </defs>
      <path
        d="M52 10C37 11 23 22 17 38L11 54L15 55L22 44C34 43 46 33 51 19L43 21L52 10Z"
        fill="url(#featherGrad)"
      />
      <path
        d="M14 54C22 40 34 26 49 14"
        stroke="#EAE0FF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M27 36L37 33M32 29L42 26M22 42L30 41"
        stroke="#D8C6FF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroLeftCharacter({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 210 155" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="heroShirt" x1="65" y1="90" x2="130" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A476F4" />
          <stop offset="100%" stopColor="#7B4CE2" />
        </linearGradient>
        <linearGradient id="heroHair" x1="70" y1="20" x2="120" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5C3D39" />
          <stop offset="100%" stopColor="#3B2422" />
        </linearGradient>
      </defs>
      {/* Botanical leaves behind */}
      <path d="M22 152C24 128 32 106 42 88" stroke="#6E7A9E" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="32" cy="108" rx="9" ry="4" transform="rotate(-35 32 108)" fill="#B5A3E8" opacity="0.8" />
      <ellipse cx="44" cy="118" rx="8" ry="4" transform="rotate(25 44 118)" fill="#98B5D9" opacity="0.75" />
      <path d="M158 152C160 130 168 112 178 96" stroke="#786FA6" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="168" cy="112" rx="8" ry="4" transform="rotate(28 168 112)" fill="#C6B4F4" opacity="0.85" />
      <ellipse cx="155" cy="126" rx="8" ry="4" transform="rotate(-30 155 126)" fill="#9CC4B8" opacity="0.7" />
      {/* Floating hearts */}
      <path d="M29 49C29 44 22 44 22 49C22 54 29 58 29 58C29 58 36 54 36 49C36 44 29 44 29 49Z" stroke="#9B79E8" strokeWidth="2.2" fill="#EADFFF" />
      <path d="M142 40C142 36 136 36 136 40C136 44 142 48 142 48C142 48 148 44 148 40C148 36 142 36 142 40Z" stroke="#9B79E8" strokeWidth="2" fill="#F2EAFF" />
      {/* Hair back */}
      <path d="M62 66C52 84 44 102 52 124C58 140 134 140 138 122C142 104 134 78 124 62C116 40 72 34 62 66Z" fill="url(#heroHair)" />
      {/* Shoulders & sweater */}
      <path d="M56 155C58 122 72 106 96 106C120 106 134 122 136 155H56Z" fill="url(#heroShirt)" />
      {/* Neck */}
      <rect x="88" y="90" width="16" height="19" rx="7" fill="#F4C7B0" />
      {/* Face */}
      <ellipse cx="97" cy="70" rx="22" ry="24" fill="#F9D5C2" />
      {/* Rosy cheeks */}
      <circle cx="84" cy="75" r="4" fill="#F3A6A0" opacity="0.45" />
      <circle cx="110" cy="75" r="4" fill="#F3A6A0" opacity="0.45" />
      {/* Peaceful closed smiling eyes */}
      <path d="M84 68C86 71 90 71 92 68" stroke="#4D322E" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M103 68C105 71 109 71 111 68" stroke="#4D322E" strokeWidth="2.2" strokeLinecap="round" />
      {/* Smile */}
      <path d="M91 79C94 83 100 83 103 79" stroke="#C06C62" strokeWidth="2.2" strokeLinecap="round" />
      {/* Bangs */}
      <path d="M74 62C78 44 104 42 119 57C112 52 94 52 74 62Z" fill="url(#heroHair)" />
      {/* Tablet / E-Diary */}
      <rect x="75" y="114" width="46" height="34" rx="6" transform="rotate(-6 75 114)" fill="#5E46B8" stroke="#DDD0FF" strokeWidth="2" />
      <rect x="80" y="119" width="36" height="24" rx="3" transform="rotate(-6 80 119)" fill="#8B68EB" />
      {/* Hands */}
      <ellipse cx="75" cy="134" rx="7" ry="5" fill="#F6CEB8" />
      <ellipse cx="121" cy="129" rx="7" ry="5" fill="#F6CEB8" />
    </svg>
  );
}

export function HeroRightFlora({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 155" fill="none" className={className} aria-hidden="true">
      {/* Soft mountains */}
      <path d="M0 155C45 118 82 108 135 128C185 102 230 98 280 132V155H0Z" fill="#DFD2FC" opacity="0.55" />
      <path d="M40 155C90 125 140 124 195 140C235 122 260 124 280 138V155H40Z" fill="#CBB8F9" opacity="0.45" />
      {/* Stems & flowers */}
      <path d="M88 155C90 125 96 105 105 84" stroke="#766FA8" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="105" cy="82" r="7" fill="#B184F3" />
      <circle cx="99" cy="86" r="5" fill="#D5B8FF" />
      <circle cx="111" cy="87" r="5" fill="#9E70EB" />
      <path d="M134 155C132 132 126 115 118 100" stroke="#7C7BA8" strokeWidth="2" strokeLinecap="round" />
      <circle cx="118" cy="99" r="5" fill="#F3B8DC" />
      <path d="M210 155C208 122 214 96 226 70" stroke="#6E639B" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="222" cy="86" rx="7" ry="4" transform="rotate(-30 222 86)" fill="#9E76EA" />
      <ellipse cx="228" cy="70" rx="6" ry="9" fill="#8C5CE3" />
      <ellipse cx="216" cy="100" rx="7" ry="4" transform="rotate(28 216 100)" fill="#B899F5" />
      <path d="M244 155C246 130 254 112 264 95" stroke="#68848E" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="256" cy="112" rx="9" ry="4" transform="rotate(-24 256 112)" fill="#93C5B8" opacity="0.8" />
    </svg>
  );
}

export function SidebarQuoteBackdrop({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 165" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="quoteSky" x1="0" y1="0" x2="240" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EFE6FF" />
          <stop offset="100%" stopColor="#DCD0FB" />
        </linearGradient>
      </defs>
      <rect width="240" height="165" rx="20" fill="url(#quoteSky)" />
      <path d="M0 130C55 102 105 112 160 126C198 112 222 114 240 124V165H0V130Z" fill="#C4B0F6" opacity="0.65" />
      <path d="M0 142C64 126 115 138 180 132C210 128 228 132 240 140V165H0V142Z" fill="#A589EC" opacity="0.65" />
      <path d="M24 165C26 142 32 128 38 114" stroke="#6445B5" strokeWidth="2" strokeLinecap="round" />
      <circle cx="38" cy="112" r="5" fill="#7D54DF" />
      <circle cx="32" cy="118" r="4" fill="#B291F5" />
      <path d="M206 165C204 140 198 126 190 112" stroke="#6445B5" strokeWidth="2" strokeLinecap="round" />
      <circle cx="190" cy="110" r="5" fill="#8D61EC" />
      <circle cx="196" cy="118" r="4" fill="#C9B2FA" />
      <circle cx="176" cy="126" r="4" fill="#6E4AD1" />
    </svg>
  );
}

export function AIRobotMascot({ className = "h-36 w-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 175" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="botBody" x1="40" y1="30" x2="105" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#EDE6FF" />
          <stop offset="100%" stopColor="#C8B4F9" />
        </linearGradient>
        <linearGradient id="botEar" x1="20" y1="55" x2="120" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E6AF4" />
          <stop offset="100%" stopColor="#6538DB" />
        </linearGradient>
        <linearGradient id="botVisor" x1="44" y1="52" x2="96" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D1749" />
          <stop offset="100%" stopColor="#0E0B2B" />
        </linearGradient>
      </defs>
      {/* Floor shadow */}
      <ellipse cx="70" cy="162" rx="34" ry="7" fill="#C4B2F2" opacity="0.5" />
      {/* Antenna */}
      <line x1="70" y1="22" x2="70" y2="38" stroke="#9C7AF0" strokeWidth="4" strokeLinecap="round" />
      <circle cx="70" cy="17" r="7" fill="#A982FA" stroke="#EDE4FF" strokeWidth="2" />
      {/* Headphone ears */}
      <rect x="24" y="57" width="13" height="28" rx="6.5" fill="url(#botEar)" />
      <rect x="103" y="57" width="13" height="28" rx="6.5" fill="url(#botEar)" />
      {/* Head */}
      <rect x="33" y="37" width="74" height="58" rx="24" fill="url(#botBody)" stroke="#DDD0FC" strokeWidth="2" />
      {/* Visor */}
      <rect x="42" y="48" width="56" height="36" rx="14" fill="url(#botVisor)" />
      {/* Glowing eyes & smile */}
      <path d="M53 63C55 59 60 59 62 63" stroke="#53F2FF" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M78 63C80 59 85 59 87 63" stroke="#53F2FF" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M62 72C66 76 74 76 78 72" stroke="#53F2FF" strokeWidth="2.8" strokeLinecap="round" />
      {/* Neck */}
      <rect x="61" y="94" width="18" height="8" rx="4" fill="#A487EE" />
      {/* Arms */}
      <path d="M40 107C28 112 24 126 30 135" stroke="url(#botBody)" strokeWidth="11" strokeLinecap="round" />
      <path d="M100 107C112 112 116 126 110 135" stroke="url(#botBody)" strokeWidth="11" strokeLinecap="round" />
      {/* Torso */}
      <rect x="44" y="100" width="52" height="44" rx="20" fill="url(#botBody)" stroke="#DCD0FB" strokeWidth="2" />
      {/* Chest badge */}
      <rect x="57" y="114" width="26" height="14" rx="7" fill="#7D4CEB" />
      <circle cx="70" cy="121" r="3" fill="#53F2FF" />
      {/* Legs */}
      <rect x="50" y="142" width="14" height="16" rx="7" fill="url(#botBody)" stroke="#D4C5F9" strokeWidth="1.5" />
      <rect x="76" y="142" width="14" height="16" rx="7" fill="url(#botBody)" stroke="#D4C5F9" strokeWidth="1.5" />
    </svg>
  );
}

export function GoldenTrophyIllustration({ className = "h-28 w-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="trophyGold" x1="35" y1="22" x2="85" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE885" />
          <stop offset="50%" stopColor="#FFC13B" />
          <stop offset="100%" stopColor="#D98A14" />
        </linearGradient>
      </defs>
      {/* Stars */}
      <path d="M24 38L26.5 43L32 43.8L28 47.6L29 53L24 50.4L19 53L20 47.6L16 43.8L21.5 43L24 38Z" fill="#FFD14D" />
      <path d="M96 34L98 38L102.5 38.6L99.2 41.8L100 46.2L96 44L92 46.2L92.8 41.8L89.5 38.6L94 38L96 34Z" fill="#FFD14D" />
      <path d="M60 12L63 18.5L70 19.5L65 24.3L66.2 31.2L60 28L53.8 31.2L55 24.3L50 19.5L57 18.5L60 12Z" fill="#FFC93C" />
      {/* Handles */}
      <path d="M37 42H26C22 42 20 46 21 51C22 57 28 62 39 63" stroke="#EFA622" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M83 42H94C98 42 100 46 99 51C98 57 92 62 81 63" stroke="#EFA622" strokeWidth="5.5" strokeLinecap="round" />
      {/* Cup */}
      <path d="M36 35H84L79 65C77 75 69 81 60 81C51 81 43 75 41 65L36 35Z" fill="url(#trophyGold)" />
      {/* Highlight */}
      <path d="M44 41L47 64" stroke="#FFF6BF" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
      {/* Stem & base */}
      <rect x="55" y="80" width="10" height="14" rx="3" fill="#D98A14" />
      <rect x="42" y="92" width="36" height="8" rx="4" fill="#F2AE24" />
      <rect x="37" y="99" width="46" height="8" rx="4" fill="#B97212" />
    </svg>
  );
}

export function DiaryThumbnail({ variant = 0 }: { variant?: number }) {
  const idx = Math.abs(variant) % 4;
  if (idx === 0) {
    // Sunset ocean
    return (
      <svg viewBox="0 0 88 64" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="thumbSunset" x1="0" y1="0" x2="88" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D729F" />
            <stop offset="55%" stopColor="#E9A36B" />
            <stop offset="100%" stopColor="#3B486B" />
          </linearGradient>
        </defs>
        <rect width="88" height="64" fill="url(#thumbSunset)" />
        <circle cx="44" cy="30" r="11" fill="#FFF0AE" opacity="0.92" />
        <rect x="0" y="38" width="88" height="26" fill="#2B3757" opacity="0.65" />
        <path d="M32 43H56M37 48H51M40 53H48" stroke="#FFD68A" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }
  if (idx === 1) {
    // Blooming meadow
    return (
      <svg viewBox="0 0 88 64" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="thumbMeadow" x1="0" y1="0" x2="88" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BCE2C8" />
            <stop offset="100%" stopColor="#69A286" />
          </linearGradient>
        </defs>
        <rect width="88" height="64" fill="url(#thumbMeadow)" />
        <circle cx="24" cy="38" r="8" fill="#FFABC7" />
        <circle cx="24" cy="38" r="2.5" fill="#FFE87C" />
        <circle cx="48" cy="28" r="9" fill="#F8C2DC" />
        <circle cx="48" cy="28" r="3" fill="#FFE87C" />
        <circle cx="67" cy="42" r="7" fill="#E3B3FF" />
        <circle cx="67" cy="42" r="2.5" fill="#FFE87C" />
      </svg>
    );
  }
  if (idx === 2) {
    // Lavender twilight hills
    return (
      <svg viewBox="0 0 88 64" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="thumbHills" x1="0" y1="0" x2="88" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C8B4FF" />
            <stop offset="100%" stopColor="#6D44D6" />
          </linearGradient>
        </defs>
        <rect width="88" height="64" fill="url(#thumbHills)" />
        <circle cx="66" cy="18" r="7" fill="#FFF3C4" />
        <path d="M0 48C22 33 44 38 66 44C76 46 82 42 88 40V64H0V48Z" fill="#502CB0" opacity="0.7" />
      </svg>
    );
  }
  return (
    // Calm coastal sky
    <svg viewBox="0 0 88 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="thumbCoast" x1="0" y1="0" x2="88" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#AED9FF" />
          <stop offset="100%" stopColor="#8498E8" />
        </linearGradient>
      </defs>
      <rect width="88" height="64" fill="url(#thumbCoast)" />
      <ellipse cx="30" cy="20" rx="14" ry="5" fill="#FFFFFF" opacity="0.65" />
      <ellipse cx="62" cy="26" rx="11" ry="4" fill="#FFFFFF" opacity="0.55" />
      <path d="M0 46Q22 40 44 46T88 46V64H0Z" fill="#5974C9" opacity="0.75" />
    </svg>
  );
}

export function WriteStoryIllustration({ className = "w-40" }: { className?: string }) {
  return (
    <div className={`write-story-illustration ${className}`} aria-hidden="true">
      <svg viewBox="0 0 180 155" fill="none" className="w-full h-auto">
        <defs>
          <linearGradient id="storyPageL" x1="20" y1="45" x2="90" y2="125" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F2EBFF" />
          </linearGradient>
          <linearGradient id="storyPageR" x1="90" y1="45" x2="155" y2="125" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FAF7FF" />
            <stop offset="100%" stopColor="#E6DAFF" />
          </linearGradient>
          <linearGradient id="storyQuill" x1="100" y1="18" x2="150" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B892FF" />
            <stop offset="55%" stopColor="#7C4CE8" />
            <stop offset="100%" stopColor="#4C24B8" />
          </linearGradient>
        </defs>
        {/* Soft aura behind notebook */}
        <ellipse cx="92" cy="88" rx="68" ry="50" fill="#ECE2FF" opacity="0.55" />
        {/* Floating heart & sparkles */}
        <path
          d="M72 28C72 22 63 22 63 28C63 34 72 40 72 40C72 40 81 34 81 28C81 22 72 22 72 28Z"
          fill="#EFE5FF"
          stroke="#9B75ED"
          strokeWidth="2.2"
        />
        <path d="M51 35L53 40L58 42L53 44L51 49L49 44L44 42L49 40L51 35Z" fill="#C4A6FF" />
        <circle cx="96" cy="24" r="2.5" fill="#B18DF8" />
        {/* Book cover shadow */}
        <path
          d="M22 65L87 56L150 67L142 126L87 118L30 124L22 65Z"
          fill="#6340BE"
          opacity="0.22"
        />
        {/* Book cover */}
        <path
          d="M24 62L88 53L148 64L140 122L88 114L32 120L24 62Z"
          fill="#7651D8"
          stroke="#5935B8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Left page */}
        <path
          d="M30 58C48 53 68 53 88 59V112C68 107 48 107 35 113L30 58Z"
          fill="url(#storyPageL)"
          stroke="#D7C7FA"
          strokeWidth="1.5"
        />
        {/* Right page */}
        <path
          d="M88 59C108 53 128 53 144 59L137 114C122 108 106 107 88 112V59Z"
          fill="url(#storyPageR)"
          stroke="#D7C7FA"
          strokeWidth="1.5"
        />
        {/* Ruled lines */}
        <path d="M40 71H77M41 80H77M42 89H75M43 98H72" stroke="#D7CAFA" strokeWidth="2" strokeLinecap="round" />
        <path d="M97 71H132M97 80H130M97 89H128M97 98H120" stroke="#D7CAFA" strokeWidth="2" strokeLinecap="round" />
        {/* Bookmark ribbon */}
        <path d="M50 110V128L55 123L60 128V109" fill="#9E74F7" />
        {/* Feather Quill Pen */}
        <path
          d="M150 14C131 18 116 33 111 55L106 86L111 85L118 66C132 61 146 47 151 28L142 32L150 14Z"
          fill="url(#storyQuill)"
        />
        <path d="M104 89C113 67 127 42 146 21" stroke="#EDE4FF" strokeWidth="2" strokeLinecap="round" />
        <path d="M119 52L133 47M124 41L139 36" stroke="#D9C5FF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <p className="write-story-caption">
        Write your
        <br />
        story...
      </p>
    </div>
  );
}
