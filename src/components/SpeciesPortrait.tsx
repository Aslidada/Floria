import { useEffect, useState } from 'react';
import type { SpeciesRecord } from '../types/species';
import { getClassPalette } from '../utils/classColors';

interface SpeciesPortraitProps {
  species: SpeciesRecord;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

type Archetype =
  | 'bear-panda'
  | 'red-panda'
  | 'big-cat'
  | 'fox-wolf'
  | 'otter'
  | 'primate'
  | 'whale'
  | 'dolphin'
  | 'giraffe'
  | 'hippo'
  | 'elephant'
  | 'marsupial'
  | 'platypus'
  | 'bat'
  | 'rodent'
  | 'sloth'
  | 'hedgehog'
  | 'penguin'
  | 'owl'
  | 'flamingo'
  | 'parrot'
  | 'raptor'
  | 'hummingbird'
  | 'toucan'
  | 'peafowl'
  | 'songbird'
  | 'puffin'
  | 'turtle'
  | 'chameleon'
  | 'lizard'
  | 'snake'
  | 'croc'
  | 'frog'
  | 'axolotl'
  | 'salamander'
  | 'clownfish'
  | 'fish'
  | 'seahorse'
  | 'pufferfish'
  | 'eel'
  | 'shark'
  | 'ray'
  | 'octopus'
  | 'squid'
  | 'nautilus'
  | 'butterfly'
  | 'ladybug'
  | 'beetle'
  | 'bee'
  | 'ant'
  | 'dragonfly'
  | 'mantis'
  | 'tardigrade'
  | 'sponge'
  | 'jellyfish'
  | 'seastar'
  | 'shrimp'
  | 'crab'
  | 'spider'
  | 'snail'
  | 'clam'
  | 'coral'
  | 'urchin'
  | 'worm'
  | 'seal'
  | 'hoofed';

export function pickSpeciesArchetype(species: SpeciesRecord): {
  type: Archetype;
  primary: string;
  secondary: string;
  accent: string;
} {
  const id = species.id.toLowerCase();
  const cls = (species.class || '').toLowerCase();
  const order = (species.order || '').toLowerCase();
  const family = (species.family || '').toLowerCase();

  // Class Mammalia
  if (cls === 'mammalia') {
    if (id.includes('red-panda')) return { type: 'red-panda', primary: '#C84B24', secondary: '#FFF7ED', accent: '#3B2314' };
    if (id.includes('giant-panda')) return { type: 'bear-panda', primary: '#F8FAFC', secondary: '#1E293B', accent: '#0F172A' };
    if (id.includes('polar-bear')) return { type: 'bear-panda', primary: '#F1F5F9', secondary: '#CBD5E1', accent: '#334155' };
    if (id.includes('sun-bear')) return { type: 'bear-panda', primary: '#27272A', secondary: '#FBBF24', accent: '#09090B' };
    if (id.includes('bear')) return { type: 'bear-panda', primary: '#8B5A3C', secondary: '#C49A7C', accent: '#4A2E1E' };
    if (id.includes('otter')) return { type: 'otter', primary: '#7C543B', secondary: '#DEC3A8', accent: '#3E2723' };
    if (id.includes('badger') || id.includes('wolverine') || id.includes('raccoon')) return { type: 'otter', primary: '#475569', secondary: '#E2E8F0', accent: '#0F172A' };
    if (id.includes('seal') || id.includes('walrus') || id.includes('sea-lion') || id.includes('manatee')) {
      return {
        type: 'seal',
        primary: id.includes('walrus') ? '#9A6B52' : id.includes('manatee') ? '#64748B' : '#78909C',
        secondary: '#E2E8F0',
        accent: '#1E293B',
      };
    }
    if (id.includes('tiger')) return { type: 'big-cat', primary: '#EA7A24', secondary: '#FFF3E0', accent: '#261C15' };
    if (id.includes('lion')) return { type: 'big-cat', primary: '#D99B26', secondary: '#FEF3C7', accent: '#78350F' };
    if (id.includes('cheetah') || id.includes('jaguar')) return { type: 'big-cat', primary: '#EAB308', secondary: '#FEF9C3', accent: '#422006' };
    if (id.includes('caracal')) return { type: 'big-cat', primary: '#C27849', secondary: '#FFEDD5', accent: '#1E293B' };
    if (id.includes('leopard') || family === 'felidae') return { type: 'big-cat', primary: '#CBD5E1', secondary: '#F8FAFC', accent: '#475569' };
    if (id.includes('arctic-fox')) return { type: 'fox-wolf', primary: '#F1F5F9', secondary: '#E2E8F0', accent: '#334155' };
    if (id.includes('fennec-fox')) return { type: 'fox-wolf', primary: '#E7C28D', secondary: '#FFFBEB', accent: '#78350F' };
    if (id.includes('red-fox')) return { type: 'fox-wolf', primary: '#D95D24', secondary: '#FFF7ED', accent: '#292524' };
    if (id.includes('wild-dog') || id.includes('hyena') || id.includes('meerkat')) return { type: 'fox-wolf', primary: '#B4834C', secondary: '#FEF3C7', accent: '#292524' };
    if (id.includes('wolf') || family === 'canidae') return { type: 'fox-wolf', primary: '#788496', secondary: '#E2E8F0', accent: '#334155' };
    if (id.includes('lemur') || id.includes('aye-aye')) return { type: 'primate', primary: '#94A3B8', secondary: '#F8FAFC', accent: '#1E293B' };
    if (id.includes('orangutan') || id.includes('tamarin')) return { type: 'primate', primary: '#D97706', secondary: '#FEF3C7', accent: '#78350F' };
    if (id.includes('macaque')) return { type: 'primate', primary: '#9A8478', secondary: '#FCA5A5', accent: '#3B2314' };
    if (id.includes('gorilla') || id.includes('chimpanzee') || order === 'primates') return { type: 'primate', primary: '#475569', secondary: '#94A3B8', accent: '#1E293B' };
    if (id.includes('orca')) return { type: 'whale', primary: '#0F172A', secondary: '#F8FAFC', accent: '#334155' };
    if (id.includes('beluga')) return { type: 'whale', primary: '#E2E8F0', secondary: '#FFFFFF', accent: '#334155' };
    if (id.includes('narwhal')) return { type: 'whale', primary: '#64748B', secondary: '#E2E8F0', accent: '#D97706' };
    if (id.includes('whale')) return { type: 'whale', primary: '#2B6CB0', secondary: '#BEE3F8', accent: '#1A365D' };
    if (id.includes('dolphin')) return { type: 'dolphin', primary: '#608BB8', secondary: '#E2EFFA', accent: '#2C4A6E' };
    if (id.includes('giraffe')) return { type: 'giraffe', primary: '#E8A838', secondary: '#9A4E1C', accent: '#FDF3D0' };
    if (id.includes('zebra')) return { type: 'hoofed', primary: '#F8FAFC', secondary: '#1E293B', accent: '#475569' };
    if (id.includes('okapi')) return { type: 'hoofed', primary: '#6B3A2A', secondary: '#F8FAFC', accent: '#292524' };
    if (id.includes('rhinoceros') || id.includes('bison')) return { type: 'hoofed', primary: '#64748B', secondary: '#CBD5E1', accent: '#334155' };
    if (id.includes('tapir')) return { type: 'hoofed', primary: '#1E293B', secondary: '#F1F5F9', accent: '#0F172A' };
    if (id.includes('moose') || id.includes('reindeer') || id.includes('camel')) return { type: 'hoofed', primary: '#A16236', secondary: '#E7C8A2', accent: '#4A2B15' };
    if (id.includes('hippo')) return { type: 'hippo', primary: '#8C7A8E', secondary: '#D5C3D4', accent: '#4B3E4E' };
    if (id.includes('elephant')) return { type: 'elephant', primary: '#8A94A3', secondary: '#CBD5E1', accent: '#F8FAFC' };
    if (id.includes('koala') || id.includes('wombat') || id.includes('sugar-glider')) return { type: 'marsupial', primary: '#94A3B8', secondary: '#F1F5F9', accent: '#334155' };
    if (id.includes('kangaroo') || id.includes('quokka') || order === 'diprotodontia') return { type: 'marsupial', primary: '#C56B3D', secondary: '#F5D4B8', accent: '#6B3418' };
    if (id.includes('platypus')) return { type: 'platypus', primary: '#7A5438', secondary: '#52606D', accent: '#3E2A1C' };
    if (id.includes('echidna') || id.includes('hedgehog') || id.includes('armadillo') || id.includes('pangolin')) return { type: 'hedgehog', primary: '#7D6352', secondary: '#EAD7C3', accent: '#3E2E23' };
    if (id.includes('flying-fox') || order === 'chiroptera') return { type: 'bat', primary: '#52433B', secondary: '#EAB308', accent: '#29201B' };
    if (id.includes('capybara') || id.includes('beaver') || id.includes('hyrax') || order === 'rodentia') return { type: 'rodent', primary: '#9E6E46', secondary: '#D9B38C', accent: '#52341D' };
    if (id.includes('sloth') || id.includes('anteater')) return { type: 'sloth', primary: '#8B7B6B', secondary: '#E7DDD2', accent: '#4A3F35' };
    return { type: 'fox-wolf', primary: '#8B6F4E', secondary: '#FEF3C7', accent: '#451A03' };
  }

  // Class Aves
  if (cls === 'aves') {
    if (id.includes('little-blue-penguin')) return { type: 'penguin', primary: '#3B6E9C', secondary: '#F8FAFC', accent: '#F59E0B' };
    if (id.includes('penguin')) return { type: 'penguin', primary: '#1E293B', secondary: '#F8FAFC', accent: '#F59E0B' };
    if (id.includes('snowy-owl')) return { type: 'owl', primary: '#F8FAFC', secondary: '#CBD5E1', accent: '#EAB308' };
    if (id.includes('owl')) return { type: 'owl', primary: '#B68557', secondary: '#FFFBF2', accent: '#D97706' };
    if (id.includes('flamingo') || id.includes('spoonbill') || id.includes('scarlet-ibis')) {
      return {
        type: 'flamingo',
        primary: id.includes('scarlet') ? '#EF4444' : '#F472B6',
        secondary: '#FBCFE8',
        accent: '#1E293B',
      };
    }
    if (id.includes('heron') || id.includes('crane') || id.includes('shoebill') || id.includes('ostrich') || id.includes('emu') || id.includes('cassowary') || id.includes('secretarybird')) {
      return {
        type: 'flamingo',
        primary: id.includes('cassowary') ? '#1E293B' : '#64748B',
        secondary: id.includes('cassowary') ? '#0284C7' : '#CBD5E1',
        accent: '#F59E0B',
      };
    }
    if (id.includes('kakapo') || id.includes('kea')) return { type: 'parrot', primary: '#65A30D', secondary: '#BEF264', accent: '#3F6212' };
    if (id.includes('cockatoo')) return { type: 'parrot', primary: '#F8FAFC', secondary: '#FACC15', accent: '#334155' };
    if (id.includes('macaw') || order === 'psittaciformes') return { type: 'parrot', primary: '#DC2626', secondary: '#FACC15', accent: '#2563EB' };
    if (id.includes('eagle') || id.includes('falcon') || id.includes('osprey') || id.includes('condor')) return { type: 'raptor', primary: '#6B4E37', secondary: '#F8FAFC', accent: '#EAB308' };
    if (id.includes('hummingbird') || id.includes('quetzal')) return { type: 'hummingbird', primary: '#10B981', secondary: '#E11D48', accent: '#047857' };
    if (id.includes('toucan') || id.includes('hornbill') || id.includes('pelican')) return { type: 'toucan', primary: '#1E293B', secondary: '#F97316', accent: '#FACC15' };
    if (id.includes('peafowl') || id.includes('lyrebird') || id.includes('bird-of-paradise')) return { type: 'peafowl', primary: '#0284C7', secondary: '#10B981', accent: '#F59E0B' };
    if (id.includes('puffin') || id.includes('albatross') || id.includes('swan')) return { type: 'puffin', primary: id.includes('swan') ? '#E2E8F0' : '#1E293B', secondary: '#F8FAFC', accent: '#F97316' };
    if (id.includes('cardinal')) return { type: 'songbird', primary: '#DC2626', secondary: '#EF4444', accent: '#0F172A' };
    if (id.includes('blue-jay') || id.includes('kingfisher') || id.includes('bowerbird')) return { type: 'songbird', primary: '#0284C7', secondary: '#F97316', accent: '#0C4A6E' };
    if (id.includes('mandarin-duck')) return { type: 'songbird', primary: '#EA580C', secondary: '#0F766E', accent: '#FACC15' };
    if (id.includes('raven')) return { type: 'songbird', primary: '#1E293B', secondary: '#475569', accent: '#0F172A' };
    return { type: 'songbird', primary: '#8D6E63', secondary: '#EA580C', accent: '#4E342E' };
  }

  // Class Reptilia
  if (cls === 'reptilia') {
    if (id.includes('turtle') || id.includes('tortoise')) return { type: 'turtle', primary: '#2F855A', secondary: '#9AE6B4', accent: '#22543D' };
    if (id.includes('chameleon')) return { type: 'chameleon', primary: '#16A34A', secondary: '#86EFAC', accent: '#FACC15' };
    if (id.includes('cobra') || id.includes('python') || id.includes('hognose')) return { type: 'snake', primary: '#8B6F47', secondary: '#E7D5B8', accent: '#3F2E1A' };
    if (id.includes('corn-snake')) return { type: 'snake', primary: '#EA580C', secondary: '#FEF08A', accent: '#7C2D12' };
    if (id.includes('boa') || id.includes('anaconda') || id.includes('snake')) return { type: 'snake', primary: '#15803D', secondary: '#F8FAFC', accent: '#052E16' };
    if (id.includes('gecko')) return { type: 'lizard', primary: '#F59E0B', secondary: '#FEF08A', accent: '#451A03' };
    if (id.includes('thorny-devil') || id.includes('bearded-dragon') || id.includes('horned-lizard') || id.includes('gila')) return { type: 'lizard', primary: '#C26A38', secondary: '#F3C69F', accent: '#7C2D12' };
    if (id.includes('alligator') || id.includes('crocodile') || id.includes('gharial') || id.includes('caiman')) return { type: 'croc', primary: '#3F6E4C', secondary: '#A3C9A8', accent: '#1F3A26' };
    return { type: 'lizard', primary: '#4D7C56', secondary: '#BBF7D0', accent: '#1E3A23' };
  }

  // Class Amphibia
  if (cls === 'amphibia') {
    if (id.includes('strawberry-poison')) return { type: 'frog', primary: '#EF4444', secondary: '#2563EB', accent: '#0F172A' };
    if (id.includes('golden-poison')) return { type: 'frog', primary: '#FACC15', secondary: '#FEF08A', accent: '#0F172A' };
    if (id.includes('dart-frog')) return { type: 'frog', primary: '#2563EB', secondary: '#93C5FD', accent: '#0F172A' };
    if (id.includes('glass-frog')) return { type: 'frog', primary: '#84CC16', secondary: '#ECFCCB', accent: '#365314' };
    if (id.includes('bullfrog') || id.includes('toad') || id.includes('rain-frog') || id.includes('wood-frog')) return { type: 'frog', primary: '#7A8B57', secondary: '#D9E5B8', accent: '#364A29' };
    if (id.includes('frog') || id.includes('peeper')) return { type: 'frog', primary: '#22C55E', secondary: '#FB923C', accent: '#DC2626' };
    if (id.includes('axolotl')) return { type: 'axolotl', primary: '#FBCFE8', secondary: '#EC4899', accent: '#831843' };
    if (id.includes('newt')) return { type: 'salamander', primary: '#EA580C', secondary: '#FACC15', accent: '#7C2D12' };
    return { type: 'salamander', primary: '#1E293B', secondary: '#FACC15', accent: '#475569' };
  }

  // Class Actinopterygii (Ray-finned fish)
  if (cls === 'actinopterygii') {
    if (id.includes('clownfish') || id.includes('lionfish') || id.includes('koi')) return { type: 'clownfish', primary: '#F97316', secondary: '#FFFFFF', accent: '#1E293B' };
    if (id.includes('blue-tang') || id.includes('mandarinfish')) return { type: 'fish', primary: '#1D4ED8', secondary: '#FACC15', accent: '#0F172A' };
    if (id.includes('yellow-tang') || id.includes('boxfish') || id.includes('moorish-idol')) return { type: 'fish', primary: '#EAB308', secondary: '#1E293B', accent: '#FFFFFF' };
    if (id.includes('fighting-fish') || id.includes('piranha')) return { type: 'fish', primary: '#DC2626', secondary: '#2563EB', accent: '#991B1B' };
    if (id.includes('seadragon') || id.includes('seahorse')) return { type: 'seahorse', primary: '#D97706', secondary: '#FDE68A', accent: '#78350F' };
    if (id.includes('salmon')) return { type: 'fish', primary: '#DC2626', secondary: '#64748B', accent: '#15803D' };
    if (id.includes('pufferfish') || id.includes('sunfish')) return { type: 'pufferfish', primary: '#D9A760', secondary: '#FEF3C7', accent: '#785124' };
    if (id.includes('eel') || id.includes('oarfish')) return { type: 'eel', primary: id.includes('oarfish') ? '#CBD5E1' : '#65A30D', secondary: '#EF4444', accent: '#365314' };
    if (id.includes('anglerfish')) return { type: 'pufferfish', primary: '#334155', secondary: '#FDE047', accent: '#0F172A' };
    return { type: 'fish', primary: '#0891B2', secondary: '#A5F3FC', accent: '#155E75' };
  }

  // Class Chondrichthyes (Sharks & Rays)
  if (cls === 'chondrichthyes') {
    if (id.includes('whale-shark') || id.includes('zebra-shark')) return { type: 'shark', primary: '#3B6488', secondary: '#E2E8F0', accent: '#1E3A5F' };
    if (id.includes('shark') || id.includes('wobbegong') || id.includes('sawfish')) return { type: 'shark', primary: '#64748B', secondary: '#F1F5F9', accent: '#334155' };
    return { type: 'ray', primary: '#435579', secondary: '#38BDF8', accent: '#1E293B' };
  }

  // Mollusks
  if (cls === 'cephalopoda') {
    if (id.includes('blue-ringed')) return { type: 'octopus', primary: '#EAB308', secondary: '#2563EB', accent: '#713F12' };
    if (id.includes('octopus')) return { type: 'octopus', primary: '#D95D4E', secondary: '#FBCFE8', accent: '#7F1D1D' };
    if (id.includes('cuttlefish') || id.includes('squid')) return { type: 'squid', primary: '#9333EA', secondary: '#E9D5FF', accent: '#581C87' };
    return { type: 'nautilus', primary: '#D97706', secondary: '#FEF3C7', accent: '#92400E' };
  }
  if (cls === 'gastropoda') {
    if (id.includes('leaf-sheep')) return { type: 'snail', primary: '#22C55E', secondary: '#F8FAFC', accent: '#15803D' };
    if (id.includes('blue-dragon')) return { type: 'snail', primary: '#2563EB', secondary: '#BAE6FD', accent: '#1E3A8A' };
    if (id.includes('spanish-dancer')) return { type: 'snail', primary: '#E11D48', secondary: '#FECDD3', accent: '#881337' };
    if (id.includes('banana-slug')) return { type: 'snail', primary: '#EAB308', secondary: '#FEF08A', accent: '#713F12' };
    return { type: 'snail', primary: '#059669', secondary: '#FDE68A', accent: '#064E3B' };
  }
  if (cls === 'bivalvia') return { type: 'clam', primary: '#2563EB', secondary: '#93C5FD', accent: '#1E3A8A' };

  // Arthropods
  if (cls === 'malacostraca') {
    if (id.includes('crab') || id.includes('lobster')) {
      return {
        type: 'crab',
        primary: id.includes('yeti') ? '#F1F5F9' : id.includes('coconut') ? '#1D4ED8' : '#DC2626',
        secondary: '#FDBA74',
        accent: '#7F1D1D',
      };
    }
    return { type: 'shrimp', primary: '#0D9488', secondary: '#F97316', accent: '#1D4ED8' };
  }
  if (cls === 'arachnida') {
    if (id.includes('peacock-jumping')) return { type: 'spider', primary: '#2563EB', secondary: '#EF4444', accent: '#FACC15' };
    if (id.includes('tarantula')) return { type: 'spider', primary: '#292524', secondary: '#F97316', accent: '#0F172A' };
    if (id.includes('velvet-mite')) return { type: 'spider', primary: '#DC2626', secondary: '#FCA5A5', accent: '#7F1D1D' };
    return { type: 'spider', primary: '#6D28D9', secondary: '#DDD6FE', accent: '#3B0764' };
  }
  if (cls === 'insecta') {
    if (id.includes('blue-morpho')) return { type: 'butterfly', primary: '#2563EB', secondary: '#1E293B', accent: '#93C5FD' };
    if (id.includes('luna-moth')) return { type: 'butterfly', primary: '#86EFAC', secondary: '#FEF08A', accent: '#15803D' };
    if (id.includes('butterfly') || id.includes('moth')) return { type: 'butterfly', primary: '#F97316', secondary: '#1E293B', accent: '#FFFFFF' };
    if (id.includes('ladybug')) return { type: 'ladybug', primary: '#DC2626', secondary: '#1E293B', accent: '#FFFFFF' };
    if (id.includes('firefly')) return { type: 'beetle', primary: '#334155', secondary: '#FACC15', accent: '#FEF08A' };
    if (id.includes('jewel-scarab')) return { type: 'beetle', primary: '#10B981', secondary: '#FACC15', accent: '#065F46' };
    if (id.includes('beetle')) return { type: 'beetle', primary: '#848C33', secondary: '#292524', accent: '#44403C' };
    if (id.includes('bee')) return { type: 'bee', primary: '#FACC15', secondary: '#1E293B', accent: '#E0F2FE' };
    if (/(?:^|-)ant(?:$|-)/.test(id)) return { type: 'ant', primary: '#9A3412', secondary: '#22C55E', accent: '#431407' };
    if (id.includes('dragonfly') || id.includes('cicada') || id.includes('water-strider')) return { type: 'dragonfly', primary: '#0284C7', secondary: '#BAE6FD', accent: '#0C4A6E' };
    if (id.includes('leaf-insect') || id.includes('walking-stick') || id.includes('katydid')) return { type: 'mantis', primary: '#16A34A', secondary: '#BBF7D0', accent: '#14532D' };
    return { type: 'mantis', primary: '#F472B6', secondary: '#FCE7F3', accent: '#831843' };
  }

  // Other Invertebrates
  if (cls === 'eutardigrada') return { type: 'tardigrade', primary: '#C084FC', secondary: '#F3E8FF', accent: '#6B21A8' };
  if (cls === 'demospongiae') return { type: 'sponge', primary: '#EAB308', secondary: '#FEF08A', accent: '#A16207' };
  if (cls === 'anthozoa') {
    return {
      type: 'coral',
      primary: id.includes('green-anemone') ? '#10B981' : id.includes('sea-pen') ? '#F97316' : '#E11D48',
      secondary: '#FFE4E6',
      accent: '#881337',
    };
  }
  if (cls === 'scyphozoa' || cls === 'hydrozoa') return { type: 'jellyfish', primary: '#F472B6', secondary: '#FCE7F3', accent: '#BE185D' };
  if (cls === 'echinoidea') {
    return {
      type: 'urchin',
      primary: id.includes('sand-dollar') ? '#D6D3D1' : '#7C3AED',
      secondary: '#DDD6FE',
      accent: '#4C1D95',
    };
  }
  if (cls === 'asteroidea') return { type: 'seastar', primary: '#EA580C', secondary: '#FDBA74', accent: '#9A3412' };
  if (cls === 'polychaeta') return { type: 'worm', primary: '#EA580C', secondary: '#0284C7', accent: '#FACC15' };
  if (cls === 'clitellata') return { type: 'worm', primary: '#B45309', secondary: '#FDBA74', accent: '#78350F' };

  return { type: 'fox-wolf', primary: '#0F766E', secondary: '#CCFBF1', accent: '#134E4A' };
}

function renderCreatureSvg(species: SpeciesRecord) {
  const { type, primary, secondary, accent } = pickSpeciesArchetype(species);

  switch (type) {
    case 'red-panda':
      return (
        <>
          <circle cx="24" cy="24" r="9" fill={primary} />
          <circle cx="56" cy="24" r="9" fill={primary} />
          <circle cx="24" cy="24" r="5" fill={secondary} />
          <circle cx="56" cy="24" r="5" fill={secondary} />
          <ellipse cx="40" cy="44" rx="22" ry="19" fill={primary} />
          <ellipse cx="40" cy="51" rx="13" ry="10" fill={secondary} />
          <path d="M26 39c3-4 8-4 10 0" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M44 39c2-4 7-4 10 0" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="31" cy="43" r="3" fill={accent} />
          <circle cx="49" cy="43" r="3" fill={accent} />
          <ellipse cx="40" cy="49" rx="4" ry="3" fill={accent} />
        </>
      );
    case 'bear-panda':
      return (
        <>
          <circle cx="23" cy="24" r="8.5" fill={secondary} />
          <circle cx="57" cy="24" r="8.5" fill={secondary} />
          <circle cx="40" cy="44" r="21" fill={primary} />
          <ellipse cx="31" cy="42" rx="6.5" ry="7.5" transform="rotate(-14 31 42)" fill={secondary} />
          <ellipse cx="49" cy="42" rx="6.5" ry="7.5" transform="rotate(14 49 42)" fill={secondary} />
          <circle cx="31.5" cy="41.5" r="2.3" fill="#FFF" />
          <circle cx="48.5" cy="41.5" r="2.3" fill="#FFF" />
          <circle cx="32" cy="41.5" r="1.2" fill="#0F172A" />
          <circle cx="48" cy="41.5" r="1.2" fill="#0F172A" />
          <ellipse cx="40" cy="50" rx="4.5" ry="3" fill={accent} />
        </>
      );
    case 'big-cat':
      return (
        <>
          <circle cx="23" cy="25" r="7.5" fill={primary} />
          <circle cx="57" cy="25" r="7.5" fill={primary} />
          <circle cx="40" cy="44" r="21" fill={primary} />
          <path d="M22 36l6 2M20 43l7 1M58 36l-6 2M60 43l-7 1M40 24v6" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="40" cy="52" rx="11" ry="8" fill={secondary} />
          <circle cx="31" cy="41" r="2.8" fill={accent} />
          <circle cx="49" cy="41" r="2.8" fill={accent} />
          <polygon points="36,48 44,48 40,53" fill={accent} />
        </>
      );
    case 'fox-wolf':
      return (
        <>
          <polygon points="20,40 24,14 37,30" fill={primary} />
          <polygon points="60,40 56,14 43,30" fill={primary} />
          <polygon points="24,35 26,20 34,30" fill={secondary} />
          <polygon points="56,35 54,20 46,30" fill={secondary} />
          <path d="M18 42c0-11 10-18 22-18s22 7 22 18c0 12-13 22-22 22S18 54 18 42z" fill={primary} />
          <path d="M20 46c5 0 11 4 20 18 9-14 15-18 20-18-3 11-12 18-20 18s-17-7-20-18z" fill={secondary} />
          <circle cx="31" cy="42" r="2.8" fill={accent} />
          <circle cx="49" cy="42" r="2.8" fill={accent} />
          <circle cx="40" cy="54" r="3.5" fill={accent} />
        </>
      );
    case 'otter':
      return (
        <>
          <circle cx="22" cy="34" r="5.5" fill={primary} />
          <circle cx="58" cy="34" r="5.5" fill={primary} />
          <ellipse cx="40" cy="44" rx="22" ry="18" fill={primary} />
          <ellipse cx="40" cy="49" rx="15" ry="11" fill={secondary} />
          <circle cx="31" cy="40" r="2.8" fill={accent} />
          <circle cx="49" cy="40" r="2.8" fill={accent} />
          <ellipse cx="40" cy="47" rx="5" ry="3.5" fill={accent} />
          <path d="M22 50h8M22 54h7M58 50h-8M58 54h-7" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'primate':
      return (
        <>
          <circle cx="19" cy="42" r="7" fill={secondary} />
          <circle cx="61" cy="42" r="7" fill={secondary} />
          <circle cx="40" cy="42" r="20" fill={primary} />
          <ellipse cx="40" cy="46" rx="15" ry="14" fill={secondary} />
          <circle cx="33" cy="40" r="3" fill={accent} />
          <circle cx="47" cy="40" r="3" fill={accent} />
          <path d="M35 51c2.5 2.5 7.5 2.5 10 0" stroke={accent} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      );
    case 'whale':
      return (
        <>
          <path d="M37 22c0-7-5-10-9-9M41 22c0-7 5-10 9-9" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M14 48c0-14 11-22 28-22 14 0 22 8 24 18 4-5 7-9 10-8-1 6-3 10-7 13 3 3 5 6 5 9-6-1-10-4-12-7-6 5-14 7-24 7-15 0-24-3-24-10z" fill={primary} />
          <path d="M16 50c8 2 22 2 34-1-4 5-12 7-22 7-7 0-11-2-12-6z" fill={secondary} />
          <circle cx="26" cy="43" r="2.6" fill="#FFFFFF" />
          <circle cx="26.5" cy="43" r="1.3" fill={accent} />
        </>
      );
    case 'dolphin':
      return (
        <>
          <path d="M14 47c4-15 19-24 34-21 10 2 17 10 20 19-6 2-11 2-15 1-8 7-20 9-33 6-4-1-7-2-6-5z" fill={primary} />
          <path d="M34 25c2-6 7-10 10-9-2 5-1 8 1 10z" fill={primary} />
          <path d="M22 50c10 2 20 0 28-5-7 7-17 9-28 5z" fill={secondary} />
          <circle cx="26" cy="41" r="2.3" fill="#0F172A" />
        </>
      );
    case 'giraffe':
      return (
        <>
          <line x1="33" y1="22" x2="31" y2="12" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
          <line x1="47" y1="22" x2="49" y2="12" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
          <circle cx="31" cy="12" r="3" fill={secondary} />
          <circle cx="49" cy="12" r="3" fill={secondary} />
          <ellipse cx="22" cy="27" rx="8" ry="4" transform="rotate(-18 22 27)" fill={primary} />
          <ellipse cx="58" cy="27" rx="8" ry="4" transform="rotate(18 58 27)" fill={primary} />
          <path d="M29 24h22l4 24c0 9-7 16-15 16s-15-7-15-16z" fill={primary} />
          <circle cx="34" cy="30" r="3.5" fill={secondary} />
          <circle cx="47" cy="35" r="3" fill={secondary} />
          <ellipse cx="40" cy="54" rx="12" ry="9" fill={accent} />
          <circle cx="32" cy="41" r="2.8" fill="#1E293B" />
          <circle cx="48" cy="41" r="2.8" fill="#1E293B" />
          <circle cx="36" cy="53" r="1.8" fill={secondary} />
          <circle cx="44" cy="53" r="1.8" fill={secondary} />
        </>
      );
    case 'hippo':
      return (
        <>
          <circle cx="25" cy="25" r="5" fill={primary} />
          <circle cx="55" cy="25" r="5" fill={primary} />
          <ellipse cx="40" cy="38" rx="19" ry="15" fill={primary} />
          <ellipse cx="40" cy="52" rx="22" ry="13" fill={secondary} />
          <circle cx="31" cy="34" r="2.6" fill={accent} />
          <circle cx="49" cy="34" r="2.6" fill={accent} />
          <ellipse cx="32" cy="50" rx="3" ry="2.2" fill={accent} />
          <ellipse cx="48" cy="50" rx="3" ry="2.2" fill={accent} />
        </>
      );
    case 'elephant':
      return (
        <>
          <ellipse cx="18" cy="40" rx="13" ry="17" fill={secondary} />
          <ellipse cx="62" cy="40" rx="13" ry="17" fill={secondary} />
          <circle cx="40" cy="40" r="18" fill={primary} />
          <path d="M35 45c0 12 2 20 8 20 3 0 5-2 5-5" stroke={primary} strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M29 48c-1 5 2 8 5 9M51 48c1 5-2 8-5 9" stroke={accent} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="36" r="2.6" fill="#1E293B" />
          <circle cx="48" cy="36" r="2.6" fill="#1E293B" />
        </>
      );
    case 'marsupial':
      return (
        <>
          <circle cx="21" cy="30" r="11" fill={primary} />
          <circle cx="59" cy="30" r="11" fill={primary} />
          <circle cx="21" cy="30" r="6" fill={secondary} />
          <circle cx="59" cy="30" r="6" fill={secondary} />
          <circle cx="40" cy="44" r="19" fill={primary} />
          <ellipse cx="40" cy="47" rx="5.5" ry="8" fill={accent} />
          <circle cx="30" cy="40" r="2.6" fill="#0F172A" />
          <circle cx="50" cy="40" r="2.6" fill="#0F172A" />
        </>
      );
    case 'platypus':
      return (
        <>
          <ellipse cx="38" cy="42" rx="22" ry="16" fill={primary} />
          <ellipse cx="56" cy="47" rx="14" ry="8" fill={secondary} />
          <circle cx="34" cy="37" r="2.6" fill="#0F172A" />
          <circle cx="60" cy="45" r="1.4" fill={accent} />
          <circle cx="64" cy="45" r="1.4" fill={accent} />
        </>
      );
    case 'bat':
      return (
        <>
          <path d="M8 38c8-12 18-10 24 0-6 4-11 10-14 14-2-7-6-11-10-14zM72 38c-8-12-18-10-24 0 6 4 11 10 14 14 2-7 6-11 10-14z" fill={primary} />
          <polygon points="31,28 34,16 39,27" fill={primary} />
          <polygon points="49,28 46,16 41,27" fill={primary} />
          <ellipse cx="40" cy="42" rx="12" ry="14" fill={primary} />
          <circle cx="40" cy="32" r="5" fill={secondary} />
          <circle cx="36" cy="38" r="2.4" fill="#FFF" />
          <circle cx="44" cy="38" r="2.4" fill="#FFF" />
          <circle cx="36" cy="38" r="1.2" fill="#0F172A" />
          <circle cx="44" cy="38" r="1.2" fill="#0F172A" />
        </>
      );
    case 'rodent':
      return (
        <>
          <circle cx="24" cy="28" r="6" fill={primary} />
          <circle cx="56" cy="28" r="6" fill={primary} />
          <rect x="19" y="28" width="42" height="32" rx="16" fill={primary} />
          <ellipse cx="40" cy="51" rx="14" ry="8" fill={secondary} />
          <circle cx="31" cy="40" r="2.7" fill={accent} />
          <circle cx="49" cy="40" r="2.7" fill={accent} />
          <ellipse cx="40" cy="48" rx="4.5" ry="3" fill={accent} />
        </>
      );
    case 'sloth':
      return (
        <>
          <circle cx="40" cy="43" r="21" fill={primary} />
          <ellipse cx="40" cy="45" rx="16" ry="14" fill={secondary} />
          <ellipse cx="30" cy="43" rx="6" ry="4" transform="rotate(-15 30 43)" fill={accent} />
          <ellipse cx="50" cy="43" rx="6" ry="4" transform="rotate(15 50 43)" fill={accent} />
          <circle cx="31" cy="42.5" r="2" fill="#FFF" />
          <circle cx="49" cy="42.5" r="2" fill="#FFF" />
          <ellipse cx="40" cy="47" rx="3.5" ry="2.5" fill={accent} />
          <path d="M34 52c3 3 9 3 12 0" stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      );
    case 'hedgehog':
      return (
        <>
          <circle cx="40" cy="41" r="23" fill={accent} />
          <circle cx="40" cy="44" r="19" fill={primary} />
          <path d="M24 44c4-9 10-12 16-12s12 3 16 12c0 11-7 17-16 17s-16-6-16-17z" fill={secondary} />
          <circle cx="32" cy="44" r="2.6" fill="#0F172A" />
          <circle cx="48" cy="44" r="2.6" fill="#0F172A" />
          <circle cx="40" cy="53" r="3.5" fill={accent} />
        </>
      );
    case 'penguin':
      return (
        <>
          <ellipse cx="40" cy="46" rx="20" ry="22" fill={primary} />
          <ellipse cx="40" cy="50" rx="13" ry="16" fill={secondary} />
          <circle cx="33" cy="35" r="2.6" fill={secondary} />
          <circle cx="47" cy="35" r="2.6" fill={secondary} />
          <circle cx="33" cy="35" r="1.4" fill="#0F172A" />
          <circle cx="47" cy="35" r="1.4" fill="#0F172A" />
          <polygon points="35,41 45,41 40,49" fill={accent} />
        </>
      );
    case 'owl':
      return (
        <>
          <ellipse cx="40" cy="45" rx="21" ry="22" fill={primary} />
          <circle cx="31" cy="39" r="9" fill={secondary} />
          <circle cx="49" cy="39" r="9" fill={secondary} />
          <circle cx="31" cy="39" r="4.5" fill={accent} />
          <circle cx="49" cy="39" r="4.5" fill={accent} />
          <circle cx="31" cy="39" r="2.3" fill="#0F172A" />
          <circle cx="49" cy="39" r="2.3" fill="#0F172A" />
          <polygon points="37,45 43,45 40,52" fill="#D97706" />
        </>
      );
    case 'flamingo':
      return (
        <>
          <path d="M46 58c-12 0-18-7-16-15 2-9 14-12 14-21 0-4-3-7-7-7-4 0-7 3-7 7" stroke={primary} strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <ellipse cx="46" cy="54" rx="16" ry="11" fill={primary} />
          <ellipse cx="49" cy="54" rx="10" ry="6" fill={secondary} />
          <circle cx="31" cy="21" r="6" fill={primary} />
          <path d="M26 21c-4 1-6 4-5 8" stroke={accent} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <circle cx="30" cy="20" r="1.5" fill="#0F172A" />
        </>
      );
    case 'parrot':
      return (
        <>
          <ellipse cx="41" cy="45" rx="19" ry="21" fill={primary} />
          <path d="M46 38c8 4 11 14 7 23-6 2-12 0-15-5z" fill={secondary} />
          <circle cx="34" cy="35" r="7" fill="#FFF" />
          <circle cx="34" cy="35" r="2.8" fill="#0F172A" />
          <path d="M22 36c-5 2-7 8-3 13 4-1 7-4 7-8z" fill={accent} />
        </>
      );
    case 'raptor':
      return (
        <>
          <ellipse cx="42" cy="48" rx="19" ry="18" fill={primary} />
          <circle cx="38" cy="34" r="14" fill={secondary} />
          <path d="M25 35c-6 1-9 5-7 10 4-1 7-3 9-6z" fill={accent} />
          <circle cx="35" cy="33" r="2.6" fill="#0F172A" />
        </>
      );
    case 'hummingbird':
      return (
        <>
          <path d="M40 38c10-16 24-18 28-10-6 10-16 15-26 15z" fill={primary} opacity="0.8" />
          <ellipse cx="38" cy="46" rx="14" ry="11" fill={primary} />
          <circle cx="30" cy="36" r="8" fill={primary} />
          <circle cx="33" cy="41" r="5" fill={secondary} />
          <line x1="22" y1="36" x2="8" y2="38" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="28" cy="35" r="2" fill="#0F172A" />
        </>
      );
    case 'toucan':
      return (
        <>
          <ellipse cx="32" cy="47" rx="16" ry="19" fill={primary} />
          <ellipse cx="35" cy="39" rx="9" ry="11" fill={accent} />
          <path d="M39 30c18-2 29 5 30 15-10 3-20 3-30 0z" fill={secondary} />
          <path d="M63 36c4 2 6 5 6 9-3 1-5 1-7 1z" fill="#1E293B" />
          <circle cx="35" cy="36" r="2.6" fill="#0F172A" />
        </>
      );
    case 'peafowl':
      return (
        <>
          <circle cx="40" cy="40" r="24" fill={secondary} />
          <circle cx="26" cy="28" r="4" fill={accent} />
          <circle cx="40" cy="21" r="4" fill={accent} />
          <circle cx="54" cy="28" r="4" fill={accent} />
          <circle cx="21" cy="42" r="4" fill={accent} />
          <circle cx="59" cy="42" r="4" fill={accent} />
          <ellipse cx="40" cy="52" rx="11" ry="14" fill={primary} />
          <circle cx="40" cy="39" r="7" fill={primary} />
          <circle cx="37.5" cy="38" r="1.8" fill="#FFF" />
          <circle cx="42.5" cy="38" r="1.8" fill="#FFF" />
          <polygon points="38,41 42,41 40,45" fill={accent} />
        </>
      );
    case 'puffin':
      return (
        <>
          <ellipse cx="40" cy="48" rx="18" ry="19" fill={primary} />
          <ellipse cx="40" cy="52" rx="12" ry="14" fill={secondary} />
          <circle cx="37" cy="36" r="10" fill={secondary} />
          <polygon points="44,32 61,39 44,44" fill={accent} />
          <circle cx="37" cy="35" r="2.4" fill="#0F172A" />
        </>
      );
    case 'songbird':
      return (
        <>
          <ellipse cx="42" cy="47" rx="18" ry="15" fill={primary} />
          <ellipse cx="35" cy="50" rx="11" ry="10" fill={secondary} />
          <circle cx="31" cy="36" r="10" fill={primary} />
          <polygon points="22,35 13,38 22,40" fill="#F59E0B" />
          <circle cx="29" cy="35" r="2.3" fill="#0F172A" />
        </>
      );
    case 'turtle':
      return (
        <>
          <ellipse cx="22" cy="36" rx="10" ry="5" transform="rotate(-25 22 36)" fill={primary} />
          <ellipse cx="58" cy="36" rx="10" ry="5" transform="rotate(25 58 36)" fill={primary} />
          <ellipse cx="25" cy="57" rx="8" ry="4" transform="rotate(25 25 57)" fill={primary} />
          <ellipse cx="55" cy="57" rx="8" ry="4" transform="rotate(-25 55 57)" fill={primary} />
          <circle cx="40" cy="21" r="8" fill={primary} />
          <circle cx="37" cy="19" r="1.8" fill="#0F172A" />
          <circle cx="43" cy="19" r="1.8" fill="#0F172A" />
          <ellipse cx="40" cy="46" rx="17" ry="19" fill={accent} />
          <polygon points="40,32 50,40 46,54 34,54 30,40" fill={secondary} opacity="0.55" />
        </>
      );
    case 'chameleon':
      return (
        <>
          <path d="M52 54c10 0 14-6 12-12-2-5-8-5-9 0-1 3 2 5 4 4" stroke={primary} strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="38" cy="46" rx="17" ry="13" fill={primary} />
          <path d="M22 44c0-10 6-20 14-20l-2 10z" fill={primary} />
          <circle cx="29" cy="40" r="5" fill={secondary} />
          <circle cx="29" cy="40" r="2.2" fill="#0F172A" />
        </>
      );
    case 'snake':
      return (
        <>
          <path d="M20 56c0-12 40-6 40-18s-34-8-34-18" stroke={primary} strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M24 53c10-4 22-4 31-10" stroke={secondary} strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" fill="none" />
          <ellipse cx="26" cy="21" rx="9" ry="7" fill={primary} />
          <circle cx="23" cy="20" r="2" fill="#0F172A" />
        </>
      );
    case 'lizard':
      return (
        <>
          <path d="M52 49c10 0 15-4 17-10" stroke={primary} strokeWidth="6" strokeLinecap="round" fill="none" />
          <ellipse cx="37" cy="46" rx="19" ry="11" fill={primary} />
          <circle cx="22" cy="41" r="9" fill={primary} />
          <circle cx="34" cy="44" r="2.5" fill={accent} />
          <circle cx="43" cy="48" r="2.5" fill={accent} />
          <circle cx="20" cy="39" r="2.2" fill="#0F172A" />
        </>
      );
    case 'croc':
      return (
        <>
          <rect x="14" y="42" width="52" height="16" rx="8" fill={primary} />
          <circle cx="28" cy="40" r="5" fill={primary} />
          <circle cx="40" cy="40" r="5" fill={primary} />
          <circle cx="28" cy="39" r="2" fill="#FEF08A" />
          <circle cx="40" cy="39" r="2" fill="#FEF08A" />
          <path d="M20 52h40" stroke={secondary} strokeWidth="2.5" strokeDasharray="4 4" />
        </>
      );
    case 'frog':
      return (
        <>
          <circle cx="28" cy="29" r="8" fill={primary} />
          <circle cx="52" cy="29" r="8" fill={primary} />
          <circle cx="28" cy="28" r="4.5" fill={accent} />
          <circle cx="52" cy="28" r="4.5" fill={accent} />
          <circle cx="28" cy="28" r="2" fill="#0F172A" />
          <circle cx="52" cy="28" r="2" fill="#0F172A" />
          <ellipse cx="40" cy="48" rx="22" ry="16" fill={primary} />
          <ellipse cx="40" cy="53" rx="14" ry="9" fill={secondary} opacity="0.65" />
          <path d="M29 49c5 4 17 4 22 0" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      );
    case 'axolotl':
      return (
        <>
          <path d="M20 35l-9-7M19 42l-10-1M21 49l-9 5M60 35l9-7M61 42l10-1M59 49l9 5" stroke={secondary} strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="40" cy="44" rx="21" ry="17" fill={primary} />
          <circle cx="31" cy="41" r="2.6" fill="#0F172A" />
          <circle cx="49" cy="41" r="2.6" fill="#0F172A" />
          <path d="M33 49c3 3 11 3 14 0" stroke={accent} strokeWidth="2.3" strokeLinecap="round" fill="none" />
        </>
      );
    case 'salamander':
      return (
        <>
          <path d="M16 48c8-12 24-14 38-6 6 4 11 4 14 0" stroke={primary} strokeWidth="12" strokeLinecap="round" fill="none" />
          <circle cx="28" cy="41" r="3" fill={secondary} />
          <circle cx="41" cy="40" r="3.5" fill={secondary} />
          <circle cx="52" cy="44" r="2.8" fill={secondary} />
          <circle cx="20" cy="45" r="2" fill="#FFF" />
        </>
      );
    case 'clownfish':
      return (
        <>
          <polygon points="56,42 70,30 70,54" fill={primary} />
          <ellipse cx="38" cy="42" rx="22" ry="15" fill={primary} />
          <path d="M31 28c2 8 2 20 0 28M45 29c2 7 2 19 0 26" stroke={secondary} strokeWidth="6" />
          <path d="M31 28c2 8 2 20 0 28M45 29c2 7 2 19 0 26" stroke={accent} strokeWidth="1.2" opacity="0.4" />
          <circle cx="24" cy="39" r="2.6" fill="#0F172A" />
        </>
      );
    case 'fish':
      return (
        <>
          <polygon points="55,42 70,29 70,55" fill={secondary} />
          <ellipse cx="37" cy="42" rx="22" ry="15" fill={primary} />
          <path d="M32 28c7-6 14-5 17 2" fill={secondary} />
          <circle cx="24" cy="39" r="2.6" fill="#FFFFFF" />
          <circle cx="23.5" cy="39" r="1.4" fill="#0F172A" />
        </>
      );
    case 'seahorse':
      return (
        <>
          <path d="M36 22c10 0 14 8 11 18-3 9-8 14-6 20 2 5 8 5 9 0" stroke={primary} strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="35" cy="24" r="8" fill={primary} />
          <line x1="27" y1="25" x2="18" y2="27" stroke={primary} strokeWidth="4" strokeLinecap="round" />
          <circle cx="33" cy="23" r="2" fill="#0F172A" />
        </>
      );
    case 'pufferfish':
      return (
        <>
          <circle cx="40" cy="42" r="21" fill={primary} />
          <ellipse cx="40" cy="49" rx="15" ry="10" fill={secondary} />
          <circle cx="31" cy="37" r="3" fill="#FFF" />
          <circle cx="49" cy="37" r="3" fill="#FFF" />
          <circle cx="31" cy="37" r="1.5" fill="#0F172A" />
          <circle cx="49" cy="37" r="1.5" fill="#0F172A" />
          <circle cx="40" cy="45" r="2.4" fill={accent} />
        </>
      );
    case 'eel':
      return (
        <>
          <path d="M16 54c12-20 24-20 34-8 8 10 15 4 18-4" stroke={primary} strokeWidth="11" strokeLinecap="round" fill="none" />
          <circle cx="22" cy="44" r="2.5" fill="#FEF08A" />
          <circle cx="22" cy="44" r="1.2" fill="#0F172A" />
        </>
      );
    case 'shark':
      return (
        <>
          <polygon points="37,28 45,12 50,29" fill={primary} />
          <polygon points="58,42 72,30 68,43 72,54" fill={primary} />
          <path d="M12 44c6-12 20-16 36-14 8 1 13 6 14 12-5 6-14 10-28 10-12 0-19-3-22-8z" fill={primary} />
          <path d="M16 46c8 4 22 4 36 1-4 4-11 6-20 6-9 0-14-3-16-7z" fill={secondary} />
          <circle cx="25" cy="40" r="2.3" fill="#0F172A" />
        </>
      );
    case 'ray':
      return (
        <>
          <polygon points="40,18 68,42 40,56 12,42" fill={primary} />
          <line x1="40" y1="54" x2="40" y2="70" stroke={primary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="31" cy="38" r="2.5" fill={secondary} />
          <circle cx="49" cy="38" r="2.5" fill={secondary} />
          <circle cx="40" cy="45" r="2.5" fill={secondary} />
        </>
      );
    case 'octopus':
      return (
        <>
          <path d="M24 48c-5 8-6 14-2 16M33 50c-2 9-1 15 3 15M47 50c2 9 1 15-3 15M56 48c5 8 6 14 2 16" stroke={primary} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <circle cx="40" cy="36" r="17" fill={primary} />
          <circle cx="33" cy="38" r="3.4" fill="#FFF" />
          <circle cx="47" cy="38" r="3.4" fill="#FFF" />
          <circle cx="33" cy="38" r="1.7" fill="#0F172A" />
          <circle cx="47" cy="38" r="1.7" fill="#0F172A" />
        </>
      );
    case 'squid':
      return (
        <>
          <polygon points="40,14 54,32 26,32" fill={primary} />
          <ellipse cx="40" cy="37" rx="12" ry="15" fill={primary} />
          <path d="M32 50l-3 15M38 51v16M44 51v16M49 50l4 14" stroke={primary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="35" cy="41" r="2.8" fill="#FFF" />
          <circle cx="45" cy="41" r="2.8" fill="#FFF" />
          <circle cx="35" cy="41" r="1.4" fill="#0F172A" />
          <circle cx="45" cy="41" r="1.4" fill="#0F172A" />
        </>
      );
    case 'nautilus':
      return (
        <>
          <circle cx="40" cy="42" r="21" fill={secondary} stroke={primary} strokeWidth="4" />
          <path d="M40 24c10 0 17 8 17 17s-7 16-16 16-14-6-14-14 5-12 11-12 9 4 9 9-3 7-7 7" stroke={primary} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      );
    case 'butterfly':
      return (
        <>
          <ellipse cx="26" cy="34" rx="15" ry="12" transform="rotate(-18 26 34)" fill={primary} stroke={secondary} strokeWidth="2.5" />
          <ellipse cx="54" cy="34" rx="15" ry="12" transform="rotate(18 54 34)" fill={primary} stroke={secondary} strokeWidth="2.5" />
          <ellipse cx="29" cy="51" rx="11" ry="9" transform="rotate(15 29 51)" fill={primary} stroke={secondary} strokeWidth="2.5" />
          <ellipse cx="51" cy="51" rx="11" ry="9" transform="rotate(-15 51 51)" fill={primary} stroke={secondary} strokeWidth="2.5" />
          <rect x="37.5" y="24" width="5" height="32" rx="2.5" fill={secondary} />
          <path d="M39 24l-5-8M41 24l5-8" stroke={secondary} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'ladybug':
      return (
        <>
          <circle cx="40" cy="24" r="9" fill={secondary} />
          <circle cx="40" cy="45" r="19" fill={primary} />
          <line x1="40" y1="27" x2="40" y2="64" stroke={secondary} strokeWidth="2.5" />
          <circle cx="31" cy="39" r="3" fill={secondary} />
          <circle cx="49" cy="39" r="3" fill={secondary} />
          <circle cx="33" cy="51" r="3" fill={secondary} />
          <circle cx="47" cy="51" r="3" fill={secondary} />
        </>
      );
    case 'beetle':
      return (
        <>
          <path d="M40 16v12M36 18c4-4 8-4 12 0" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="40" cy="30" r="10" fill={secondary} />
          <ellipse cx="40" cy="49" rx="16" ry="17" fill={primary} />
          <line x1="40" y1="34" x2="40" y2="66" stroke={secondary} strokeWidth="2" />
        </>
      );
    case 'bee':
      return (
        <>
          <ellipse cx="32" cy="27" rx="11" ry="7" transform="rotate(-20 32 27)" fill={accent} opacity="0.9" />
          <ellipse cx="48" cy="27" rx="11" ry="7" transform="rotate(20 48 27)" fill={accent} opacity="0.9" />
          <ellipse cx="40" cy="46" rx="19" ry="14" fill={primary} />
          <path d="M33 33v26M43 32v28M52 35v22" stroke={secondary} strokeWidth="4.5" />
          <circle cx="26" cy="44" r="2.2" fill={secondary} />
        </>
      );
    case 'ant':
      return (
        <>
          <path d="M22 28c14-14 28-14 38-2-12 6-26 6-38 2z" fill={secondary} />
          <circle cx="26" cy="47" r="7" fill={primary} />
          <circle cx="40" cy="49" r="6" fill={primary} />
          <ellipse cx="55" cy="49" rx="9" ry="7" fill={primary} />
        </>
      );
    case 'dragonfly':
      return (
        <>
          <ellipse cx="22" cy="34" rx="15" ry="5" transform="rotate(-12 22 34)" fill={secondary} />
          <ellipse cx="58" cy="34" rx="15" ry="5" transform="rotate(12 58 34)" fill={secondary} />
          <ellipse cx="24" cy="44" rx="13" ry="4.5" transform="rotate(8 24 44)" fill={secondary} />
          <ellipse cx="56" cy="44" rx="13" ry="4.5" transform="rotate(-8 56 44)" fill={secondary} />
          <rect x="37.5" y="25" width="5" height="39" rx="2.5" fill={primary} />
          <circle cx="40" cy="25" r="6.5" fill={accent} />
        </>
      );
    case 'mantis':
      return (
        <>
          <ellipse cx="25" cy="46" rx="10" ry="6" transform="rotate(-25 25 46)" fill={primary} />
          <ellipse cx="55" cy="46" rx="10" ry="6" transform="rotate(25 55 46)" fill={primary} />
          <ellipse cx="40" cy="46" rx="10" ry="16" fill={secondary} stroke={primary} strokeWidth="2.5" />
          <polygon points="32,26 48,26 40,36" fill={primary} />
          <circle cx="34" cy="27" r="2.2" fill={accent} />
          <circle cx="46" cy="27" r="2.2" fill={accent} />
        </>
      );
    case 'tardigrade':
      return (
        <>
          <ellipse cx="40" cy="42" rx="24" ry="15" fill={primary} />
          <ellipse cx="26" cy="56" rx="5" ry="4" fill={accent} />
          <ellipse cx="36" cy="57" rx="5" ry="4" fill={accent} />
          <ellipse cx="46" cy="57" rx="5" ry="4" fill={accent} />
          <ellipse cx="56" cy="55" rx="5" ry="4" fill={accent} />
          <circle cx="20" cy="42" r="4" fill={secondary} stroke={accent} strokeWidth="2" />
          <circle cx="26" cy="37" r="1.8" fill="#0F172A" />
        </>
      );
    case 'sponge':
      return (
        <>
          <rect x="20" y="28" width="14" height="34" rx="7" fill={primary} />
          <rect x="34" y="20" width="16" height="42" rx="8" fill={secondary} stroke={primary} strokeWidth="2.5" />
          <rect x="49" y="31" width="13" height="31" rx="6.5" fill={primary} />
          <ellipse cx="27" cy="30" rx="4" ry="2" fill={accent} />
          <ellipse cx="42" cy="23" rx="5" ry="2.5" fill={accent} />
          <ellipse cx="55.5" cy="33" rx="3.5" ry="1.8" fill={accent} />
        </>
      );
    case 'jellyfish':
      return (
        <>
          <path d="M28 45c-2 8 2 13 0 19M36 46c2 8-2 13 0 20M44 46c-2 8 2 13 0 20M52 45c2 8-2 13 0 19" stroke={accent} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M18 44c0-14 10-24 22-24s22 10 22 24z" fill={primary} />
          <path d="M25 40c2-8 8-13 15-13s13 5 15 13" fill={secondary} opacity="0.65" />
        </>
      );
    case 'seastar':
      return (
        <>
          <polygon
            points="40,14 47,31 65,33 51,45 55,63 40,54 25,63 29,45 15,33 33,31"
            fill={primary}
            stroke={accent}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="40" r="4" fill={secondary} />
        </>
      );
    case 'shrimp':
      return (
        <>
          <path d="M18 46c6-14 26-18 44-8-6 12-18 17-34 15z" fill={primary} />
          <path d="M30 38c6 3 10 7 12 13M42 36c6 3 10 7 11 12" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="35" r="3.5" fill={accent} />
          <circle cx="30" cy="33" r="3.5" fill={accent} />
        </>
      );
    case 'crab':
      return (
        <>
          <path d="M22 42c-8-7-10-15-4-20 4 4 6 8 4 13M58 42c8-7 10-15 4-20-4 4-6 8-4 13" stroke={primary} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M24 54l-9 9M30 57l-5 10M50 57l5 10M56 54l9 9" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="40" cy="46" rx="19" ry="13" fill={primary} />
          <ellipse cx="40" cy="49" rx="11" ry="6" fill={secondary} opacity="0.55" />
          <line x1="33" y1="34" x2="31" y2="27" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="47" y1="34" x2="49" y2="27" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="31" cy="26" r="2.8" fill="#0F172A" />
          <circle cx="49" cy="26" r="2.8" fill="#0F172A" />
        </>
      );
    case 'spider':
      return (
        <>
          <path d="M31 36L16 24L11 32M30 41L14 40L10 49M31 46L15 53L12 62M34 50L22 63" stroke={accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M49 36L64 24L69 32M50 41L66 40L70 49M49 46L65 53L68 62M46 50L58 63" stroke={accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx="40" cy="49" rx="13" ry="14" fill={primary} />
          <circle cx="40" cy="31" r="9" fill={primary} />
          <circle cx="40" cy="50" r="6" fill={secondary} opacity="0.7" />
          <circle cx="36.5" cy="29" r="2.4" fill="#FFF" />
          <circle cx="43.5" cy="29" r="2.4" fill="#FFF" />
          <circle cx="36.5" cy="29" r="1.2" fill="#0F172A" />
          <circle cx="43.5" cy="29" r="1.2" fill="#0F172A" />
        </>
      );
    case 'snail':
      return (
        <>
          <path d="M16 56c10 4 36 4 48 0 2-4-2-7-8-7H24c-6 0-10 3-8 7z" fill={primary} />
          <circle cx="36" cy="39" r="15" fill={secondary} stroke={accent} strokeWidth="3.2" />
          <path d="M36 39m0-8a8 8 0 1 1-7 10a5 5 0 1 1 5-6" stroke={accent} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <line x1="57" y1="50" x2="64" y2="38" stroke={primary} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="53" y1="50" x2="58" y2="39" stroke={primary} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="64" cy="37" r="2.4" fill={accent} />
          <circle cx="58" cy="38" r="2.1" fill={accent} />
        </>
      );
    case 'clam':
      return (
        <>
          <path d="M15 47c0-20 11-29 25-29s25 9 25 29L49 60H31z" fill={primary} stroke={accent} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M40 58L24 30M40 58L32 23M40 58V21M40 58L48 23M40 58L56 30" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="44" r="6" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
        </>
      );
    case 'coral':
      return (
        <>
          <path d="M29 62c2-9 3-15 2-19h18c-1 4 0 10 2 19z" fill={primary} />
          <path d="M31 43c-10-5-14-12-12-20M35 42c-5-9-5-17-2-23M40 41V17M45 42c5-9 5-17 2-23M49 43c10-5 14-12 12-20" stroke={primary} strokeWidth="4.8" strokeLinecap="round" fill="none" />
          <circle cx="19" cy="23" r="3" fill={secondary} />
          <circle cx="33" cy="19" r="3" fill={secondary} />
          <circle cx="40" cy="17" r="3.2" fill={secondary} />
          <circle cx="47" cy="19" r="3" fill={secondary} />
          <circle cx="61" cy="23" r="3" fill={secondary} />
        </>
      );
    case 'urchin':
      return (
        <>
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x2 = 40 + Math.cos(rad) * 26;
            const y2 = 40 + Math.sin(rad) * 26;
            return <line key={deg} x1="40" y1="40" x2={x2} y2={y2} stroke={accent} strokeWidth="3" strokeLinecap="round" />;
          })}
          <circle cx="40" cy="40" r="15" fill={primary} stroke={accent} strokeWidth="2.2" />
          <circle cx="40" cy="40" r="5" fill={secondary} />
        </>
      );
    case 'worm':
      return (
        <>
          <path d="M18 52c8-16 18-16 26-4s16 8 20-8" stroke={primary} strokeWidth="11" strokeLinecap="round" fill="none" />
          <circle cx="24" cy="44" r="4.5" fill={secondary} opacity="0.85" />
          <circle cx="35" cy="40" r="4.5" fill={secondary} opacity="0.85" />
          <circle cx="46" cy="49" r="4.5" fill={secondary} opacity="0.85" />
          <path d="M63 39l7-9M64 40l9-2M62 38l3-10" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );
    case 'seal':
      return (
        <>
          <ellipse cx="40" cy="46" rx="22" ry="18" fill={primary} />
          <ellipse cx="40" cy="51" rx="13" ry="9" fill={secondary} />
          <circle cx="32" cy="40" r="2.8" fill={accent} />
          <circle cx="48" cy="40" r="2.8" fill={accent} />
          <ellipse cx="40" cy="47" rx="4.2" ry="2.8" fill={accent} />
          <path d="M23 50h9M24 54h8M57 50h-9M56 54h-8" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'hoofed':
      return (
        <>
          <ellipse cx="22" cy="28" rx="8" ry="4.5" transform="rotate(-22 22 28)" fill={primary} stroke={accent} strokeWidth="1.8" />
          <ellipse cx="58" cy="28" rx="8" ry="4.5" transform="rotate(22 58 28)" fill={primary} stroke={accent} strokeWidth="1.8" />
          <path d="M26 26h28l4 24c0 9-8 14-18 14s-18-5-18-14z" fill={primary} stroke={accent} strokeWidth="1.8" />
          <path d="M26 36l9 3M26 44l8 2M54 36l-9 3M54 44l-8 2" stroke={secondary} strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="40" cy="54" rx="12" ry="8" fill={secondary} opacity="0.85" />
          <circle cx="32" cy="40" r="2.6" fill="#0F172A" />
          <circle cx="48" cy="40" r="2.6" fill="#0F172A" />
        </>
      );
  }
}

export function SpeciesPortrait({
  species,
  size = 'md',
  className = '',
}: SpeciesPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = getClassPalette(species.class);

  useEffect(() => {
    setImgFailed(false);
  }, [species.imageUrl, species.id]);

  const sizeClass =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : size === 'lg'
        ? 'w-full h-36 sm:h-44 rounded-2xl'
        : 'w-full h-24 rounded-xl';

  const hasCustomUrl = Boolean(species.imageUrl && species.imageUrl.trim().length > 0);

  if (hasCustomUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 ${sizeClass} ${className}`}
        style={{ backgroundColor: palette.hexBg }}
      >
        <img
          src={species.imageUrl}
          alt={species.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // If a real photo URL was provided and failed to load, show a soft coloured tile with the animal's initial.
  if (hasCustomUrl && imgFailed) {
    const initial = (species.name.trim()[0] || '?').toUpperCase();
    return (
      <div
        className={`flex items-center justify-center shrink-0 font-display font-semibold select-none ${sizeClass} ${className}`}
        style={{
          background: `linear-gradient(135deg, ${palette.hexBg} 0%, #FFFFFF 100%)`,
          color: palette.hexInk,
        }}
        role="img"
        aria-label={species.name}
      >
        <span className={size === 'lg' ? 'text-6xl' : size === 'sm' ? 'text-lg' : 'text-3xl'}>
          {initial}
        </span>
      </div>
    );
  }

  // Friendly storybook illustration placeholder tailored to the animal
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden shrink-0 ${sizeClass} ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, #FFFFFF 0%, ${palette.hexBg} 75%)`,
      }}
      role="img"
      aria-label={`Illustration of ${species.name}`}
    >
      <svg
        viewBox="0 0 80 80"
        className={size === 'lg' ? 'w-32 h-32 sm:w-36 sm:h-36' : size === 'sm' ? 'w-10 h-10' : 'w-14 h-14 sm:w-16 sm:h-16'}
        aria-hidden="true"
      >
        <circle cx="40" cy="40" r="35" fill="#FFFFFF" opacity="0.45" />
        {renderCreatureSvg(species)}
      </svg>
    </div>
  );
}
