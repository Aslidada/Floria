import type { SpeciesRecord } from '../types/species';

export type ComicSeriesId =
  | 'all'
  | 'ridiculous-hoaxes'
  | 'ridiculous-hoaxes-2'
  | 'prehis-stupid'
  | 'ice-brained-age'
  | 'prehis-stupids-sky';

export type ComicBookId = 'all' | 'ridiculous-hoaxes-book' | 'prehis-stupid-book';

export type ComicChapterFilterId = 'all' | Exclude<ComicSeriesId, 'all'>;

export type ColorComicArtKey =
  | 'jersey-devil'
  | 'moth-manequin'
  | 'chupa-cob-ra'
  | 'bigtoe'
  | 'log-ness-monster'
  | 'phan-thumb'
  | 'crack-en'
  | 'tyrannosaurus-rocks'
  | 'tricer-mops'
  | 'diplod-custard'
  | 'stag-osaurus'
  | 'pear-asaurolophus'
  | 'pa-key-cephalosaurus'
  | 'ank-isle-osaurus'
  | 'woolly-hamock'
  | 'saber-toothed-mat'
  | 'gas-tornis'
  | 'meg-gall-odon'
  | 'liver-yatan'
  | 'tie-tano-boa'
  | 'resplendent-quetzal-coatlus'
  | 'ptero-dust-ro'
  | 'rhampho-ring-chus'
  | 'nickel-tosaurus'
  | 'dime-orphodon'
  | 'ark-eopteryx'
  | 'nemi-coal-opteryx'
  | 'willow-the-wisp'
  | 'meatball-tree'
  | 'hula-hoop-snake'
  | 'suer-alligator'
  | 'shaggy-monkey'
  | 'hy-drum'
  | 'were-walrus';

export interface ComicFactCheck {
  verdictLabel: string;
  heading: string;
  summary: string;
  funClue: string;
  relatedSpeciesIds: string[];
  comparePair?: [string, string];
  compareLabel?: string;
}

export interface SketchbookComicEntry {
  id: string;
  issueNumber: string;
  seriesId: Exclude<ComicSeriesId, 'all'>;
  seriesTitle: string;
  title: string;
  /** Optional key for the upgraded full-color Sunday comic illustration */
  comicImageKey?: ColorComicArtKey;
  comicImageAlt?: string;
  /** Optional hand-drawn original sketch under public/ */
  originalSketchUrl?: string;
  originalSketchAlt?: string;
  /** Always-present summary of the creator's original idea */
  originalIdeaSummary: string;
  factCheck: ComicFactCheck;
}

export interface ComicBookChapter {
  seriesId: Exclude<ComicSeriesId, 'all'>;
  label: string;
  fullTitle: string;
}

export interface ComicBookMeta {
  id: ComicBookId;
  title: string;
  subtitle: string;
  chapterSummary: string;
  coverArtKey: ColorComicArtKey;
  secondaryCoverArtKey?: ColorComicArtKey;
  spineColor: string;
  chapters: ComicBookChapter[];
}

export const COMIC_SERIES_META: Array<{
  id: ComicSeriesId;
  label: string;
}> = [
  { id: 'all', label: 'All Comics' },
  { id: 'ridiculous-hoaxes', label: 'Ridiculous Hoaxes Vol. 1' },
  { id: 'ridiculous-hoaxes-2', label: 'Ridiculous Hoaxes Vol. 2' },
  { id: 'prehis-stupid', label: 'Prehis-Stupid Creatures' },
  { id: 'ice-brained-age', label: 'The Ice-Brained Age' },
  { id: 'prehis-stupids-sky', label: 'Prehis-Stupids of the Sky' },
];

export const COMIC_BOOKS_META: readonly ComicBookMeta[] = [
  {
    id: 'all',
    title: 'All Sketchbooks',
    subtitle: 'Every strip across both series',
    chapterSummary: '2 books · 5 chapters',
    coverArtKey: 'resplendent-quetzal-coatlus',
    secondaryCoverArtKey: 'meatball-tree',
    spineColor: '#172B24',
    chapters: [],
  },
  {
    id: 'ridiculous-hoaxes-book',
    title: 'Ridiculous Hoaxes',
    subtitle: 'Cryptids, legends & wild hoaxes',
    chapterSummary: 'Vol. 1 & Vol. 2',
    coverArtKey: 'log-ness-monster',
    spineColor: '#9A3412',
    chapters: [
      {
        seriesId: 'ridiculous-hoaxes',
        label: 'Vol. 1',
        fullTitle: 'Ridiculous Hoaxes Vol. 1',
      },
      {
        seriesId: 'ridiculous-hoaxes-2',
        label: 'Vol. 2',
        fullTitle: 'Ridiculous Hoaxes Vol. 2',
      },
    ],
  },
  {
    id: 'prehis-stupid-book',
    title: 'Prehis-Stupid Creatures',
    subtitle: 'Dinosaurs, Ice Age & prehistoric skies',
    chapterSummary: 'Dinosaurs · Ice Age · Sky',
    coverArtKey: 'tyrannosaurus-rocks',
    spineColor: '#15803D',
    chapters: [
      {
        seriesId: 'prehis-stupid',
        label: 'Dinosaurs',
        fullTitle: 'Prehis-Stupid Creatures',
      },
      {
        seriesId: 'ice-brained-age',
        label: 'Ice-Brained Age',
        fullTitle: 'The Ice-Brained Age',
      },
      {
        seriesId: 'prehis-stupids-sky',
        label: 'Of the Sky',
        fullTitle: 'Prehis-Stupids of the Sky',
      },
    ],
  },
];

export const SKETCHBOOK_COMICS: SketchbookComicEntry[] = [
  // =========================================================================
  // SERIES 1: RIDICULOUS HOAXES VOL. 1 (7 strips — all 7 in Color + Sketch!)
  // =========================================================================
  {
    id: 'jersey-devil',
    issueNumber: '01',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Jersey Devil',
    comicImageKey: 'jersey-devil',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a cheeky red horned devil with clawed arms, bird-like feet, and a single pointy tail wearing a sleeveless red-and-purple Toronto Raptors basketball jersey with an orange basketball emblem in a pine forest.',
    originalSketchUrl: '/assets/comics/jersey-devil.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Jersey Devil (with Raptors crossed out above it), depicting a horned devil wearing a Toronto Raptors basketball jersey.',
    originalIdeaSummary:
      'A literal take on the Jersey Devil: a mischievous little devil proudly wearing a Toronto Raptors basketball jersey.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'What real animals sparked the Jersey Devil legend?',
      summary:
        'Biologists think most New Jersey Pine Barrens sightings were really Sandhill Cranes (tall birds with eerie bugling calls and huge wingspans) or Great Horned Owls spotted in the dark.',
      funClue:
        'And real "raptors" are birds of prey in Class Aves—like the Peregrine Falcon, the fastest animal on Earth!',
      relatedSpeciesIds: ['sandhill-crane', 'great-horned-owl', 'peregrine-falcon'],
      comparePair: ['sandhill-crane', 'peregrine-falcon'],
      compareLabel: 'Compare Sandhill Crane & Peregrine Falcon',
    },
  },
  {
    id: 'moth-manequin',
    issueNumber: '02',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Moth Manequin',
    comicImageKey: 'moth-manequin',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a white store display mannequin posing on a round wooden pedestal stand with giant fuzzy brown-and-gold moth wings and feathered moth antennae in a twilight forest.',
    originalSketchUrl: '/assets/comics/moth-manequin.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Moth Manequin showing a mannequin standing on a round pedestal base with moth wings and antennae.',
    originalIdeaSummary:
      'Forget the scary Mothman—this is Moth Manequin, a retail display mannequin on a pedestal stand sporting giant moth wings and antennae.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'What real animals explain glowing-eyed Mothman sightings?',
      summary:
        'Wildlife experts point to Barn Owls and Sandhill Cranes: owls fly silently at night and their eyes shine brightly in headlights, looking startlingly big in the dark.',
      funClue:
        'Real giant moths like the Atlas Moth and Luna Moth belong to Class Insecta—and use feathery antennae to smell scents miles away!',
      relatedSpeciesIds: ['barn-owl', 'atlas-moth', 'luna-moth'],
      comparePair: ['barn-owl', 'atlas-moth'],
      compareLabel: 'Compare Barn Owl & Atlas Moth',
    },
  },
  {
    id: 'chupa-cob-ra',
    issueNumber: '03',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Chupa-Cob-ra',
    comicImageKey: 'chupa-cob-ra',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a goofy wide-eyed horned monster with four clawed legs whose entire body is a golden corn on the cob wrapped in flaring green corn husks in a cornfield.',
    originalSketchUrl: '/assets/comics/chupa-cob-ra.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Chupa-Cob-ra showing a horned, clawed creature whose body is a grid-patterned corn on the cob with husks.',
    originalIdeaSummary:
      'A double-pun monster: a horned, clawed Chupacabra whose entire body is a giant corn on the cob.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'What real animals turned out to be the Chupacabra?',
      summary:
        'DNA tests on alleged Chupacabra specimens almost always revealed real wild canids—like coyotes, Gray Wolves, and Red Foxes—that had lost their fur from skin mange.',
      funClue:
        'And despite the "-cobra" sound in the pun, real King Cobras are reptiles in Class Reptilia—not mammals like canids!',
      relatedSpeciesIds: ['gray-wolf', 'red-fox', 'king-cobra'],
      comparePair: ['gray-wolf', 'king-cobra'],
      compareLabel: 'Compare Gray Wolf & King Cobra',
    },
  },
  {
    id: 'bigtoe',
    issueNumber: '04',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Bigtoe',
    comicImageKey: 'bigtoe',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a colossal shaggy big toe with a giant toenail and brown tufts of hair resting on a misty pine forest floor while tiny park rangers investigate.',
    originalSketchUrl: '/assets/comics/bigtoe.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Bigtoe depicting a literal giant hairy big toe with a toenail.',
    originalIdeaSummary:
      'Why stop at Bigfoot when you can spot a colossal, hairy Bigtoe out in the deep woods?',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Which real primates are closest to the Bigfoot myth?',
      summary:
        'No giant forest ape lives in North America, but real great apes—Western Gorillas, Bornean Orangutans, and Chimpanzees—share the same primate family (Hominidae) as humans!',
      funClue:
        'Many giant "Bigfoot tracks" in mud or snow are actually overlapping paw prints left by walking bears.',
      relatedSpeciesIds: ['western-gorilla', 'bornean-orangutan', 'chimpanzee'],
      comparePair: ['western-gorilla', 'bornean-orangutan'],
      compareLabel: 'Compare Western Gorilla & Bornean Orangutan',
    },
  },
  {
    id: 'log-ness-monster',
    issueNumber: '05',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Log Ness Monster',
    comicImageKey: 'log-ness-monster',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a grinning green Loch Ness sea-monster swimming in a highland lake whose middle body is a thick hollow wooden tree log with wood rings and flippers.',
    originalSketchUrl: '/assets/comics/log-ness-monster.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Log Ness Monster showing a sea monster with a wooden log midsection, flippers, spiky neck, and splashing tail.',
    originalIdeaSummary:
      'A classic lake monster whose entire middle body is literally a hollow floating tree log.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'What really floats and ripples in Loch Ness?',
      summary:
        'Scientists say many Loch Ness sightings are actually waterlogged Scots pine logs bobbing up from the deep lakebed—along with swimming Harbor Seals and huge fish like Beluga Sturgeons!',
      funClue:
        'Real sea giants like the Leatherback Sea Turtle belong to Class Reptilia, while seals are marine mammals.',
      relatedSpeciesIds: ['beluga-sturgeon', 'harbor-seal', 'leatherback-sea-turtle'],
      comparePair: ['beluga-sturgeon', 'harbor-seal'],
      compareLabel: 'Compare Beluga Sturgeon & Harbor Seal',
    },
  },
  {
    id: 'phan-thumb',
    issueNumber: '06',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Phan-Thumb',
    comicImageKey: 'phan-thumb',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a glowing ghostly white hand giving a thumbs-up in a starry night sky, with a cheeky fanged phantom face on the tip of the thumb.',
    originalSketchUrl: '/assets/comics/phan-thumb.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Phan-Thumb showing a thumbs-up hand with a tiny spooky fanged face on the thumb.',
    originalIdeaSummary:
      'A spooky floating thumbs-up hand whose thumb has its very own cheeky phantom face.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Meet nature’s real "phantoms" of the night and deep sea',
      summary:
        'Real animals that earn spooky nicknames include the Vampire Squid (which lives in pitch-black ocean depths and flashes glowing blue lights) and the silent-flying Barn Owl.',
      funClue:
        'Even the Giant Golden-Crowned Flying Fox—one of the world’s largest bats—is actually a gentle fruit-eater!',
      relatedSpeciesIds: ['vampire-squid', 'barn-owl', 'flying-fox'],
      comparePair: ['vampire-squid', 'flying-fox'],
      compareLabel: 'Compare Vampire Squid & Flying Fox',
    },
  },
  {
    id: 'crack-en',
    issueNumber: '07',
    seriesId: 'ridiculous-hoaxes',
    seriesTitle: 'Ridiculous Hoaxes Vol. 1',
    title: 'Crack-en',
    comicImageKey: 'crack-en',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a goofy coral-red cartoon kraken with curling tentacles bursting dramatically out of a jagged crack in a concrete sidewalk and stone wall.',
    originalSketchUrl: '/assets/comics/crack-en.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Crack-en showing a squid-like kraken emerging from a jagged crack in a segmented wall.',
    originalIdeaSummary:
      'Forget the deep ocean—this Crack-en bursts straight out of a literal crack in the pavement!',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'The real deep-sea giants behind the Kraken legend',
      summary:
        'Unlike most sea-monster myths, the Kraken was inspired by very real animals: the Giant Squid and Colossal Squid, both in Class Cephalopoda, which can grow longer than a school bus!',
      funClue:
        'Their cousin the Giant Pacific Octopus has three hearts, blue blood, and can squeeze through a crack the size of a coin.',
      relatedSpeciesIds: ['giant-squid', 'colossal-squid', 'giant-pacific-octopus'],
      comparePair: ['giant-squid', 'giant-pacific-octopus'],
      compareLabel: 'Compare Giant Squid & Giant Pacific Octopus',
    },
  },

  // =========================================================================
  // SERIES 2: PREHIS-STUPID CREATURES (7 strips — all 7 in Color + Sketch!)
  // =========================================================================
  {
    id: 'tyrannosaurus-rocks',
    issueNumber: '08',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Tyrannosaurus-Rocks',
    comicImageKey: 'tyrannosaurus-rocks',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of two piles of three grey rocks each in a prehistoric valley—each top rock has a goofy green T. rex head poking out of it, and each of the two bottom rocks has a tiny clawed T. rex arm poking out.',
    originalSketchUrl: '/assets/comics/tyrannosaurus-rocks.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Prehis-Stupid: Tyrannosaurus-Rocks, showing two three-rock piles with a T. rex head poking out of each top rock and a tiny T. rex arm poking out of each bottom rock.',
    originalIdeaSummary:
      'Two piles of three rocks from Prehis-Stupid—each top rock has a T. rex head poking out, and each bottom rock has a tiny T. rex arm.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Who are Tyrannosaurus rex’s closest living relatives?',
      summary:
        'A real T. rex isn’t made of rocks—and it is actually more closely related to modern birds (Class Aves) like Scarlet Macaws and Golden Eagles than to lizards or turtles!',
      funClue:
        'Outside of birds, T. rex’s closest living reptile cousins are crocodilians like the Saltwater Crocodile.',
      relatedSpeciesIds: ['scarlet-macaw', 'golden-eagle', 'saltwater-crocodile'],
      comparePair: ['scarlet-macaw', 'saltwater-crocodile'],
      compareLabel: 'Compare Scarlet Macaw & Saltwater Crocodile',
    },
  },
  {
    id: 'tricer-mops',
    issueNumber: '09',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Tricer-Mops',
    comicImageKey: 'tricer-mops',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a smiling green Triceratops head with bony scalloped frill and three ivory horns mounted on top of a wooden mop handle swishing a wet bushy cotton mop head in soapy splashes on a stone floor.',
    originalSketchUrl: '/assets/comics/tricer-mops.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Tricer-Mops showing a mop handle with a Triceratops horned head on one end and mop strands on the other.',
    originalIdeaSummary:
      'A prehistoric cleaning tool: a long mop handle topped with a horned Triceratops head and floppy mop strands at the bottom.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Which modern animals evolved horns like Triceratops?',
      summary:
        'Triceratops used its three horns and bony frill for defense and display—a great example of convergent evolution shared today by mammals like the Black Rhinoceros and American Bison!',
      funClue:
        'Even though rhinos look armored like horned dinosaurs, Triceratops was actually closer to modern birds like the Rhinoceros Hornbill.',
      relatedSpeciesIds: ['black-rhinoceros', 'american-bison', 'rhinoceros-hornbill'],
      comparePair: ['black-rhinoceros', 'rhinoceros-hornbill'],
      compareLabel: 'Compare Black Rhinoceros & Rhinoceros Hornbill',
    },
  },
  {
    id: 'diplod-custard',
    issueNumber: '10',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Diplod-Custard',
    comicImageKey: 'diplod-custard',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a ceramic dessert bowl filled with creamy yellow vanilla custard with an arching spiky green Diplodocus neck and toothy grinning head poking out the left side and a curving spiky green tail sticking out the right.',
    originalSketchUrl: '/assets/comics/diplod-custard.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Diplod-Custard depicting a bowl of custard with a spiky Diplodocus neck and spiky whip tail poking out.',
    originalIdeaSummary:
      'A deliciously silly sauropod: a bowl of custard with a spiky Diplodocus neck and tail poking straight out of it.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'How did giant long-necked dinosaurs grow so huge?',
      summary:
        'Real Diplodocus stretched over 80 feet long using hollow, air-filled neck bones—the exact same lightweight breathing design used by living birds like the Common Ostrich!',
      funClue:
        'Today’s biggest land plant-eaters include the African Bush Elephant and the slow-growing Galapagos Giant Tortoise.',
      relatedSpeciesIds: ['common-ostrich', 'african-bush-elephant', 'galapagos-tortoise'],
      comparePair: ['common-ostrich', 'galapagos-tortoise'],
      compareLabel: 'Compare Common Ostrich & Galapagos Giant Tortoise',
    },
  },
  {
    id: 'stag-osaurus',
    issueNumber: '11',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Stag-osaurus',
    comicImageKey: 'stag-osaurus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a cheerful olive-green Stegosaurus walking left through a sunny pine and fern meadow with rounded amber back plates, tail spikes, and giant branching brown stag antlers growing from its head.',
    originalSketchUrl: '/assets/comics/stag-osaurus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Stag-osaurus showing a Stegosaurus with back plates and giant branching deer antlers on its head.',
    originalIdeaSummary:
      'A Stegosaurus upgraded with giant branching stag antlers growing right off its head alongside its back plates.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Antlers vs. dinosaur plates: how are they different?',
      summary:
        'Real stags like Moose and Reindeer shed and regrow bony antlers every single year, whereas Stegosaurus kept its broad back plates (and spiky tail thagomizer!) for life.',
      funClue:
        'Modern reptiles like the Green Iguana still grow dramatic dorsal crests along their backs to look bigger to rivals.',
      relatedSpeciesIds: ['moose', 'reindeer', 'green-iguana'],
      comparePair: ['moose', 'green-iguana'],
      compareLabel: 'Compare Moose & Green Iguana',
    },
  },
  {
    id: 'pear-asaurolophus',
    issueNumber: '12',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Pear-asaurolophus',
    comicImageKey: 'pear-asaurolophus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a bipedal Parasaurolophus standing in a sunny prehistoric orchard whose entire torso is a plump speckled yellow-green pear with a crested duck-billed dinosaur head, tiny arms, sturdy legs, and tapering tail.',
    originalSketchUrl: '/assets/comics/pear-asaurolophus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Pear-asaurolophus showing a crested Parasaurolophus dinosaur whose body is shaped like a pear.',
    originalIdeaSummary:
      'A fruity duck-billed dinosaur: a crested Parasaurolophus whose whole torso is a plump pear.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Why did Parasaurolophus have that trumpet-like head crest?',
      summary:
        'Parasaurolophus’s hollow crest worked like a built-in trombone to honk low sounds across miles—just like the hollow casque on today’s Southern Cassowary and Rhinoceros Hornbill!',
      funClue:
        'Large flightless birds like the Southern Cassowary and Emu are living dinosaurs that still boom deep calls through forests.',
      relatedSpeciesIds: ['southern-cassowary', 'rhinoceros-hornbill', 'emu'],
      comparePair: ['southern-cassowary', 'emu'],
      compareLabel: 'Compare Southern Cassowary & Emu',
    },
  },
  {
    id: 'pa-key-cephalosaurus',
    issueNumber: '13',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Pa-Key-cephalosaurus',
    comicImageKey: 'pa-key-cephalosaurus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a bipedal dome-headed Pachycephalosaurus on a rocky valley trail whose entire body is a shiny golden-brass metal house key with a round keyhole in its chest and notched key teeth along its belly.',
    originalSketchUrl: '/assets/comics/pa-key-cephalosaurus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Pa-Key-cephalosaurus showing a dome-headed dinosaur whose body is shaped like a metal key.',
    originalIdeaSummary:
      'A dome-headed Pachycephalosaurus whose body doubles as a real key—ready to unlock the Cretaceous!',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Why did Pachycephalosaurus have a bowling-ball skull?',
      summary:
        'Its skull roof was up to 10 inches of solid bone—built for shoving and head-butting rivals, much like modern American Bison and Moose do during mating season!',
      funClue:
        'Thick-skulled mammals and horned rhinos evolved tough head-ramming armor independently millions of years later.',
      relatedSpeciesIds: ['american-bison', 'moose', 'black-rhinoceros'],
      comparePair: ['american-bison', 'moose'],
      compareLabel: 'Compare American Bison & Moose',
    },
  },
  {
    id: 'ank-isle-osaurus',
    issueNumber: '14',
    seriesId: 'prehis-stupid',
    seriesTitle: 'Prehis-Stupid Creatures',
    title: 'Ank-Isle-osaurus',
    comicImageKey: 'ank-isle-osaurus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of an armored Ankylosaurus floating happily in turquoise tropical ocean water whose domed back is a sandy-and-grassy island topped with two swaying palm trees, an armored head peeking out front, and a double-lobed club tail on the right.',
    originalSketchUrl: '/assets/comics/ank-isle-osaurus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Ank-Isle-osaurus showing an armored Ankylosaurus with palm trees growing out of its island-shaped back and a clubbed tail.',
    originalIdeaSummary:
      'A walking tropical vacation: an armored Ankylosaurus whose bumpy domed back is a whole island with palm trees!',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Meet nature’s living armored tanks today',
      summary:
        'Ankylosaurus was covered in fused bone plates called osteoderms—the exact same armor strategy used today by the Nine-Banded Armadillo and the Galapagos Giant Tortoise!',
      funClue:
        'The African Ground Pangolin takes armor even further, curling into an impenetrable ball of overlapping keratin scales.',
      relatedSpeciesIds: [
        'nine-banded-armadillo',
        'galapagos-tortoise',
        'african-ground-pangolin',
      ],
      comparePair: ['nine-banded-armadillo', 'galapagos-tortoise'],
      compareLabel: 'Compare Armadillo & Galapagos Tortoise',
    },
  },

  // =========================================================================
  // SERIES 3: PREHIS-STUPID CREATURES: THE ICE-BRAINED AGE (6 strips — all 6 in Color + Sketch!)
  // =========================================================================
  {
    id: 'woolly-hamock',
    issueNumber: '15',
    seriesId: 'ice-brained-age',
    seriesTitle: 'The Ice-Brained Age',
    title: 'Woolly Hamock',
    comicImageKey: 'woolly-hamock',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a shaggy reddish-brown Woolly Mammoth snoozing as a curved hammock strung between two snowy pine trees with its fuzzy trunk and curved ivory tusks dangling off the left end.',
    originalSketchUrl: '/assets/comics/woolly-hamock.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Woolly Hamock showing a furry hammock strung between two posts with a mammoth trunk and tusks hanging off one end.',
    originalIdeaSummary:
      'The coziest Ice Age nap spot: a shaggy Woolly Mammoth stretched between two trees like a hammock, trunk and tusks dangling off the end.',
    factCheck: {
      verdictLabel: 'Ice Age Check',
      heading: 'Which living elephant is closest to the Woolly Mammoth?',
      summary:
        'Surprise! DNA proves the Asian Elephant is actually a closer cousin to the extinct Woolly Mammoth than it is to the African Bush Elephant!',
      funClue:
        'Walruses also evolved giant ivory tusks for Ice Age survival—using them to haul their heavy bodies up onto Arctic sea ice.',
      relatedSpeciesIds: ['asian-elephant', 'african-bush-elephant', 'walrus'],
      comparePair: ['asian-elephant', 'african-bush-elephant'],
      compareLabel: 'Compare Asian & African Bush Elephant',
    },
  },
  {
    id: 'saber-toothed-mat',
    issueNumber: '16',
    seriesId: 'ice-brained-age',
    seriesTitle: 'The Ice-Brained Age',
    title: 'Saber-Toothed Mat',
    comicImageKey: 'saber-toothed-mat',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a shaggy tawny-gold doormat lying on a snowy stone cabin doorstep with two huge curved ivory saber-tooth fangs and furry paws poking out the front edge and a fluffy bobbed cat tail sticking up at the back.',
    originalSketchUrl: '/assets/comics/saber-toothed-mat.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Saber-Toothed Mat showing a flat rectangular doormat with curved saber-tooth fangs sticking out one end.',
    originalIdeaSummary:
      'Wipe your feet carefully—this Ice Age doormat comes equipped with razor-sharp curved saber-tooth fangs!',
    factCheck: {
      verdictLabel: 'Ice Age Check',
      heading: 'Were saber-toothed cats really tigers?',
      summary:
        'Even though people call Smilodon a "saber-toothed tiger," it belonged to its own extinct branch of the cat family—a cousin to modern big cats like the Siberian Tiger, Snow Leopard, and Jaguar!',
      funClue:
        'Today’s Snow Leopard and Jaguar still belong to Family Felidae, with Jaguars packing the strongest bite force of any big cat for their size.',
      relatedSpeciesIds: ['siberian-tiger', 'snow-leopard', 'jaguar'],
      comparePair: ['siberian-tiger', 'snow-leopard'],
      compareLabel: 'Compare Siberian Tiger & Snow Leopard',
    },
  },
  {
    id: 'gas-tornis',
    issueNumber: '17',
    seriesId: 'ice-brained-age',
    seriesTitle: 'The Ice-Brained Age',
    title: 'Gas-Tornis',
    comicImageKey: 'gas-tornis',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a goofy oversized-beaked Gastornis bird on skinny legs whose entire body is a puffy yellow-green gas cloud labeled PFFT! with stink lines rising and a speech bubble saying SCUSE ME!',
    originalSketchUrl: '/assets/comics/gas-tornis.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Gas-Tornis showing a big-beaked prehistoric bird whose body is a smelly gas cloud saying Scuse me! with PFFT! inside.',
    originalIdeaSummary:
      'A polite giant prehistoric bird whose entire body is a rumbling gas cloud saying "Scuse me!"',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'What was the real prehistoric bird Gastornis?',
      summary:
        'Real Gastornis was a 6-foot-tall flightless bird with a massive nut-cracking beak that roamed ancient forests after the dinosaurs—and scientists found it was actually a giant cousin of ducks and geese!',
      funClue:
        'Today’s tallest flightless birds—like the Common Ostrich, Southern Cassowary, and Emu—fill similar ground-dwelling roles.',
      relatedSpeciesIds: ['common-ostrich', 'southern-cassowary', 'emu'],
      comparePair: ['common-ostrich', 'southern-cassowary'],
      compareLabel: 'Compare Common Ostrich & Southern Cassowary',
    },
  },
  {
    id: 'meg-gall-odon',
    issueNumber: '18',
    seriesId: 'ice-brained-age',
    seriesTitle: 'The Ice-Brained Age',
    title: 'Meg-Gall-odon',
    comicImageKey: 'meg-gall-odon',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a puzzled olive-green shark shaped like an anatomical gallbladder with a tubular bile duct puffing bubbles on top, jagged teeth, and a speech bubble saying I DONT GET IT!',
    originalSketchUrl: '/assets/comics/meg-gall-odon.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Meg-Gall-odon showing a shark shaped like a gallbladder with a duct on top saying I dont get it.',
    originalIdeaSummary:
      'An anatomy pun on the giant Megalodon: a toothy shark shaped like a gallbladder—even the shark itself says "I don’t get it."',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'How big was the real Megalodon compared to sharks today?',
      summary:
        'Real Megalodon (Otodus megalodon) was an extinct giant mackerel shark up to 50–65 feet long—a distant cousin of today’s Great White Shark and Shortfin Mako Shark!',
      funClue:
        'Today’s largest living fish is the gentle filter-feeding Whale Shark, which belongs to Class Chondrichthyes too.',
      relatedSpeciesIds: ['great-white-shark', 'shortfin-mako-shark', 'whale-shark'],
      comparePair: ['great-white-shark', 'whale-shark'],
      compareLabel: 'Compare Great White Shark & Whale Shark',
    },
  },
  {
    id: 'liver-yatan',
    issueNumber: '19',
    seriesId: 'ice-brained-age',
    seriesTitle: 'The Ice-Brained Age',
    title: 'Liver-yatan',
    comicImageKey: 'liver-yatan',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a cheerful reddish-brown prehistoric toothed whale shaped like a triangular anatomical human liver swimming over coral and ammonites with a big toothy grin and forked whale tail.',
    originalSketchUrl: '/assets/comics/liver-yatan.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Liver-yatan showing a prehistoric whale shaped like a triangular human liver with a flipper and tail fluke.',
    originalIdeaSummary:
      'The second half of the anatomy pun duo: the prehistoric sea-giant Livyatan drawn literally in the shape of a liver!',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Meet the real Livyatan’s closest living cousin',
      summary:
        'Real Livyatan melvillei was an ancient 55-foot toothed whale with foot-long teeth that hunted alongside Megalodon—and its closest living relative today is the Sperm Whale!',
      funClue:
        'Today’s apex toothed whale is the Orca, while the Bowhead Whale is a baleen cousin that can live over 200 years.',
      relatedSpeciesIds: ['sperm-whale', 'orca', 'bowhead-whale'],
      comparePair: ['sperm-whale', 'orca'],
      compareLabel: 'Compare Sperm Whale & Orca',
    },
  },
  {
    id: 'tie-tano-boa',
    issueNumber: '20',
    seriesId: 'ice-brained-age',
    seriesTitle: 'The Ice-Brained Age',
    title: 'Tie-tano Boa',
    comicImageKey: 'tie-tano-boa',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a giant prehistoric boa snake slithering through a rainforest made completely out of colorful striped silk neckties knotted end-to-end in a long chain, with cartoon snake eyes and a forked red tongue on the front tie.',
    originalSketchUrl: '/assets/comics/tie-tano-boa.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Tie-tano Boa showing a long chain of striped neckties tied end-to-end with snake eyes and a forked tongue on the front tie.',
    originalIdeaSummary:
      'A dressed-up giant serpent: a long chain of striped neckties tied end-to-end with snake eyes and a forked tongue on the front tie.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'How big was the real Titanoboa?',
      summary:
        'Titanoboa was the largest snake ever discovered—over 42 feet long and heavier than a small car—and it belonged to the boa family alongside today’s Green Anaconda and Emerald Tree Boa!',
      funClue:
        'The longest living snake today is the Reticulated Python, which lives on a neighboring branch of Suborder Serpentes.',
      relatedSpeciesIds: ['green-anaconda', 'emerald-tree-boa', 'reticulated-python'],
      comparePair: ['green-anaconda', 'reticulated-python'],
      compareLabel: 'Compare Green Anaconda & Reticulated Python',
    },
  },

  // =========================================================================
  // SERIES 4: PREHIS-STUPIDS OF THE SKY (7 strips — all 7 in Color + Sketch!)
  // =========================================================================
  {
    id: 'resplendent-quetzal-coatlus',
    issueNumber: '21',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Resplendent Quetzal-coatlus',
    comicImageKey: 'resplendent-quetzal-coatlus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a cheeky emerald-green and crimson Resplendent Quetzal perched on a branch with two ultra-long flowing tail streamers, giant leathery Quetzalcoatlus pterosaur wings spread wide, and a long sharp beak.',
    originalSketchUrl: '/assets/comics/resplendent-quetzal-coatlus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Resplendent Quetzal-coatlus depicting a quetzal bird on a wooden perch with long twin tail streamers and giant pterosaur wings.',
    originalIdeaSummary:
      'A double-Aztec mashup: the dazzling emerald Resplendent Quetzal perched on a branch with the giant leathery wings and beak of Quetzalcoatlus.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Was Quetzalcoatlus a giant bird?',
      summary:
        'Nope! Even though Quetzalcoatlus shares its Aztec name with the real Resplendent Quetzal, it was a pterosaur (a flying reptile)—not a bird or a dinosaur—with a 33-foot wingspan as wide as a small airplane.',
      funClue:
        'Today’s biggest soaring flyers—like the Wandering Albatross and California Condor—evolved powered flight completely separately inside Class Aves!',
      relatedSpeciesIds: ['resplendent-quetzal', 'wandering-albatross', 'california-condor'],
      comparePair: ['resplendent-quetzal', 'wandering-albatross'],
      compareLabel: 'Compare Resplendent Quetzal & Wandering Albatross',
    },
  },
  {
    id: 'ptero-dust-ro',
    issueNumber: '22',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Ptero-dust-ro',
    comicImageKey: 'ptero-dust-ro',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a puffy swirling gray dust-bunny cloud with mischievous eyes, leathery pterosaur wings, clawed feet, and a bristly curved duster snout zooming across a sunny prehistoric sky.',
    originalSketchUrl: '/assets/comics/ptero-dust-ro.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Ptero-dust-ro showing a fluffy dust-cloud body with pterosaur wings, tiny feet, and a curved bristly snout.',
    originalIdeaSummary:
      'A prehistoric sky-sweeper: Pterodaustro reimagined as a flying, flapping dust-bunny cloud with a bristly snout.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Why did real Pterodaustro have 1,000 tiny bristle teeth?',
      summary:
        'Real Pterodaustro didn’t sweep up dust—its curved lower jaw packed about 1,000 flexible bristle-like teeth to strain tiny shrimp and plankton from shallow lakes!',
      funClue:
        'That exact filter-feeding lifestyle evolved again millions of years later in modern Greater Flamingos—and some scientists even think Pterodaustro turned pink from eating shrimp too!',
      relatedSpeciesIds: ['greater-flamingo', 'brown-pelican', 'scarlet-macaw'],
      comparePair: ['greater-flamingo', 'brown-pelican'],
      compareLabel: 'Compare Greater Flamingo & Brown Pelican',
    },
  },
  {
    id: 'rhampho-ring-chus',
    issueNumber: '23',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Rhampho-ring-chus',
    comicImageKey: 'rhampho-ring-chus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a shiny gold diamond ring with leathery pterosaur wings sprouting behind the sparkling faceted gem, a wide-eyed toothy Rhamphorhynchus head, and tiny clawed feet flying above coastal cliffs.',
    originalSketchUrl: '/assets/comics/rhampho-ring-chus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Rhampho-ring-chus depicting a diamond ring body with pterosaur wings and a long toothed beak.',
    originalIdeaSummary:
      'Bling with wings: a Jurassic Rhamphorhynchus whose body is a sparkling gold diamond engagement ring.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Did Rhamphorhynchus actually have a diamond?',
      summary:
        'In a way, yes! Real Rhamphorhynchus had a diamond-shaped skin vane at the very tip of its long stiff tail that worked like an airplane rudder while it skimmed waves to snatch fish.',
      funClue:
        'Its interlocking needle-like teeth acted like a fish trap—similar to how today’s Brown Pelicans and Wandering Albatrosses hunt along open coasts.',
      relatedSpeciesIds: ['wandering-albatross', 'brown-pelican', 'peregrine-falcon'],
      comparePair: ['wandering-albatross', 'brown-pelican'],
      compareLabel: 'Compare Wandering Albatross & Brown Pelican',
    },
  },
  {
    id: 'nickel-tosaurus',
    issueNumber: '24',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Nickel-tosaurus',
    comicImageKey: 'nickel-tosaurus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a flying pterosaur whose round body is a shiny silver 5-cent coin stamped 5¢, with a sleek Nyctosaurus head, giant tall pointed crest, and leathery brown wings soaring above ocean cliffs.',
    originalSketchUrl: '/assets/comics/nickel-tosaurus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Nickel-tosaurus showing a 5-cent nickel coin body with a long-crested Nyctosaurus head and wings.',
    originalIdeaSummary:
      'Five cents of prehistoric flight: Nyctosaurus with its signature sky-high head crest attached to a flying 5¢ nickel.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'What was Nyctosaurus’s giant antler-like head crest for?',
      summary:
        'Nyctosaurus soared over North America’s ancient inland sea with an enormous branched head crest taller than its own body—likely used to show off to mates and steady itself in strong ocean winds.',
      funClue:
        'Just like a modern Wandering Albatross or California Condor, Nyctosaurus had ultra-long slender wings built to glide for hours without flapping!',
      relatedSpeciesIds: ['california-condor', 'wandering-albatross', 'great-blue-heron'],
      comparePair: ['california-condor', 'great-blue-heron'],
      compareLabel: 'Compare California Condor & Great Blue Heron',
    },
  },
  {
    id: 'dime-orphodon',
    issueNumber: '25',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Dime-orphodon',
    comicImageKey: 'dime-orphodon',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a grinning green toothy Dimorphodon pterosaur whose round body is a shiny silver 10-cent coin stamped 10¢, flapping green leathery wings over tropical prehistoric volcanoes.',
    originalSketchUrl: '/assets/comics/dime-orphodon.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Dime-orphodon depicting a chunky toothy Dimorphodon head and wings attached to a 10-cent coin.',
    originalIdeaSummary:
      'Twice the change of Nickel-tosaurus: a grinning, big-headed Dimorphodon soaring through the sky as a shiny 10¢ dime.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Why is Dimorphodon named for its teeth?',
      summary:
        'Dimorphodon literally means "two-form tooth": inside its oversized puffin-like skull, it packed long grasping fangs up front and tiny sharp teeth in the back—an unusual combo among reptiles!',
      funClue:
        'Its giant lightweight skull worked a bit like a modern Toco Toucan’s hollow beak—impressive to look at, yet light enough to keep it airborne.',
      relatedSpeciesIds: ['toco-toucan', 'peregrine-falcon', 'great-horned-owl'],
      comparePair: ['toco-toucan', 'great-horned-owl'],
      compareLabel: 'Compare Toco Toucan & Great Horned Owl',
    },
  },
  {
    id: 'ark-eopteryx',
    issueNumber: '26',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Ark-eopteryx',
    comicImageKey: 'ark-eopteryx',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a wooden sailing ark boat with two billowing square sails, a grinning feathered Archaeopteryx dinosaur-bird head at the bow, colorful feathered wings on the hull, and clawed bird feet paddling in sparkling blue waves.',
    originalSketchUrl: '/assets/comics/ark-eopteryx.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Ark-eopteryx showing a wooden sailing ark with two square sails, a dinosaur-bird head, feathered wings, and clawed feet.',
    originalIdeaSummary:
      'Setting sail across Jurassic seas: Archaeopteryx turned into a two-masted wooden sailing Ark complete with feathered wings and paddling claws.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'Why is Archaeopteryx one of the most famous fossils ever found?',
      summary:
        'Discovered in 1861, Archaeopteryx ("ancient wing") was the smoking gun linking dinosaurs and birds: it had real flight feathers and wings like a bird, plus jaws full of teeth, clawed fingers, and a long bony tail like a dinosaur!',
      funClue:
        'Every living bird today—from Peregrine Falcons to Bald Eagles—is actually a living theropod dinosaur sharing an ancient archosaur branch with Saltwater Crocodiles.',
      relatedSpeciesIds: ['peregrine-falcon', 'bald-eagle', 'saltwater-crocodile'],
      comparePair: ['peregrine-falcon', 'saltwater-crocodile'],
      compareLabel: 'Compare Peregrine Falcon & Saltwater Crocodile',
    },
  },
  {
    id: 'nemi-coal-opteryx',
    issueNumber: '27',
    seriesId: 'prehis-stupids-sky',
    seriesTitle: 'Prehis-Stupids of the Sky',
    title: 'Nemi-coal-opteryx',
    comicImageKey: 'nemi-coal-opteryx',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a giant brass-and-wood magnifying glass zooming in on an adorable tiny charcoal-black Nemicolopterus pterosaur made of bumpy coal flapping in a sunlit prehistoric forest with a tiny puff of soot.',
    originalSketchUrl: '/assets/comics/nemi-coal-opteryx.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Nemi-coal-opteryx showing a big magnifying glass zooming in on a tiny dark pterosaur.',
    originalIdeaSummary:
      'So small you need a magnifying glass: a tiny coal-black Nemicolopterus pterosaur spotted right through a giant magnifying lens.',
    factCheck: {
      verdictLabel: 'Fossil Check',
      heading: 'How tiny was the real Nemicolopterus?',
      summary:
        'With a wingspan of barely 10 inches—small enough to sit in the palm of your hand—Nemicolopterus is one of the smallest pterosaurs ever discovered, with curved toe bones built for gripping ancient tree branches.',
      funClue:
        'Just like tiny Ruby-Throated Hummingbirds and night-flying Flying Foxes today, prehistoric skies were packed with miniature flyers alongside giants!',
      relatedSpeciesIds: ['ruby-throated-hummingbird', 'annas-hummingbird', 'flying-fox'],
      comparePair: ['ruby-throated-hummingbird', 'flying-fox'],
      compareLabel: 'Compare Ruby-Throated Hummingbird & Flying Fox',
    },
  },

  // =========================================================================
  // SERIES 5: RIDICULOUS HOAXES VOL. 2 (7 strips — all 7 in Color + Sketch!)
  // =========================================================================
  {
    id: 'willow-the-wisp',
    issueNumber: '28',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Willow-the-Wisp',
    comicImageKey: 'willow-the-wisp',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a lush weeping willow tree in a misty twilight marsh with a cheeky glowing pale-blue ghostly flame wisp head popping out of the top of its drooping green leafy curtains while fireflies glow nearby.',
    originalSketchUrl: '/assets/comics/willow-the-wisp.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Willow-the-Wisp depicting a weeping willow tree with drooping branches and a little ghostly wisp head peeking out the top.',
    originalIdeaSummary:
      'A spooky botanical pun: a weeping willow tree topped with a mischievous glowing marsh wisp.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'What really causes mysterious "will-o’-the-wisp" marsh lights?',
      summary:
        'Folklore blamed ghostly swamp lanterns, but scientists point to natural marsh gases briefly lighting up over bogs—plus real bioluminescent insects like Common Eastern Fireflies and pale Barn Owls gliding silently through dusk fog!',
      funClue:
        'Bioluminescence—making living light with chemical reactions—evolved independently in beetles like fireflies AND deep-sea cephalopods like the Sparkling Enope Squid!',
      relatedSpeciesIds: ['eastern-firefly', 'firefly-squid', 'barn-owl'],
      comparePair: ['eastern-firefly', 'barn-owl'],
      compareLabel: 'Compare Eastern Firefly & Barn Owl',
    },
  },
  {
    id: 'meatball-tree',
    issueNumber: '29',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Meatball Tree',
    comicImageKey: 'meatball-tree',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a sunny Italian hillside tree loaded with plump brown meatballs topped with red marinara sauce and basil leaves hanging from the branches, with a spaghetti tree and fusilli pasta tree in the background.',
    originalSketchUrl: '/assets/comics/meatball-tree.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Meatball Tree showing a leafy tree filled with little domed meatballs growing in its branches.',
    originalIdeaSummary:
      'The missing side dish for the legendary 1957 BBC Spaghetti-Tree April Fools’ hoax: a lush orchard tree growing ripe marinara meatballs.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Did millions really fall for the Spaghetti-Tree Hoax?',
      summary:
        'Yes! On April Fools’ Day 1957, a serious BBC news report showed a family harvesting strands of spaghetti from trees in Switzerland—and hundreds of viewers called in asking how to grow their own pasta tree!',
      funClue:
        'Real trees never grow pasta or meatballs, of course—instead they grow real fruits and nuts that feed canopy specialists like Toco Toucans and Scarlet Macaws.',
      relatedSpeciesIds: ['toco-toucan', 'scarlet-macaw', 'resplendent-quetzal'],
      comparePair: ['toco-toucan', 'scarlet-macaw'],
      compareLabel: 'Compare Toco Toucan & Scarlet Macaw',
    },
  },
  {
    id: 'hula-hoop-snake',
    issueNumber: '30',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Hula Hoop Snake',
    comicImageKey: 'hula-hoop-snake',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a goofy green-and-yellow striped rattlesnake with big googly eyes biting its own buzzing rattle so its body forms a spinning hula hoop wheel rolling fast down a desert canyon trail.',
    originalSketchUrl: '/assets/comics/hula-hoop-snake.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Hula Hoop Snake showing a big circular snake biting its own rattle to form a hoop.',
    originalIdeaSummary:
      'A classic campfire myth with extra spin: the legendary Hoop Snake biting its own rattle and rolling downhill like a giant hula hoop.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Can any real snake bite its tail and roll like a wheel?',
      summary:
        'No snake on Earth can roll like a hoop—their spines and ribs aren’t built to spin that way. Campfire tales likely exaggerated snakes coiled up tight or sliding quickly down rocky slopes.',
      funClue:
        'Real snakes have even cooler true moves: the Paradise Flying Snake flattens its ribs to glide between treetops, and the Western Hognose Snake flips upside-down to play dead!',
      relatedSpeciesIds: ['western-hognose-snake', 'corn-snake', 'paradise-flying-snake'],
      comparePair: ['western-hognose-snake', 'paradise-flying-snake'],
      compareLabel: 'Compare Western Hognose & Paradise Flying Snake',
    },
  },
  {
    id: 'suer-alligator',
    issueNumber: '31',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Suer Alligator',
    comicImageKey: 'suer-alligator',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a smug green alligator wearing tiny glasses and a striped lawyer necktie standing by a city storm grate, toothily handing a wax-sealed COURT document to a startled pedestrian.',
    originalSketchUrl: '/assets/comics/suer-alligator.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Suer Alligator depicting an upright alligator handing legal papers to a surprised person.',
    originalIdeaSummary:
      'Watch out for fine print, not storm drains: a pun on the "sewer alligator" urban legend featuring an alligator serving a startled pedestrian with a lawsuit.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Do giant alligators really live in New York City sewers?',
      summary:
        'The famous 1930s "sewer alligator" legend grew out of a few escaped pet baby alligators—but dark, freezing northern sewers have no basking sunlight or steady prey for cold-blooded reptiles to survive long-term.',
      funClue:
        'In warm southern states, real American Alligators do sometimes cruise through sunny storm drains between ponds, and share Order Crocodylia with Saltwater Crocodiles.',
      relatedSpeciesIds: ['american-alligator', 'saltwater-crocodile', 'alligator-snapping-turtle'],
      comparePair: ['american-alligator', 'saltwater-crocodile'],
      compareLabel: 'Compare American Alligator & Saltwater Crocodile',
    },
  },
  {
    id: 'shaggy-monkey',
    issueNumber: '32',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Shaggy Monkey',
    comicImageKey: 'shaggy-monkey',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a huge ultra-shaggy black sheepdog-bodied creature with long draping fur curtains and a cheeky brown cartoon monkey face trotting down a misty English country lane beside a stone wall.',
    originalSketchUrl: '/assets/comics/shaggy-monkey.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Shaggy Monkey showing a long-furred quadruped body with a monkey face peeking out on the left.',
    originalIdeaSummary:
      'Inspired by the English Shug Monkey legend: an ultra-shaggy black dog’s body topped with a cheeky monkey’s head strolling down a foggy country lane.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Where did the English "Shug Monkey" legend come from?',
      summary:
        'In Cambridgeshire folklore, travelers reported a shadowy mix of a shaggy black hound and a monkey haunting country lanes—most likely dark-night mix-ups involving big shaggy dogs, escaped exotic pets, or thick-coated wildlife.',
      funClue:
        'In real taxonomy, dogs (Order Carnivora, like Gray Wolves) and monkeys (Order Primates, like Japanese Macaques) split apart over 90 million years ago—so no natural dog-monkey hybrid can exist!',
      relatedSpeciesIds: ['japanese-macaque', 'gray-wolf', 'raccoon-dog'],
      comparePair: ['japanese-macaque', 'gray-wolf'],
      compareLabel: 'Compare Japanese Macaque & Gray Wolf',
    },
  },
  {
    id: 'hy-drum',
    issueNumber: '33',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Hy-Drum',
    comicImageKey: 'hy-drum',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a three-headed snarling green dragon-hydra stomping through an ancient Greek marsh with a bright red rope-laced marching bass drum for its body and wooden drumsticks bouncing off the drumhead.',
    originalSketchUrl: '/assets/comics/hy-drum.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Hy-Drum depicting a round zigzag-laced drum body with snarling hydra heads and a tail.',
    originalIdeaSummary:
      'The loudest myth in ancient Greece: a multi-headed Hydra whose middle is a booming rope-laced marching drum.',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'Is there any real animal that regrows body parts like the Hydra?',
      summary:
        'Yes! Scientists actually named a real microscopic freshwater cousin of jellyfish "Hydra" (Phylum Cnidaria) because it can regrow an entire new body from tiny fragments!',
      funClue:
        'Larger animals have real regeneration superpowers too—Axolotls regrow entire limbs and tails, and Ochre Sea Stars can regrow lost arms!',
      relatedSpeciesIds: ['axolotl', 'ochre-sea-star', 'immortal-jellyfish'],
      comparePair: ['axolotl', 'ochre-sea-star'],
      compareLabel: 'Compare Axolotl & Ochre Sea Star',
    },
  },
  {
    id: 'were-walrus',
    issueNumber: '34',
    seriesId: 'ridiculous-hoaxes-2',
    seriesTitle: 'Ridiculous Hoaxes Vol. 2',
    title: 'Were-Walrus',
    comicImageKey: 'were-walrus',
    comicImageAlt:
      'Colorful hand-inked Sunday comic illustration of a hefty brown walrus with big ivory tusks and bristly whiskers transformed under a glowing full moon and northern lights into a heroically flexing muscle-bound Were-Walrus on an Arctic ice floe.',
    originalSketchUrl: '/assets/comics/were-walrus.jpg',
    originalSketchAlt:
      'Original hand-drawn blue pen sketch titled Were-Walrus showing a tusked walrus flexing giant muscular bicep arms.',
    originalIdeaSummary:
      'Forget werewolves—under an Arctic full moon, the mighty Were-Walrus flexes giant biceps and ivory tusks on the sea ice!',
    factCheck: {
      verdictLabel: 'Hoax Check',
      heading: 'How strong is a real Arctic Walrus?',
      summary:
        'No full moon turns anyone into a walrus, yet real Walruses are already true Arctic heavyweights: adult males weigh up to 3,700 pounds and use their 3-foot tusks like ice picks to haul themselves onto drifting ice floes!',
      funClue:
        'Walruses belong to the pinniped ("fin-footed") group of Order Carnivora alongside Harbor Seals and California Sea Lions.',
      relatedSpeciesIds: ['walrus', 'harbor-seal', 'california-sea-lion'],
      comparePair: ['walrus', 'california-sea-lion'],
      compareLabel: 'Compare Walrus & California Sea Lion',
    },
  },
];

export function hasColorComic(comic: Pick<SketchbookComicEntry, 'comicImageKey'>): boolean {
  return Boolean(comic.comicImageKey);
}

export function hasOriginalSketch(
  comic: Pick<SketchbookComicEntry, 'originalSketchUrl'>,
): boolean {
  return Boolean(comic.originalSketchUrl && comic.originalSketchUrl.trim().length > 0);
}

export function getOriginalTabLabel(
  comic: Pick<SketchbookComicEntry, 'originalSketchUrl'>,
): 'Original Sketch' | 'Original Idea' {
  return hasOriginalSketch(comic) ? 'Original Sketch' : 'Original Idea';
}

export function filterComicsBySeries(
  comics: readonly SketchbookComicEntry[],
  seriesId: ComicSeriesId,
): SketchbookComicEntry[] {
  if (seriesId === 'all') {
    return [...comics];
  }
  return comics.filter((entry) => entry.seriesId === seriesId);
}

export function getSeriesCounts(
  comics: readonly SketchbookComicEntry[],
): Record<ComicSeriesId, number> {
  const counts: Record<ComicSeriesId, number> = {
    all: comics.length,
    'ridiculous-hoaxes': 0,
    'ridiculous-hoaxes-2': 0,
    'prehis-stupid': 0,
    'ice-brained-age': 0,
    'prehis-stupids-sky': 0,
  };
  for (const comic of comics) {
    counts[comic.seriesId] += 1;
  }
  return counts;
}

export function getComicBookById(bookId: ComicBookId): ComicBookMeta {
  return COMIC_BOOKS_META.find((book) => book.id === bookId) ?? COMIC_BOOKS_META[0];
}

export function getBookCounts(
  comics: readonly SketchbookComicEntry[],
): Record<ComicBookId, number> {
  const seriesCounts = getSeriesCounts(comics);
  const counts: Record<ComicBookId, number> = {
    all: comics.length,
    'ridiculous-hoaxes-book': 0,
    'prehis-stupid-book': 0,
  };
  for (const book of COMIC_BOOKS_META) {
    if (book.id === 'all') continue;
    counts[book.id] = book.chapters.reduce((sum, ch) => sum + (seriesCounts[ch.seriesId] ?? 0), 0);
  }
  return counts;
}

export function matchesComicSearch(comic: SketchbookComicEntry, rawQuery: string): boolean {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) return true;
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = [
    comic.title,
    comic.seriesTitle,
    `#${comic.issueNumber}`,
    comic.issueNumber,
    comic.originalIdeaSummary,
    comic.comicImageAlt ?? '',
    comic.factCheck.verdictLabel,
    comic.factCheck.heading,
    comic.factCheck.summary,
    comic.factCheck.funClue,
    ...comic.factCheck.relatedSpeciesIds.map((id) => id.replace(/-/g, ' ')),
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}

export function filterComics(
  comics: readonly SketchbookComicEntry[],
  options: {
    bookId: ComicBookId;
    chapterId?: ComicChapterFilterId;
    query?: string;
  },
): SketchbookComicEntry[] {
  const { bookId, chapterId = 'all', query = '' } = options;
  let subset: readonly SketchbookComicEntry[] = comics;

  if (bookId !== 'all') {
    const book = getComicBookById(bookId);
    const allowedSeries = new Set(book.chapters.map((ch) => ch.seriesId));
    if (chapterId !== 'all' && allowedSeries.has(chapterId)) {
      subset = comics.filter((entry) => entry.seriesId === chapterId);
    } else {
      subset = comics.filter((entry) => allowedSeries.has(entry.seriesId));
    }
  } else if (chapterId !== 'all') {
    subset = comics.filter((entry) => entry.seriesId === chapterId);
  }

  const trimmed = query.trim();
  if (!trimmed) {
    return [...subset];
  }
  return subset.filter((entry) => matchesComicSearch(entry, trimmed));
}

export function resolveRelatedSpecies(
  comic: SketchbookComicEntry,
  speciesList: readonly SpeciesRecord[],
): SpeciesRecord[] {
  if (speciesList.length === 0) return [];
  const byId = new Map(speciesList.map((s) => [s.id, s]));
  const resolved: SpeciesRecord[] = [];
  for (const id of comic.factCheck.relatedSpeciesIds) {
    const match = byId.get(id);
    if (match) {
      resolved.push(match);
    }
  }
  return resolved;
}

export function canComparePair(
  pair: [string, string] | undefined,
  speciesList: readonly SpeciesRecord[],
): pair is [string, string] {
  if (!pair) return false;
  const ids = new Set(speciesList.map((s) => s.id));
  return ids.has(pair[0]) && ids.has(pair[1]);
}

export function clampGalleryIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  if (index < 0) return 0;
  if (index >= total) return total - 1;
  return index;
}

export function stepGalleryIndex(currentIndex: number, delta: -1 | 1, total: number): number {
  if (total <= 0) return 0;
  const safeCurrent = clampGalleryIndex(currentIndex, total);
  return (safeCurrent + delta + total) % total;
}

export function shouldHandleGalleryArrowKey(
  target: { tagName?: string; isContentEditable?: boolean } | null | undefined,
): boolean {
  if (!target) return true;
  if (target.isContentEditable) return false;
  const tag = target.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return false;
  }
  return true;
}

export function pickRandomComicStrip(
  comics: readonly SketchbookComicEntry[],
  excludeId?: string,
  rng: () => number = Math.random,
): SketchbookComicEntry | null {
  const showcaseEligible = comics.filter(
    (entry) => hasColorComic(entry) && hasOriginalSketch(entry),
  );
  const pool = showcaseEligible.length > 0 ? showcaseEligible : [...comics];
  if (pool.length === 0) return null;

  const filtered = excludeId && pool.length > 1 ? pool.filter((c) => c.id !== excludeId) : pool;
  const rawIndex = Math.floor(rng() * filtered.length);
  const safeIdx = Math.max(0, Math.min(filtered.length - 1, rawIndex));
  return filtered[safeIdx] ?? null;
}
