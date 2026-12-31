import type { SpeciesRecord, TreeNode } from '../types/species';

export interface TimeMachineStop {
  mya: number;
  shortLabel: string;
  eraName: string;
  headline: string;
  story: string;
}

/**
 * Six memorable deep-time checkpoints spanning 540 million years of animal evolution.
 * Ordered from Today (0 MYA) back into Ancient Cambrian Seas (540 MYA).
 */
export const TIME_MACHINE_STOPS: TimeMachineStop[] = [
  {
    mya: 0,
    shortLabel: 'Today',
    eraName: 'Modern Earth',
    headline: 'All modern animal lineages thrive',
    story: 'From rainforest canopies to deep-sea vents, every branch on our Tree of Life is alive today.',
  },
  {
    mya: 2,
    shortLabel: '2 MYA',
    eraName: 'Ice Age',
    headline: 'Frozen plains and modern families',
    story: 'Giant mammoths and saber-toothed cats roamed alongside nearly all of today’s animal families.',
  },
  {
    mya: 55,
    shortLabel: '55 MYA',
    eraName: 'Early Mammals Era',
    headline: 'Mammals and birds burst into new worlds',
    story: 'After the dinosaur era ended, early whales, bats, primates, and colorful birds rapidly diversified.',
  },
  {
    mya: 150,
    shortLabel: '150 MYA',
    eraName: 'Age of Dinosaurs',
    headline: 'Dinosaurs rule land while ancient survivors watch',
    story: 'Sharks, turtles, crocodiles, tuataras, dragonflies, spiders, and nautilus were already thriving alongside dinosaurs!',
  },
  {
    mya: 360,
    shortLabel: '360 MYA',
    eraName: 'First Land Walkers',
    headline: 'Life steps out of water onto lush forests',
    story: 'Early amphibians, armored fish, sharks, spiders, crabs, and ancient insects pioneered Earth’s continents.',
  },
  {
    mya: 540,
    shortLabel: '540 MYA',
    eraName: 'Ancient Cambrian Seas',
    headline: 'Earth’s first animal oceans bloom',
    story: 'Before trees or dinosaurs existed, warm seas teemed with sponges, jellyfish, corals, worms, clams, and early mollusks.',
  },
];

export interface SurprisingCousinPair {
  id: string;
  label: string;
  teaser: string;
  firstId: string;
  secondId: string;
}

export const SURPRISING_COUSIN_PAIRS: SurprisingCousinPair[] = [
  {
    id: 'hippo-orca',
    label: 'Hippo & Orca',
    teaser: 'Land giant & ocean hunter',
    firstId: 'hippopotamus',
    secondId: 'orca',
  },
  {
    id: 'croc-penguin',
    label: 'Crocodile & Penguin',
    teaser: 'Closer than crocs & lizards!',
    firstId: 'saltwater-crocodile',
    secondId: 'emperor-penguin',
  },
  {
    id: 'hyrax-elephant',
    label: 'Rock Hyrax & Elephant',
    teaser: 'Tiny rock dweller & giant',
    firstId: 'rock-hyrax',
    secondId: 'african-bush-elephant',
  },
  {
    id: 'red-panda-otter',
    label: 'Red Panda & Sea Otter',
    teaser: 'Closer than giant pandas',
    firstId: 'red-panda',
    secondId: 'sea-otter',
  },
];

export interface SpeciesEngineeringProfile {
  skeleton: string;
  thermal: 'Warm-blooded' | 'Cold-blooded';
  covering: string;
  superpowerSense: string;
  lengthMeters: number;
  sizeLabel: string;
  kidComparison: string;
  originMya: number;
  isLivingTimeCapsule: boolean;
  timeCapsuleNote?: string;
}

export interface DivergenceEstimate {
  mya: number;
  ageLabel: string;
  eraName: string;
  storyNote: string;
}

export interface TimeMachineHighlight {
  stop: TimeMachineStop;
  survivingSpeciesIds: Set<string>;
  survivingNodeIds: Set<string>;
  expandedNodeIds: Set<string>;
  survivingCount: number;
  timeCapsuleCount: number;
}

const CETACEAN_FAMILIES = new Set([
  'balaenidae',
  'balaenopteridae',
  'delphinidae',
  'monodontidae',
  'phocoenidae',
  'physeteridae',
  'platanistidae',
]);

const AFROTHERIA_ORDERS = new Set([
  'proboscidea',
  'hyracoidea',
  'sirenia',
  'tubulidentata',
  'afrosoricida',
]);

export interface EverydayReference {
  id: 'rice' | 'battery' | 'ball' | 'bicycle' | 'car' | 'bus';
  label: string;
  meters: number;
  sizeLabel: string;
}

export interface SizeScaleTick {
  valueMeters: number;
  label: string;
  pct: number;
}

export interface TrueSizeScaleResult {
  scaleMaxMeters: number;
  ticks: SizeScaleTick[];
  metersA: number;
  metersB: number;
  pctA: number;
  pctB: number;
  isTinyA: boolean;
  isTinyB: boolean;
  ratioHeadline: string;
  reference: (EverydayReference & { pct: number; isTiny: boolean }) | null;
}

/**
 * Estimates when a species' living taxonomic lineage (Order / ancient Class) emerged
 * in deep time, powering the 600-Million-Year Time Machine Scrubber.
 */
export function getSpeciesLineageOriginMya(species: SpeciesRecord): {
  originMya: number;
  isLivingTimeCapsule: boolean;
  timeCapsuleNote?: string;
} {
  const id = species.id.toLowerCase();
  const phylum = species.phylum.toLowerCase();
  const cls = species.class.toLowerCase();
  const order = species.order.toLowerCase();
  const family = species.family.toLowerCase();

  // Iconic "Living Time Capsules"
  if (phylum === 'porifera') {
    return {
      originMya: 600,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Sponges have filtered Earth’s oceans for over 600 million years.',
    };
  }
  if (phylum === 'cnidaria') {
    return {
      originMya: 580,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Jellyfish and coral polyps drifted in prehistoric seas long before fish existed.',
    };
  }
  if (phylum === 'tardigrada') {
    return {
      originMya: 540,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Water bears survived all five mass extinctions since the Cambrian seas.',
    };
  }
  if (cls === 'polychaeta') {
    return {
      originMya: 540,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Bristle worms have built reef tubes since the Cambrian explosion.',
    };
  }
  if (cls === 'clitellata') {
    return {
      originMya: 400,
      isLivingTimeCapsule: false,
    };
  }
  if (id.includes('nautilus')) {
    return {
      originMya: 540,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Chambered nautilus shells look remarkably like their 500-million-year-old ancestors.',
    };
  }
  if (cls === 'bivalvia') {
    return {
      originMya: 540,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Twin-shelled clams and scallops have filtered ancient seas since the Cambrian.',
    };
  }
  if (cls === 'gastropoda') {
    const isMarine = /\b(sea|ocean|reef|conch|abalone|nudibranch|dancer|dragon|sheep)\b/i.test(
      `${species.name} ${species.habitat}`,
    );
    return {
      originMya: isMarine ? 540 : 350,
      isLivingTimeCapsule: isMarine,
      timeCapsuleNote: isMarine
        ? 'Marine snails and sea slugs trace back to early Cambrian shorelines.'
        : undefined,
    };
  }
  if (cls === 'cephalopoda') {
    return { originMya: 380, isLivingTimeCapsule: false };
  }
  if (phylum === 'echinodermata') {
    return {
      originMya: 480,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Five-sided sea stars and urchins crawled across ancient Ordovician reefs.',
    };
  }
  if (cls === 'merostomata') {
    return {
      originMya: 450,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Horseshoe crabs have patrolled coastal sandy bays virtually unchanged for 450 million years.',
    };
  }
  if (cls === 'arachnida') {
    return {
      originMya: 430,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Scorpions and spiders were among the very first animals to walk on dry land.',
    };
  }
  if (cls === 'chilopoda') {
    return {
      originMya: 420,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Centipedes were among Earth’s earliest swift land predators over 400 million years ago.',
    };
  }
  if (cls === 'malacostraca') {
    return { originMya: 400, isLivingTimeCapsule: false };
  }
  if (cls === 'insecta') {
    if (order === 'odonata') {
      return {
        originMya: 360,
        isLivingTimeCapsule: true,
        timeCapsuleNote: 'Ancient dragonflies soared with hawk-sized wings 300+ million years ago!',
      };
    }
    if (['orthoptera', 'mantodea', 'phasmatodea', 'hemiptera', 'coleoptera'].includes(order)) {
      return { originMya: 280, isLivingTimeCapsule: false };
    }
    if (order === 'hymenoptera') return { originMya: 220, isLivingTimeCapsule: false };
    if (order === 'lepidoptera') return { originMya: 190, isLivingTimeCapsule: false };
    return { originMya: 250, isLivingTimeCapsule: false };
  }
  if (cls === 'chondrichthyes') {
    return {
      originMya: 420,
      isLivingTimeCapsule: true,
      timeCapsuleNote: 'Sharks swam Earth’s oceans before the first trees or dinosaurs appeared!',
    };
  }
  if (cls === 'actinopterygii') {
    if (order === 'acipenseriformes') {
      return {
        originMya: 240,
        isLivingTimeCapsule: true,
        timeCapsuleNote: 'Sturgeons are armored living fossils virtually unchanged since dinosaur times.',
      };
    }
    if (order === 'osteoglossiformes' || order === 'anguilliformes') {
      return { originMya: 180, isLivingTimeCapsule: false };
    }
    return { originMya: 120, isLivingTimeCapsule: false };
  }
  if (cls === 'amphibia') {
    return { originMya: 240, isLivingTimeCapsule: false };
  }
  if (cls === 'reptilia') {
    if (order === 'rhynchocephalia') {
      return {
        originMya: 240,
        isLivingTimeCapsule: true,
        timeCapsuleNote: 'The tuatara is the sole living survivor of an order from the dawn of dinosaurs.',
      };
    }
    if (order === 'crocodilia') {
      return {
        originMya: 200,
        isLivingTimeCapsule: true,
        timeCapsuleNote: 'Crocodilians ambushed riverbanks alongside dinosaurs and outlasted them all.',
      };
    }
    if (order === 'testudines') {
      return {
        originMya: 220,
        isLivingTimeCapsule: true,
        timeCapsuleNote: 'Armored turtles have carried their built-in shells since the Triassic era.',
      };
    }
    return { originMya: 165, isLivingTimeCapsule: false };
  }
  if (cls === 'aves') {
    if (['struthioniformes', 'casuariiformes', 'apterygiformes'].includes(order)) {
      return { originMya: 80, isLivingTimeCapsule: false };
    }
    if (['anseriformes', 'galliformes', 'sphenisciformes', 'pelecaniformes', 'procellariiformes'].includes(order)) {
      return { originMya: 62, isLivingTimeCapsule: false };
    }
    return { originMya: 48, isLivingTimeCapsule: false };
  }
  if (cls === 'mammalia') {
    if (order === 'monotremata') {
      return {
        originMya: 165,
        isLivingTimeCapsule: true,
        timeCapsuleNote: 'Egg-laying monotremes split from other mammals during the Jurassic era!',
      };
    }
    if (order === 'diprotodontia') return { originMya: 55, isLivingTimeCapsule: false };
    if (['pilosa', 'cingulata', 'pholidota', 'eulipotyphla'].includes(order)) {
      return { originMya: 60, isLivingTimeCapsule: false };
    }
    if (order === 'primates' || order === 'rodentia' || order === 'chiroptera') {
      return { originMya: 58, isLivingTimeCapsule: false };
    }
    if (order === 'proboscidea' || order === 'hyracoidea' || order === 'sirenia') {
      return { originMya: 56, isLivingTimeCapsule: false };
    }
    if (CETACEAN_FAMILIES.has(family)) return { originMya: 45, isLivingTimeCapsule: false };
    if (order === 'perissodactyla') return { originMya: 55, isLivingTimeCapsule: false };
    if (order === 'carnivora' || order === 'artiodactyla') return { originMya: 48, isLivingTimeCapsule: false };
    return { originMya: 50, isLivingTimeCapsule: false };
  }

  return { originMya: 100, isLivingTimeCapsule: false };
}

/**
 * Computes which branches on the taxonomy tree already existed at a given deep-time stop (MYA).
 */
export function computeTimeMachineHighlight(
  root: TreeNode,
  mya: number,
): TimeMachineHighlight | null {
  if (mya <= 0) return null;
  const stop =
    TIME_MACHINE_STOPS.find((s) => s.mya === mya) ??
    TIME_MACHINE_STOPS[TIME_MACHINE_STOPS.length - 1];

  const survivingSpeciesIds = new Set<string>();
  const survivingNodeIds = new Set<string>();
  const expandedNodeIds = new Set<string>();
  let timeCapsuleCount = 0;

  const walk = (node: TreeNode) => {
    if (node.rank === 'species' && node.speciesRecord) {
      const origin = getSpeciesLineageOriginMya(node.speciesRecord);
      if (origin.originMya >= mya) {
        survivingSpeciesIds.add(node.speciesRecord.id);
        if (origin.isLivingTimeCapsule) {
          timeCapsuleCount += 1;
        }
        for (const ancestorId of node.pathIds) {
          survivingNodeIds.add(ancestorId);
          // Expand down to Class / major clade level automatically so kids see surviving groups cleanly
          const lastEvoSegment = ancestorId.startsWith('evo:')
            ? ancestorId.split('>').pop() ?? ''
            : '';
          if (
            ancestorId === 'root' ||
            ancestorId.startsWith('kingdom:') ||
            ancestorId.startsWith('phylum:') ||
            lastEvoSegment.startsWith('kingdom:') ||
            lastEvoSegment.startsWith('clade:') ||
            lastEvoSegment.startsWith('phylum:')
          ) {
            expandedNodeIds.add(ancestorId);
          }
        }
      }
      return;
    }

    for (const child of node.children) {
      walk(child);
    }
  };

  walk(root);

  return {
    stop,
    survivingSpeciesIds,
    survivingNodeIds,
    expandedNodeIds,
    survivingCount: survivingSpeciesIds.size,
    timeCapsuleCount,
  };
}

/**
 * Estimates when two real animals last shared a common ancestor on the Tree of Life,
 * reflecting true evolutionary biology (including Archosaurs, Whippomorpha, Afrotheria, and Deuterostomes).
 */
export function estimateDivergenceAge(
  a: SpeciesRecord,
  b: SpeciesRecord,
): DivergenceEstimate {
  if (a.id === b.id) {
    return {
      mya: 0,
      ageLabel: 'Same species',
      eraName: 'Today',
      storyNote: 'You picked the exact same animal!',
    };
  }

  const phylumA = a.phylum.toLowerCase();
  const phylumB = b.phylum.toLowerCase();
  const clsA = a.class.toLowerCase();
  const clsB = b.class.toLowerCase();
  const orderA = a.order.toLowerCase();
  const orderB = b.order.toLowerCase();
  const famA = a.family.toLowerCase();
  const famB = b.family.toLowerCase();
  const genA = a.genus.toLowerCase();
  const genB = b.genus.toLowerCase();

  if (genA === genB) {
    return {
      mya: 4,
      ageLabel: '~4 million years ago',
      eraName: 'Before the Ice Age',
      storyNote: 'Ultra-close cousins in the very same genus!',
    };
  }

  if (famA === famB) {
    return {
      mya: 18,
      ageLabel: '~18 million years ago',
      eraName: 'Miocene Woodlands & Seas',
      storyNote: `Close family cousins sharing Family ${a.family}.`,
    };
  }

  if (orderA === orderB) {
    if (orderA === 'artiodactyla') {
      const aWhale = CETACEAN_FAMILIES.has(famA);
      const bWhale = CETACEAN_FAMILIES.has(famB);
      if ((aWhale && famB === 'hippopotamidae') || (bWhale && famA === 'hippopotamidae')) {
        return {
          mya: 55,
          ageLabel: '~55 million years ago',
          eraName: 'Early Mammals Era',
          storyNote: 'Whales and hippos are each other’s closest living cousins—their ancestor waded in warm coastal swamps!',
        };
      }
      if (aWhale && bWhale) {
        return {
          mya: 34,
          ageLabel: '~34 million years ago',
          eraName: 'Ancient Whale Oceans',
          storyNote: 'Both belong to the ocean-going whale and dolphin branch!',
        };
      }
      return {
        mya: 58,
        ageLabel: '~58 million years ago',
        eraName: 'Early Mammals Era',
        storyNote: 'Even-toed grazers and ocean whales both branch from Order Artiodactyla.',
      };
    }

    if (orderA === 'carnivora') {
      const musteloid = new Set(['ailuridae', 'mustelidae', 'procyonidae']);
      if (musteloid.has(famA) && musteloid.has(famB)) {
        return {
          mya: 35,
          ageLabel: '~35 million years ago',
          eraName: 'Ancient Forests',
          storyNote: 'Red pandas, otters, raccoons, and badgers sit on the same Carnivora super-branch!',
        };
      }
      return {
        mya: 46,
        ageLabel: '~46 million years ago',
        eraName: 'Early Mammals Era',
        storyNote: 'Both descend from agile early Carnivora hunters and climbers.',
      };
    }

    if (orderA === 'squamata') {
      return {
        mya: 155,
        ageLabel: '~155 million years ago',
        eraName: 'Age of Dinosaurs',
        storyNote: 'Snakes evolved from four-legged lizard ancestors right during the dinosaur era!',
      };
    }

    return {
      mya: 45,
      ageLabel: '~45 million years ago',
      eraName: 'Early Modern Biomes',
      storyNote: `Order ${a.order} cousins that specialized for different homes.`,
    };
  }

  if (clsA === clsB) {
    if (clsA === 'mammalia') {
      if (orderA === 'monotremata' || orderB === 'monotremata') {
        return {
          mya: 180,
          ageLabel: '~180 million years ago',
          eraName: 'Jurassic Dinosaur Era',
          storyNote: 'Egg-laying monotremes branched off early while giant dinosaurs walked overhead.',
        };
      }
      if (orderA === 'diprotodontia' || orderB === 'diprotodontia') {
        return {
          mya: 160,
          ageLabel: '~160 million years ago',
          eraName: 'Age of Dinosaurs',
          storyNote: 'Pouched marsupials and placental mammals split during the Jurassic era.',
        };
      }
      if (AFROTHERIA_ORDERS.has(orderA) && AFROTHERIA_ORDERS.has(orderB)) {
        return {
          mya: 64,
          ageLabel: '~64 million years ago',
          eraName: 'Just After Dinosaurs',
          storyNote: 'Elephants, manatees, and tiny rock hyraxes share a surprising African ancestor branch (Afrotheria)!',
        };
      }
      return {
        mya: 90,
        ageLabel: '~90 million years ago',
        eraName: 'Late Dinosaur Era',
        storyNote: 'Their small, furry mammal ancestors scurried through forests in the shadows of dinosaurs.',
      };
    }

    if (clsA === 'aves') {
      return {
        mya: 72,
        ageLabel: '~72 million years ago',
        eraName: 'Final Days of Dinosaurs',
        storyNote: 'Early feathered bird lineages were already flying before the asteroid ended non-bird dinosaurs.',
      };
    }

    if (clsA === 'reptilia') {
      if (orderA === 'crocodilia' || orderB === 'crocodilia') {
        return {
          mya: 255,
          ageLabel: '~255 million years ago',
          eraName: 'Before the First Dinosaurs',
          storyNote: 'Surprisingly, crocodiles split from lizards and snakes even earlier than they split from birds!',
        };
      }
      return {
        mya: 250,
        ageLabel: '~250 million years ago',
        eraName: 'Dawn of the Triassic',
        storyNote: 'Ancient reptile groups branched apart right as the first dinosaurs began to emerge.',
      };
    }

    if (clsA === 'amphibia') {
      return {
        mya: 290,
        ageLabel: '~290 million years ago',
        eraName: 'Ancient Coal Swamps',
        storyNote: 'Frogs and salamanders parted ways in lush prehistoric wetlands.',
      };
    }

    if (clsA === 'actinopterygii') {
      if (orderA === 'acipenseriformes' || orderB === 'acipenseriformes') {
        return {
          mya: 340,
          ageLabel: '~340 million years ago',
          eraName: 'Ancient River Seas',
          storyNote: 'Sturgeons split off from modern bony fish long before the first dinosaurs.',
        };
      }
      return {
        mya: 180,
        ageLabel: '~180 million years ago',
        eraName: 'Jurassic Oceans',
        storyNote: 'Ray-finned fish exploded into thousands of dazzling shapes across reefs and rivers.',
      };
    }

    if (clsA === 'chondrichthyes') {
      return {
        mya: 250,
        ageLabel: '~250 million years ago',
        eraName: 'Ancient Shark Seas',
        storyNote: 'Sharks, skates, and rays split into sleek swimmers and wing-like gliders.',
      };
    }

    if (clsA === 'cephalopoda') {
      const hasNautilus = a.id.includes('nautilus') || b.id.includes('nautilus');
      return {
        mya: hasNautilus ? 415 : 270,
        ageLabel: hasNautilus ? '~415 million years ago' : '~270 million years ago',
        eraName: hasNautilus ? 'Ancient Coral Seas' : 'Before the First Dinosaurs',
        storyNote: hasNautilus
          ? 'The shelled nautilus split from soft-bodied octopuses and squids over 400 million years ago!'
          : 'Clever octopuses and swift squids branched apart before the first dinosaurs appeared.',
      };
    }

    if (clsA === 'insecta') {
      return {
        mya: 310,
        ageLabel: '~310 million years ago',
        eraName: 'Giant Fern Forests',
        storyNote: 'Insects were the very first animals on Earth to evolve powered flight!',
      };
    }

    return {
      mya: 360,
      ageLabel: '~360 million years ago',
      eraName: 'First Land Walkers Era',
      storyNote: `Ancient cousins within Class ${a.class}.`,
    };
  }

  if (phylumA === phylumB) {
    if (phylumA === 'chordata') {
      // Famous Archosaur twist: Crocodilia + Aves (~245 MYA — closer than Crocodilia + Lizards!)
      if (
        (orderA === 'crocodilia' && clsB === 'aves') ||
        (orderB === 'crocodilia' && clsA === 'aves')
      ) {
        return {
          mya: 245,
          ageLabel: '~245 million years ago',
          eraName: 'Early Dinosaur Era',
          storyNote: 'Plot twist! Birds and crocodiles are both Archosaurs—closer cousins than crocodiles are to lizards!',
        };
      }

      const amniotes = new Set(['mammalia', 'aves', 'reptilia']);
      if (amniotes.has(clsA) && amniotes.has(clsB)) {
        if ((clsA === 'aves' && clsB === 'reptilia') || (clsB === 'aves' && clsA === 'reptilia')) {
          return {
            mya: 265,
            ageLabel: '~265 million years ago',
            eraName: 'Before the First Dinosaurs',
            storyNote: 'Birds evolved directly from feathered dinosaurs, making reptiles their closest relatives.',
          };
        }
        return {
          mya: 320,
          ageLabel: '~320 million years ago',
          eraName: 'Before the First Dinosaurs',
          storyNote: 'Early mammal ancestors and early reptile/bird ancestors split in ancient swamp forests.',
        };
      }

      if (clsA === 'amphibia' || clsB === 'amphibia') {
        if (clsA !== 'actinopterygii' && clsB !== 'actinopterygii' && clsA !== 'chondrichthyes' && clsB !== 'chondrichthyes') {
          return {
            mya: 355,
            ageLabel: '~355 million years ago',
            eraName: 'First Land Walkers',
            storyNote: 'Their shared four-legged ancestor was one of the first vertebrates to step onto land.',
          };
        }
      }

      if (clsA === 'chondrichthyes' || clsB === 'chondrichthyes') {
        return {
          mya: 450,
          ageLabel: '~450 million years ago',
          eraName: 'Ancient Coral Seas',
          storyNote: 'Cartilage-skeleton sharks split from all bony fish and land vertebrates in ancient oceans.',
        };
      }

      return {
        mya: 430,
        ageLabel: '~430 million years ago',
        eraName: 'Ancient Jawed Fish Era',
        storyNote: 'Ray-finned fish and the lobe-finned ancestors of all land vertebrates parted ways in prehistoric seas.',
      };
    }

    if (phylumA === 'arthropoda') {
      return {
        mya: 520,
        ageLabel: '~520 million years ago',
        eraName: 'Cambrian Explosion',
        storyNote: 'Joint-legged arthropods split into spiders, crustaceans, and insects in ancient oceans.',
      };
    }

    if (phylumA === 'mollusca') {
      return {
        mya: 530,
        ageLabel: '~530 million years ago',
        eraName: 'Cambrian Explosion',
        storyNote: 'Octopuses, snails, and clams all grew from a soft-bodied ocean mollusk ancestor.',
      };
    }

    return {
      mya: 510,
      ageLabel: '~510 million years ago',
      eraName: 'Ancient Cambrian Seas',
      storyNote: `Deep cousins sharing Phylum ${a.phylum}.`,
    };
  }

  // Different Phyla
  if (phylumA === 'porifera' || phylumB === 'porifera') {
    return {
      mya: 650,
      ageLabel: '~650 million years ago',
      eraName: 'Earth’s Very First Animals',
      storyNote: 'Sponges branched off near the very base of the Animal Kingdom over 600 million years ago!',
    };
  }
  if (phylumA === 'cnidaria' || phylumB === 'cnidaria') {
    return {
      mya: 600,
      ageLabel: '~600 million years ago',
      eraName: 'Warm Prehistoric Oceans',
      storyNote: 'Jellyfish and corals split from two-sided animals long before the Cambrian explosion.',
    };
  }
  if (
    (phylumA === 'chordata' && phylumB === 'echinodermata') ||
    (phylumB === 'chordata' && phylumA === 'echinodermata')
  ) {
    return {
      mya: 550,
      ageLabel: '~550 million years ago',
      eraName: 'Ancient Cambrian Seas',
      storyNote: 'Surprise! Sea stars and urchins sit on the same Deuterostome super-branch as animals with backbones!',
    };
  }
  if (
    (phylumA === 'arthropoda' && phylumB === 'tardigrada') ||
    (phylumB === 'arthropoda' && phylumA === 'tardigrada')
  ) {
    return {
      mya: 545,
      ageLabel: '~545 million years ago',
      eraName: 'Ancient Cambrian Seas',
      storyNote: 'Tiny water bears and joint-legged arthropods share an ancient legged molting ancestor!',
    };
  }
  if (
    (phylumA === 'mollusca' && phylumB === 'annelida') ||
    (phylumB === 'mollusca' && phylumA === 'annelida')
  ) {
    return {
      mya: 545,
      ageLabel: '~545 million years ago',
      eraName: 'Ancient Cambrian Seas',
      storyNote: 'Mollusks and ringed worms share a soft-bodied ancient ocean ancestor (Lophotrochozoa).',
    };
  }

  return {
    mya: 580,
    ageLabel: '~580 million years ago',
    eraName: 'Ancient Prehistoric Oceans',
    storyNote: 'Their shared ancestor was a tiny, soft-bodied pioneer drifting in Earth’s earliest seas.',
  };
}

const SIZE_OVERRIDES_METERS: Record<string, number> = {
  'blue-whale': 27,
  'humpback-whale': 15,
  'whale-shark': 12,
  'giant-squid': 11,
  'basking-shark': 8.5,
  'orca': 8,
  'giant-oarfish': 8,
  'giant-manta-ray': 6.5,
  'saltwater-crocodile': 5.5,
  'green-anaconda': 5.5,
  'giraffe': 5.4,
  'narwhal': 5.0,
  'great-white-shark': 5.0,
  'pelagic-thresher-shark': 4.8,
  'beluga-whale': 4.5,
  'beluga-sturgeon': 4.5,
  'gharial': 4.5,
  'king-cobra': 4.2,
  'african-bush-elephant': 4.0,
  'hippopotamus': 4.0,
  'american-alligator': 3.8,
  'smalltooth-sawfish': 4.2,
  'japanese-spider-crab': 3.6,
  'black-rhinoceros': 3.5,
  'wandering-albatross': 3.2,
  'west-indian-manatee': 3.2,
  'walrus': 3.2,
  'ocean-sunfish': 3.0,
  'american-bison': 3.0,
  'indo-pacific-sailfish': 3.0,
  'komodo-dragon': 2.8,
  'bengal-tiger': 2.8,
  'moose': 2.7,
  'common-ostrich': 2.5,
  'polar-bear': 2.5,
  'bottlenose-dolphin': 2.6,
  'electric-eel': 2.3,
  'arapaima': 2.5,
  'african-lion': 2.4,
  'california-condor': 2.8,
  'plains-zebra': 2.4,
  'malayan-tapir': 2.2,
  'okapi': 2.1,
  'bactrian-camel': 2.2,
  'giant-anteater': 2.0,
  'leatherback-sea-turtle': 2.0,
  'grizzly-bear': 2.2,
  'giant-pacific-octopus': 3.0,
  'giant-tube-worm': 2.0,
  'reindeer': 1.9,
  'eastern-gorilla': 1.7,
  'giant-panda': 1.6,
  'red-kangaroo': 1.6,
  'jaguar': 1.6,
  'japanese-giant-salamander': 1.4,
  'capybara': 1.25,
  'emperor-penguin': 1.15,
  'giant-clam': 1.2,
  'sea-otter': 1.2,
  'chimpanzee': 1.2,
  'cheetah': 1.35,
  'gray-wolf': 1.35,
  'borneo-orangutan': 1.35,
  'snow-leopard': 1.2,
  'bald-eagle': 1.0,
  'harpy-eagle': 1.0,
  'secretarybird': 1.3,
  'southern-cassowary': 1.6,
  'emu': 1.7,
  'shoebill': 1.3,
  'sandhill-crane': 1.2,
  'greater-flamingo': 1.3,
  'mute-swan': 1.4,
  'great-blue-heron': 1.2,
  'red-panda': 0.6,
  'platypus': 0.5,
  'koala': 0.75,
  'common-wombat': 0.95,
  'quokka': 0.48,
  'rock-hyrax': 0.45,
  'fennec-fox': 0.35,
  'meerkat': 0.32,
  'sugar-glider': 0.25,
  'european-hedgehog': 0.25,
  'tuatara': 0.6,
  'goliath-frog': 0.32,
  'axolotl': 0.23,
  'coconut-crab': 0.9,
  'american-lobster': 0.5,
  'peacock-mantis-shrimp': 0.14,
  'chambered-nautilus': 0.2,
  'blue-ringed-octopus': 0.12,
  'dumbo-octopus': 0.25,
  'bee-hummingbird': 0.06,
  'ruby-throated-hummingbird': 0.09,
  'monarch-butterfly': 0.1,
  'atlas-moth': 0.25,
  'blue-morpho-butterfly': 0.15,
  'goliath-beetle': 0.11,
  'emperor-scorpion': 0.18,
  'mexican-redknee-tarantula': 0.13,
  'peacock-jumping-spider': 0.005,
  'leaf-sheep-sea-slug': 0.006,
  'blue-dragon-sea-slug': 0.03,
  'christmas-tree-worm': 0.04,
  'clownfish': 0.1,
  'strawberry-poison-dart-frog': 0.02,
  'golden-poison-frog': 0.05,
  'desert-rain-frog': 0.05,
  'immortal-jellyfish': 0.005,
  'tardigrade': 0.0005,
};

const SUPERPOWER_OVERRIDES: Record<string, string> = {
  'platypus': 'Electroreception — detects tiny electric pulses from underwater prey',
  'peacock-mantis-shrimp': '16-channel color & polarized vision + supersonic punch',
  'orca': 'Precision 3D echolocation & family dialect calls',
  'bottlenose-dolphin': '3D sonar echolocation that sees inside sand & schools',
  'narwhal': 'Spiral tusk packed with 10 million ocean-sensing nerve endings',
  'blue-whale': 'Ultra-low songs heard across hundreds of miles of ocean',
  'humpback-whale': 'Complex evolving songs & bubble-net team hunting',
  'african-bush-elephant': 'Feels low-frequency rumbles miles away through its feet',
  'great-white-shark': 'Ampullae of Lorenzini sense faint heartbeats in water',
  'hammerhead-shark': '360° vision & wide hammerhead electric-field radar',
  'goblin-shark': 'Slingshot jaws & electric snout for pitch-black deep water',
  'electric-eel': 'Generates electric radar pulses & high-voltage stuns',
  'banded-archerfish': 'Calculates underwater refraction to shoot water-jet bullseyes',
  'peacock-jumping-spider': 'Telescopic front eyes & rainbow vibration dance',
  'diving-bell-spider': 'Weaves an underwater silk air bubble like a scuba tank',
  'emperor-scorpion': 'Glows neon blue-green under ultraviolet moonlight',
  'leaf-sheep-sea-slug': 'Solar-powered! Borrows algae chloroplasts to eat sunlight',
  'blue-dragon-sea-slug': 'Stores stinging cells borrowed from jellyfish meals',
  'giant-pacific-octopus': 'Tastes with 2,000 suckers & instant shape/color camouflage',
  'flamboyant-cuttlefish': 'Flashes hypnotic living color waves across its skin',
  'firefly-squid': 'Lights up midnight seas with glowing blue bioluminescence',
  'monarch-butterfly': 'Built-in magnetic compass & sun clock for 3,000-mile flights',
  'eastern-firefly': 'Cold chemical glow flashes secret twilight codes',
  'barn-owl': 'Asymmetric ears pinpoint rustling prey in total darkness',
  'peregrine-falcon': 'High-speed dive vision tracks targets over 200 mph',
  'superb-lyrebird': 'Acoustic mimicry copies dozens of forest birds & sounds',
  'tuatara': 'Has a hidden light-sensing "third eye" on top of its head',
  'panther-chameleon': '360° independent rotating eyes & crystal color shifting',
  'ball-python': 'Infrared heat pits see warm bodies in pitch darkness',
  'king-cobra': 'Flicking forked tongue maps scent trails in stereo',
  'axolotl': 'Regrows entire limbs, heart tissue, and spinal cord',
  'wood-frog': 'Freezes solid in winter using natural sugar antifreeze',
  'tardigrade': 'Enters glass-like "tun" state to survive extreme space vacuum',
  'immortal-jellyfish': 'Can rewind its own cells back into a youthful polyp',
  'chambered-nautilus': 'Adjusts gas chambers like a submarine ballast tank',
  'christmas-tree-worm': 'Light-sensitive feathery crowns snap shut in a millisecond',
  'giant-tube-worm': 'Lives on volcanic vent chemistry with zero sunlight or mouth',
  'rock-hyrax': 'Rubbery suction-grip footpads climb steep cliffs effortlessly',
  'aye-aye': 'Taps tree bark and listens with huge ears like a wood-sonar',
  'flying-fox': 'Keen twilight night-vision & flower-scent navigation',
  'large-flying-fox': 'Keen twilight night-vision & flower-scent navigation',
  'giant-manta-ray': 'Largest brain-to-body ratio of any fish & gentle filter wings',
};

function defaultSizeMeters(species: SpeciesRecord): number {
  const cls = species.class.toLowerCase();
  const order = species.order.toLowerCase();
  const id = species.id.toLowerCase();

  if (SIZE_OVERRIDES_METERS[id] !== undefined) return SIZE_OVERRIDES_METERS[id];

  if (cls === 'mammalia') {
    if (order === 'rodentia' || order === 'chiroptera') return 0.35;
    if (order === 'primates') return 0.7;
    if (order === 'artiodactyla' || order === 'perissodactyla') return 2.2;
    if (order === 'carnivora') return 1.1;
    return 0.9;
  }
  if (cls === 'aves') {
    if (order === 'passeriformes') return 0.22;
    if (order === 'strigiformes' || order === 'accipitriformes') return 0.65;
    if (order === 'pelecaniformes' || order === 'gruiformes') return 1.1;
    return 0.45;
  }
  if (cls === 'reptilia') {
    if (order === 'crocodilia') return 3.0;
    if (order === 'testudines') return 0.85;
    if (id.includes('snake') || id.includes('boa') || id.includes('python')) return 1.6;
    return 0.45;
  }
  if (cls === 'amphibia') {
    if (order === 'urodela') return 0.22;
    return 0.08;
  }
  if (cls === 'actinopterygii') {
    if (id.includes('tuna') || id.includes('barracuda') || id.includes('grouper')) return 2.0;
    return 0.35;
  }
  if (cls === 'chondrichthyes') return 2.4;
  if (cls === 'cephalopoda') return 0.45;
  if (cls === 'gastropoda') return 0.12;
  if (cls === 'bivalvia') return 0.18;
  if (cls === 'insecta') return 0.06;
  if (cls === 'arachnida') return 0.06;
  if (cls === 'malacostraca') return 0.25;
  if (cls === 'anthozoa') return 0.35;
  if (cls === 'scyphozoa' || cls === 'hydrozoa') return 0.3;
  if (cls === 'asteroidea' || cls === 'echinoidea') return 0.2;
  if (cls === 'demospongiae') return 0.4;
  if (cls === 'polychaeta' || cls === 'clitellata') return 0.15;
  if (cls === 'eutardigrada') return 0.0005;
  return 0.5;
}

export function formatSizeLabel(meters: number): string {
  if (meters < 0.01) {
    const mm = meters * 1000;
    return `${mm < 1 ? mm.toFixed(1) : Math.round(mm)} mm`;
  }
  if (meters < 1) {
    return `${Math.round(meters * 100)} cm`;
  }
  const feet = (meters * 3.28084).toFixed(meters >= 10 ? 0 : 1);
  return `${meters >= 10 ? Math.round(meters) : meters.toFixed(1)} m (${feet} ft)`;
}

export function describeKidComparison(meters: number): string {
  if (meters < 0.002) return 'Microscopic — smaller than a grain of sand';
  if (meters < 0.025) return 'About the size of a thumbnail';
  if (meters < 0.12) return 'Fits in the palm of your hand';
  if (meters < 0.35) return 'About the size of a soccer ball';
  if (meters < 0.85) return 'About the size of a backpack';
  if (meters < 1.65) return 'About as long as a bicycle';
  if (meters < 3.2) return 'About as long as a ping-pong table';
  if (meters < 6.5) return 'About as long as a family car';
  if (meters < 14) return 'About as long as a school bus';
  return 'Longer than two school buses end-to-end';
}

const EVERYDAY_REFERENCES: EverydayReference[] = [
  { id: 'rice', label: 'Grain of rice', meters: 0.006, sizeLabel: '6 mm' },
  { id: 'battery', label: 'AA battery', meters: 0.05, sizeLabel: '5 cm' },
  { id: 'ball', label: 'Soccer ball', meters: 0.22, sizeLabel: '22 cm' },
  { id: 'bicycle', label: 'Bicycle', meters: 1.7, sizeLabel: '1.7 m (5.6 ft)' },
  { id: 'car', label: 'Family car', meters: 4.5, sizeLabel: '4.5 m (14.8 ft)' },
  { id: 'bus', label: 'School bus', meters: 12, sizeLabel: '12 m (39 ft)' },
];

function pickNiceRulerStep(maxVal: number): number {
  const targetStep = maxVal / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(targetStep, 0.0001))));
  const normalized = targetStep / magnitude;
  let niceNorm = 1;
  if (normalized <= 1) niceNorm = 1;
  else if (normalized <= 2) niceNorm = 2;
  else if (normalized <= 2.5) niceNorm = 2.5;
  else if (normalized <= 5) niceNorm = 5;
  else niceNorm = 10;
  return niceNorm * magnitude;
}

function formatTickLabel(meters: number, scaleMax: number): string {
  if (meters === 0) return '0';
  if (scaleMax < 0.05) {
    const mm = meters * 1000;
    return `${Number(mm.toFixed(1))} mm`;
  }
  if (scaleMax < 1.5) {
    const cm = meters * 100;
    return `${Number(cm.toFixed(1))} cm`;
  }
  return `${Number(meters.toFixed(1))} m`;
}

function formatRatioHeadline(
  nameA: string,
  metersA: number,
  nameB: string,
  metersB: number,
): string {
  const bigger = metersA >= metersB ? { name: nameA, m: metersA } : { name: nameB, m: metersB };
  const smaller = metersA >= metersB ? { name: nameB, m: metersB } : { name: nameA, m: metersA };
  const ratio = bigger.m / Math.max(smaller.m, 0.0001);

  if (ratio < 1.15) {
    return `${nameA} and ${nameB} are about the same length`;
  }
  if (ratio < 10) {
    const rounded = Number(ratio.toFixed(1));
    const display = Number.isInteger(rounded) ? `${rounded}×` : `${rounded}×`;
    return `${bigger.name} is ${display} longer than ${smaller.name}`;
  }
  if (ratio < 1000) {
    return `${bigger.name} is ~${Math.round(ratio)}× longer than ${smaller.name}`;
  }
  return `${bigger.name} is ~${Math.round(ratio).toLocaleString()}× longer than ${smaller.name}`;
}

/**
 * Computes a TRUE LINEAR proportional size comparison for two animals, complete with
 * evenly spaced ruler ticks and an auto-matched everyday reference object on the exact same scale.
 */
export function computeTrueSizeScale(
  speciesA: SpeciesRecord,
  speciesB: SpeciesRecord,
): TrueSizeScaleResult {
  const metersA = defaultSizeMeters(speciesA);
  const metersB = defaultSizeMeters(speciesB);
  const maxAnimal = Math.max(metersA, metersB);

  // Pick the most intuitive everyday object that sits comfortably within the same ruler scale
  let chosenRef: EverydayReference | null = null;
  for (const ref of EVERYDAY_REFERENCES) {
    if (ref.meters <= maxAnimal * 1.25) {
      chosenRef = ref;
    }
  }
  if (!chosenRef) {
    chosenRef = EVERYDAY_REFERENCES[0];
  }

  // Keep the ruler tightly fitted to the larger animal (and reference if it isn't much bigger)
  const rawMax = Math.max(
    maxAnimal,
    chosenRef.meters <= maxAnimal * 1.35 ? chosenRef.meters : maxAnimal,
  );
  const step = pickNiceRulerStep(rawMax);
  const scaleMaxMeters = Math.ceil(rawMax / step) * step;

  const ticks: SizeScaleTick[] = [];
  const tickCount = Math.round(scaleMaxMeters / step);
  for (let i = 0; i <= tickCount; i++) {
    const valueMeters = Number((i * step).toPrecision(6));
    ticks.push({
      valueMeters,
      label: formatTickLabel(valueMeters, scaleMaxMeters),
      pct: (i / tickCount) * 100,
    });
  }

  const pctA = Math.min(100, (metersA / scaleMaxMeters) * 100);
  const pctB = Math.min(100, (metersB / scaleMaxMeters) * 100);
  const refPct = Math.min(100, (chosenRef.meters / scaleMaxMeters) * 100);

  return {
    scaleMaxMeters,
    ticks,
    metersA,
    metersB,
    pctA,
    pctB,
    isTinyA: pctA < 2,
    isTinyB: pctB < 2,
    ratioHeadline: formatRatioHeadline(speciesA.name, metersA, speciesB.name, metersB),
    reference: {
      ...chosenRef,
      pct: refPct,
      isTiny: refPct < 2,
    },
  };
}

/**
 * Returns a complete "Nature's Engineering" profile for any of our 300 species,
 * ready for both Side-by-Side Comparison Blueprints and Phase 2 Mystery Scanners.
 */
export function getSpeciesEngineeringProfile(
  species: SpeciesRecord,
): SpeciesEngineeringProfile {
  const id = species.id.toLowerCase();
  const phylum = species.phylum.toLowerCase();
  const cls = species.class.toLowerCase();
  const order = species.order.toLowerCase();

  let skeleton = 'Bony spine & skeleton';
  if (cls === 'chondrichthyes') skeleton = 'Flexible cartilage frame';
  else if (phylum === 'arthropoda') skeleton = 'Jointed outer armor (exoskeleton)';
  else if (cls === 'cephalopoda') skeleton = id.includes('nautilus') ? 'Chambered spiral shell' : 'No bones — pure flexible muscle';
  else if (cls === 'gastropoda') skeleton = id.includes('slug') || id.includes('nudibranch') || id.includes('dancer') || id.includes('dragon') || id.includes('sheep') ? 'Soft shell-free body' : 'Coiled protective shell';
  else if (cls === 'bivalvia') skeleton = 'Twin hinged mineral shells';
  else if (phylum === 'echinodermata') skeleton = 'Internal calcium plates & spines';
  else if (phylum === 'annelida') skeleton = 'Fluid-filled segmented rings';
  else if (phylum === 'cnidaria') skeleton = cls === 'anthozoa' && id.includes('coral') ? 'Reef-building stony cup' : 'Soft water-supported body';
  else if (phylum === 'porifera') skeleton = 'Springy porous mineral & fiber mesh';
  else if (phylum === 'tardigrada') skeleton = 'Tiny flexible cuticle (no bones)';

  const thermal: 'Warm-blooded' | 'Cold-blooded' =
    cls === 'mammalia' || cls === 'aves' ? 'Warm-blooded' : 'Cold-blooded';

  let covering = 'Protective skin';
  if (cls === 'mammalia') {
    if (id.includes('pangolin') || id.includes('armadillo')) covering = 'Armored keratin plates';
    else if (id.includes('whale') || id.includes('dolphin') || id.includes('orca') || id.includes('narwhal') || id.includes('hippo') || id.includes('manatee')) covering = 'Smooth sleek skin & blubber';
    else if (id.includes('hedgehog') || id.includes('echidna')) covering = 'Soft fur & defensive spines';
    else covering = 'Insulating fur or hair';
  } else if (cls === 'aves') {
    covering = 'Precision-interlocking feathers';
  } else if (cls === 'reptilia') {
    covering = order === 'testudines' ? 'Fused bony shell & dry scales' : 'Moisture-locking dry scales';
  } else if (cls === 'amphibia') {
    covering = 'Smooth, breathable moist skin';
  } else if (cls === 'actinopterygii') {
    covering = 'Streamlined scales & ray fins';
  } else if (cls === 'chondrichthyes') {
    covering = 'Tooth-like hydro-scales (denticles)';
  } else if (cls === 'insecta') {
    covering = order === 'lepidoptera' ? 'Microscopic rainbow wing scales' : 'Lightweight armored plates';
  } else if (cls === 'arachnida') {
    covering = 'Vibration-sensing bristles & armor';
  } else if (cls === 'malacostraca') {
    covering = 'Hard mineral-reinforced shell';
  } else if (phylum === 'mollusca') {
    covering = cls === 'cephalopoda' ? 'Color-shifting mantle skin' : 'Soft muscular mantle';
  } else if (phylum === 'echinodermata') {
    covering = 'Spiny skin & tiny tube feet';
  } else if (phylum === 'annelida') {
    covering = cls === 'polychaeta' ? 'Ringed segments & feathery plumes' : 'Smooth moist body rings';
  } else if (phylum === 'cnidaria') {
    covering = 'Soft tentacles with microscopic stingers';
  } else if (phylum === 'porifera') {
    covering = 'Pore-covered living filter walls';
  } else if (phylum === 'tardigrada') {
    covering = 'Plump segmented waterproof skin';
  }

  let superpowerSense = SUPERPOWER_OVERRIDES[id];
  if (!superpowerSense) {
    if (cls === 'mammalia') {
      if (order === 'chiroptera') superpowerSense = 'High-frequency echolocation maps insects in the dark';
      else if (order === 'carnivora') superpowerSense = 'Ultra-sharp smell & keen low-light hunting vision';
      else if (order === 'primates') superpowerSense = '3D depth vision & nimble problem-solving hands';
      else if (order === 'rodentia') superpowerSense = 'Sensitive whiskers & ever-growing chisel teeth';
      else superpowerSense = 'Keen hearing, smell, and temperature regulation';
    } else if (cls === 'aves') {
      if (order === 'strigiformes') superpowerSense = 'Silent flight feathers & pinpoint night hearing';
      else if (order === 'accipitriformes' || order === 'falconiformes') superpowerSense = 'Telescopic eyesight spots tiny movement from high skies';
      else if (order === 'sphenisciformes') superpowerSense = 'Clear underwater vision & torpedo-fast flipper wings';
      else superpowerSense = 'Four-color ultraviolet vision & magnetic migration sense';
    } else if (cls === 'reptilia') {
      if (id.includes('snake') || id.includes('boa') || id.includes('python')) superpowerSense = 'Ground-vibration sensing & stereo scent-tracking tongue';
      else if (order === 'crocodilia') superpowerSense = 'Pressure-sensing jaw dots feel tiny ripples in murky water';
      else if (order === 'testudines') superpowerSense = 'Earth’s magnetic field navigation across entire oceans';
      else superpowerSense = 'Sharp daylight vision & moisture-saving desert armor';
    } else if (cls === 'amphibia') {
      superpowerSense = 'Breathes & drinks directly through sensitive moist skin';
    } else if (cls === 'actinopterygii') {
      superpowerSense = 'Lateral-line motion radar senses every ripple in water';
    } else if (cls === 'chondrichthyes') {
      superpowerSense = 'Electro-sensing pores detect tiny bio-electric fields';
    } else if (cls === 'cephalopoda') {
      superpowerSense = 'Instant camouflage skin & three-heart jet propulsion';
    } else if (cls === 'gastropoda') {
      superpowerSense = 'Chemical-sensing feeler stalks & gripping muscular foot';
    } else if (cls === 'bivalvia') {
      superpowerSense = 'Light-sensing mantle edges & living ocean-water filtration';
    } else if (cls === 'insecta') {
      superpowerSense = 'Compound panoramic eyes & chemical-sensing antennae';
    } else if (cls === 'arachnida') {
      superpowerSense = 'Microscopic leg hairs feel the tiniest breeze or web tremor';
    } else if (cls === 'malacostraca') {
      superpowerSense = 'Stalked 360° eyes & taste-sensing front antennae';
    } else if (phylum === 'echinodermata') {
      superpowerSense = 'Hydraulic tube feet & arm-tip light sensors';
    } else if (phylum === 'cnidaria') {
      superpowerSense = 'Touch-triggered microscopic springs & radial awareness';
    } else if (phylum === 'annelida') {
      superpowerSense = 'Full-body vibration & light sensors across every ring';
    } else {
      superpowerSense = 'Specialized water-current & chemical sensing';
    }
  }

  const lengthMeters = defaultSizeMeters(species);
  const origin = getSpeciesLineageOriginMya(species);

  return {
    skeleton,
    thermal,
    covering,
    superpowerSense,
    lengthMeters,
    sizeLabel: formatSizeLabel(lengthMeters),
    kidComparison: describeKidComparison(lengthMeters),
    originMya: origin.originMya,
    isLivingTimeCapsule: origin.isLivingTimeCapsule,
    timeCapsuleNote: origin.timeCapsuleNote,
  };
}
