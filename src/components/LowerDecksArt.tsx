import React, { useState } from 'react';
import { CrewMember, Planet, ShipType, ShipClass } from '../types/game';

import heroBannerImg from '../assets/images/retro_hero_banner_1796163821335.jpg';
import shipScienceImg from '../assets/images/retro_ship_science_1796163820310.jpg';
import shipMilitaryImg from '../assets/images/retro_ship_military_1796163822467.jpg';
import shipDiplomacyImg from '../assets/images/retro_ship_diplomacy_1796163822668.jpg';
import awayMissionImg from '../assets/images/retro_away_mission_1796163823692.jpg';

export const LOWER_DECKS_IMAGES = {
  heroBanner: heroBannerImg,
  shipScience: shipScienceImg,
  shipMilitary: shipMilitaryImg,
  shipDiplomacy: shipDiplomacyImg,
  awayMission: awayMissionImg,
};

/**
 * 1950s Bruce Timm-inspired Star Wars x Star Trek Fusion inline SVG ship fallback
 * Features bold ink outlines, retro-atomic rocket fins, circular saucer arrays, and warm noir cel rim highlights.
 */
export const ShipSvgFallback: React.FC<{
  type: ShipType;
  shipClass?: ShipClass;
  className?: string;
}> = ({ type, shipClass = 'Medium', className = 'w-full h-full' }) => {
  const accent =
    type === 'Science' ? '#2dd4bf' : type === 'Military' ? '#ef4444' : '#f59e0b';
  const nacelleGlow =
    type === 'Science' ? '#67e8f9' : type === 'Military' ? '#fb7185' : '#fde047';
  const hullScale = shipClass === 'Light' ? 0.9 : shipClass === 'Heavy' ? 1.08 : 1;

  return (
    <svg
      viewBox="0 0 320 200"
      className={className}
      role="img"
      aria-label={`${shipClass} ${type} 1950s retro starship 2D illustration`}
    >
      {/* Noir Mid-Century Deep Space Backdrop */}
      <rect width="320" height="200" fill="#070b14" />
      <polygon points="0,0 130,0 75,200 0,200" fill="#0d1526" />
      {/* 1950s Atomic Starbursts */}
      <path d="M46 34 L48 42 L56 44 L48 46 L46 54 L44 46 L36 44 L44 42 Z" fill="#fef3c7" />
      <path d="M274 26 L276 32 L282 34 L276 36 L274 42 L272 36 L266 34 L272 32 Z" fill={nacelleGlow} />
      <circle cx="246" cy="166" r="2" fill="#fde047" />
      <circle cx="88" cy="164" r="1.6" fill="#67e8f9" />

      <g transform={`translate(160, 102) scale(${hullScale}) translate(-160, -102)`}>
        {/* Far Rocket Fin & Retro Ion Pod */}
        <path d="M174 82 L226 40 L248 44 L196 90 Z" fill="#475569" stroke="#05070c" strokeWidth="3.4" strokeLinejoin="round" />
        <rect x="200" y="34" width="68" height="16" rx="7" fill="#cbd5e1" stroke="#05070c" strokeWidth="3.2" />
        <rect x="242" y="38" width="24" height="8" rx="3" fill={nacelleGlow} stroke="#05070c" strokeWidth="2" />

        {/* 1950s Dorsal Rocket Stabilizer Fin */}
        <path d="M150 80 L214 48 L198 86 Z" fill={accent} stroke="#05070c" strokeWidth="3.2" strokeLinejoin="round" />

        {/* Streamlined Atomic Saucer-Cruiser Fuselage */}
        <path
          d="M64 96 C92 70 156 68 228 88 L236 114 C162 128 100 128 64 106 Z"
          fill="#e2e8f0"
          stroke="#05070c"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Hard Noir Shadow Wedge along underbelly */}
        <path d="M72 104 C118 118 176 118 232 108 L234 114 C162 127 102 126 68 107 Z" fill="#64748b" />
        <path d="M90 92 L218 95" stroke={accent} strokeWidth="5" strokeLinecap="round" />
        <path d="M102 104 L204 104" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />

        {/* Panoramic 1950s Glass Cockpit & Saucer Ridge */}
        <ellipse cx="118" cy="83" rx="30" ry="12" fill="#94a3b8" stroke="#05070c" strokeWidth="3.2" />
        <ellipse cx="118" cy="80" rx="18" ry="6.5" fill={nacelleGlow} stroke="#05070c" strokeWidth="2.2" />

        {/* Near Swept Wing & Heavy Retro Thruster */}
        <path d="M164 114 L224 150 L250 145 L196 108 Z" fill="#94a3b8" stroke="#05070c" strokeWidth="3.4" strokeLinejoin="round" />
        <rect x="204" y="135" width="74" height="18" rx="8" fill="#e2e8f0" stroke="#05070c" strokeWidth="3.4" />
        <rect x="248" y="140" width="26" height="8" rx="3" fill={nacelleGlow} stroke="#05070c" strokeWidth="2" />
      </g>
    </svg>
  );
};

/**
 * Resilient 2D Starship Artwork component using 1950s Bruce Timm key art + SVG fallback
 */
export const ShipArtwork2D: React.FC<{
  type: ShipType;
  shipClass?: ShipClass;
  alt?: string;
  className?: string;
}> = ({ type, shipClass = 'Medium', alt, className = 'w-full h-full object-cover' }) => {
  const [failed, setFailed] = useState(false);

  const src =
    type === 'Science'
      ? LOWER_DECKS_IMAGES.shipScience
      : type === 'Military'
      ? LOWER_DECKS_IMAGES.shipMilitary
      : LOWER_DECKS_IMAGES.shipDiplomacy;

  if (failed) {
    return <ShipSvgFallback type={type} shipClass={shipClass} className={className} />;
  }

  return (
    <img
      src={src}
      alt={alt || `1950s retro-animated illustration of ${shipClass} ${type} class starship`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

/**
 * Custom 1950s Bruce Timm-style Command Bridge Deck SVG (strictly badge-free officer uniforms)
 */
export const BridgeDeckArt2D: React.FC<{
  className?: string;
}> = ({ className = 'w-full h-full' }) => {
  return (
    <svg
      viewBox="0 0 400 225"
      className={className}
      role="img"
      aria-label="1950s Bruce Timm style starship command bridge interior with retro holographic star table"
    >
      <rect width="400" height="225" fill="#070a12" />
      {/* Art-Deco Ribbed Bulkhead Arches */}
      <path d="M0 194 C34 22 366 22 400 194" fill="none" stroke="#1e293b" strokeWidth="24" />
      <path d="M18 194 C48 40 352 40 382 194" fill="none" stroke="#05070c" strokeWidth="5" />

      {/* Radial Noir Viewport */}
      <circle cx="200" cy="112" r="95" fill="#050810" stroke="#475569" strokeWidth="6" />
      <g strokeLinecap="round" opacity="0.9">
        <line x1="200" y1="95" x2="128" y2="55" stroke="#38bdf8" strokeWidth="2.2" />
        <line x1="200" y1="95" x2="275" y2="58" stroke="#f59e0b" strokeWidth="2.2" />
        <line x1="200" y1="95" x2="115" y2="115" stroke="#fef3c7" strokeWidth="2" />
        <line x1="200" y1="95" x2="286" y2="118" stroke="#2dd4bf" strokeWidth="2" />
      </g>
      <g stroke="#1e293b" strokeWidth="5">
        <line x1="200" y1="17" x2="200" y2="132" />
        <line x1="120" y1="44" x2="200" y2="112" />
        <line x1="280" y1="44" x2="200" y2="112" />
        <circle cx="200" cy="112" r="36" fill="none" />
      </g>

      {/* Mid-Century Bakelite & Chrome Side Consoles */}
      <polygon points="14,134 88,124 94,194 14,208" fill="#1e293b" stroke="#05070c" strokeWidth="3.5" />
      <rect x="26" y="138" width="46" height="22" rx="4" fill="#090d16" stroke="#f59e0b" strokeWidth="2.2" />
      <line x1="32" y1="146" x2="64" y2="146" stroke="#2dd4bf" strokeWidth="3.2" />
      <line x1="32" y1="154" x2="54" y2="154" stroke="#f59e0b" strokeWidth="3.2" />

      <polygon points="386,134 312,124 306,194 386,208" fill="#1e293b" stroke="#05070c" strokeWidth="3.5" />
      <rect x="328" y="138" width="46" height="22" rx="4" fill="#090d16" stroke="#2dd4bf" strokeWidth="2.2" />
      <line x1="334" y1="146" x2="366" y2="146" stroke="#2dd4bf" strokeWidth="3.2" />
      <line x1="334" y1="154" x2="358" y2="154" stroke="#ef4444" strokeWidth="3.2" />

      {/* Bridge Officers — Bruce Timm Angular Silhouettes & Badge-Free 1950s Flight Jackets */}
      {/* Left Officer */}
      <g>
        <path d="M94 166 L102 142 L128 142 L136 166 Z" fill="#0d9488" stroke="#05070c" strokeWidth="3" strokeLinejoin="round" />
        <path d="M106 142 L115 150 L124 142" fill="none" stroke="#fef3c7" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M104 123 L126 123 L123 139 L115 143 L107 139 Z" fill="#d99b72" stroke="#05070c" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M103 125 C103 114 127 114 127 125 Z" fill="#171717" stroke="#05070c" strokeWidth="2.4" />
      </g>

      {/* Right Officer */}
      <g>
        <path d="M264 166 L272 142 L298 142 L306 166 Z" fill="#d97706" stroke="#05070c" strokeWidth="3" strokeLinejoin="round" />
        <path d="M276 142 L285 150 L294 142" fill="none" stroke="#fef3c7" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M274 123 L296 123 L293 139 L285 143 L277 139 Z" fill="#f4c7a5" stroke="#05070c" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M273 125 C274 114 297 114 297 125 Z" fill="#4a2c1d" stroke="#05070c" strokeWidth="2.4" />
      </g>

      {/* Central Atomic-Age Star Plot Table */}
      <ellipse cx="200" cy="178" rx="94" ry="30" fill="#1e293b" stroke="#05070c" strokeWidth="4" />
      <ellipse cx="200" cy="168" rx="76" ry="22" fill="#090d16" stroke="#f59e0b" strokeWidth="2.6" />
      <ellipse cx="200" cy="166" rx="64" ry="16" fill="none" stroke="#2dd4bf" strokeWidth="2.2" strokeDasharray="6 4" />
      <ellipse cx="200" cy="166" rx="38" ry="10" fill="none" stroke="#fbbf24" strokeWidth="2" />
      <circle cx="200" cy="164" r="6" fill="#fde047" stroke="#05070c" strokeWidth="1.8" />
      <circle cx="166" cy="166" r="3.5" fill="#2dd4bf" />
      <circle cx="236" cy="161" r="3.5" fill="#ef4444" />
    </svg>
  );
};

/**
 * Generic resilient 2D key-art image with clean SVG fallback
 */
export const LowerDecksImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackType?: 'hero' | 'away' | 'bridge';
}> = ({ src, alt, className = 'w-full h-full object-cover', fallbackType = 'hero' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    if (fallbackType === 'bridge') {
      return <BridgeDeckArt2D className={className} />;
    }
    return (
      <div className="w-full h-full bg-slate-900 flex items-center justify-center relative overflow-hidden">
        <ShipSvgFallback
          type={fallbackType === 'away' ? 'Diplomacy' : 'Science'}
          className="w-full h-full opacity-80"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface CrewAppearance {
  skin: string;
  skinShadow: string;
  hair: string;
  hairStyle: 'buzz' | 'swoosh' | 'bob' | 'bun' | 'ponytail' | 'spiky' | 'mohawk' | 'afro' | 'parted' | 'curls';
  accessory: 'none' | 'scar' | 'glasses' | 'visor' | 'earring' | 'antennae' | 'implant' | 'headband' | 'shades';
  expression: 'smirk' | 'grin' | 'focused' | 'cheerful' | 'surprised';
  jawShape: 'broad' | 'sleek';
}

// 1950s Retro Noir Animated Palette (Mid-century mustard gold, atomic teal, crimson, burnt copper)
const ROLE_UNIFORM_COLORS: Record<string, { main: string; shade: string; bg: string; stripe: string }> = {
  Command: { main: '#d97706', shade: '#92400e', bg: '#1e1308', stripe: '#fde68a' },
  Diplomat: { main: '#eab308', shade: '#a16207', bg: '#1a1506', stripe: '#fef9c3' },
  Engineer: { main: '#ea580c', shade: '#9a3412', bg: '#1d0d06', stripe: '#fed7aa' },
  Scientist: { main: '#0d9488', shade: '#115e59', bg: '#061a1b', stripe: '#99f6e4' },
  Medic: { main: '#0284c7', shade: '#075985', bg: '#071624', stripe: '#bae6fd' },
  Soldier: { main: '#dc2626', shade: '#991b1b', bg: '#1c080a', stripe: '#fecaca' },
};

const CREW_APPEARANCES: Record<string, Partial<CrewAppearance>> = {
  'juan-luis': {
    skin: '#d99b72',
    skinShadow: '#a86741',
    hair: '#171717',
    hairStyle: 'buzz',
    accessory: 'scar',
    expression: 'smirk',
    jawShape: 'broad'
  },
  arturo: {
    skin: '#f4c7a5',
    skinShadow: '#cc8f68',
    hair: '#3f2214',
    hairStyle: 'swoosh',
    accessory: 'none',
    expression: 'grin',
    jawShape: 'broad'
  },
  sonia: {
    skin: '#f2c1a0',
    skinShadow: '#c78963',
    hair: '#1e1018',
    hairStyle: 'bob',
    accessory: 'earring',
    expression: 'smirk',
    jawShape: 'sleek'
  },
  karen: {
    skin: '#fce0cd',
    skinShadow: '#d4a68b',
    hair: '#7c3519',
    hairStyle: 'bun',
    accessory: 'glasses',
    expression: 'cheerful',
    jawShape: 'sleek'
  },
  lana: {
    skin: '#8c583a',
    skinShadow: '#613720',
    hair: '#111111',
    hairStyle: 'ponytail',
    accessory: 'visor',
    expression: 'focused',
    jawShape: 'sleek'
  },
  rog: {
    skin: '#f5cbb0',
    skinShadow: '#cc9472',
    hair: '#b9380b',
    hairStyle: 'spiky',
    accessory: 'visor',
    expression: 'grin',
    jawShape: 'broad'
  },
  lig: {
    skin: '#c48763',
    skinShadow: '#935837',
    hair: '#0f172a',
    hairStyle: 'mohawk',
    accessory: 'implant',
    expression: 'focused',
    jawShape: 'broad'
  },
  akin: {
    skin: '#6e4229',
    skinShadow: '#492714',
    hair: '#141210',
    hairStyle: 'afro',
    accessory: 'headband',
    expression: 'cheerful',
    jawShape: 'broad'
  },
  hermes: {
    skin: '#93c5fd',
    skinShadow: '#3b82f6',
    hair: '#0f172a',
    hairStyle: 'parted',
    accessory: 'antennae',
    expression: 'surprised',
    jawShape: 'sleek'
  },
  eacha: {
    skin: '#a46945',
    skinShadow: '#784426',
    hair: '#581c87',
    hairStyle: 'curls',
    accessory: 'shades',
    expression: 'smirk',
    jawShape: 'sleek'
  },
};

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Custom 1950s Bruce Timm-inspired Animated Portrait (Star Wars x Star Trek Fusion)
 * Bold sculptural ink lines, chiseled mid-century jawlines, noir half-face shadows, and strictly badge-free 1950s flight jackets.
 */
export const CrewPortrait2D: React.FC<{
  member: Pick<CrewMember, 'id' | 'name' | 'role' | 'avatarSeed' | 'customAvatarUrl'>;
  className?: string;
}> = ({ member, className = 'w-full h-full' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (member.customAvatarUrl && !imgFailed) {
    return (
      <img
        src={member.customAvatarUrl}
        alt={member.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-cover`}
      />
    );
  }

  const uniform = ROLE_UNIFORM_COLORS[member.role] || ROLE_UNIFORM_COLORS.Scientist;
  const preset = CREW_APPEARANCES[member.avatarSeed];
  const h = hashSeed(member.avatarSeed || member.name);

  const fallbackSkins = ['#f4c7a5', '#d99b72', '#8c583a', '#68d391', '#93c5fd'];
  const fallbackHairs = ['#141210', '#4a2c1d', '#b9380b', '#581c87', '#e2e8f0'];
  const fallbackStyles: CrewAppearance['hairStyle'][] = [
    'swoosh', 'bob', 'spiky', 'ponytail', 'parted', 'curls', 'afro', 'bun'
  ];
  const fallbackExps: CrewAppearance['expression'][] = ['grin', 'smirk', 'focused', 'cheerful'];

  const skin = preset?.skin || fallbackSkins[h % fallbackSkins.length];
  const skinShadow = preset?.skinShadow || skin;
  const hair = preset?.hair || fallbackHairs[(h >> 3) % fallbackHairs.length];
  const hairStyle = preset?.hairStyle || fallbackStyles[(h >> 5) % fallbackStyles.length];
  const accessory = preset?.accessory || 'none';
  const expression = preset?.expression || fallbackExps[(h >> 7) % fallbackExps.length];
  const jawShape: 'broad' | 'sleek' =
    preset?.jawShape || (h % 2 === 0 ? 'broad' : 'sleek');

  // Bruce Timm sculpted angular head path: chiseled square jaw vs sleek Art-Deco oval chin
  const headPath =
    jawShape === 'broad'
      ? 'M32 45 C32 24 88 24 88 45 L85 65 L71 80 L49 80 L35 65 Z'
      : 'M34 45 C34 25 86 25 86 45 L82 64 L64 81 L56 81 L38 64 Z';

  const noirCheekShadowPath =
    jawShape === 'broad'
      ? 'M72 28 C82 32 87 40 87 48 L84 65 L71 79 L62 79 C72 67 74 44 72 28 Z'
      : 'M71 29 C81 33 85 40 85 48 L81 64 L64 80 L59 80 C70 67 73 44 71 29 Z';

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={`${member.name} 1950s Bruce Timm animated portrait`}
    >
      {/* 1950s Art-Deco Noir Backdrop */}
      <rect width="120" height="120" fill={uniform.bg} />
      {/* Bold mid-century diagonal chiaroscuro beam */}
      <polygon points="0,0 74,0 38,120 0,120" fill={uniform.shade} opacity="0.38" />
      <circle cx="60" cy="56" r="46" fill="none" stroke={uniform.stripe} strokeWidth="1.5" opacity="0.22" />
      {/* Retro atomic corner wedges */}
      <polygon points="8,10 26,10 18,22 8,22" fill="#f59e0b" opacity="0.28" />
      <polygon points="94,10 112,10 112,22 102,22" fill="#2dd4bf" opacity="0.24" />

      {/* Back Hair Layer */}
      {hairStyle === 'bob' && (
        <path d="M27 46 L29 86 L91 86 L93 46 C90 25 30 25 27 46 Z" fill={hair} stroke="#05070c" strokeWidth="3.4" strokeLinejoin="round" />
      )}
      {hairStyle === 'ponytail' && (
        <path d="M78 33 C98 28 106 52 94 74 C88 67 84 54 78 46 Z" fill={hair} stroke="#05070c" strokeWidth="3.4" strokeLinejoin="round" />
      )}
      {hairStyle === 'bun' && (
        <circle cx="60" cy="19" r="14" fill={hair} stroke="#05070c" strokeWidth="3.4" />
      )}
      {hairStyle === 'afro' && (
        <circle cx="60" cy="43" r="34" fill={hair} stroke="#05070c" strokeWidth="3.6" />
      )}
      {hairStyle === 'curls' && (
        <g fill={hair} stroke="#05070c" strokeWidth="3.2">
          <circle cx="33" cy="46" r="11" />
          <circle cx="87" cy="46" r="11" />
          <circle cx="31" cy="60" r="10" />
          <circle cx="89" cy="60" r="10" />
        </g>
      )}

      {/* Torso: Broad-Shouldered 1950s Flight Jacket & Utility Harness (ZERO Comm Badges / Pins) */}
      <path
        d="M12 122 L20 92 L45 87 L75 87 L100 92 L108 122 Z"
        fill={uniform.main}
        stroke="#05070c"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      {/* Noir Shadow on Right Torso Half */}
      <path d="M62 88 L75 87 L100 92 L108 122 L62 122 Z" fill={uniform.shade} opacity="0.55" />

      {/* Armored Shoulder Piping & Retro Lapel Collar */}
      <path
        d="M17 110 L21 92 L45 87 L41 105 Z"
        fill="#1e293b"
        stroke="#05070c"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M103 110 L99 92 L75 87 L79 105 Z"
        fill="#1e293b"
        stroke="#05070c"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* High 1950s V-Collar & Center Jacket Zip Seam (Strictly Badge-Free) */}
      <path d="M44 87 L60 98 L76 87" fill="#0f172a" stroke="#05070c" strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M48 88 L60 96 L72 88" fill="none" stroke={uniform.stripe} strokeWidth="2" strokeLinecap="round" />
      <line x1="60" y1="98" x2="60" y2="122" stroke="#05070c" strokeWidth="2.6" />

      {/* Diagonal Spacer Bandolier & Chrome Buckle */}
      <path
        d="M35 89 L80 122 L68 122 L26 94 Z"
        fill="#334155"
        stroke="#05070c"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <rect x="48" y="102" width="11" height="8" rx="1.5" transform="rotate(36 53.5 106)" fill="#e2e8f0" stroke="#05070c" strokeWidth="2" />

      {/* Sculpted Neck with Noir Chin Cast Shadow */}
      <rect x="50" y="74" width="20" height="17" rx="4" fill={skin} stroke="#05070c" strokeWidth="3" />
      <path d="M50 75 H70 V82 L50 86 Z" fill={skinShadow} opacity="0.85" />

      {/* Angular Ears */}
      <path d="M35 50 L29 53 L31 63 L36 63 Z" fill={skinShadow} stroke="#05070c" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M85 50 L91 53 L89 63 L84 63 Z" fill={skinShadow} stroke="#05070c" strokeWidth="2.6" strokeLinejoin="round" />
      {accessory === 'earring' && (
        <circle cx="31" cy="65" r="3" fill="#fde047" stroke="#05070c" strokeWidth="1.6" />
      )}

      {/* Sculpted Bruce Timm Head Silhouette */}
      <path
        d={headPath}
        fill={skin}
        stroke="#05070c"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      {/* Hard-Edged Noir Cheek & Temple Shadow Block */}
      <path d={noirCheekShadowPath} fill={skinShadow} opacity="0.65" />

      {/* Antennae (Hermes) */}
      {accessory === 'antennae' && (
        <g stroke="#05070c" strokeWidth="2.6" fill={skin}>
          <path d="M46 30 L38 14" fill="none" strokeLinecap="round" />
          <circle cx="37" cy="14" r="3.5" fill="#2dd4bf" />
          <path d="M74 30 L82 14" fill="none" strokeLinecap="round" />
          <circle cx="83" cy="14" r="3.5" fill="#2dd4bf" />
        </g>
      )}

      {/* Bruce Timm Sleek Almond / Geometric Eyes & Bold Upper Lash Line */}
      <g>
        <path d="M41 52 L55 50 L54 56 L42 56 Z" fill="#ffffff" stroke="#05070c" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M65 50 L79 52 L78 56 L66 56 Z" fill="#ffffff" stroke="#05070c" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="49" cy="53" r="2.6" fill="#05070c" />
        <circle cx="71" cy="53" r="2.6" fill="#05070c" />
        <circle cx="49.8" cy="52" r="0.9" fill="#ffffff" />
        <circle cx="71.8" cy="52" r="0.9" fill="#ffffff" />
      </g>

      {/* Bold Chiseled Eyebrows */}
      {expression === 'focused' ? (
        <g stroke="#05070c" strokeWidth="3.2" strokeLinecap="square">
          <path d="M40 44 L56 47" />
          <path d="M64 47 L80 44" />
        </g>
      ) : expression === 'surprised' ? (
        <g stroke="#05070c" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M41 43 L48 39 L56 43" />
          <path d="M64 43 L72 39 L79 43" />
        </g>
      ) : (
        <g stroke="#05070c" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M41 45 L49 42 L56 45" />
          <path d="M64 45 L71 42 L79 45" />
        </g>
      )}

      {/* Angular Graphic Nose Shadow */}
      <path d="M60 51 L57 62 L63 63" fill="none" stroke="#05070c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Confident 1950s Ink Mouth / Expression */}
      {expression === 'grin' && (
        <path d="M49 68 L71 67 C68 74 53 74 49 68 Z" fill="#ffffff" stroke="#05070c" strokeWidth="2.4" strokeLinejoin="round" />
      )}
      {expression === 'cheerful' && (
        <path d="M51 68 Q60 74 69 68" fill="none" stroke="#05070c" strokeWidth="2.8" strokeLinecap="round" />
      )}
      {expression === 'smirk' && (
        <path d="M52 70 L64 70 L71 66" fill="none" stroke="#05070c" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {expression === 'focused' && (
        <path d="M52 69 L68 68" fill="none" stroke="#05070c" strokeWidth="2.8" strokeLinecap="round" />
      )}
      {expression === 'surprised' && (
        <ellipse cx="60" cy="70" rx="4" ry="4.5" fill="#7f1d1d" stroke="#05070c" strokeWidth="2.4" />
      )}

      {/* Scar / Implant / 1950s Horn-Rimmed Glasses / Shades */}
      {accessory === 'scar' && (
        <path d="M42 40 L47 51" stroke="#991b1b" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {accessory === 'implant' && (
        <g>
          <rect x="76" y="47" width="8" height="6" rx="1" fill="#94a3b8" stroke="#05070c" strokeWidth="1.8" />
          <circle cx="80" cy="50" r="1.4" fill="#ef4444" />
        </g>
      )}
      {accessory === 'glasses' && (
        <g fill="rgba(56,189,248,0.16)" stroke="#05070c" strokeWidth="2.6">
          <path d="M38 48 H57 L55 59 H40 Z" />
          <path d="M63 48 H82 L80 59 H65 Z" />
          <path d="M57 50 L63 50" />
        </g>
      )}
      {accessory === 'shades' && (
        <g stroke="#05070c" strokeWidth="2.4">
          <polygon points="38,47 58,47 56,58 40,58" fill="#090d16" />
          <polygon points="62,47 82,47 80,58 64,58" fill="#090d16" />
          <path d="M58 50 L62 50" />
          <path d="M42 49 L49 56" stroke="#38bdf8" strokeWidth="1.8" opacity="0.75" />
          <path d="M66 49 L73 56" stroke="#38bdf8" strokeWidth="1.8" opacity="0.75" />
        </g>
      )}

      {/* Front Hair Styles (Clean Graphic Cel Shapes) */}
      {hairStyle === 'buzz' && (
        <path d="M33 43 C34 23 86 23 87 43 C77 33 43 33 33 43 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" />
      )}
      {hairStyle === 'swoosh' && (
        <path d="M31 44 C29 19 69 13 88 33 L82 40 L67 35 C54 31 41 36 31 44 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" strokeLinejoin="round" />
      )}
      {hairStyle === 'bob' && (
        <path d="M32 45 C33 22 87 22 88 45 C76 32 58 31 46 39 L34 48 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" />
      )}
      {hairStyle === 'bun' && (
        <path d="M33 44 C34 25 86 25 87 44 C73 34 47 34 33 44 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" />
      )}
      {hairStyle === 'ponytail' && (
        <path d="M33 44 C34 24 86 24 87 44 C72 33 48 33 33 44 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" />
      )}
      {hairStyle === 'spiky' && (
        <path d="M32 43 L29 26 L45 31 L54 16 L64 29 L78 18 L81 32 L91 29 L86 44 C72 34 46 34 32 43 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" strokeLinejoin="round" />
      )}
      {hairStyle === 'mohawk' && (
        <path d="M51 35 L48 12 L60 16 L72 12 L69 35 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" strokeLinejoin="round" />
      )}
      {hairStyle === 'parted' && (
        <path d="M33 43 C34 23 86 23 87 43 C74 33 65 38 60 32 C52 38 43 34 33 43 Z" fill={hair} stroke="#05070c" strokeWidth="3.2" />
      )}
      {hairStyle === 'curls' && (
        <g fill={hair} stroke="#05070c" strokeWidth="3">
          <circle cx="42" cy="30" r="9" />
          <circle cx="56" cy="26" r="10" />
          <circle cx="71" cy="28" r="9" />
          <circle cx="81" cy="36" r="8" />
        </g>
      )}

      {/* Visor / Headband Overlays */}
      {accessory === 'visor' && (
        <g>
          <path d="M32 35 Q60 30 88 35" fill="none" stroke="#05070c" strokeWidth="5.8" strokeLinecap="round" />
          <path d="M32 35 Q60 30 88 35" fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="76" cy="34" r="3" fill="#2dd4bf" stroke="#05070c" strokeWidth="1.5" />
        </g>
      )}
      {accessory === 'headband' && (
        <path d="M32 34 Q60 28 88 34" fill="none" stroke="#ea580c" strokeWidth="4.8" strokeLinecap="round" />
      )}
    </svg>
  );
};

/**
 * 1950s Retro-Pulp Cel-Shaded Planet Icon
 */
export const PlanetArt2D: React.FC<{
  type: Planet['type'];
  className?: string;
}> = ({ type, className = 'w-8 h-8' }) => {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={`${type} 1950s 2D planet illustration`}>
      {type === 'Terrestrial' && (
        <g>
          <circle cx="24" cy="24" r="17" fill="#0284c7" stroke="#05070c" strokeWidth="3" />
          <path d="M13 18 C17 13 24 14 25 20 C22 24 16 25 14 29 C11 25 10 21 13 18 Z" fill="#16a34a" stroke="#05070c" strokeWidth="1.8" />
          <path d="M28 24 C33 21 38 25 36 31 C32 35 27 33 27 28 Z" fill="#4ade80" stroke="#05070c" strokeWidth="1.8" />
          <path d="M12 13 C18 9 30 9 35 14" fill="none" stroke="#fef9c3" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d="M32 10 A17 17 0 0 1 18 39 A14 14 0 0 0 32 10 Z" fill="#05070c" opacity="0.32" />
        </g>
      )}
      {type === 'Oceanic' && (
        <g>
          <circle cx="24" cy="24" r="17" fill="#0d9488" stroke="#05070c" strokeWidth="3" />
          <path d="M11 22 Q18 18 25 22 T38 21" fill="none" stroke="#99f6e4" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M13 30 Q21 26 28 30 T36 29" fill="none" stroke="#134e4a" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="17" cy="15" r="2.5" fill="#fde047" stroke="#05070c" strokeWidth="1.5" />
        </g>
      )}
      {type === 'Volcanic' && (
        <g>
          <circle cx="24" cy="24" r="17" fill="#334155" stroke="#05070c" strokeWidth="3" />
          <path d="M12 19 L20 23 L16 32 L25 27 L34 33" fill="none" stroke="#f97316" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 12 L27 19 L36 17" fill="none" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="20" cy="23" r="2.2" fill="#fde047" />
        </g>
      )}
      {type === 'Barren' && (
        <g>
          <circle cx="24" cy="24" r="17" fill="#94a3b8" stroke="#05070c" strokeWidth="3" />
          <circle cx="18" cy="18" r="4" fill="#64748b" stroke="#05070c" strokeWidth="1.8" />
          <circle cx="30" cy="28" r="3" fill="#64748b" stroke="#05070c" strokeWidth="1.8" />
          <circle cx="27" cy="15" r="2" fill="#cbd5e1" stroke="#05070c" strokeWidth="1.4" />
        </g>
      )}
      {type === 'Gas Giant' && (
        <g>
          <ellipse cx="24" cy="25" rx="22" ry="7" transform="rotate(-18 24 25)" fill="none" stroke="#f59e0b" strokeWidth="3.8" />
          <circle cx="24" cy="24" r="14" fill="#a855f7" stroke="#05070c" strokeWidth="3" />
          <path d="M11 20 Q24 17 37 20" fill="none" stroke="#fb7185" strokeWidth="3" />
          <path d="M11 27 Q24 24 37 27" fill="none" stroke="#fde047" strokeWidth="2.6" />
          <path d="M5 31 A22 7 -18 0 0 43 19" fill="none" stroke="#05070c" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M5 31 A22 7 -18 0 0 43 19" fill="none" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {type === 'Glacial' && (
        <g>
          <circle cx="24" cy="24" r="17" fill="#bae6fd" stroke="#05070c" strokeWidth="3" />
          <path d="M14 15 L23 22 L19 34 M27 12 L23 22 L35 26" fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M12 13 A15 15 0 0 1 28 10" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {type === 'Alien Outpost' && (
        <g>
          <circle cx="24" cy="24" r="15" fill="#4f46e5" stroke="#05070c" strokeWidth="3" />
          <ellipse cx="24" cy="24" rx="21" ry="8" fill="none" stroke="#2dd4bf" strokeWidth="2.6" strokeDasharray="5 3" />
          <rect x="20" y="6" width="8" height="6" rx="2" fill="#fef3c7" stroke="#05070c" strokeWidth="2.2" />
          <circle cx="24" cy="9" r="1.6" fill="#2dd4bf" />
        </g>
      )}
    </svg>
  );
};

/**
 * 1950s Comic-Noir Mission Step Vignette matching MissionStep.imageType
 */
export const MissionStepArt2D: React.FC<{
  imageType: string;
  className?: string;
}> = ({ imageType, className = 'w-full h-24' }) => {
  const kind = imageType.toLowerCase();

  return (
    <svg viewBox="0 0 240 84" className={className} role="img" aria-label={`Mission step 1950s 2D illustration: ${imageType}`}>
      <rect width="240" height="84" rx="10" fill="#080d1a" stroke="#1e293b" strokeWidth="2.4" />
      <path d="M0 28 H240 M0 56 H240 M60 0 V84 M120 0 V84 M180 0 V84" stroke="#1e293b" strokeWidth="1" opacity="0.6" />

      {kind === 'scanner' && (
        <g>
          <path d="M78 24 L182 14 L182 70 L78 60 Z" fill="#2dd4bf" opacity="0.2" />
          <path d="M84 42 Q125 24 174 20 M84 42 Q125 60 174 64" fill="none" stroke="#2dd4bf" strokeWidth="2.4" strokeDasharray="5 4" />
          <rect x="44" y="20" width="38" height="46" rx="5" fill="#475569" stroke="#05070c" strokeWidth="3.2" />
          <rect x="50" y="26" width="26" height="16" rx="2" fill="#f59e0b" stroke="#05070c" strokeWidth="2" />
          <circle cx="55" cy="52" r="3" fill="#fde047" stroke="#05070c" strokeWidth="1.6" />
          <circle cx="66" cy="52" r="3" fill="#2dd4bf" stroke="#05070c" strokeWidth="1.6" />
          <polygon points="186,18 203,42 186,66 169,42" fill="#2dd4bf" stroke="#05070c" strokeWidth="3" />
        </g>
      )}

      {kind === 'combat' && (
        <g>
          <rect x="26" y="34" width="44" height="16" rx="5" fill="#cbd5e1" stroke="#05070c" strokeWidth="3" />
          <rect x="34" y="48" width="14" height="18" rx="3" fill="#475569" stroke="#05070c" strokeWidth="2.8" />
          <line x1="70" y1="42" x2="178" y2="42" stroke="#dc2626" strokeWidth="7.5" strokeLinecap="round" />
          <line x1="70" y1="42" x2="178" y2="42" stroke="#fef08a" strokeWidth="2.6" strokeLinecap="round" />
          <polygon
            points="182,16 190,32 208,28 196,42 208,58 190,52 182,68 174,52 158,56 170,42 158,28 174,32"
            fill="#f59e0b"
            stroke="#05070c"
            strokeWidth="2.8"
          />
        </g>
      )}

      {kind === 'terminal' && (
        <g>
          <rect x="34" y="14" width="172" height="56" rx="6" fill="#0f172a" stroke="#05070c" strokeWidth="3.4" />
          <circle cx="72" cy="42" r="18" fill="none" stroke="#2dd4bf" strokeWidth="2.4" strokeDasharray="6 3" />
          <circle cx="72" cy="42" r="9" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
          <circle cx="72" cy="42" r="3" fill="#fde047" />
          <rect x="102" y="24" width="88" height="8" rx="3" fill="#f59e0b" />
          <rect x="102" y="38" width="68" height="7" rx="3" fill="#2dd4bf" />
          <rect x="102" y="51" width="52" height="7" rx="3" fill="#94a3b8" />
        </g>
      )}

      {kind === 'science' && (
        <g>
          <path d="M52 24 C66 24 66 60 80 60 C94 60 94 24 108 24" fill="none" stroke="#2dd4bf" strokeWidth="3.4" />
          <path d="M52 60 C66 60 66 24 80 24 C94 24 94 60 108 60" fill="none" stroke="#f59e0b" strokeWidth="3.4" />
          <path d="M148 18 H172 V34 L190 64 H130 L148 34 Z" fill="#0ea5e9" opacity="0.8" stroke="#05070c" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="155" cy="52" r="4" fill="#fef3c7" />
          <circle cx="166" cy="44" r="3" fill="#fef3c7" />
        </g>
      )}

      {kind === 'security' && (
        <g>
          <path d="M120 14 L152 24 V44 C152 59 136 69 120 74 C104 69 88 59 88 44 V24 Z" fill="#dc2626" stroke="#05070c" strokeWidth="3.2" />
          <path d="M120 22 L143 29 V43 C143 54 132 61 120 65 C108 61 97 54 97 43 V29 Z" fill="#f87171" stroke="#05070c" strokeWidth="2.2" />
          <path d="M112 43 L118 49 L130 36" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {kind !== 'scanner' && kind !== 'combat' && kind !== 'terminal' && kind !== 'science' && kind !== 'security' && (
        <g>
          <rect x="24" y="10" width="192" height="10" fill="#f59e0b" stroke="#05070c" strokeWidth="2.4" />
          <polygon points="120,22 152,70 88,70" fill="#dc2626" stroke="#05070c" strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="117" y="37" width="6" height="16" rx="2" fill="#fef08a" />
          <circle cx="120" cy="60" r="3.5" fill="#fef08a" />
        </g>
      )}
    </svg>
  );
};

/**
 * 1950s Art-Deco Civilization Envoy Crest Artwork
 */
export const CivilizationArt2D: React.FC<{
  civId: string;
  className?: string;
}> = ({ civId, className = 'w-14 h-14' }) => {
  if (civId === 'civ-orion') {
    return (
      <svg viewBox="0 0 80 80" className={className} role="img" aria-label="Xylar Concordat 1950s 2D emblem">
        <rect width="80" height="80" rx="12" fill="#062830" stroke="#05070c" strokeWidth="3.4" />
        <ellipse cx="40" cy="40" rx="28" ry="12" transform="rotate(-25 40 40)" fill="none" stroke="#2dd4bf" strokeWidth="3.4" />
        <ellipse cx="40" cy="40" rx="28" ry="12" transform="rotate(25 40 40)" fill="none" stroke="#f59e0b" strokeWidth="3" />
        <path d="M29 40 L34 25 L46 25 L51 40 L45 58 L35 58 Z" fill="#99f6e4" stroke="#05070c" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="35" cy="39" r="2.8" fill="#05070c" />
        <circle cx="45" cy="39" r="2.8" fill="#05070c" />
        <path d="M35 49 Q40 53 45 49" fill="none" stroke="#05070c" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (civId === 'civ-telaria') {
    return (
      <svg viewBox="0 0 80 80" className={className} role="img" aria-label="Telarian Synth-Collective 1950s 2D emblem">
        <rect width="80" height="80" rx="12" fill="#171538" stroke="#05070c" strokeWidth="3.4" />
        <path d="M40 12 V22 M20 26 L28 32 M60 26 L52 32 M16 50 H24 M56 50 H64" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="22" y="22" width="36" height="38" rx="8" fill="#cbd5e1" stroke="#05070c" strokeWidth="3.2" />
        <rect x="27" y="31" width="26" height="12" rx="3" fill="#090d16" stroke="#05070c" strokeWidth="2.2" />
        <circle cx="40" cy="37" r="4" fill="#2dd4bf" />
        <path d="M32 51 H48" stroke="#4f46e5" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label="Clan Korrak Prime 1950s 2D emblem">
      <rect width="80" height="80" rx="12" fill="#3b0808" stroke="#05070c" strokeWidth="3.4" />
      <path d="M18 62 L62 18 M62 62 L18 18" stroke="#94a3b8" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M40 16 L60 26 V44 C60 56 50 64 40 68 C30 64 20 56 20 44 V26 Z" fill="#dc2626" stroke="#05070c" strokeWidth="3" />
      <path d="M30 28 Q40 34 50 28" fill="none" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="46" r="6" fill="#f59e0b" stroke="#05070c" strokeWidth="2.4" />
    </svg>
  );
};

/**
 * Tiny 1950s Atomic-Age Top-Down Fusion Starship Sprite for GalaxyMap & Navbar
 */
export const MiniShipSpriteSVG: React.FC<{
  type: ShipType;
  className?: string;
}> = ({ type, className = 'w-6 h-6' }) => {
  const accent = type === 'Science' ? '#2dd4bf' : type === 'Military' ? '#ef4444' : '#f59e0b';
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <polygon points="18,12 4,26 11,27 18,19" fill="#94a3b8" stroke="#05070c" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="18,12 32,26 25,27 18,19" fill="#94a3b8" stroke="#05070c" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="4.5" y="21" width="5" height="10" rx="2.5" fill={accent} stroke="#05070c" strokeWidth="1.5" />
      <rect x="26.5" y="21" width="5" height="10" rx="2.5" fill={accent} stroke="#05070c" strokeWidth="1.5" />
      <path d="M18 3 L23.5 16 L21 29 L15 29 L12.5 16 Z" fill="#f8fafc" stroke="#05070c" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="18" cy="14" r="2.8" fill={accent} stroke="#05070c" strokeWidth="1.2" />
    </svg>
  );
};
