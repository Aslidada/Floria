import type { SpeciesRecord } from '../types/species';

export type ComicSeriesId =
  | 'all'
  | 'ridiculous-hoaxes'
  | 'prehis-stupid'
  | 'ice-brained-age';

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
  | 'tie-tano-boa';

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

export const COMIC_SERIES_META: Array<{
  id: ComicSeriesId;
  label: string;
}> = [
  { id: 'all', label: 'All Comics' },
  { id: 'ridiculous-hoaxes', label: 'Ridiculous Hoaxes Vol. 1' },
  { id: 'prehis-stupid', label: 'Prehis-Stupid Creatures' },
  { id: 'ice-brained-age', label: 'The Ice-Brained Age' },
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
    'prehis-stupid': 0,
    'ice-brained-age': 0,
  };
  for (const comic of comics) {
    counts[comic.seriesId] += 1;
  }
  return counts;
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
