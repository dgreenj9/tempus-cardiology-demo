'use client';

interface ValveIconProps {
  pathway: 'tricuspid' | 'mitral' | 'aortic';
  size?: number;
}

const PATHWAY_COLOR: Record<string, string> = {
  tricuspid: '#2B6FFF',
  mitral:    '#6B7FA0',
  aortic:    '#B08A18',
};

// Aortic: short-axis echo view — 3 semilunar cusps, Y commissure pattern
function AorticValve({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="Aortic valve">
      {/* Outer ring */}
      <circle cx="24" cy="24" r="18" stroke={color} strokeWidth="1.5" opacity="0.25" />
      {/* Inner orifice */}
      <circle cx="24" cy="24" r="8" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="1.2" />
      {/* 3 commissures — Y pattern rotated so one points up */}
      <line x1="24" y1="6"  x2="24" y2="24" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="24" y1="24" x2="9.4"  y2="32.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="24" y1="24" x2="38.6" y2="32.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      {/* Leaflet arcs between commissure tips */}
      <path d="M24 6 A18 18 0 0 1 38.6 32.5" stroke={color} strokeWidth="1" opacity="0.4" />
      <path d="M38.6 32.5 A18 18 0 0 1 9.4 32.5" stroke={color} strokeWidth="1" opacity="0.4" />
      <path d="M9.4 32.5 A18 18 0 0 1 24 6"     stroke={color} strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

// Mitral: short-axis echo view — fish-mouth, 2 opposing leaflets
function MitralValve({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="Mitral valve">
      {/* Outer ellipse */}
      <ellipse cx="24" cy="24" rx="17" ry="13" stroke={color} strokeWidth="1.5" opacity="0.25" />
      {/* Anterior leaflet arc (curves up) */}
      <path d="M7 24 Q15 14 24 15 Q33 14 41 24"
            stroke={color} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Posterior leaflet arc (curves down) */}
      <path d="M7 24 Q15 34 24 33 Q33 34 41 24"
            stroke={color} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Central orifice */}
      <ellipse cx="24" cy="24" rx="5" ry="4" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="1" />
      {/* Commissures */}
      <circle cx="7"  cy="24" r="1.5" fill={color} opacity="0.5" />
      <circle cx="41" cy="24" r="1.5" fill={color} opacity="0.5" />
    </svg>
  );
}

// Tricuspid: short-axis — 3 leaflets, slightly asymmetric ring pattern
function TricuspidValve({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="Tricuspid valve">
      {/* Outer ring */}
      <circle cx="24" cy="24" r="18" stroke={color} strokeWidth="1.5" opacity="0.25" />
      {/* Inner orifice */}
      <circle cx="24" cy="24" r="7" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="1.2" />
      {/* 3 leaflet commissures — offset from aortic */}
      <line x1="24" y1="6"    x2="24" y2="24" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="24" y1="24"   x2="8.6" y2="33" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="24" y1="24"   x2="39.4" y2="33" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      {/* Leaflet boundaries */}
      <path d="M24 6  A18 18 0 0 1 39.4 33" stroke={color} strokeWidth="1.2" opacity="0.35" />
      <path d="M39.4 33 A18 18 0 0 1 8.6 33" stroke={color} strokeWidth="1.2" opacity="0.35" />
      <path d="M8.6 33  A18 18 0 0 1 24 6"  stroke={color} strokeWidth="1.2" opacity="0.35" />
      {/* Extra leaflet detail — small dots at commissure tips */}
      <circle cx="24"  cy="6"  r="1.8" fill={color} opacity="0.4" />
      <circle cx="8.6" cy="33" r="1.8" fill={color} opacity="0.4" />
      <circle cx="39.4" cy="33" r="1.8" fill={color} opacity="0.4" />
    </svg>
  );
}

export default function ValveIcon({ pathway, size = 48 }: ValveIconProps) {
  const color = PATHWAY_COLOR[pathway];
  if (pathway === 'aortic')    return <AorticValve    color={color} size={size} />;
  if (pathway === 'mitral')    return <MitralValve    color={color} size={size} />;
  if (pathway === 'tricuspid') return <TricuspidValve color={color} size={size} />;
  return null;
}
