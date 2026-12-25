import React from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  Flame,
  Globe,
  Grid3X3,
  Heart,
  Landmark,
  Leaf,
  Moon,
  Mountain,
  Shield,
  Sparkles,
  Star,
  Sun,
  Volume2,
  Waves,
  Hexagon,
  Orbit,
  GitBranch,
} from 'lucide-react';
import { SceneLayer, SceneMotif, VisualSceneSpec } from '../types/game';

interface WordArtworkCardProps {
  word: string;
  scene: VisualSceneSpec;
}

const MOTIF_ICON_MAP: Record<SceneMotif, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  sun: Sun,
  moon: Moon,
  waves: Waves,
  mountains: Mountain,
  leaves: Leaf,
  spark: Sparkles,
  compass: Compass,
  book: BookOpen,
  arch: Landmark,
  circles: Orbit,
  grid: Grid3X3,
  prism: Hexagon,
  heart: Heart,
  clock: Clock,
  star: Star,
  bridge: GitBranch,
  sound: Volume2,
  flame: Flame,
  globe: Globe,
  shield: Shield,
};

function renderLayer(layer: SceneLayer, index: number) {
  const transform = layer.rotation ? `rotate(${layer.rotation} ${layer.x} ${layer.y})` : undefined;
  switch (layer.shape) {
    case 'circle':
      return (
        <circle
          key={index}
          cx={layer.x}
          cy={layer.y}
          r={layer.size / 2}
          fill={layer.color}
          opacity={layer.opacity}
        />
      );
    case 'ring':
      return (
        <circle
          key={index}
          cx={layer.x}
          cy={layer.y}
          r={layer.size / 2}
          fill="none"
          stroke={layer.color}
          strokeWidth={Math.max(2, layer.size * 0.08)}
          opacity={layer.opacity}
        />
      );
    case 'rect':
      return (
        <rect
          key={index}
          x={layer.x - layer.size / 2}
          y={layer.y - layer.size * 0.35}
          width={layer.size}
          height={layer.size * 0.7}
          rx={10}
          fill={layer.color}
          opacity={layer.opacity}
          transform={transform}
        />
      );
    case 'diamond':
      return (
        <polygon
          key={index}
          points={`${layer.x},${layer.y - layer.size / 2} ${layer.x + layer.size / 2},${layer.y} ${layer.x},${layer.y + layer.size / 2} ${layer.x - layer.size / 2},${layer.y}`}
          fill={layer.color}
          opacity={layer.opacity}
          transform={transform}
        />
      );
    case 'triangle':
      return (
        <polygon
          key={index}
          points={`${layer.x},${layer.y - layer.size / 2} ${layer.x + layer.size / 2},${layer.y + layer.size / 2} ${layer.x - layer.size / 2},${layer.y + layer.size / 2}`}
          fill={layer.color}
          opacity={layer.opacity}
          transform={transform}
        />
      );
    case 'arc':
      return (
        <path
          key={index}
          d={`M ${layer.x - layer.size / 2} ${layer.y + layer.size / 4} A ${layer.size / 2} ${layer.size / 2} 0 0 1 ${layer.x + layer.size / 2} ${layer.y + layer.size / 4}`}
          fill="none"
          stroke={layer.color}
          strokeWidth={Math.max(3, layer.size * 0.09)}
          strokeLinecap="round"
          opacity={layer.opacity}
          transform={transform}
        />
      );
    case 'line':
      return (
        <line
          key={index}
          x1={layer.x - layer.size * 0.65}
          y1={layer.y}
          x2={layer.x + layer.size * 0.65}
          y2={layer.y}
          stroke={layer.color}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={layer.opacity}
          transform={transform}
        />
      );
    default:
      return null;
  }
}

export const WordArtworkCard: React.FC<WordArtworkCardProps> = ({ word, scene }) => {
  const [bgStart, bgEnd, accent, ink] = scene.palette;
  const MotifIcon = MOTIF_ICON_MAP[scene.motif] ?? Compass;
  const safeId = `gwc-grad-${word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`;

  return (
    <figure className="w-full overflow-hidden rounded-xl border border-[#DCE2EA] bg-white">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <svg
          viewBox="0 0 400 260"
          className="h-full w-full block"
          role="img"
          aria-label={`Illustration representing ${word}: ${scene.captionEn}`}
        >
          <defs>
            <linearGradient id={safeId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={bgStart} />
              <stop offset="100%" stopColor={bgEnd} />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="400" height="260" fill={`url(#${safeId})`} />

          {/* Subtle archival grid overlay inside artwork */}
          <path
            d="M 0 65 H 400 M 0 130 H 400 M 0 195 H 400 M 100 0 V 260 M 200 0 V 260 M 300 0 V 260"
            stroke="#FFFFFF"
            strokeOpacity="0.08"
            strokeWidth="1"
          />

          {/* Gemini-composed geometric layers */}
          {scene.layers.map((layer, index) => renderLayer(layer, index))}

          {/* Grounding focal frame */}
          <circle cx="200" cy="122" r="56" fill="#FFFFFF" fillOpacity="0.14" />
          <circle cx="200" cy="122" r="44" fill="#FFFFFF" fillOpacity="0.92" />
        </svg>

        {/* Central focal vector icon */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ paddingBottom: '6%' }}
        >
          <div style={{ color: accent }}>
            <MotifIcon className="h-11 w-11" strokeWidth={1.75} />
          </div>
        </div>

        {/* Contrast scrim for legible bottom artwork caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pb-3 pt-8 text-white">
          <p className="font-display text-sm font-semibold tracking-wide text-white/95">
            {scene.moodTitle}
          </p>
          <p className="mt-0.5 text-xs text-white/85 leading-snug">
            {scene.captionEn}
          </p>
        </div>

        {/* Quiet corner initial mark */}
        <div
          className="pointer-events-none absolute left-3.5 top-3 text-xs font-mono-num font-semibold tracking-widest uppercase"
          style={{ color: ink, opacity: 0.78 }}
        >
          {word.toUpperCase()}
        </div>
      </div>

      {scene.captionTh && (
        <figcaption className="border-t border-[#DCE2EA] bg-[#F8FAFC] px-4 py-2.5 text-xs text-[#475569]">
          {scene.captionTh}
        </figcaption>
      )}
    </figure>
  );
};
