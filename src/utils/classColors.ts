import type { ClassColorPalette } from '../types/species';

export const CLASS_PALETTES: Record<string, ClassColorPalette> = {
  Mammalia: {
    name: 'Mammalia',
    bg: 'bg-amber-50/95',
    bgTo: 'to-orange-50/90',
    border: 'border-amber-300',
    text: 'text-amber-950',
    subtext: 'text-amber-800',
    accent: '#D97706',
    ring: 'ring-amber-300',
    hexBg: '#FEF3C7',
    hexAccent: '#D97706',
    hexInk: '#78350F',
  },
  Aves: {
    name: 'Aves',
    bg: 'bg-sky-50/95',
    bgTo: 'to-blue-50/90',
    border: 'border-sky-300',
    text: 'text-sky-950',
    subtext: 'text-sky-800',
    accent: '#0284C7',
    ring: 'ring-sky-300',
    hexBg: '#E0F2FE',
    hexAccent: '#0284C7',
    hexInk: '#0C4A6E',
  },
  Reptilia: {
    name: 'Reptilia',
    bg: 'bg-emerald-50/95',
    bgTo: 'to-green-50/90',
    border: 'border-emerald-300',
    text: 'text-emerald-950',
    subtext: 'text-emerald-800',
    accent: '#15803D',
    ring: 'ring-emerald-300',
    hexBg: '#DCFCE7',
    hexAccent: '#15803D',
    hexInk: '#14532D',
  },
  Amphibia: {
    name: 'Amphibia',
    bg: 'bg-lime-50/95',
    bgTo: 'to-emerald-50/80',
    border: 'border-lime-300',
    text: 'text-lime-950',
    subtext: 'text-lime-800',
    accent: '#4D7C0F',
    ring: 'ring-lime-300',
    hexBg: '#ECFCCB',
    hexAccent: '#4D7C0F',
    hexInk: '#365314',
  },
  Actinopterygii: {
    name: 'Actinopterygii',
    bg: 'bg-cyan-50/95',
    bgTo: 'to-teal-50/90',
    border: 'border-cyan-300',
    text: 'text-cyan-950',
    subtext: 'text-cyan-800',
    accent: '#0E7490',
    ring: 'ring-cyan-300',
    hexBg: '#CFFAFE',
    hexAccent: '#0E7490',
    hexInk: '#164E63',
  },
  Chondrichthyes: {
    name: 'Chondrichthyes',
    bg: 'bg-indigo-50/95',
    bgTo: 'to-slate-100/90',
    border: 'border-indigo-300',
    text: 'text-indigo-950',
    subtext: 'text-indigo-800',
    accent: '#4338CA',
    ring: 'ring-indigo-300',
    hexBg: '#E0E7FF',
    hexAccent: '#4338CA',
    hexInk: '#312E81',
  },
  Cephalopoda: {
    name: 'Cephalopoda',
    bg: 'bg-purple-50/95',
    bgTo: 'to-fuchsia-50/85',
    border: 'border-purple-300',
    text: 'text-purple-950',
    subtext: 'text-purple-800',
    accent: '#7E22CE',
    ring: 'ring-purple-300',
    hexBg: '#F3E8FF',
    hexAccent: '#7E22CE',
    hexInk: '#581C87',
  },
  Insecta: {
    name: 'Insecta',
    bg: 'bg-yellow-50/95',
    bgTo: 'to-amber-50/85',
    border: 'border-yellow-300',
    text: 'text-yellow-950',
    subtext: 'text-yellow-800',
    accent: '#B45309',
    ring: 'ring-yellow-300',
    hexBg: '#FEF9C3',
    hexAccent: '#CA8A04',
    hexInk: '#713F12',
  },
  Scyphozoa: {
    name: 'Scyphozoa',
    bg: 'bg-rose-50/95',
    bgTo: 'to-pink-50/90',
    border: 'border-rose-300',
    text: 'text-rose-950',
    subtext: 'text-rose-800',
    accent: '#BE185D',
    ring: 'ring-rose-300',
    hexBg: '#FFE4E6',
    hexAccent: '#BE185D',
    hexInk: '#881337',
  },
  Hydrozoa: {
    name: 'Hydrozoa',
    bg: 'bg-pink-50/95',
    bgTo: 'to-rose-50/90',
    border: 'border-pink-300',
    text: 'text-pink-950',
    subtext: 'text-pink-800',
    accent: '#DB2777',
    ring: 'ring-pink-300',
    hexBg: '#FCE7F3',
    hexAccent: '#DB2777',
    hexInk: '#831843',
  },
  Eutardigrada: {
    name: 'Eutardigrada',
    bg: 'bg-fuchsia-50/95',
    bgTo: 'to-pink-50/85',
    border: 'border-fuchsia-300',
    text: 'text-fuchsia-950',
    subtext: 'text-fuchsia-800',
    accent: '#A21CAF',
    ring: 'ring-fuchsia-300',
    hexBg: '#FAE8FF',
    hexAccent: '#A21CAF',
    hexInk: '#701A75',
  },
  Demospongiae: {
    name: 'Demospongiae',
    bg: 'bg-orange-50/95',
    bgTo: 'to-yellow-50/85',
    border: 'border-orange-300',
    text: 'text-orange-950',
    subtext: 'text-orange-800',
    accent: '#C2410C',
    ring: 'ring-orange-300',
    hexBg: '#FFEDD5',
    hexAccent: '#C2410C',
    hexInk: '#7C2D12',
  },
  Asteroidea: {
    name: 'Asteroidea',
    bg: 'bg-red-50/95',
    bgTo: 'to-orange-50/85',
    border: 'border-red-300',
    text: 'text-red-950',
    subtext: 'text-red-800',
    accent: '#DC2626',
    ring: 'ring-red-300',
    hexBg: '#FEE2E2',
    hexAccent: '#DC2626',
    hexInk: '#7F1D1D',
  },
  Malacostraca: {
    name: 'Malacostraca',
    bg: 'bg-teal-50/95',
    bgTo: 'to-cyan-50/85',
    border: 'border-teal-300',
    text: 'text-teal-950',
    subtext: 'text-teal-800',
    accent: '#0F766E',
    ring: 'ring-teal-300',
    hexBg: '#CCFBF1',
    hexAccent: '#0F766E',
    hexInk: '#134E4A',
  },
};

export const NEUTRAL_PALETTE: ClassColorPalette = {
  name: 'Neutral',
  bg: 'bg-white',
  bgTo: 'to-slate-50/90',
  border: 'border-slate-300/90',
  text: 'text-slate-900',
  subtext: 'text-slate-600',
  accent: '#64748B',
  ring: 'ring-slate-300',
  hexBg: '#F1F5F9',
  hexAccent: '#64748B',
  hexInk: '#334155',
};

const FALLBACK_PALETTES: ClassColorPalette[] = [
  CLASS_PALETTES.Malacostraca,
  CLASS_PALETTES.Cephalopoda,
  CLASS_PALETTES.Aves,
  CLASS_PALETTES.Mammalia,
  CLASS_PALETTES.Reptilia,
  CLASS_PALETTES.Scyphozoa,
];

/**
 * Returns a consistent, distinct pastel color palette for any animal Class.
 * Unknown classes added to species.json deterministically hash to a soft palette.
 */
export function getClassPalette(className: string | null | undefined): ClassColorPalette {
  if (!className || className.trim() === '') {
    return NEUTRAL_PALETTE;
  }
  const normalized = className.trim();
  if (normalized === 'Unclassified') {
    return NEUTRAL_PALETTE;
  }
  if (CLASS_PALETTES[normalized]) {
    return CLASS_PALETTES[normalized];
  }
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
}
