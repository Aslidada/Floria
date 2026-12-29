import type { SpeciesRecord } from '../types/species';
import {
  estimateDivergenceAge,
  getSpeciesEngineeringProfile,
} from './scienceEngine';
import { getMysteryClueForAnimal } from './traitExplorer';

/* -------------------------------------------------------------------------- */
/* 1. Mystery Specimen Scanner                                                */
/* -------------------------------------------------------------------------- */

export type ScannerToolId = 'skeleton' | 'habitat' | 'superpower' | 'fossil';

export interface ScannerClue {
  toolId: ScannerToolId;
  label: string;
  headline: string;
  detail: string;
}

export interface MysterySpecimenRound {
  target: SpeciesRecord;
  candidates: SpeciesRecord[];
  clues: Record<ScannerToolId, ScannerClue>;
  twistPartnerId: string;
}

export interface MysteryGuessFeedback {
  isCorrect: boolean;
  headline: string;
  detail: string;
}

const MYSTERY_FEATURED_IDS: string[] = [
  'platypus',
  'peacock-mantis-shrimp',
  'leaf-sheep-sea-slug',
  'chambered-nautilus',
  'axolotl',
  'tuatara',
  'orca',
  'narwhal',
  'tardigrade',
  'great-white-shark',
  'giant-manta-ray',
  'electric-eel',
  'banded-archerfish',
  'emperor-penguin',
  'peregrine-falcon',
  'barn-owl',
  'panther-chameleon',
  'saltwater-crocodile',
  'leatherback-sea-turtle',
  'peacock-jumping-spider',
  'diving-bell-spider',
  'emperor-scorpion',
  'monarch-butterfly',
  'giant-pacific-octopus',
  'blue-dragon-sea-slug',
  'giant-tube-worm',
  'christmas-tree-worm',
  'immortal-jellyfish',
  'ochre-sea-star',
  'rock-hyrax',
  'aye-aye',
  'african-bush-elephant',
  'flying-fox',
  'beluga-sturgeon',
  'japanese-spider-crab',
  'blue-whale',
  'king-cobra',
  'wood-frog',
];

const SUGGESTED_PARTNER_BY_ID: Record<string, string> = {
  'saltwater-crocodile': 'emperor-penguin',
  'emperor-penguin': 'saltwater-crocodile',
  'hippopotamus': 'orca',
  'orca': 'hippopotamus',
  'rock-hyrax': 'african-bush-elephant',
  'african-bush-elephant': 'rock-hyrax',
  'red-panda': 'sea-otter',
  'sea-otter': 'red-panda',
  'platypus': 'red-kangaroo',
  'chambered-nautilus': 'giant-pacific-octopus',
  'ochre-sea-star': 'great-white-shark',
  'peregrine-falcon': 'scarlet-macaw',
  'tardigrade': 'peacock-jumping-spider',
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Scrubs both taxonomy names and the species' own common name words from observation clues
 * so the Mystery Specimen Scanner never accidentally spoils the animal's identity.
 */
export function sanitizeMysteryObservation(species: SpeciesRecord): string {
  let text = getMysteryClueForAnimal(species);
  const nameTokens = species.name
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 4);

  if (species.name.length >= 3) {
    text = text.replace(new RegExp(escapeRegExp(species.name), 'gi'), 'this mystery animal');
  }
  for (const token of nameTokens) {
    text = text.replace(new RegExp(`\\b${escapeRegExp(token)}s?\\b`, 'gi'), 'this creature');
  }
  return text.replace(/\bthis creature this creature\b/gi, 'this creature');
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = Math.abs(seed) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildMysterySpecimenRound(
  speciesList: SpeciesRecord[],
  excludeIds: Set<string> = new Set(),
  seed: number = Date.now(),
): MysterySpecimenRound | null {
  if (speciesList.length < 4) return null;

  const byId = new Map(speciesList.map((s) => [s.id, s]));
  const featuredAvailable = MYSTERY_FEATURED_IDS
    .map((id) => byId.get(id))
    .filter((s): s is SpeciesRecord => Boolean(s) && !excludeIds.has(s!.id));

  const pool =
    featuredAvailable.length > 0
      ? featuredAvailable
      : speciesList.filter((s) => !excludeIds.has(s.id));
  const finalPool = pool.length > 0 ? pool : speciesList;

  const target = finalPool[Math.abs(seed) % finalPool.length];
  const targetProfile = getSpeciesEngineeringProfile(target);

  // Pick 3 interesting distractors:
  // 1) Same Class (tests close-cousin engineering details!)
  // 2) Same Phylum / different Class (tests body plan differences!)
  // 3) Contrasting Phylum or thermal group
  const others = speciesList.filter((s) => s.id !== target.id);
  const sameClass = deterministicShuffle(
    others.filter((s) => s.class === target.class),
    seed + 7,
  );
  const samePhylumDiffClass = deterministicShuffle(
    others.filter((s) => s.phylum === target.phylum && s.class !== target.class),
    seed + 19,
  );
  const diffPhylum = deterministicShuffle(
    others.filter((s) => s.phylum !== target.phylum),
    seed + 31,
  );

  const distractors: SpeciesRecord[] = [];
  const pickedIds = new Set<string>([target.id]);

  const tryAdd = (list: SpeciesRecord[]) => {
    for (const candidate of list) {
      if (!pickedIds.has(candidate.id)) {
        distractors.push(candidate);
        pickedIds.add(candidate.id);
        return true;
      }
    }
    return false;
  };

  tryAdd(sameClass);
  tryAdd(samePhylumDiffClass);
  tryAdd(diffPhylum);
  for (const fallback of deterministicShuffle(others, seed + 53)) {
    if (distractors.length >= 3) break;
    if (!pickedIds.has(fallback.id)) {
      distractors.push(fallback);
      pickedIds.add(fallback.id);
    }
  }

  const candidates = deterministicShuffle([target, ...distractors.slice(0, 3)], seed + 97);

  const clues: Record<ScannerToolId, ScannerClue> = {
    skeleton: {
      toolId: 'skeleton',
      label: 'Skeleton & Body Scan',
      headline: `${targetProfile.skeleton} · ${targetProfile.thermal}`,
      detail: `Outer covering: ${targetProfile.covering}.`,
    },
    habitat: {
      toolId: 'habitat',
      label: 'Size & Habitat Scan',
      headline: `${targetProfile.sizeLabel} — ${targetProfile.kidComparison}`,
      detail: `Home habitat: ${target.habitat}.`,
    },
    superpower: {
      toolId: 'superpower',
      label: 'Superpower Sense Scan',
      headline: targetProfile.superpowerSense,
      detail: 'Nature engineered this special ability to help it survive in its home.',
    },
    fossil: {
      toolId: 'fossil',
      label: 'Fossil Clock & Field Note',
      headline: targetProfile.isLivingTimeCapsule
        ? `Living Time Capsule · Lineage ~${targetProfile.originMya} million years old`
        : `Lineage emerged ~${targetProfile.originMya} million years ago`,
      detail: sanitizeMysteryObservation(target),
    },
  };

  const suggestedPartner = SUGGESTED_PARTNER_BY_ID[target.id];
  const twistPartnerId =
    suggestedPartner && byId.has(suggestedPartner)
      ? suggestedPartner
      : distractors[0]?.id ?? others[0].id;

  return {
    target,
    candidates,
    clues,
    twistPartnerId,
  };
}

export function evaluateMysteryGuess(
  target: SpeciesRecord,
  guess: SpeciesRecord,
): MysteryGuessFeedback {
  if (target.id === guess.id) {
    return {
      isCorrect: true,
      headline: `Specimen identified: ${target.name}!`,
      detail: `You matched every biological clue to ${target.name} (${target.genus} ${target.species}).`,
    };
  }

  const targetProfile = getSpeciesEngineeringProfile(target);
  const guessProfile = getSpeciesEngineeringProfile(guess);

  if (targetProfile.thermal !== guessProfile.thermal) {
    return {
      isCorrect: false,
      headline: `Not the ${guess.name} — check body heat!`,
      detail: `${guess.name} is ${guessProfile.thermal.toLowerCase()}, while our mystery specimen is ${targetProfile.thermal.toLowerCase()}. Try another scanner or test a different candidate.`,
    };
  }

  if (targetProfile.skeleton !== guessProfile.skeleton) {
    return {
      isCorrect: false,
      headline: `Not the ${guess.name} — check the skeleton scan!`,
      detail: `${guess.name} has "${guessProfile.skeleton.toLowerCase()}", whereas our specimen has "${targetProfile.skeleton.toLowerCase()}".`,
    };
  }

  if (targetProfile.covering !== guessProfile.covering) {
    return {
      isCorrect: false,
      headline: `Close! Compare their body covering`,
      detail: `${guess.name} has ${guessProfile.covering.toLowerCase()}, while our mystery specimen has ${targetProfile.covering.toLowerCase()}.`,
    };
  }

  return {
    isCorrect: false,
    headline: `Very close cousin — check size & superpower!`,
    detail: `${guess.name} is ${guessProfile.sizeLabel} and lives in ${guess.habitat.toLowerCase()}. Compare that with the specimen's superpower and size scan!`,
  };
}

/* -------------------------------------------------------------------------- */
/* 2. Evolution Plot-Twists Deck                                              */
/* -------------------------------------------------------------------------- */

export interface PlotTwistDefinition {
  id: string;
  title: string;
  targetId: string;
  optionAId: string;
  optionBId: string;
  closerOptionId: string;
  cladeName: string;
  closerAgeOverrideMya?: number;
  fartherAgeOverrideMya?: number;
  questionPrompt: string;
  revealHeadline: string;
  revealStory: string;
}

export interface ResolvedPlotTwist {
  definition: PlotTwistDefinition;
  target: SpeciesRecord;
  optionA: SpeciesRecord;
  optionB: SpeciesRecord;
  closer: SpeciesRecord;
  farther: SpeciesRecord;
  closerAgeMya: number;
  fartherAgeMya: number;
}

export const EVOLUTION_PLOT_TWISTS: PlotTwistDefinition[] = [
  {
    id: 'croc-penguin-komodo',
    title: 'Scaly Surprise',
    targetId: 'saltwater-crocodile',
    optionAId: 'emperor-penguin',
    optionBId: 'komodo-dragon',
    closerOptionId: 'emperor-penguin',
    cladeName: 'Archosaurs',
    questionPrompt: 'Who shares a MORE RECENT ancestor with the Saltwater Crocodile?',
    revealHeadline: 'Emperor Penguin! Birds & crocs are Archosaur cousins!',
    revealStory:
      'Even though crocodiles and Komodo dragons both have tough scales, crocodiles and birds share a dinosaur-era Archosaur ancestor (~245 MYA)—more recent than crocodiles and lizards (~255 MYA)!',
  },
  {
    id: 'hippo-orca-rhino',
    title: 'Land Giant’s Secret Cousin',
    targetId: 'hippopotamus',
    optionAId: 'orca',
    optionBId: 'black-rhinoceros',
    closerOptionId: 'orca',
    cladeName: 'Whippomorpha',
    fartherAgeOverrideMya: 78,
    questionPrompt: 'Who is the Hippopotamus more closely related to?',
    revealHeadline: 'Orca! Hippos are the closest living land relatives of whales!',
    revealStory:
      'Hippos and rhinos look like bulky land twins, yet DNA and ankle-bone fossils prove hippos and whales split from a swamp-wading ancestor only ~55 million years ago!',
  },
  {
    id: 'hyrax-elephant-capybara',
    title: 'Tiny Cliff Dweller',
    targetId: 'rock-hyrax',
    optionAId: 'african-bush-elephant',
    optionBId: 'capybara',
    closerOptionId: 'african-bush-elephant',
    cladeName: 'Afrotheria',
    questionPrompt: 'This rabbit-sized Rock Hyrax is a closer cousin to which animal?',
    revealHeadline: 'African Bush Elephant! Look closely at its tiny tusks & toes!',
    revealStory:
      'Despite looking like a plump rodent like the capybara, the rock hyrax belongs to the African mammal super-branch Afrotheria—complete with tiny tusk-like front teeth and hoof-like nails!',
  },
  {
    id: 'red-panda-otter-giant-panda',
    title: 'Name-Twin Trick',
    targetId: 'red-panda',
    optionAId: 'sea-otter',
    optionBId: 'giant-panda',
    closerOptionId: 'sea-otter',
    cladeName: 'Musteloidea',
    questionPrompt: 'Who is the Red Panda actually closer to on the Tree of Life?',
    revealHeadline: 'Sea Otter! Red pandas aren’t bears at all!',
    revealStory:
      'Both pandas eat bamboo and have a "false thumb," which is a classic example of convergent evolution. Giant pandas are true bears, while red pandas sit right beside otters, raccoons, and weasels!',
  },
  {
    id: 'seastar-shark-octopus',
    title: 'Ocean Backbone Mystery',
    targetId: 'ochre-sea-star',
    optionAId: 'great-white-shark',
    optionBId: 'giant-pacific-octopus',
    closerOptionId: 'great-white-shark',
    cladeName: 'Deuterostomes',
    questionPrompt: 'Who shares a closer deep-time branch with the boneless Ochre Sea Star?',
    revealHeadline: 'Great White Shark! Sea stars sit on the backbone super-branch!',
    revealStory:
      'Even though sea stars and octopuses both lack bones, tiny sea star embryos develop in the exact same way as sharks, fish, birds, and humans—making echinoderms our surprising ocean cousins!',
  },
  {
    id: 'falcon-macaw-eagle',
    title: 'Sky Hunter Plot Twist',
    targetId: 'peregrine-falcon',
    optionAId: 'scarlet-macaw',
    optionBId: 'bald-eagle',
    closerOptionId: 'scarlet-macaw',
    cladeName: 'Australaves',
    closerAgeOverrideMya: 60,
    fartherAgeOverrideMya: 68,
    questionPrompt: 'Who is the 200-mph Peregrine Falcon closer to genetically?',
    revealHeadline: 'Scarlet Macaw! Falcons are closer to parrots than to eagles!',
    revealStory:
      'Scientists were stunned when DNA revealed that falcons evolved hooked beaks and sharp talons completely independently from eagles and hawks—their real close cousins are parrots and songbirds!',
  },
  {
    id: 'platypus-kangaroo-croc',
    title: 'Egg-Laying Enigma',
    targetId: 'platypus',
    optionAId: 'red-kangaroo',
    optionBId: 'saltwater-crocodile',
    closerOptionId: 'red-kangaroo',
    cladeName: 'Mammalia',
    questionPrompt: 'The egg-laying Platypus shares a more recent ancestor with who?',
    revealHeadline: 'Red Kangaroo! Platypuses are ancient furry, milk-making mammals!',
    revealStory:
      'Early mammals laid eggs just like their reptile ancestors. While kangaroos and humans evolved live birth later, monotremes like the platypus kept egg-laying alongside warm fur and milk!',
  },
  {
    id: 'nautilus-squid-clam',
    title: 'Shell Game',
    targetId: 'chambered-nautilus',
    optionAId: 'giant-squid',
    optionBId: 'giant-clam',
    closerOptionId: 'giant-squid',
    cladeName: 'Cephalopoda',
    questionPrompt: 'Who is the hard-shelled Chambered Nautilus closer to?',
    revealHeadline: 'Giant Squid! Inside that shell is a jet-propelled cephalopod!',
    revealStory:
      'Don’t let the giant clam’s hard shell fool you! The nautilus uses dozens of tentacles and a water-jet siphon—it is an ancient shelled cousin of squids and octopuses!',
  },
];

export function resolvePlotTwist(
  definition: PlotTwistDefinition,
  speciesById: Map<string, SpeciesRecord>,
): ResolvedPlotTwist | null {
  const target = speciesById.get(definition.targetId);
  const optionA = speciesById.get(definition.optionAId);
  const optionB = speciesById.get(definition.optionBId);
  if (!target || !optionA || !optionB) return null;

  const closer = definition.closerOptionId === optionA.id ? optionA : optionB;
  const farther = closer.id === optionA.id ? optionB : optionA;

  const closerAgeMya =
    definition.closerAgeOverrideMya ?? estimateDivergenceAge(target, closer).mya;
  const fartherAgeMya =
    definition.fartherAgeOverrideMya ?? estimateDivergenceAge(target, farther).mya;

  return {
    definition,
    target,
    optionA,
    optionB,
    closer,
    farther,
    closerAgeMya,
    fartherAgeMya,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. Choose Your Own Evolution Fork Lab                                      */
/* -------------------------------------------------------------------------- */

export interface ForkOption {
  id: string;
  label: string;
  traitNote: string;
  tradeOff: string;
  nextStepId?: string;
  outcome?: {
    title: string;
    eraSummary: string;
    scienceSummary: string;
    speciesIds: string[];
  };
}

export interface ForkStep {
  id: string;
  eraLabel: string;
  prompt: string;
  challenge: string;
  options: ForkOption[];
}

export interface EvolutionForkJourney {
  id: string;
  title: string;
  subtitle: string;
  startEra: string;
  steps: Record<string, ForkStep>;
  startStepId: string;
}

export interface ForkTrailEntry {
  stepId: string;
  eraLabel: string;
  chosenOptionId: string;
  chosenLabel: string;
}

export interface ResolvedForkState {
  journey: EvolutionForkJourney;
  trail: ForkTrailEntry[];
  currentStep: ForkStep | null;
  outcome: {
    title: string;
    eraSummary: string;
    scienceSummary: string;
    species: SpeciesRecord[];
  } | null;
}

export const EVOLUTION_FORK_JOURNEYS: EvolutionForkJourney[] = [
  {
    id: 'ancient-seas-to-land',
    title: 'Ancient Seas to Land & Sky',
    subtitle: 'Guide an ancient jawed fish across 450 million years of vertebrate forks.',
    startEra: '450 MYA',
    startStepId: 'v-start',
    steps: {
      'v-start': {
        id: 'v-start',
        eraLabel: '450 MYA · Ancient Coral Seas',
        prompt: 'Choose your skeleton blueprint!',
        challenge: 'Predators are getting faster in prehistoric oceans. How will you build your frame?',
        options: [
          {
            id: 'v-cartilage',
            label: 'Lightweight flexible cartilage',
            traitNote: 'Fast, silent gliding & tooth-like scales',
            tradeOff: 'Must keep swimming or gliding to stay buoyant',
            nextStepId: 'v-shark-fork',
          },
          {
            id: 'v-bony',
            label: 'Strong mineralized bony skeleton',
            traitNote: 'Opens doors to swim bladders and sturdy limbs',
            tradeOff: 'Heavier frame requiring more minerals to grow',
            nextStepId: 'v-water-or-land',
          },
        ],
      },
      'v-shark-fork': {
        id: 'v-shark-fork',
        eraLabel: '250 MYA · Ancient Shark Seas',
        prompt: 'Pick your ocean hunting strategy!',
        challenge: 'Will you slice through open water or soar like an underwater bird?',
        options: [
          {
            id: 'v-apex-shark',
            label: 'Torpedo body + electric snout',
            traitNote: 'Senses tiny heartbeats in water',
            tradeOff: 'Built for speed in open currents',
            outcome: {
              title: 'Apex Cartilage Predators',
              eraSummary: '420+ million years of ocean mastery',
              scienceSummary:
                'Your lineage became Class Chondrichthyes—sharks that outlasted the dinosaurs using flexible cartilage and electro-sensing pores!',
              speciesIds: ['great-white-shark', 'whale-shark'],
            },
          },
          {
            id: 'v-wing-ray',
            label: 'Flattened wings + gentle filter mouth',
            traitNote: 'Soars gracefully across reefs & plankton blooms',
            tradeOff: 'Trades biting jaws for wide gliding wings',
            outcome: {
              title: 'Ocean Wing Gliders',
              eraSummary: 'Graceful giants of tropical seas',
              scienceSummary:
                'Broad pectoral fins fused into underwater wings, evolving the gentle, big-brained manta rays!',
              speciesIds: ['giant-manta-ray', 'smalltooth-sawfish'],
            },
          },
        ],
      },
      'v-water-or-land': {
        id: 'v-water-or-land',
        eraLabel: '375 MYA · Shallow Swamps',
        prompt: 'Stay in water or gamble on dry land?',
        challenge: 'Warm shallow pools are crowded—lush green shores above have almost zero predators!',
        options: [
          {
            id: 'v-ray-fins',
            label: 'Stay underwater with nimble ray fins',
            traitNote: 'Master reefs, rivers, and the deep abyss',
            tradeOff: 'Bound to gills and water habitats',
            outcome: {
              title: 'Ray-Finned Masters of Water',
              eraSummary: 'Over half of all living vertebrates!',
              scienceSummary:
                'Staying in water let ray-finned fish evolve dazzling shapes—from ancient armored sturgeons to reef clownfish and precision water-shooting archerfish!',
              speciesIds: ['beluga-sturgeon', 'ocellaris-clownfish', 'banded-archerfish'],
            },
          },
          {
            id: 'v-lobe-limbs',
            label: 'Sturdy lobe-fins + air-breathing lungs',
            traitNote: 'Push up onto muddy riverbanks',
            tradeOff: 'Dry air threatens to dehydrate soft skin & eggs',
            nextStepId: 'v-eggs-fork',
          },
        ],
      },
      'v-eggs-fork': {
        id: 'v-eggs-fork',
        eraLabel: '320 MYA · Coal Swamps',
        prompt: 'How will you protect your eggs?',
        challenge: 'Leaving the water’s edge requires solving a huge engineering problem: drying out!',
        options: [
          {
            id: 'v-moist-skin',
            label: 'Keep breathable moist skin near ponds',
            traitNote: 'Drink & breathe right through your skin',
            tradeOff: 'Must stay close to damp forests or streams',
            outcome: {
              title: 'Two-World Amphibians',
              eraSummary: 'Pioneers of both water and land',
              scienceSummary:
                'Your branch became Class Amphibia—including limb-regrowing axolotls and jewel-bright rainforest poison dart frogs!',
              speciesIds: ['axolotl', 'strawberry-poison-dart-frog', 'wood-frog'],
            },
          },
          {
            id: 'v-amniote-egg',
            label: 'Evolve sealed shells & waterproof skin',
            traitNote: 'Conquer deserts, mountains, and skies',
            tradeOff: 'Needs more energy to build protected embryos',
            nextStepId: 'v-amniote-fork',
          },
        ],
      },
      'v-amniote-fork': {
        id: 'v-amniote-fork',
        eraLabel: '245 MYA · Dawn of Dinosaurs',
        prompt: 'Choose your body-heat & armor path!',
        challenge: 'Earth’s continents are wide open—three legendary vertebrate paths split here!',
        options: [
          {
            id: 'v-reptile-armor',
            label: 'Solar-powered scales & low-fuel survival',
            traitNote: 'Can go months between meals',
            tradeOff: 'Relies on sunlight to warm up',
            outcome: {
              title: 'Armored Reptiles & Living Fossils',
              eraSummary: 'Survivors from before the dinosaurs',
              scienceSummary:
                'Your branch evolved tough moisture-locking scales and shells—producing river-ruling crocodiles, ocean-crossing turtles, and the ancient tuatara!',
              speciesIds: ['saltwater-crocodile', 'leatherback-sea-turtle', 'tuatara'],
            },
          },
          {
            id: 'v-feathers',
            label: 'Hollow bones + insulating feathers',
            traitNote: 'Warm-blooded flight from dinosaurs to skies',
            tradeOff: 'High-energy engine requires frequent meals',
            outcome: {
              title: 'Living Feathered Dinosaurs (Birds)',
              eraSummary: 'Conquered every sky & polar coast',
              scienceSummary:
                'Feathers started for warmth and display, then unlocked flight—evolving 200-mph falcons and torpedo-diving penguins!',
              speciesIds: ['peregrine-falcon', 'emperor-penguin', 'barn-owl'],
            },
          },
          {
            id: 'v-fur-milk',
            label: 'Warm fur + milk + supercharged brains',
            traitNote: 'Stay active at night & care closely for young',
            tradeOff: 'Needs lots of food to fuel a warm body',
            outcome: {
              title: 'Warm-Blooded Mammals',
              eraSummary: 'From midnight forest runners to ocean giants',
              scienceSummary:
                'Your branch became Class Mammalia—growing insulating fur, caring for young with milk, and eventually even returning to the oceans as giant whales!',
              speciesIds: ['cheetah', 'blue-whale', 'platypus'],
            },
          },
        ],
      },
    },
  },
  {
    id: 'cambrian-invertebrates',
    title: 'Cambrian Armor & Ocean Geniuses',
    subtitle: 'Explore Earth’s wildest boneless body plans—from 8-legged hunters to brainy octopuses.',
    startEra: '540 MYA',
    startStepId: 'i-start',
    steps: {
      'i-start': {
        id: 'i-start',
        eraLabel: '540 MYA · Ancient Cambrian Seas',
        prompt: 'Pick your invertebrate architecture!',
        challenge: 'No backbone needed! How will you move and defend yourself in Earth’s first reefs?',
        options: [
          {
            id: 'i-exoskeleton',
            label: 'Jointed outer armor (Exoskeleton)',
            traitNote: 'Built-in suit of armor + spring-loaded legs',
            tradeOff: 'Must molt old armor to grow bigger',
            nextStepId: 'i-arthropod-fork',
          },
          {
            id: 'i-soft-mantle',
            label: 'Soft flexible mantle & muscular foot',
            traitNote: 'Squeeze through cracks or build mineral shells',
            tradeOff: 'Soft tissues require clever camouflage or shells',
            nextStepId: 'i-mollusk-fork',
          },
        ],
      },
      'i-arthropod-fork': {
        id: 'i-arthropod-fork',
        eraLabel: '420 MYA · Shores & Reefs',
        prompt: 'Where will your jointed legs take you?',
        challenge: 'Armor works on land AND underwater—pick your superpower limb kit!',
        options: [
          {
            id: 'i-six-wings',
            label: '6 legs + first powered wings on Earth',
            traitNote: 'Unlock pollination & global sky migrations',
            tradeOff: 'Small body size keeps flight lightweight',
            outcome: {
              title: 'Winged Insect Pioneers',
              eraSummary: 'First animals to fly—over 300 MYA!',
              scienceSummary:
                'Insects ruled the air 150 million years before birds or bats—evolving magnetic-compass butterflies and aerial-ace dragonflies!',
              speciesIds: ['emperor-dragonfly', 'monarch-butterfly'],
            },
          },
          {
            id: 'i-eight-silk',
            label: '8 legs + silk spinners or UV-glowing pincers',
            traitNote: 'Master stealth ambushes & vibration webs',
            tradeOff: 'No wings—relies on precision traps & leaps',
            outcome: {
              title: 'Eight-Legged Arachnid Engineers',
              eraSummary: 'Among the very first land walkers',
              scienceSummary:
                'Arachnids perfected high-strength silk, underwater air-bubble bells, and telescopic jumping eyes!',
              speciesIds: ['peacock-jumping-spider', 'diving-bell-spider', 'emperor-scorpion'],
            },
          },
          {
            id: 'i-ocean-armor',
            label: 'Heavy mineral sea armor + smasher claws',
            traitNote: 'Thrive in crushing ocean depths & bright reefs',
            tradeOff: 'Heavier shell suited to water buoyancy',
            outcome: {
              title: 'Ocean Crustacean Powerhouses',
              eraSummary: 'Reef boxers & deep-sea stilt walkers',
              scienceSummary:
                'Crustaceans engineered supersonic mantis-shrimp punches and 12-foot Japanese spider crab legs!',
              speciesIds: ['peacock-mantis-shrimp', 'japanese-spider-crab'],
            },
          },
        ],
      },
      'i-mollusk-fork': {
        id: 'i-mollusk-fork',
        eraLabel: '480 MYA · Prehistoric Reefs',
        prompt: 'Keep the shell or trade it for stealth & brains?',
        challenge: 'Fast swimming predators have arrived in the ocean. How will your soft body outsmart them?',
        options: [
          {
            id: 'i-jet-brains',
            label: 'Jet propulsion + giant brain + instant camouflage',
            traitNote: 'Three hearts, problem-solving tentacles & color-shifting skin',
            tradeOff: 'Short, intense lives fueled by high curiosity',
            outcome: {
              title: 'Cephalopod Ocean Geniuses',
              eraSummary: 'From ancient shelled nautiluses to clever octopuses',
              scienceSummary:
                'Some cephalopods kept submarine-like chambered shells while octopuses ditched shells entirely to become escape artists!',
              speciesIds: ['giant-pacific-octopus', 'chambered-nautilus', 'giant-squid'],
            },
          },
          {
            id: 'i-solar-slug',
            label: 'Drop the shell & borrow chemical superpowers',
            traitNote: 'Steal solar energy from algae or stingers from jellyfish',
            tradeOff: 'Tiny size—relies on bright warning colors',
            outcome: {
              title: 'Solar-Powered & Stinging Sea Slugs',
              eraSummary: 'Tiny reef wizards of Class Gastropoda',
              scienceSummary:
                'By borrowing chloroplasts from seaweed or stingers from jellyfish, nudibranchs and sea slugs became nature’s wildest biological hackers!',
              speciesIds: ['leaf-sheep-sea-slug', 'blue-dragon-sea-slug'],
            },
          },
        ],
      },
    },
  },
  {
    id: 'age-of-mammals',
    title: 'After the Dinosaurs: Extreme Mammals',
    subtitle: 'Step into the empty world 65 million years ago and reshape a small furry ancestor!',
    startEra: '65 MYA',
    startStepId: 'm-start',
    steps: {
      'm-start': {
        id: 'm-start',
        eraLabel: '65 MYA · Early Mammals Era',
        prompt: 'Dinosaurs are gone—which empty frontier do you claim?',
        challenge: 'Forests, savannas, night skies, and open oceans are wide open for warm-blooded explorers!',
        options: [
          {
            id: 'm-hoofed-water',
            label: 'Wade into warm coastal swamps & rivers',
            traitNote: 'Rich sea plants & fish with few rivals',
            tradeOff: 'Must adapt lungs & limbs for water',
            nextStepId: 'm-whippo-fork',
          },
          {
            id: 'm-night-canopy',
            label: 'Climb tall rainforest canopies at night',
            traitNote: 'Fruit, insects, and safety high above ground',
            tradeOff: 'Needs agile hands, gliding wings, or sonar',
            nextStepId: 'm-canopy-fork',
          },
        ],
      },
      'm-whippo-fork': {
        id: 'm-whippo-fork',
        eraLabel: '55 MYA · Ancient Coastal Swamps',
        prompt: 'Go all-in on the open ocean or stay near riverbanks?',
        challenge: 'Your Whippomorpha branch is about to split into one of evolution’s greatest plot twists!',
        options: [
          {
            id: 'm-ocean-whales',
            label: 'Trade legs for flippers + 3D sonar',
            traitNote: 'Rule every ocean from tropics to Arctic ice',
            tradeOff: 'Never walk on land again—must surface to breathe',
            outcome: {
              title: 'Ocean Whales & Dolphins',
              eraSummary: 'Land mammals that returned to rule the seas',
              scienceSummary:
                'Front legs became flippers, nostrils migrated into blowholes, and echolocation unlocked pitch-black ocean hunting!',
              speciesIds: ['orca', 'narwhal', 'blue-whale'],
            },
          },
          {
            id: 'm-river-giant',
            label: 'Keep sturdy legs + built-in sunscreen sweat',
            traitNote: 'Chill in sunlit rivers by day, graze shores by night',
            tradeOff: 'Tied to freshwater lakes & wetlands',
            outcome: {
              title: 'Riverbank Titans & Tall Cousins',
              eraSummary: 'Order Artiodactyla’s land giants',
              scienceSummary:
                'While whales went to sea, hippos stayed in African rivers—and fellow even-toed cousins like giraffes stretched straight into the treetops!',
              speciesIds: ['hippopotamus', 'giraffe'],
            },
          },
        ],
      },
      'm-canopy-fork': {
        id: 'm-canopy-fork',
        eraLabel: '52 MYA · Lush Ancient Rainforests',
        prompt: 'Pick your nighttime canopy superpower!',
        challenge: 'How will you find hidden food in dense, moonlit trees?',
        options: [
          {
            id: 'm-hand-wings',
            label: 'Stretch finger bones into leather wings',
            traitNote: 'Become the only truly flying mammals on Earth',
            tradeOff: 'Lightweight frame built for agile flight',
            outcome: {
              title: 'Flying Mammals (Bats)',
              eraSummary: 'Masters of twilight skies & pollination',
              scienceSummary:
                'Elongated finger bones formed flexible wings—letting bats conquer night skies and pollinate hundreds of tropical fruit trees!',
              speciesIds: ['flying-fox', 'sugar-glider'],
            },
          },
          {
            id: 'm-wood-sonar',
            label: 'Keep grasping hands + tap-listening fingers',
            traitNote: 'Find hidden grubs inside solid tree bark',
            tradeOff: 'Stays anchored to forest trees',
            outcome: {
              title: 'Clever Canopy Specialists',
              eraSummary: 'Precision tools & problem-solving brains',
              scienceSummary:
                'Nimble hands and keen nighttime ears produced extraordinary specialists like Madagascar’s bark-tapping aye-aye and agile snow-forest climbers!',
              speciesIds: ['aye-aye', 'red-panda', 'ring-tailed-lemur'],
            },
          },
        ],
      },
    },
  },
];

export function resolveForkJourneyState(
  journey: EvolutionForkJourney,
  chosenOptionIds: string[],
  speciesById: Map<string, SpeciesRecord>,
): ResolvedForkState {
  const trail: ForkTrailEntry[] = [];
  let currentStep: ForkStep | null = journey.steps[journey.startStepId] ?? null;
  let outcome: ResolvedForkState['outcome'] = null;

  for (const optionId of chosenOptionIds) {
    if (!currentStep) break;
    const step: ForkStep = currentStep;
    const option: ForkOption | undefined = step.options.find((opt) => opt.id === optionId);
    if (!option) break;

    trail.push({
      stepId: step.id,
      eraLabel: step.eraLabel,
      chosenOptionId: option.id,
      chosenLabel: option.label,
    });

    if (option.outcome) {
      const species = option.outcome.speciesIds
        .map((id) => speciesById.get(id))
        .filter((s): s is SpeciesRecord => Boolean(s));
      outcome = {
        title: option.outcome.title,
        eraSummary: option.outcome.eraSummary,
        scienceSummary: option.outcome.scienceSummary,
        species,
      };
      currentStep = null;
      break;
    }

    currentStep = option.nextStepId ? journey.steps[option.nextStepId] ?? null : null;
  }

  return {
    journey,
    trail,
    currentStep,
    outcome,
  };
}
