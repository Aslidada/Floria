import type { TaxonomyRank } from '../types/species';

export interface TaxonMeta {
  /** Kid-friendly plain-English name shown alongside the scientific name */
  commonName: string;
  /** Short, child-friendly explanation of the group */
  kidSummary?: string;
  /** Real-world biodiversity context so app counts are never mistaken for all life on Earth */
  realWorldScale?: string;
}

export interface EvolutionaryCladeDef {
  id: string;
  scientificName: string;
  commonName: string;
  parentId: string | null;
  kidSummary: string;
  evolutionNote: string;
  realWorldScale?: string;
}

/**
 * Declarative metadata for Root, Kingdoms, Phyla, Classes, Orders, iconic Families,
 * and multi-species Genera. Keeps plain-English names and biodiversity context cleanly
 * decoupled from React UI components.
 */
const ROOT_AND_KINGDOM_META: Record<string, TaxonMeta> = {
  'root:life': {
    commonName: 'All Living Things',
    kidSummary: 'Every creature on Earth shares ancient roots on one giant Tree of Life.',
    realWorldScale: 'Millions of living species on Earth',
  },
  'kingdom:animalia': {
    commonName: 'Animal Kingdom',
    kidSummary: 'Many-celled living creatures that eat food, sense their world, and move.',
    realWorldScale: '~1.5 million+ known animal species on Earth',
  },
};

const PHYLUM_META: Record<string, TaxonMeta> = {
  annelida: {
    commonName: 'Ringed Worms',
    kidSummary: 'Soft, flexible bodies built from repeating muscular rings.',
    realWorldScale: '~22,000 known species on Earth',
  },
  arthropoda: {
    commonName: 'Joint-Legged Animals',
    kidSummary: 'Segmented bodies with jointed legs and protective outer armor.',
    realWorldScale: '~1.2 million+ known species on Earth',
  },
  chordata: {
    commonName: 'Spine-Rod Animals',
    kidSummary: 'Chordates — animals that start life with a flexible supporting rod (notochord) along their back, including all vertebrates plus sea squirts and lancelets.',
    realWorldScale: '~70,000+ known species on Earth',
  },
  cnidaria: {
    commonName: 'Jellies & Corals',
    kidSummary: 'Ocean drifters and reef builders armed with tiny stinging tentacles.',
    realWorldScale: '~11,000 known species on Earth',
  },
  echinodermata: {
    commonName: 'Spiny Sea Life',
    kidSummary: 'Five-sided ocean floor animals with tube feet and spiny skin.',
    realWorldScale: '~7,000 known species on Earth',
  },
  mollusca: {
    commonName: 'Mollusks',
    kidSummary: 'Soft-bodied animals including octopuses, squids, snails, and clams.',
    realWorldScale: '~85,000 known species on Earth',
  },
  porifera: {
    commonName: 'Ocean Sponges',
    kidSummary: 'Ancient pore-covered filter feeders anchored to ocean reefs.',
    realWorldScale: '~9,000 known species on Earth',
  },
  tardigrada: {
    commonName: 'Water Bears',
    kidSummary: 'Microscopic eight-legged survivors found from mossy roofs to deep seas.',
    realWorldScale: '~1,400 known species on Earth',
  },
};

const CLASS_META: Record<string, TaxonMeta> = {
  actinopterygii: {
    commonName: 'Ray-Finned Fish',
    kidSummary: 'Bony fish whose flexible fins are supported by slender bony rays.',
    realWorldScale: '~30,000+ known species on Earth',
  },
  amphibia: {
    commonName: 'Amphibians',
    kidSummary: 'Moist-skinned double-lifers like frogs and salamanders.',
    realWorldScale: '~8,500 known species on Earth',
  },
  anthozoa: {
    commonName: 'Corals & Anemones',
    kidSummary: 'Flower-like sea polyps that anchor onto reefs and build coral cities.',
    realWorldScale: '~6,000 known species on Earth',
  },
  arachnida: {
    commonName: 'Spiders & Scorpions',
    kidSummary: 'Eight-legged land hunters and web weavers with no antennae.',
    realWorldScale: '~110,000+ known species on Earth',
  },
  asteroidea: {
    commonName: 'Sea Stars',
    kidSummary: 'Star-shaped ocean hunters that glide on hundreds of hydraulic tube feet.',
    realWorldScale: '~1,900 known species on Earth',
  },
  aves: {
    commonName: 'Birds',
    kidSummary: 'Feathered, warm-blooded living dinosaurs with beaks and wings.',
    realWorldScale: '~11,000 known species on Earth',
  },
  bivalvia: {
    commonName: 'Clams & Oysters',
    kidSummary: 'Water-filtering mollusks protected inside twin hinged shells.',
    realWorldScale: '~20,000 known species on Earth',
  },
  cephalopoda: {
    commonName: 'Octopuses & Squids',
    kidSummary: 'Clever jet-propelled ocean explorers with arms around their head.',
    realWorldScale: '~800 known species on Earth',
  },
  chilopoda: {
    commonName: 'Centipedes',
    kidSummary: 'Speedy many-legged hunters with one pair of legs per body segment.',
    realWorldScale: '~3,300 known species on Earth',
  },
  chondrichthyes: {
    commonName: 'Sharks & Rays',
    kidSummary: 'Sleek ocean swimmers with flexible cartilage skeletons instead of bone.',
    realWorldScale: '~1,200 known species on Earth',
  },
  clitellata: {
    commonName: 'Earthworms & Leeches',
    kidSummary: 'Smooth-ringed soil builders and freshwater swimmers.',
    realWorldScale: '~8,000 known species on Earth',
  },
  demospongiae: {
    commonName: 'Sea Sponges',
    kidSummary: 'Colorful, spongy filter-feeding animals pumping seawater all day.',
    realWorldScale: '~8,000 known species on Earth',
  },
  echinoidea: {
    commonName: 'Sea Urchins',
    kidSummary: 'Spiny reef grazers and flat burrowing sand dollars.',
    realWorldScale: '~950 known species on Earth',
  },
  eutardigrada: {
    commonName: 'Tardigrades',
    kidSummary: 'Tough microscopic water bears that survive freezing and dryness.',
    realWorldScale: '~900 known species on Earth',
  },
  gastropoda: {
    commonName: 'Snails & Sea Slugs',
    kidSummary: 'Single-footed crawlers, coiled shells, and colorful ocean nudibranchs.',
    realWorldScale: '~65,000+ known species on Earth',
  },
  hydrozoa: {
    commonName: 'Floating Jellies',
    kidSummary: 'Delicate colonial drifters and tiny glowing ocean hydromedusae.',
    realWorldScale: '~3,700 known species on Earth',
  },
  insecta: {
    commonName: 'Insects',
    kidSummary: 'Six-legged marvels with three-part bodies and the first wings on Earth.',
    realWorldScale: '~1 million+ known species on Earth',
  },
  malacostraca: {
    commonName: 'Crabs & Shrimp',
    kidSummary: 'Armored crustaceans with jointed claws, feelers, and swimmerets.',
    realWorldScale: '~40,000 known species on Earth',
  },
  mammalia: {
    commonName: 'Mammals',
    kidSummary: 'Warm-blooded animals with fur or hair that feed their babies milk.',
    realWorldScale: '~6,500 known species on Earth',
  },
  merostomata: {
    commonName: 'Horseshoe Crabs',
    kidSummary: 'Helmet-shelled living fossils patrolling sandy coastlines for 450M years.',
    realWorldScale: '4 living species on Earth',
  },
  polychaeta: {
    commonName: 'Marine Bristle Worms',
    kidSummary: 'Feathery reef tube-dwellers and deep-sea volcanic vent worms.',
    realWorldScale: '~13,000 known species on Earth',
  },
  reptilia: {
    commonName: 'Reptiles',
    kidSummary: 'Dry-scaled vertebrates including crocodiles, turtles, lizards, and snakes.',
    realWorldScale: '~12,000 known species on Earth',
  },
  scyphozoa: {
    commonName: 'True Jellyfish',
    kidSummary: 'Translucent bell-shaped swimmers pulsing gracefully through open oceans.',
    realWorldScale: '~200 known species on Earth',
  },
};

const ORDER_META: Record<string, TaxonMeta> = {
  acanthuriformes: { commonName: 'Surgeonfish & Tangs' },
  accipitriformes: { commonName: 'Eagles & Hawks' },
  acipenseriformes: { commonName: 'Sturgeons & Paddlefish' },
  actiniaria: { commonName: 'Sea Anemones' },
  afrosoricida: { commonName: 'Tenrecs & Golden Moles' },
  amblypygi: { commonName: 'Whip Spiders' },
  anabantiformes: { commonName: 'Betta & Labyrinth Fish' },
  anguilliformes: { commonName: 'True Eels' },
  anseriformes: { commonName: 'Ducks, Geese & Swans' },
  anthoathecata: { commonName: 'Hydrozoan Jellies' },
  anura: { commonName: 'Frogs & Toads' },
  apodiformes: { commonName: 'Hummingbirds & Swifts' },
  apterygiformes: { commonName: 'Kiwis' },
  araneae: { commonName: 'Spiders' },
  artiodactyla: { commonName: 'Hoofed Mammals & Whales' },
  beloniformes: { commonName: 'Flying Fish & Needlefishes' },
  bucerotiformes: { commonName: 'Hornbills & Hoopoes' },
  camarodonta: { commonName: 'Reef Sea Urchins' },
  carangiformes: { commonName: 'Archerfish & Jacks' },
  carcharhiniformes: { commonName: 'Ground Sharks' },
  cardiida: { commonName: 'Giant Clams & Cockles' },
  carnivora: { commonName: 'Carnivores' },
  casuariiformes: { commonName: 'Cassowaries & Emus' },
  cathartiformes: { commonName: 'Condors & Vultures' },
  characiformes: { commonName: 'Piranhas & Tetras' },
  charadriiformes: { commonName: 'Puffins, Gulls & Shorebirds' },
  chimaeriformes: { commonName: 'Ghost Sharks' },
  chiroptera: { commonName: 'Bats' },
  cingulata: { commonName: 'Armadillos' },
  clypeasteroida: { commonName: 'Sand Dollars' },
  coleoptera: { commonName: 'Beetles' },
  coraciiformes: { commonName: 'Kingfishers & Bee-Eaters' },
  crassiclitellata: { commonName: 'Earthworms' },
  crocodilia: { commonName: 'Crocodiles & Alligators' },
  cuculiformes: { commonName: 'Cuckoos & Roadrunners' },
  cypriniformes: { commonName: 'Carp & Minnows' },
  decapoda: { commonName: 'Crabs, Lobsters & Shrimp' },
  dermoptera: { commonName: 'Colugos (Flying Lemurs)' },
  diprotodontia: { commonName: 'Kangaroos, Koalas & Wombats' },
  eulipotyphla: { commonName: 'Hedgehogs, Moles & Shrews' },
  falconiformes: { commonName: 'Falcons' },
  forcipulatida: { commonName: 'Predatory Sea Stars' },
  gadiformes: { commonName: 'Cod & Haddock' },
  galliformes: { commonName: 'Peafowl & Gamebirds' },
  gobiiformes: { commonName: 'Gobies & Mudskippers' },
  gruiformes: { commonName: 'Cranes & Rails' },
  gymnotiformes: { commonName: 'Electric Eels & Knifefish' },
  haplosclerida: { commonName: 'Reef Tube Sponges' },
  hemiptera: { commonName: 'Cicadas & True Bugs' },
  hexanchiformes: { commonName: 'Sixgill & Frilled Sharks' },
  hymenoptera: { commonName: 'Bees, Ants & Wasps' },
  hyracoidea: { commonName: 'Hyraxes' },
  istiophoriformes: { commonName: 'Sailfish & Marlins' },
  labriformes: { commonName: 'Wrasses & Parrotfish' },
  lagomorpha: { commonName: 'Rabbits, Hares & Pikas' },
  lamniformes: { commonName: 'Mackerel & White Sharks' },
  lampriformes: { commonName: 'Oarfish & Opahs' },
  lepetellida: { commonName: 'Abalones & Limpets' },
  lepidoptera: { commonName: 'Butterflies & Moths' },
  littorinimorpha: { commonName: 'Conchs & Cowries' },
  lophiiformes: { commonName: 'Anglerfish' },
  mantodea: { commonName: 'Praying Mantises' },
  monotremata: { commonName: 'Egg-Laying Mammals' },
  myliobatiformes: { commonName: 'Manta & Stingrays' },
  mytilida: { commonName: 'Ocean Mussels' },
  nautilida: { commonName: 'Nautiluses' },
  nudibranchia: { commonName: 'Sea Slugs' },
  octopoda: { commonName: 'Octopuses' },
  odonata: { commonName: 'Dragonflies & Damselflies' },
  oegopsida: { commonName: 'Open-Ocean Squids' },
  opiliones: { commonName: 'Harvestmen' },
  opisthocomiformes: { commonName: 'Hoatzin' },
  orectolobiformes: { commonName: 'Whale & Nurse Sharks' },
  orthoptera: { commonName: 'Grasshoppers & Crickets' },
  osteoglossiformes: { commonName: 'Arapaima & Bonytongues' },
  ostreida: { commonName: 'Oysters' },
  ovalentaria: { commonName: 'Clownfish & Damselfish' },
  parachela: { commonName: 'Freshwater Water Bears' },
  passeriformes: { commonName: 'Perching Songbirds' },
  pectinida: { commonName: 'Scallops' },
  pelecaniformes: { commonName: 'Pelicans, Herons & Shoebills' },
  pennatulacea: { commonName: 'Sea Pens' },
  perciformes: { commonName: 'Perch-Like Reef Fish' },
  perissodactyla: { commonName: 'Horses, Rhinos & Tapirs' },
  phasmatodea: { commonName: 'Stick & Leaf Insects' },
  phoenicopteriformes: { commonName: 'Flamingos' },
  pholidota: { commonName: 'Pangolins' },
  piciformes: { commonName: 'Toucans & Woodpeckers' },
  pilosa: { commonName: 'Sloths & Anteaters' },
  primates: { commonName: 'Apes, Monkeys & Lemurs' },
  proboscidea: { commonName: 'Elephants' },
  procellariiformes: { commonName: 'Albatrosses & Petrels' },
  psittaciformes: { commonName: 'Parrots & Macaws' },
  rajiformes: { commonName: 'Skates' },
  rhinopristiformes: { commonName: 'Sawfish & Guitarfish' },
  rhynchocephalia: { commonName: 'Tuataras' },
  rodentia: { commonName: 'Rodents' },
  sabellida: { commonName: 'Feather Duster Worms' },
  sacoglossa: { commonName: 'Solar-Powered Sea Slugs' },
  salmoniformes: { commonName: 'Salmon & Trout' },
  scleractinia: { commonName: 'Stony Reef Corals' },
  scombriformes: { commonName: 'Tunas & Mackerels' },
  scorpaeniformes: { commonName: 'Lionfish & Scorpionfish' },
  scorpiones: { commonName: 'Scorpions' },
  scutigeromorpha: { commonName: 'House Centipedes' },
  semaeostomeae: { commonName: 'Flag-Mouth Jellyfish' },
  sepiida: { commonName: 'Cuttlefish' },
  sepiolida: { commonName: 'Bobtail Squids' },
  sirenia: { commonName: 'Manatees & Dugongs' },
  sphenisciformes: { commonName: 'Penguins' },
  squaliformes: { commonName: 'Dogfish & Lanternsharks' },
  squamata: { commonName: 'Lizards & Snakes' },
  stomatopoda: { commonName: 'Mantis Shrimp' },
  strigiformes: { commonName: 'Owls' },
  struthioniformes: { commonName: 'Ostriches' },
  stylommatophora: { commonName: 'Land Snails & Slugs' },
  syngnathiformes: { commonName: 'Seahorses & Pipefish' },
  testudines: { commonName: 'Turtles & Tortoises' },
  tetraodontiformes: { commonName: 'Pufferfish & Sunfish' },
  trogoniformes: { commonName: 'Quetzals & Trogons' },
  trombidiformes: { commonName: 'Velvet Mites' },
  tubulidentata: { commonName: 'Aardvarks' },
  urodela: { commonName: 'Salamanders & Newts' },
  valvatida: { commonName: 'Cushion & Crown Sea Stars' },
  vampyromorphida: { commonName: 'Vampire Squids' },
  verongiida: { commonName: 'Golden Tube Sponges' },
  xiphosura: { commonName: 'Horseshoe Crabs' },
};

const FAMILY_META: Record<string, TaxonMeta> = {
  accipitridae: { commonName: 'Hawks & Eagles' },
  ailuridae: { commonName: 'Red Pandas' },
  alligatoridae: { commonName: 'Alligators & Caimans' },
  ambystomatidae: { commonName: 'Mole Salamanders' },
  anatidae: { commonName: 'Ducks, Geese & Swans' },
  apidae: { commonName: 'Bumblebees & Honeybees' },
  balaenidae: { commonName: 'Right & Bowhead Whales' },
  balaenopteridae: { commonName: 'Rorqual Whales' },
  boidae: { commonName: 'Boas & Anacondas' },
  bovidae: { commonName: 'Bison, Antelopes & Goats' },
  camelidae: { commonName: 'Camels & Llamas' },
  canidae: { commonName: 'Dogs, Wolves & Foxes' },
  caviidae: { commonName: 'Capybaras & Guinea Pigs' },
  cervidae: { commonName: 'Deer, Moose & Reindeer' },
  chamaeleonidae: { commonName: 'Chameleons' },
  cheloniidae: { commonName: 'Hard-Shelled Sea Turtles' },
  corvidae: { commonName: 'Crows, Ravens & Jays' },
  crocodylidae: { commonName: 'True Crocodiles' },
  delphinidae: { commonName: 'Ocean Dolphins & Orcas' },
  dendrobatidae: { commonName: 'Poison Dart Frogs' },
  dermochelyidae: { commonName: 'Leatherback Sea Turtles' },
  elapidae: { commonName: 'Cobras & Sea Snakes' },
  elephantidae: { commonName: 'Elephants' },
  equidae: { commonName: 'Horses & Zebras' },
  erinaceidae: { commonName: 'Hedgehogs' },
  falconidae: { commonName: 'Falcons' },
  felidae: { commonName: 'Cats' },
  formicidae: { commonName: 'Ants' },
  gavialidae: { commonName: 'Gharials' },
  gekkonidae: { commonName: 'Geckos' },
  giraffidae: { commonName: 'Giraffes & Okapis' },
  herpestidae: { commonName: 'Meerkats & Mongooses' },
  hippopotamidae: { commonName: 'Hippos' },
  hominidae: { commonName: 'Great Apes' },
  lamnidae: { commonName: 'Great White & Mako Sharks' },
  leporidae: { commonName: 'Rabbits & Hares' },
  macropodidae: { commonName: 'Kangaroos & Wallabies' },
  monodontidae: { commonName: 'Narwhals & Belugas' },
  mustelidae: { commonName: 'Otters, Badgers & Weasels' },
  nautilidae: { commonName: 'Chambered Nautiluses' },
  nymphalidae: { commonName: 'Brush-Footed Butterflies' },
  octopodidae: { commonName: 'Reef & Coastal Octopuses' },
  ornithorhynchidae: { commonName: 'Platypuses' },
  phascolarctidae: { commonName: 'Koalas' },
  phocidae: { commonName: 'Earless Seals' },
  pomacentridae: { commonName: 'Clownfish & Damselfish' },
  procaviidae: { commonName: 'Hyraxes' },
  procyonidae: { commonName: 'Raccoons & Coatis' },
  psittacidae: { commonName: 'Macaws & Parrots' },
  pythonidae: { commonName: 'Pythons' },
  ranidae: { commonName: 'True Frogs' },
  rhinocerotidae: { commonName: 'Rhinoceroses' },
  salticidae: { commonName: 'Jumping Spiders' },
  scarabaeidae: { commonName: 'Scarab & Goliath Beetles' },
  spheniscidae: { commonName: 'Penguins' },
  sphyrnidae: { commonName: 'Hammerhead Sharks' },
  strigidae: { commonName: 'True Owls' },
  syngnathidae: { commonName: 'Seahorses & Pipefish' },
  testudinidae: { commonName: 'Land Tortoises' },
  theraphosidae: { commonName: 'Tarantulas' },
  trochilidae: { commonName: 'Hummingbirds' },
  tytonidae: { commonName: 'Barn Owls' },
  ursidae: { commonName: 'Bears' },
  varanidae: { commonName: 'Monitor Lizards' },
  vombatidae: { commonName: 'Wombats' },
};

const GENUS_META: Record<string, TaxonMeta> = {
  panthera: {
    commonName: 'Roaring Big Cats',
    kidSummary: 'Lions, tigers, jaguars, leopards, and snow leopards share this famous big-cat genus.',
  },
  ursus: {
    commonName: 'True Bears',
    kidSummary: 'Grizzly bears, polar bears, and American black bears are close genus cousins.',
  },
  vulpes: {
    commonName: 'True Foxes',
    kidSummary: 'Agile foxes including red, arctic, and big-eared fennec foxes.',
  },
  ambystoma: {
    commonName: 'Mole Salamanders',
    kidSummary: 'Includes the famous axolotl and its burrowing tiger salamander cousins.',
  },
  canis: {
    commonName: 'Wolves & Coyotes',
    kidSummary: 'Pack-living wild canines with keen noses and expressive howls.',
  },
  bubo: {
    commonName: 'Horned & Snowy Owls',
    kidSummary: 'Large, powerful nocturnal owls with silent fringed flight feathers.',
  },
  lithobates: {
    commonName: 'Pond & Wood Frogs',
    kidSummary: 'North American true frogs including freeze-tolerant wood frogs.',
  },
  pygoscelis: {
    commonName: 'Brush-Tailed Penguins',
    kidSummary: 'Antarctic penguins known for pebble nests and torpedo-fast swimming.',
  },
  gekko: {
    commonName: 'True Geckos',
    kidSummary: 'Wall-climbing lizards equipped with microscopic sticky toe pads.',
  },
  cheilopogon: {
    commonName: 'Four-Winged Flying Fish',
    kidSummary: 'Ocean gliders that launch out of waves on wide wing-like fins.',
  },
  lepus: {
    commonName: 'Hares & Jackrabbits',
    kidSummary: 'Long-eared sprinters built for high-speed bursts across open terrain.',
  },
};

/**
 * Declarative evolutionary clade backbone (P0 foundation for Milestone 2's
 * Evolutionary Family Tree view). Keeping clade definitions in data instead of UI
 * lets both Classification (7+) and Evolutionary Tree (9+) share the same species dataset.
 */
export const EVOLUTIONARY_CLADES: Record<string, EvolutionaryCladeDef> = {
  metazoa: {
    id: 'metazoa',
    scientificName: 'Metazoa',
    commonName: 'First True Animals',
    parentId: 'kingdom:Animalia',
    kidSummary: 'The earliest multicellular animals — sponges branched off here before true tissues, nerves, or muscles evolved.',
    evolutionNote: 'Sponges preserve an ancient filter-feeding blueprint dating back over 600 million years.',
  },
  eumetazoa: {
    id: 'eumetazoa',
    scientificName: 'Eumetazoa',
    commonName: 'True-Tissue Animals',
    parentId: 'kingdom:Animalia',
    kidSummary: 'Animals with organized tissues, digestive cavities, and nerve networks — uniting jellyfish and corals with all two-sided animals.',
    evolutionNote: 'Jellyfish and corals branched off here before two-sided symmetry and brains evolved in Bilateria.',
  },
  bilateria: {
    id: 'bilateria',
    scientificName: 'Bilateria',
    commonName: 'Two-Sided Animals',
    parentId: 'kingdom:Animalia',
    kidSummary: 'Animals with a left side, a right side, a front, and a back.',
    evolutionNote: 'Having a front end let brains and eyes evolve to steer forward!',
  },
  deuterostomia: {
    id: 'deuterostomia',
    scientificName: 'Deuterostomia',
    commonName: 'Backbones & Sea Stars',
    parentId: 'bilateria',
    kidSummary: 'Surprising evolutionary cousins uniting chordates (vertebrates) with spiny sea stars and urchins.',
    evolutionNote: 'Sea stars share an ancient Cambrian ancestor with fish, birds, and mammals.',
  },
  vertebrata: {
    id: 'vertebrata',
    scientificName: 'Vertebrata',
    commonName: 'Backbone Animals',
    parentId: 'phylum:Chordata',
    kidSummary: 'Chordates that evolved a true internal backbone (vertebrae) and skull protecting a central brain.',
    evolutionNote: 'First evolved as sleek jawless swimmers in oceans over 500 million years ago.',
  },
  tetrapoda: {
    id: 'tetrapoda',
    scientificName: 'Tetrapoda',
    commonName: 'Four-Limbed Animals',
    parentId: 'vertebrata',
    kidSummary: 'Land-walking pioneers and all their descendants—including whales, snakes, and birds.',
    evolutionNote: 'Even whales and birds carry the ancient four-limb bone blueprint from lobe-finned fish.',
  },
  amniota: {
    id: 'amniota',
    scientificName: 'Amniota',
    commonName: 'Land-Egg Vertebrates',
    parentId: 'tetrapoda',
    kidSummary: 'Vertebrates whose ancestors evolved waterproof eggs—freeing life from living in water.',
    evolutionNote: 'Split ~320 million years ago into two giant branches: Synapsids (mammals) and Sauropsids (reptiles & birds).',
  },
  sauropsida: {
    id: 'sauropsida',
    scientificName: 'Sauropsida',
    commonName: 'Reptiles & Birds',
    parentId: 'amniota',
    kidSummary: 'The great Sauropsid branch where crocodiles, turtles, lizards, snakes, extinct dinosaurs, and living birds split apart.',
    evolutionNote: 'Includes lizards, snakes, turtles, crocodiles, extinct dinosaurs, and all living birds!',
  },
  lepidosauria: {
    id: 'lepidosauria',
    scientificName: 'Lepidosauria',
    commonName: 'Lizards & Snakes',
    parentId: 'sauropsida',
    kidSummary: 'Overlapping-scaled reptiles that shed their skin—including lizards, snakes, and the ancient tuatara.',
    evolutionNote: 'Snakes evolved right inside the lizard family tree, gradually losing their legs over millions of years!',
  },
  archosauria: {
    id: 'archosauria',
    scientificName: 'Archosauria',
    commonName: 'Crocs, Dinos & Birds',
    parentId: 'sauropsida',
    kidSummary: 'The "ruling reptiles" branch uniting crocodiles with dinosaurs and birds.',
    evolutionNote: 'Crocodiles are closer evolutionary cousins to penguins and eagles than they are to lizards!',
  },
  dinosauria: {
    id: 'dinosauria',
    scientificName: 'Dinosauria',
    commonName: 'Dinosaurs & Birds',
    parentId: 'archosauria',
    kidSummary: 'Birds did not just come from dinosaurs—birds ARE living feathered dinosaurs!',
    evolutionNote: 'Small feathered theropod dinosaurs survived the asteroid 66 million years ago and became today’s ~11,000 bird species.',
    realWorldScale: '~11,000 living bird species on Earth',
  },
  synapsida: {
    id: 'synapsida',
    scientificName: 'Synapsida',
    commonName: 'Mammal Lineage',
    parentId: 'amniota',
    kidSummary: 'The warm-blooded, fur-bearing branch that led to every mammal alive today.',
    evolutionNote: 'Ancient synapsids walked Earth even before the first dinosaurs appeared.',
  },
  afrotheria: {
    id: 'afrotheria',
    scientificName: 'Afrotheria',
    commonName: 'African Mammals',
    parentId: 'synapsida',
    kidSummary: 'A surprising evolutionary family linking elephants, manatees, aardvarks, and tiny rock hyraxes!',
    evolutionNote: 'DNA proved these very different-looking animals share an ancient African ancestor.',
  },
  whippomorpha: {
    id: 'whippomorpha',
    scientificName: 'Whippomorpha',
    commonName: 'Whales & Hippos',
    parentId: 'synapsida',
    kidSummary: 'Hippos are the closest living land cousins of whales and dolphins.',
    evolutionNote: 'Their shared ancestor waded in warm coastal swamps ~55 million years ago.',
  },
  protostomia: {
    id: 'protostomia',
    scientificName: 'Protostomia',
    commonName: 'Mouth-First Animals',
    parentId: 'bilateria',
    kidSummary: 'The largest branch of animal life, home to insects, spiders, crabs, octopuses, snails, water bears, and ringed worms.',
    evolutionNote: 'Makes up well over 90% of all animal species alive on Earth today — named because the mouth forms first in tiny embryos!',
  },
  ecdysozoa: {
    id: 'ecdysozoa',
    scientificName: 'Ecdysozoa',
    commonName: 'Molting Animals',
    parentId: 'protostomia',
    kidSummary: 'Animals that grow by shedding their outer armor—linking arthropods with microscopic water bears.',
    evolutionNote: 'Insects, crabs, spiders, and tardigrades all share this ancient molting ancestry.',
  },
  lophotrochozoa: {
    id: 'lophotrochozoa',
    scientificName: 'Lophotrochozoa',
    commonName: 'Mollusks & Worms',
    parentId: 'protostomia',
    kidSummary: 'Soft-bodied ocean and soil pioneers uniting octopuses, snails, clams, and segmented worms.',
    evolutionNote: 'Many begin life as tiny swimming larvae with delicate hair-like rings.',
  },
};

/**
 * Looks up plain-English common name, kid summary, and real-world scale
 * for any rank or evolutionary clade node.
 */
export function getTaxonMeta(rank: TaxonomyRank, label: string): TaxonMeta | undefined {
  const clean = label.trim().toLowerCase();
  if (!clean || clean === 'unclassified') return undefined;

  if (rank === 'root' || rank === 'kingdom') {
    return ROOT_AND_KINGDOM_META[`${rank}:${clean}`];
  }
  if (rank === 'phylum') return PHYLUM_META[clean];
  if (rank === 'class') return CLASS_META[clean];
  if (rank === 'order') return ORDER_META[clean];
  if (rank === 'family') return FAMILY_META[clean];
  if (rank === 'genus') return GENUS_META[clean];
  if (rank === 'clade') {
    const clade =
      EVOLUTIONARY_CLADES[clean] ??
      Object.values(EVOLUTIONARY_CLADES).find((c) => c.scientificName.toLowerCase() === clean);
    if (!clade) return undefined;
    return {
      commonName: clade.commonName,
      kidSummary: clade.kidSummary,
      realWorldScale: clade.realWorldScale,
    };
  }
  return undefined;
}

/**
 * Formats node inventory counts clearly so children understand the number
 * represents animals available in the app, never the total species on Earth.
 */
export function formatExploreCount(count: number): string {
  return count === 1 ? '1 animal to explore' : `${count} animals to explore`;
}

/**
 * Formats a scientific taxon with its plain-English common name when available,
 * e.g. "Birds (Aves)" or "Animal Kingdom (Animalia)".
 */
export function formatTaxonWithCommonName(label: string, commonName?: string): string {
  if (!commonName || commonName.toLowerCase() === label.toLowerCase()) {
    return label;
  }
  return `${commonName} (${label})`;
}
