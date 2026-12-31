import type { SpeciesRecord, TaxonomyRank, TreeNode } from '../types/species';
import { EVOLUTIONARY_CLADES, getTaxonMeta } from '../data/taxonomyRegistry';
import { estimateDivergenceAge } from './scienceEngine';
import { normalizeRankValue, ROOT_ID } from './taxonomy';

export type TreeLearningMode = 'classification' | 'evolution';

export interface EvolutionaryPathStep {
  rank: TaxonomyRank;
  nodeKind: 'rank' | 'clade';
  label: string;
  /** Optional clade key in EVOLUTIONARY_CLADES when rank === 'clade' */
  cladeId?: string;
}

export interface EvolutionaryRelationshipStory {
  headline: string;
  mrcaLabel: string;
  mrcaCommonName: string;
  mrcaRank: TaxonomyRank;
  divergenceAgeLabel: string;
  eraName: string;
  isSurprisingTwist: boolean;
  /** Short, child-friendly bullet facts explaining how the two animals are related */
  facts: string[];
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

const MUSTELOID_FAMILIES = new Set(['ailuridae', 'mustelidae', 'procyonidae']);

function cladeStep(cladeId: string): EvolutionaryPathStep {
  const def = EVOLUTIONARY_CLADES[cladeId];
  return {
    rank: 'clade',
    nodeKind: 'clade',
    label: def ? def.scientificName : cladeId,
    cladeId,
  };
}

function rankStep(rank: Exclude<TaxonomyRank, 'root' | 'clade' | 'species'>, value: string): EvolutionaryPathStep {
  return {
    rank,
    nodeKind: 'rank',
    label: normalizeRankValue(value),
  };
}

/**
 * Computes the scientifically accurate evolutionary clade + taxon path for any species
 * in our database, uniting Aves with Crocodilia inside Archosauria/Sauropsida,
 * Whippomorpha inside Artiodactyla, Afrotheria inside Mammalia, and grouping
 * Deuterostomes (Vertebrates + Echinoderms) and Protostomes (Ecdysozoa + Lophotrochozoa).
 */
export function getEvolutionaryPathSteps(species: SpeciesRecord): EvolutionaryPathStep[] {
  const kingdom = normalizeRankValue(species.kingdom);
  const phylum = normalizeRankValue(species.phylum);
  const cls = normalizeRankValue(species.class);
  const order = normalizeRankValue(species.order);
  const family = normalizeRankValue(species.family);
  const genus = normalizeRankValue(species.genus);

  const phylumLow = phylum.toLowerCase();
  const clsLow = cls.toLowerCase();
  const orderLow = order.toLowerCase();
  const familyLow = family.toLowerCase();

  const steps: EvolutionaryPathStep[] = [rankStep('kingdom', kingdom)];

  // Basal non-bilaterian animals
  if (phylumLow === 'porifera' || phylumLow === 'cnidaria') {
    steps.push(
      rankStep('phylum', phylum),
      rankStep('class', cls),
      rankStep('order', order),
      rankStep('family', family),
      rankStep('genus', genus),
    );
    return steps;
  }

  // All remaining phyla belong to Bilateria (two-sided animals)
  steps.push(cladeStep('bilateria'));

  // Deuterostomia: Echinodermata + Chordata (Vertebrata)
  if (phylumLow === 'echinodermata') {
    steps.push(
      cladeStep('deuterostomia'),
      rankStep('phylum', phylum),
      rankStep('class', cls),
      rankStep('order', order),
      rankStep('family', family),
      rankStep('genus', genus),
    );
    return steps;
  }

  if (phylumLow === 'chordata') {
    steps.push(cladeStep('deuterostomia'), rankStep('phylum', phylum), cladeStep('vertebrata'));

    // Jawed fish branches
    if (clsLow === 'chondrichthyes' || clsLow === 'actinopterygii') {
      steps.push(
        rankStep('class', cls),
        rankStep('order', order),
        rankStep('family', family),
        rankStep('genus', genus),
      );
      return steps;
    }

    // Four-limbed vertebrates (Tetrapoda)
    steps.push(cladeStep('tetrapoda'));

    if (clsLow === 'amphibia') {
      steps.push(
        rankStep('class', cls),
        rankStep('order', order),
        rankStep('family', family),
        rankStep('genus', genus),
      );
      return steps;
    }

    // Amniota splits into Synapsida (mammals) and Sauropsida (reptiles + dinosaurs/birds)
    steps.push(cladeStep('amniota'));

    if (clsLow === 'mammalia') {
      steps.push(cladeStep('synapsida'), rankStep('class', cls));

      if (AFROTHERIA_ORDERS.has(orderLow)) {
        steps.push(cladeStep('afrotheria'), rankStep('order', order), rankStep('family', family), rankStep('genus', genus));
        return steps;
      }

      if (orderLow === 'artiodactyla' && (familyLow === 'hippopotamidae' || CETACEAN_FAMILIES.has(familyLow))) {
        steps.push(
          rankStep('order', order),
          cladeStep('whippomorpha'),
          rankStep('family', family),
          rankStep('genus', genus),
        );
        return steps;
      }

      steps.push(rankStep('order', order), rankStep('family', family), rankStep('genus', genus));
      return steps;
    }

    if (clsLow === 'aves') {
      steps.push(
        cladeStep('sauropsida'),
        cladeStep('archosauria'),
        cladeStep('dinosauria'),
        rankStep('class', cls),
        rankStep('order', order),
        rankStep('family', family),
        rankStep('genus', genus),
      );
      return steps;
    }

    if (clsLow === 'reptilia') {
      steps.push(cladeStep('sauropsida'));

      if (orderLow === 'crocodilia') {
        steps.push(
          cladeStep('archosauria'),
          rankStep('order', order),
          rankStep('family', family),
          rankStep('genus', genus),
        );
        return steps;
      }

      if (orderLow === 'squamata' || orderLow === 'rhynchocephalia') {
        steps.push(
          cladeStep('lepidosauria'),
          rankStep('order', order),
          rankStep('family', family),
          rankStep('genus', genus),
        );
        return steps;
      }

      // Testudines (turtles & tortoises) sit directly on Sauropsida alongside Archosaurs & Lepidosaurs
      steps.push(rankStep('order', order), rankStep('family', family), rankStep('genus', genus));
      return steps;
    }

    // Fallback for any unexpected chordate class
    steps.push(rankStep('class', cls), rankStep('order', order), rankStep('family', family), rankStep('genus', genus));
    return steps;
  }

  // Protostomia: Ecdysozoa (molting animals) + Lophotrochozoa (mollusks & ringed worms)
  steps.push(cladeStep('protostomia'));

  if (phylumLow === 'arthropoda' || phylumLow === 'tardigrada') {
    steps.push(
      cladeStep('ecdysozoa'),
      rankStep('phylum', phylum),
      rankStep('class', cls),
      rankStep('order', order),
      rankStep('family', family),
      rankStep('genus', genus),
    );
    return steps;
  }

  if (phylumLow === 'mollusca' || phylumLow === 'annelida') {
    steps.push(
      cladeStep('lophotrochozoa'),
      rankStep('phylum', phylum),
      rankStep('class', cls),
      rankStep('order', order),
      rankStep('family', family),
      rankStep('genus', genus),
    );
    return steps;
  }

  // Safe fallback for any future protostome phylum
  steps.push(
    rankStep('phylum', phylum),
    rankStep('class', cls),
    rankStep('order', order),
    rankStep('family', family),
    rankStep('genus', genus),
  );
  return steps;
}

const EVOLUTION_PRIORITY_ORDER: Record<string, number> = {
  // Basal animals -> Bilateria
  Porifera: 1,
  Cnidaria: 2,
  Bilateria: 3,
  // Bilateria -> Deuterostomia vs Protostomia
  Deuterostomia: 1,
  Protostomia: 2,
  // Deuterostomia -> Chordata (Vertebrata) vs Echinodermata
  Chordata: 1,
  Vertebrata: 1,
  Echinodermata: 2,
  // Vertebrata -> Fish vs Tetrapoda
  Chondrichthyes: 1,
  Actinopterygii: 2,
  Tetrapoda: 3,
  // Tetrapoda -> Amphibia vs Amniota
  Amphibia: 1,
  Amniota: 2,
  // Amniota -> Sauropsida vs Synapsida
  Sauropsida: 1,
  Synapsida: 2,
  // Sauropsida -> Archosauria, Testudines, Lepidosauria
  Archosauria: 1,
  Testudines: 2,
  Lepidosauria: 3,
  // Archosauria -> Dinosauria vs Crocodilia
  Dinosauria: 1,
  Crocodilia: 2,
  // Protostomia -> Ecdysozoa vs Lophotrochozoa
  Ecdysozoa: 1,
  Lophotrochozoa: 2,
};

function sortEvolutionNodes(nodes: TreeNode[]): TreeNode[] {
  return [...nodes].sort((a, b) => {
    if (a.label === 'Unclassified' && b.label !== 'Unclassified') return 1;
    if (b.label === 'Unclassified' && a.label !== 'Unclassified') return -1;
    const prioA = EVOLUTION_PRIORITY_ORDER[a.label] ?? 99;
    const prioB = EVOLUTION_PRIORITY_ORDER[b.label] ?? 99;
    if (prioA !== prioB) return prioA - prioB;
    return a.label.localeCompare(b.label);
  });
}

function getUniformClassName(speciesList: SpeciesRecord[]): string | null {
  if (speciesList.length === 0) return null;
  const first = normalizeRankValue(speciesList[0].class);
  for (let i = 1; i < speciesList.length; i += 1) {
    if (normalizeRankValue(speciesList[i].class) !== first) {
      return null;
    }
  }
  return first;
}

/**
 * Builds the Evolutionary Family Tree (9+) from the exact same SpeciesRecord[] dataset
 * as the traditional Classification tree (7+). Uses evolutionary clades (Sauropsida,
 * Archosauria, Dinosauria, Synapsida, Whippomorpha, Afrotheria, Deuterostomia, etc.)
 * so children can visually discover common ancestors and why birds are living dinosaurs.
 */
export function buildEvolutionaryTree(speciesList: SpeciesRecord[]): TreeNode {
  const rootMeta = getTaxonMeta('root', 'Life');

  const root: TreeNode = {
    id: ROOT_ID,
    rank: 'root',
    nodeKind: 'rank',
    label: 'Life',
    commonName: rootMeta?.commonName,
    summary: rootMeta?.kidSummary,
    realWorldScale: rootMeta?.realWorldScale,
    className: null,
    pathIds: [ROOT_ID],
    speciesList: [...speciesList],
    children: [],
  };

  const nodeMap = new Map<string, TreeNode>();
  nodeMap.set(ROOT_ID, root);

  for (const animal of speciesList) {
    let parent = root;
    const pathSegments: string[] = [];
    const steps = getEvolutionaryPathSteps(animal);

    for (const step of steps) {
      pathSegments.push(`${step.rank}:${step.label}`);
      const nodeId = `evo:${pathSegments.join('>')}`;

      let current = nodeMap.get(nodeId);
      if (!current) {
        const cladeDef = step.cladeId ? EVOLUTIONARY_CLADES[step.cladeId] : undefined;
        const meta = getTaxonMeta(step.rank, step.label);
        const summary = cladeDef
          ? `${cladeDef.kidSummary} ${cladeDef.evolutionNote}`
          : meta?.kidSummary;

        current = {
          id: nodeId,
          rank: step.rank,
          nodeKind: step.nodeKind,
          label: step.label,
          commonName: cladeDef?.commonName ?? meta?.commonName,
          summary,
          realWorldScale: cladeDef?.realWorldScale ?? meta?.realWorldScale,
          className: null,
          pathIds: [...parent.pathIds, nodeId],
          speciesList: [],
          children: [],
        };
        nodeMap.set(nodeId, current);
        parent.children.push(current);
      }

      current.speciesList.push(animal);
      parent = current;
    }

    const leafId = `species:${animal.id}`;
    const leafNode: TreeNode = {
      id: leafId,
      rank: 'species',
      nodeKind: 'rank',
      label: animal.name,
      className: normalizeRankValue(animal.class),
      pathIds: [...parent.pathIds, leafId],
      speciesList: [animal],
      speciesRecord: animal,
      children: [],
    };
    parent.children.push(leafNode);
  }

  const finalize = (node: TreeNode) => {
    if (node.rank !== 'root' && node.rank !== 'species') {
      // Only tint clades/ranks with a Class palette when every animal inside belongs to that single Class
      if (node.rank !== 'clade' && node.rank !== 'kingdom' && node.rank !== 'phylum') {
        node.className = getUniformClassName(node.speciesList);
      }
    }
    node.children = sortEvolutionNodes(node.children);
    for (const child of node.children) {
      if (child.children.length > 0) {
        finalize(child);
      }
    }
  };
  finalize(root);

  return root;
}

/**
 * Initial expanded IDs for Common Ancestors mode: opens Life, Animalia, and Bilateria
 * so children immediately see Ocean Sponges, Jellies & Corals, Backbones & Sea Stars
 * (Deuterostomia), and Insects, Mollusks & Worms (Protostomia) right away.
 */
export function getInitialEvolutionExpandedIds(evolutionRoot: TreeNode): Set<string> {
  const expanded = new Set<string>([ROOT_ID]);
  const animalia = evolutionRoot.children.find((c) => c.label.toLowerCase() === 'animalia');
  if (animalia) {
    expanded.add(animalia.id);
    const bilateria = animalia.children.find((c) => c.label.toLowerCase() === 'bilateria');
    if (bilateria) {
      expanded.add(bilateria.id);
    }
  }
  return expanded;
}

/**
 * Generates an interactive, child-friendly "Did you know?" evolutionary relationship
 * story for ANY two animals in the database—highlighting their Most Recent Common
 * Ancestor (MRCA) clade, divergence age, and memorable evolutionary facts.
 */
export function describeEvolutionaryRelationship(
  speciesA: SpeciesRecord,
  speciesB: SpeciesRecord,
): EvolutionaryRelationshipStory {
  const divergence = estimateDivergenceAge(speciesA, speciesB);
  const pathA = getEvolutionaryPathSteps(speciesA);
  const pathB = getEvolutionaryPathSteps(speciesB);

  let sharedIdx = -1;
  const minLen = Math.min(pathA.length, pathB.length);
  for (let i = 0; i < minLen; i += 1) {
    if (pathA[i].rank === pathB[i].rank && pathA[i].label === pathB[i].label) {
      sharedIdx = i;
    } else {
      break;
    }
  }

  const mrcaStep = sharedIdx >= 0 ? pathA[sharedIdx] : pathA[0];
  const mrcaMeta = getTaxonMeta(mrcaStep.rank, mrcaStep.label);
  const mrcaClade = mrcaStep.cladeId ? EVOLUTIONARY_CLADES[mrcaStep.cladeId] : undefined;
  const mrcaCommonName = mrcaClade?.commonName ?? mrcaMeta?.commonName ?? mrcaStep.label;

  const clsA = speciesA.class.toLowerCase();
  const clsB = speciesB.class.toLowerCase();
  const orderA = speciesA.order.toLowerCase();
  const orderB = speciesB.order.toLowerCase();
  const famA = speciesA.family.toLowerCase();
  const famB = speciesB.family.toLowerCase();
  const genA = speciesA.genus.toLowerCase();
  const genB = speciesB.genus.toLowerCase();
  const phylumA = speciesA.phylum.toLowerCase();
  const phylumB = speciesB.phylum.toLowerCase();

  // 1. Famous Bird + Crocodilian Archosaur relationship (e.g. Emperor Penguin & Saltwater Crocodile)
  const isBirdAndCroc =
    (clsA === 'aves' && orderB === 'crocodilia') || (clsB === 'aves' && orderA === 'crocodilia');
  if (isBirdAndCroc) {
    const bird = clsA === 'aves' ? speciesA : speciesB;
    const croc = clsA === 'aves' ? speciesB : speciesA;
    return {
      headline: `${speciesA.name} and ${speciesB.name} are distant evolutionary relatives!`,
      mrcaLabel: 'Archosauria',
      mrcaCommonName: 'Archosaurs (Crocs, Dinos & Birds)',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Both belong to the Archosauria (archosaur) evolutionary lineage.',
        `Their ancestors shared a common ancestor ${divergence.ageLabel}, near the dawn of the dinosaur era.`,
        `Birds like the ${bird.name} evolved directly from feathered dinosaurs—making birds living dinosaurs!`,
        `${croc.name} and other crocodilians are birds’ closest living reptile relatives—closer to birds than to lizards or snakes.`,
      ],
    };
  }

  // 2. Bird + non-crocodilian Reptile (Turtle, Lizard, Snake, Tuatara)
  const isBirdAndReptile =
    (clsA === 'aves' && clsB === 'reptilia') || (clsB === 'aves' && clsA === 'reptilia');
  if (isBirdAndReptile) {
    const bird = clsA === 'aves' ? speciesA : speciesB;
    const rep = clsA === 'aves' ? speciesB : speciesA;
    return {
      headline: `${bird.name} and ${rep.name} both grow from the Sauropsid branch!`,
      mrcaLabel: 'Sauropsida',
      mrcaCommonName: 'Sauropsids (Reptiles & Birds)',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Traditional charts put birds and reptiles in separate classes, but evolution places them on the same Sauropsida family tree.',
        `Their ancestors shared a common scaly land-egg ancestor ${divergence.ageLabel}.`,
        `Birds evolved from feathered dinosaurs inside this branch, turning scales into lightweight feathers.`,
      ],
    };
  }

  // 3. Crocodilian + Lizard/Snake/Turtle (reveals why crocs are closer to birds than lizards!)
  if (clsA === 'reptilia' && clsB === 'reptilia' && (orderA === 'crocodilia' || orderB === 'crocodilia') && orderA !== orderB) {
    const croc = orderA === 'crocodilia' ? speciesA : speciesB;
    const otherRep = orderA === 'crocodilia' ? speciesB : speciesA;
    return {
      headline: `Plot twist: ${croc.name} is actually closer to birds than to ${otherRep.name}!`,
      mrcaLabel: 'Sauropsida',
      mrcaCommonName: 'Sauropsids (Reptiles & Birds)',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        `Both are reptiles inside Sauropsida, sharing a common ancestor ${divergence.ageLabel}.`,
        `${croc.name} sits on the Archosauria branch alongside dinosaurs and birds.`,
        `${otherRep.name} branched off earlier—meaning crocodiles share a more recent ancestor with penguins and eagles than with lizards!`,
      ],
    };
  }

  // 4. Whippomorpha: Hippo + Whale / Dolphin / Orca
  const isHippoAndWhale =
    (famA === 'hippopotamidae' && CETACEAN_FAMILIES.has(famB)) ||
    (famB === 'hippopotamidae' && CETACEAN_FAMILIES.has(famA));
  if (isHippoAndWhale) {
    return {
      headline: `${speciesA.name} and ${speciesB.name} are each other’s closest living cousins!`,
      mrcaLabel: 'Whippomorpha',
      mrcaCommonName: 'Whales & Hippos',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Both belong to the Whippomorpha evolutionary group inside Artiodactyla (even-toed mammals).',
        `Their shared ancestor was a four-legged mammal wading in warm coastal swamps ${divergence.ageLabel}.`,
        'One branch stayed river-loving (hippos) while the other adapted completely to ocean life (whales and dolphins)!',
      ],
    };
  }

  // 5. Afrotheria: Elephants, Rock Hyraxes, Manatees, Aardvarks, Tenrecs
  if (
    clsA === 'mammalia' &&
    clsB === 'mammalia' &&
    orderA !== orderB &&
    AFROTHERIA_ORDERS.has(orderA) &&
    AFROTHERIA_ORDERS.has(orderB)
  ) {
    return {
      headline: `Tiny or giant—${speciesA.name} and ${speciesB.name} share ancient African roots!`,
      mrcaLabel: 'Afrotheria',
      mrcaCommonName: 'African-Origin Mammals',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Both belong to Afrotheria—an evolutionary supergroup of mammals that originated in ancient Africa.',
        `Their ancestors split ${divergence.ageLabel}, right after the age of dinosaurs ended.`,
        'Even though they look wildly different today, DNA reveals hidden traits like similar toe-bone structures and teeth.',
      ],
    };
  }

  // 6. Red Panda + Otter / Raccoon / Weasel (Musteloidea)
  if (
    orderA === 'carnivora' &&
    orderB === 'carnivora' &&
    famA !== famB &&
    MUSTELOID_FAMILIES.has(famA) &&
    MUSTELOID_FAMILIES.has(famB)
  ) {
    return {
      headline: `${speciesA.name} and ${speciesB.name} are closer cousins than you might guess!`,
      mrcaLabel: 'Carnivora',
      mrcaCommonName: 'Carnivores',
      mrcaRank: 'order',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        `Both sit on the agile Musteloidea sub-branch inside Carnivora, sharing an ancestor ${divergence.ageLabel}.`,
        'Despite its name, the Red Panda is much closer to otters, raccoons, and weasels than to the Giant Panda!',
        'Both kept nimble climbing paws and keen senses from their forest-dwelling ancestors.',
      ],
    };
  }

  // 7. Deuterostome twist: Sea Star / Urchin + Backbone Animal
  if (
    (phylumA === 'echinodermata' && phylumB === 'chordata') ||
    (phylumB === 'echinodermata' && phylumA === 'chordata')
  ) {
    return {
      headline: `Ocean surprise: ${speciesA.name} and ${speciesB.name} share a deep superbranch!`,
      mrcaLabel: 'Deuterostomia',
      mrcaCommonName: 'Backbone & Sea-Star Superbranch',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Both belong to Deuterostomia—making sea stars and urchins closer evolutionary cousins to vertebrates than to insects or octopuses!',
        `Their shared ancestor lived in Earth’s ancient Cambrian seas ${divergence.ageLabel}.`,
        'Early in life as microscopic embryos, both groups build their body plan in the exact same way.',
      ],
    };
  }

  // 8. Ecdysozoa: Tardigrade + Arthropod
  if (
    (phylumA === 'tardigrada' && phylumB === 'arthropoda') ||
    (phylumB === 'tardigrada' && phylumA === 'arthropoda')
  ) {
    return {
      headline: `Both ${speciesA.name} and ${speciesB.name} belong to the Molting Animals branch!`,
      mrcaLabel: 'Ecdysozoa',
      mrcaCommonName: 'Molting Animals',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Microscopic water bears and joint-legged arthropods unite inside the Ecdysozoa evolutionary clade.',
        `Their shared segmented ancestor crawled through prehistoric seas ${divergence.ageLabel}.`,
        'Animals on this branch grow bigger by shedding (molting) their outer covering.',
      ],
    };
  }

  // 9. Lophotrochozoa: Mollusk + Ringed Worm
  if (
    (phylumA === 'mollusca' && phylumB === 'annelida') ||
    (phylumB === 'mollusca' && phylumA === 'annelida')
  ) {
    return {
      headline: `${speciesA.name} and ${speciesB.name} share soft-bodied ancient ocean roots!`,
      mrcaLabel: 'Lophotrochozoa',
      mrcaCommonName: 'Mollusks & Ringed Worms',
      mrcaRank: 'clade',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: true,
      facts: [
        'Both belong to Lophotrochozoa, linking clever octopuses and snails with segmented ocean and soil worms.',
        `Their shared ancestor thrived in ancient Cambrian oceans ${divergence.ageLabel}.`,
        'Many species across both branches start life as tiny, swimming ring-haired larvae.',
      ],
    };
  }

  // 10. Same Genus (ultra-close cousins like African Lion & Bengal Tiger)
  if (genA === genB && speciesA.id !== speciesB.id) {
    return {
      headline: `${speciesA.name} and ${speciesB.name} are ultra-close cousins in the very same genus!`,
      mrcaLabel: speciesA.genus,
      mrcaCommonName: mrcaCommonName !== speciesA.genus ? `${speciesA.genus} (${mrcaCommonName})` : speciesA.genus,
      mrcaRank: 'genus',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: false,
      facts: [
        `They share the exact same scientific first name—Genus ${speciesA.genus}—like two cousins with the same last name.`,
        `Their lineages branched apart only ${divergence.ageLabel}, very recently in Earth’s history.`,
        'Because they split so recently, they still share nearly identical body plans and instincts.',
      ],
    };
  }

  // 11. Same Family
  if (famA === famB && speciesA.id !== speciesB.id) {
    return {
      headline: `${speciesA.name} and ${speciesB.name} are close family cousins!`,
      mrcaLabel: speciesA.family,
      mrcaCommonName,
      mrcaRank: 'family',
      divergenceAgeLabel: divergence.ageLabel,
      eraName: divergence.eraName,
      isSurprisingTwist: false,
      facts: [
        `Both belong to Family ${speciesA.family}${mrcaMeta?.commonName ? ` (${mrcaMeta.commonName})` : ''}.`,
        `Their ancestors split ${divergence.ageLabel} during the ${divergence.eraName}.`,
        divergence.storyNote,
      ],
    };
  }

  // 12. General Evolutionary MRCA story for any other pair of animals
  const facts: string[] = [
    `On the Evolutionary Family Tree, their most recent shared group is ${mrcaCommonName} (${mrcaStep.label}).`,
    `Scientists estimate their ancestors last shared a common ancestor ${divergence.ageLabel} (${divergence.eraName}).`,
  ];

  if (mrcaClade) {
    facts.push(mrcaClade.evolutionNote);
  } else {
    facts.push(divergence.storyNote);
  }

  if (clsA === 'aves' && clsB === 'aves') {
    facts.push('Both are living feathered dinosaurs inside the Dinosauria branch!');
  } else if (mrcaStep.cladeId === 'amniota') {
    facts.push('One descends from the mammal lineage (Synapsida) and the other from the reptile-and-bird lineage (Sauropsida).');
  } else if (mrcaStep.cladeId === 'tetrapoda') {
    facts.push('Even if their limbs became wings, flippers, or disappeared, their ancestors were four-legged land pioneers!');
  }

  return {
    headline: `How ${speciesA.name} and ${speciesB.name} connect on the Tree of Life`,
    mrcaLabel: mrcaStep.label,
    mrcaCommonName,
    mrcaRank: mrcaStep.rank,
    divergenceAgeLabel: divergence.ageLabel,
    eraName: divergence.eraName,
    isSurprisingTwist: mrcaStep.cladeId === 'amniota' || mrcaStep.cladeId === 'tetrapoda' || mrcaStep.cladeId === 'sauropsida',
    facts,
  };
}

export interface LineageBadge {
  key: string;
  rank: TaxonomyRank;
  rankLabel: string;
  label: string;
  commonName?: string;
  isClade: boolean;
  italic?: boolean;
}

export interface DualLineageSummary {
  classificationSteps: LineageBadge[];
  evolutionarySteps: LineageBadge[];
}

const RANK_LABELS_FOR_STRIP: Record<TaxonomyRank, string> = {
  root: 'Root',
  kingdom: 'Kingdom',
  phylum: 'Phylum',
  class: 'Class',
  order: 'Order',
  family: 'Family',
  genus: 'Genus',
  clade: 'Ancestor',
  species: 'Species',
};

/**
 * Builds both the School Classification (formal Linnaean ranks) and Evolutionary Story
 * (common-ancestor milestones) strips for any species so kids can read both side by side.
 */
export function getDualLineageSummary(species: SpeciesRecord): DualLineageSummary {
  const rankFields: Array<{
    rank: Exclude<TaxonomyRank, 'root' | 'clade' | 'species'>;
    value: string;
    italic?: boolean;
  }> = [
    { rank: 'kingdom', value: normalizeRankValue(species.kingdom) },
    { rank: 'phylum', value: normalizeRankValue(species.phylum) },
    { rank: 'class', value: normalizeRankValue(species.class) },
    { rank: 'order', value: normalizeRankValue(species.order) },
    { rank: 'family', value: normalizeRankValue(species.family) },
    { rank: 'genus', value: normalizeRankValue(species.genus), italic: true },
  ];

  const classificationSteps: LineageBadge[] = rankFields.map((entry) => {
    const meta = getTaxonMeta(entry.rank, entry.value);
    return {
      key: `class:${entry.rank}:${entry.value}`,
      rank: entry.rank,
      rankLabel: RANK_LABELS_FOR_STRIP[entry.rank],
      label: entry.value,
      commonName: meta?.commonName,
      isClade: false,
      italic: entry.italic,
    };
  });

  // Keep Evolutionary Story crisp and focused on key ancestor milestones + destination class/order
  const rawEvoSteps = getEvolutionaryPathSteps(species);
  const evolutionarySteps: LineageBadge[] = [];

  const phylumLow = normalizeRankValue(species.phylum).toLowerCase();
  if (phylumLow === 'porifera') {
    const metazoa = EVOLUTIONARY_CLADES.metazoa;
    evolutionarySteps.push({
      key: 'evo:clade:Metazoa',
      rank: 'clade',
      rankLabel: RANK_LABELS_FOR_STRIP.clade,
      label: metazoa.scientificName,
      commonName: metazoa.commonName,
      isClade: true,
    });
  } else if (phylumLow === 'cnidaria') {
    const eumetazoa = EVOLUTIONARY_CLADES.eumetazoa;
    evolutionarySteps.push({
      key: 'evo:clade:Eumetazoa',
      rank: 'clade',
      rankLabel: RANK_LABELS_FOR_STRIP.clade,
      label: eumetazoa.scientificName,
      commonName: eumetazoa.commonName,
      isClade: true,
    });
  }

  const hasVertebrata = rawEvoSteps.some((s) => s.cladeId === 'vertebrata');

  for (const step of rawEvoSteps) {
    if (step.rank === 'kingdom') continue;
    // Skip redundant broad basal stops when deeper informative clades exist so the ID strip stays crisp
    if (step.cladeId === 'bilateria') continue;
    if (step.cladeId === 'deuterostomia' && hasVertebrata) continue;
    if (step.rank === 'phylum' && step.label.toLowerCase() === 'chordata' && hasVertebrata) continue;
    if (step.rank === 'family' || step.rank === 'genus') continue;

    const cladeDef = step.cladeId ? EVOLUTIONARY_CLADES[step.cladeId] : undefined;
    const meta = getTaxonMeta(step.rank, step.label);
    evolutionarySteps.push({
      key: `evo:${step.rank}:${step.label}`,
      rank: step.rank,
      rankLabel: RANK_LABELS_FOR_STRIP[step.rank],
      label: step.label,
      commonName: cladeDef?.commonName ?? meta?.commonName,
      isClade: step.rank === 'clade',
    });
  }

  return { classificationSteps, evolutionarySteps };
}

export interface LineageBadgeExplanation {
  title: string;
  scientificName: string;
  categoryLabel: string;
  summary: string;
  realWorldScale?: string;
}

const RANK_FALLBACK_SUMMARIES: Record<TaxonomyRank, string> = {
  root: 'Every living creature on Earth traces back to ancient shared origins on one giant Tree of Life.',
  kingdom: 'A giant top-level group of living things — all animals belong to Kingdom Animalia.',
  phylum: 'A major body-plan branch grouping animals built on the same fundamental blueprint.',
  class: 'A big animal group sharing major body traits like feathers, fur, scales, or jointed legs.',
  order: 'A closer branch inside a Class grouping animals with similar lifestyles, diets, or body designs.',
  family: 'A tight evolutionary family of close relatives — like all cats (Felidae) or all penguins (Spheniscidae).',
  genus: 'The closest living cousin group — always the first italic word in an animal’s two-part scientific name.',
  clade: 'A real common-ancestor branch uniting an ancient ancestor and all of its living descendants.',
  species: 'A distinct kind of living organism.',
};

/**
 * Resolves a concise, scientifically accurate kid-friendly explainer for any badge
 * in the Dual-Row ID Strip (both formal ranks and evolutionary common-ancestor clades).
 */
export function getLineageBadgeExplanation(badge: LineageBadge): LineageBadgeExplanation {
  if (badge.isClade) {
    const cladeKey = badge.label.toLowerCase();
    const cladeDef =
      EVOLUTIONARY_CLADES[cladeKey] ??
      Object.values(EVOLUTIONARY_CLADES).find(
        (c) => c.scientificName.toLowerCase() === cladeKey,
      );
    if (cladeDef) {
      return {
        title: cladeDef.commonName,
        scientificName: cladeDef.scientificName,
        categoryLabel: 'Common Ancestor',
        summary: `${cladeDef.kidSummary} ${cladeDef.evolutionNote}`,
        realWorldScale: cladeDef.realWorldScale,
      };
    }
  }

  const meta = getTaxonMeta(badge.rank, badge.label);
  const title =
    badge.rank === 'genus'
      ? meta?.commonName
        ? `${badge.label} (${meta.commonName})`
        : badge.label
      : meta?.commonName ?? badge.commonName ?? badge.label;

  return {
    title,
    scientificName: badge.label,
    categoryLabel: badge.isClade ? 'Common Ancestor' : badge.rankLabel,
    summary: meta?.kidSummary ?? RANK_FALLBACK_SUMMARIES[badge.rank],
    realWorldScale: meta?.realWorldScale,
  };
}

function collectNodesByRankAndLabel(root: TreeNode): Map<string, TreeNode[]> {
  const map = new Map<string, TreeNode[]>();
  const walk = (node: TreeNode) => {
    const key = `${node.rank}:${node.label.toLowerCase()}`;
    const existing = map.get(key);
    if (existing) {
      existing.push(node);
    } else {
      map.set(key, [node]);
    }
    for (const child of node.children) {
      walk(child);
    }
  };
  walk(root);
  return map;
}

/**
 * Preserves a child's open branches in place when toggling "Show common ancestors" ON or OFF
 * (Subway Map behavior). Any expanded rank/species branch in `fromRoot` stays open in `toRoot`,
 * smoothly unfolding or tucking away intermediate ancestor milestone nodes along the way.
 */
export function mapExpandedIdsAcrossMode(
  fromRoot: TreeNode,
  toRoot: TreeNode,
  prevExpandedIds: Set<string>,
  fallbackExpandedIds: Set<string>,
): Set<string> {
  const targetIndex = collectNodesByRankAndLabel(toRoot);
  const nextExpanded = new Set<string>([ROOT_ID]);
  let matchedDeepNode = false;

  const walkSource = (node: TreeNode) => {
    if (prevExpandedIds.has(node.id) && node.rank !== 'root') {
      const key = `${node.rank}:${node.label.toLowerCase()}`;
      const directMatches = targetIndex.get(key);

      if (directMatches && directMatches.length > 0) {
        for (const match of directMatches) {
          for (const ancestorId of match.pathIds) {
            nextExpanded.add(ancestorId);
          }
          // Step cleanly across single-child ancestor bridges (e.g. Phylum Chordata -> Clade Vertebrata)
          let cursor = match;
          while (cursor.children.length === 1) {
            const onlyChild = cursor.children[0];
            if (
              (cursor.rank === 'phylum' && onlyChild.rank === 'clade') ||
              (cursor.rank === 'clade' && onlyChild.rank === 'class')
            ) {
              nextExpanded.add(onlyChild.id);
              cursor = onlyChild;
            } else {
              break;
            }
          }
        }
        if (node.rank !== 'kingdom') {
          matchedDeepNode = true;
        }
      } else if (node.rank === 'class' && node.label.toLowerCase() === 'reptilia') {
        // Traditional Reptilia splits inside Sauropsida (Reptiles & Birds) alongside Archosauria/Dinosaurs/Birds
        const sauropsidaMatches = targetIndex.get('clade:sauropsida');
        if (sauropsidaMatches) {
          for (const match of sauropsidaMatches) {
            for (const ancestorId of match.pathIds) {
              nextExpanded.add(ancestorId);
            }
          }
          matchedDeepNode = true;
        }
      } else if (node.rank === 'clade' && node.speciesList.length > 0) {
        // When tucking away an expanded clade, preserve its formal class or phylum counterparts
        // so the user stays in the exact same neighborhood without snapping back to Animal Kingdom.
        const classKeys = new Set(
          node.speciesList.map((s) => `class:${normalizeRankValue(s.class).toLowerCase()}`),
        );
        if (classKeys.size <= 3) {
          for (const clsKey of classKeys) {
            const clsMatches = targetIndex.get(clsKey);
            if (clsMatches) {
              for (const match of clsMatches) {
                for (const ancestorId of match.pathIds.slice(0, -1)) {
                  nextExpanded.add(ancestorId);
                }
              }
              matchedDeepNode = true;
            }
          }
        } else {
          const phylumKeys = new Set(
            node.speciesList.map((s) => `phylum:${normalizeRankValue(s.phylum).toLowerCase()}`),
          );
          if (phylumKeys.size <= 2) {
            for (const phyKey of phylumKeys) {
              const phyMatches = targetIndex.get(phyKey);
              if (phyMatches) {
                for (const match of phyMatches) {
                  for (const ancestorId of match.pathIds) {
                    nextExpanded.add(ancestorId);
                  }
                }
                matchedDeepNode = true;
              }
            }
          }
        }
      }
    }

    for (const child of node.children) {
      walkSource(child);
    }
  };

  walkSource(fromRoot);

  if (!matchedDeepNode) {
    return new Set(fallbackExpandedIds);
  }
  return nextExpanded;
}

