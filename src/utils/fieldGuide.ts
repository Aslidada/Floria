import type { SpeciesRecord } from '../types/species';

export interface FieldGuideFilters {
  q: string;
  className: string;
  orderName: string;
}

export interface LadderRung {
  step: number;
  rank: 'kingdom' | 'phylum' | 'class' | 'order' | 'family' | 'genus' | 'species';
  rankLabel: string;
  value: string;
  italic: boolean;
  question: string;
  remainingCount: number;
}

export interface SurprisingCousinRow {
  id: string;
  subjectId: string;
  subjectName: string;
  closerId: string;
  closerName: string;
  notClosestLabel: string;
  whyFact: string;
}

export interface SignatureClueItem {
  id: string;
  question: string;
  answer: string;
  exampleTrait: string;
}

export const FIELD_GUIDE_PAGE_SIZE = 12;

export const SURPRISING_COUSIN_ROWS: SurprisingCousinRow[] = [
  {
    id: 'hippo-orca',
    subjectId: 'hippopotamus',
    subjectName: 'Hippopotamus',
    closerId: 'orca',
    closerName: 'Orca',
    notClosestLabel: 'not the rhinoceros',
    whyFact: 'Whales and hippos share the same even-toed hoofed mammal ancestor!',
  },
  {
    id: 'croc-penguin',
    subjectId: 'saltwater-crocodile',
    subjectName: 'Saltwater Crocodile',
    closerId: 'emperor-penguin',
    closerName: 'Emperor Penguin',
    notClosestLabel: 'not the lizard',
    whyFact: 'Crocodiles and birds are both archosaurs with four-chambered hearts.',
  },
  {
    id: 'red-panda-raccoon',
    subjectId: 'red-panda',
    subjectName: 'Red Panda',
    closerId: 'raccoon',
    closerName: 'Raccoon',
    notClosestLabel: 'not the giant panda',
    whyFact: 'Red pandas belong to the musteloid branch with raccoons and otters, not bears.',
  },
  {
    id: 'macaw-falcon',
    subjectId: 'scarlet-macaw',
    subjectName: 'Scarlet Macaw',
    closerId: 'peregrine-falcon',
    closerName: 'Peregrine Falcon',
    notClosestLabel: 'not the bald eagle',
    whyFact: 'DNA shows falcons and parrots share a much more recent ancestor than eagles.',
  },
];

export const SIGNATURE_CLUE_ITEMS: SignatureClueItem[] = [
  {
    id: 'covering',
    question: 'Fur, feathers, scales, or smooth skin?',
    answer:
      'A creature’s outer coat is one of the fastest clues to its Class: fur points to mammals, feathers always mean birds, dry scales belong to reptiles, and damp skin signals amphibians.',
    exampleTrait: 'Outer covering',
  },
  {
    id: 'skeleton',
    question: 'Backbone inside or armor outside?',
    answer:
      'Animals with an internal spine belong to Phylum Chordata—from sharks and frogs to elephants. Crabs, spiders, and butterflies wear an external jointed shell as Arthropods instead.',
    exampleTrait: 'Body plan',
  },
  {
    id: 'movement',
    question: 'How do its legs, fins, or wings work?',
    answer:
      'Count the limbs and look closely at joints, hooves, flippers, or wing bones. Bats, whales, and humans all share the exact same five-fingered hand blueprint underneath!',
    exampleTrait: 'Limbs & motion',
  },
  {
    id: 'patterns',
    question: 'Spots, stripes, shells, or glowing colors?',
    answer:
      'Colors and patterns tell you how an animal survives, though looks alone can trick you—always check bones, teeth, and family history to confirm its true Order and Family.',
    exampleTrait: 'Survival clues',
  },
];

const PHYLUM_QUESTIONS: Record<string, string> = {
  Chordata: 'Does it have a backbone or spinal rod running along its back?',
  Arthropoda: 'Does it have jointed legs and an armored exoskeleton on the outside?',
  Mollusca: 'Does it have a soft, boneless body—often with tentacles or a shell?',
  Cnidaria: 'Does it drift or bloom in water using stinging tentacles?',
  Echinodermata: 'Does it live on the ocean floor with spiny skin and star-like symmetry?',
  Annelida: 'Is its soft body built from repeating flexible rings?',
  Porifera: 'Does it filter tiny food straight through pores in its sponge-like body?',
  Tardigrada: 'Is it a microscopic eight-legged water bear that survives extreme places?',
};

const CLASS_QUESTIONS: Record<string, string> = {
  Mammalia: 'Does it grow fur or hair and nurse its babies with milk?',
  Aves: 'Does it have feathers, a beak, and lay hard-shelled eggs?',
  Reptilia: 'Does it have dry protective scales or bony plates and breathe air?',
  Amphibia: 'Does it breathe through smooth, moist skin and live between water and land?',
  Actinopterygii: 'Does it swim with ray-supported fins and breathe through gills?',
  Chondrichthyes: 'Is its skeleton made of flexible cartilage instead of hard bone?',
  Insecta: 'Does it have six jointed legs and a three-part body?',
  Arachnida: 'Does it have eight jointed legs and no antennae?',
  Malacostraca: 'Does it wear a tough crustacean shell with jointed claws or swimmerets?',
  Cephalopoda: 'Does it have clever eyes, jet propulsion, and arms around its head?',
  Gastropoda: 'Does it glide along on a single muscular foot?',
  Bivalvia: 'Does it shelter inside a hinged, two-part shell?',
  Anthozoa: 'Does it anchor in the sea like a living coral polyp or sea anemone?',
  Scyphozoa: 'Does it pulse through open water as a translucent umbrella bell?',
  Hydrozoa: 'Does it float as a coordinated colony of ocean polyps?',
  Asteroidea: 'Does it creep across the seabed using rows of tiny tube feet?',
  Echinoidea: 'Does it roll or cling to reefs with protective spines?',
  Polychaeta: 'Does it wiggle through ocean habitats with feathery bristle tufts?',
  Clitellata: 'Does it tunnel smoothly through soil or freshwater without bristles?',
  Demospongiae: 'Does it pump seawater through soft, fibrous internal chambers?',
  Eutardigrada: 'Can it curl into a tough survival tun when its moss dries up?',
  Chilopoda: 'Does it sprint on many jointed legs—one pair on every body segment?',
  Merostomata: 'Does it wear an ancient domed helmet shell with a steering tail spine in shallow seas?',
};

export function getSpeciesBySlug(
  speciesList: SpeciesRecord[],
  slug: string | undefined,
): SpeciesRecord | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return speciesList.find((s) => s.id.toLowerCase() === normalized) ?? null;
}

export function pickRandomSpotlight(
  speciesList: SpeciesRecord[],
  excludeId?: string,
  rng: () => number = Math.random,
): SpeciesRecord | null {
  if (speciesList.length === 0) return null;
  const withPhotos = speciesList.filter((s) => s.imageUrl && s.id !== excludeId);
  const pool = withPhotos.length > 0 ? withPhotos : speciesList.filter((s) => s.id !== excludeId);
  const finalPool = pool.length > 0 ? pool : speciesList;
  const idx = Math.floor(rng() * finalPool.length);
  return finalPool[Math.min(idx, finalPool.length - 1)] ?? null;
}

/**
 * Picks `count` random animals spread across distinct taxonomic Classes so
 * no single animal group dominates the landing page showcase.
 */
export function pickDiverseFeatured(
  speciesList: SpeciesRecord[],
  count = 4,
  excludeIds: string[] = [],
  rng: () => number = Math.random,
): SpeciesRecord[] {
  if (speciesList.length === 0 || count <= 0) return [];
  const excluded = new Set(excludeIds);
  const candidates = speciesList.filter((s) => !excluded.has(s.id));
  const source = candidates.length >= count ? candidates : speciesList;

  const byClass = new Map<string, SpeciesRecord[]>();
  for (const s of source) {
    const key = s.class || 'Other';
    const arr = byClass.get(key) ?? [];
    arr.push(s);
    byClass.set(key, arr);
  }

  // Shuffle class buckets using Fisher-Yates
  const classBuckets = Array.from(byClass.values());
  for (let i = classBuckets.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [classBuckets[i], classBuckets[j]] = [classBuckets[j], classBuckets[i]];
  }

  const picked: SpeciesRecord[] = [];
  const pickedIds = new Set<string>();

  // First pass: 1 random animal from each distinct class
  for (const bucket of classBuckets) {
    if (picked.length >= count) break;
    const choice = bucket[Math.floor(rng() * bucket.length)];
    if (choice && !pickedIds.has(choice.id)) {
      picked.push(choice);
      pickedIds.add(choice.id);
    }
  }

  // Fallback pass if dataset has fewer classes than `count`
  if (picked.length < count) {
    const remaining = source.filter((s) => !pickedIds.has(s.id));
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    for (const s of remaining) {
      if (picked.length >= count) break;
      picked.push(s);
    }
  }

  return picked;
}

export function buildAnimalLadder(
  species: SpeciesRecord,
  allSpecies: SpeciesRecord[],
): LadderRung[] {
  const safeVal = (val: string) => (val && val.trim().length > 0 ? val.trim() : '—');
  const fullSpeciesName =
    species.genus && species.species ? `${species.genus} ${species.species}` : '—';

  const countMatching = (predicate: (s: SpeciesRecord) => boolean) =>
    allSpecies.length > 0 ? allSpecies.filter(predicate).length : 1;

  const kingdomCount = countMatching((s) => s.kingdom === species.kingdom);
  const phylumCount = countMatching(
    (s) => s.kingdom === species.kingdom && s.phylum === species.phylum,
  );
  const classCount = countMatching(
    (s) => s.phylum === species.phylum && s.class === species.class,
  );
  const orderCount = countMatching(
    (s) => s.class === species.class && s.order === species.order,
  );
  const familyCount = countMatching(
    (s) => s.order === species.order && s.family === species.family,
  );
  const genusCount = countMatching(
    (s) => s.family === species.family && s.genus === species.genus,
  );

  const familyPrompt =
    familyCount <= 1
      ? `Only ${species.name} represents Family ${safeVal(species.family)} in our guide!`
      : `Shares close family traits with ${familyCount - 1} other ${familyCount - 1 === 1 ? 'cousin' : 'cousins'} in our guide.`;

  return [
    {
      step: 1,
      rank: 'kingdom',
      rankLabel: 'Kingdom',
      value: safeVal(species.kingdom),
      italic: false,
      question: 'Does it eat food and move through the world on its own? Then it’s an animal.',
      remainingCount: kingdomCount,
    },
    {
      step: 2,
      rank: 'phylum',
      rankLabel: 'Phylum',
      value: safeVal(species.phylum),
      italic: false,
      question:
        PHYLUM_QUESTIONS[species.phylum] ??
        `Does its overall body blueprint match Phylum ${safeVal(species.phylum)}?`,
      remainingCount: phylumCount,
    },
    {
      step: 3,
      rank: 'class',
      rankLabel: 'Class',
      value: safeVal(species.class),
      italic: false,
      question:
        CLASS_QUESTIONS[species.class] ??
        `Does it share the signature body traits of Class ${safeVal(species.class)}?`,
      remainingCount: classCount,
    },
    {
      step: 4,
      rank: 'order',
      rankLabel: 'Order',
      value: safeVal(species.order),
      italic: false,
      question: `Narrowing down further: its lifestyle, anatomy, and ancestry place it in Order ${safeVal(species.order)}.`,
      remainingCount: orderCount,
    },
    {
      step: 5,
      rank: 'family',
      rankLabel: 'Family',
      value: safeVal(species.family),
      italic: false,
      question: familyPrompt,
      remainingCount: familyCount,
    },
    {
      step: 6,
      rank: 'genus',
      rankLabel: 'Genus',
      value: safeVal(species.genus),
      italic: true,
      question: 'Its first scientific name—like a shared family surname for closest kin.',
      remainingCount: genusCount,
    },
    {
      step: 7,
      rank: 'species',
      rankLabel: 'Species',
      value: fullSpeciesName,
      italic: true,
      question: `Down to just one unique kind of animal: the ${species.name}!`,
      remainingCount: 1,
    },
  ];
}

export function getFilterOptions(
  speciesList: SpeciesRecord[],
  selectedClass: string,
): { classes: string[]; orders: string[] } {
  const classSet = new Set<string>();
  const orderSet = new Set<string>();

  for (const s of speciesList) {
    if (s.class) classSet.add(s.class);
    if (!selectedClass || s.class === selectedClass) {
      if (s.order) orderSet.add(s.order);
    }
  }

  return {
    classes: Array.from(classSet).sort((a, b) => a.localeCompare(b)),
    orders: Array.from(orderSet).sort((a, b) => a.localeCompare(b)),
  };
}

export function filterFieldGuideSpecies(
  speciesList: SpeciesRecord[],
  filters: FieldGuideFilters,
): SpeciesRecord[] {
  const query = filters.q.trim().toLowerCase();
  const classFilter = filters.className.trim();
  const orderFilter = filters.orderName.trim();

  return speciesList
    .filter((s) => {
      if (classFilter && s.class !== classFilter) return false;
      if (orderFilter && s.order !== orderFilter) return false;
      if (!query) return true;
      const haystack = `${s.name} ${s.genus} ${s.species} ${s.class} ${s.order} ${s.family} ${s.habitat}`.toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getRelatedSpecies(
  species: SpeciesRecord,
  allSpecies: SpeciesRecord[],
  limit = 4,
): SpeciesRecord[] {
  const others = allSpecies.filter((s) => s.id !== species.id);
  const sameFamily = others.filter((s) => s.family === species.family);
  const sameOrder = others.filter(
    (s) => s.family !== species.family && s.order === species.order,
  );
  const sameClass = others.filter(
    (s) => s.order !== species.order && s.class === species.class,
  );

  return [...sameFamily, ...sameOrder, ...sameClass].slice(0, limit);
}
