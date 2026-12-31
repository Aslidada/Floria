export interface AnimalAudioRecord {
  callLabel: string;
  audioUrl: string;
  audioCredit: string;
  audioLicense: string;
  sourceUrl: string;
}

/**
 * Curated open-licensed (CC0 / CC BY / CC BY-SA) research-grade wild animal calls
 * from iNaturalist, verified for browser-native MP3/M4A/WAV playback and full attribution.
 */
export const ANIMAL_AUDIO_BY_ID: Record<string, AnimalAudioRecord> = {
  "african-lion": {
    "callLabel": "Deep territorial roar",
    "audioUrl": "https://static.inaturalist.org/sounds/1590301.mp3?1754123158",
    "audioCredit": "Damien Wallace via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/303066452"
  },
  "gray-wolf": {
    "callLabel": "Pack howl",
    "audioUrl": "https://static.inaturalist.org/sounds/156614.mp3?1609617760",
    "audioCredit": "Christoph Moning via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/67472595"
  },
  "humpback-whale": {
    "callLabel": "Ocean whale song",
    "audioUrl": "https://static.inaturalist.org/sounds/844832.mp3?1699814200",
    "audioCredit": "Alberto Alcalá via iNaturalist",
    "audioLicense": "CC BY-SA 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/190818440"
  },
  "orca": {
    "callLabel": "Pod echolocation & calls",
    "audioUrl": "https://static.inaturalist.org/sounds/710312.wav?1684910207",
    "audioCredit": "steve b via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/163442616"
  },
  "african-bush-elephant": {
    "callLabel": "Trumpet & rumble",
    "audioUrl": "https://static.inaturalist.org/sounds/103908.mp3?1591559784",
    "audioCredit": "Tuoichen via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/48825579"
  },
  "hippopotamus": {
    "callLabel": "River wheeze-honk",
    "audioUrl": "https://static.inaturalist.org/sounds/96727.mp3?1590508788",
    "audioCredit": "Tuoichen via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/47189274"
  },
  "spotted-hyena": {
    "callLabel": "Whoop & laugh call",
    "audioUrl": "https://static.inaturalist.org/sounds/2229970.m4a?1794734644",
    "audioCredit": "i_c_riddell via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/414855903"
  },
  "red-fox": {
    "callLabel": "Nighttime bark",
    "audioUrl": "https://static.inaturalist.org/sounds/1323421.mp3?1741155540",
    "audioCredit": "Ghostomelon via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/263952120"
  },
  "california-sea-lion": {
    "callLabel": "Coastal bark",
    "audioUrl": "https://static.inaturalist.org/sounds/581289.mp3?1672886470",
    "audioCredit": "Charla via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/145868221"
  },
  "chimpanzee": {
    "callLabel": "Pant-hoot call",
    "audioUrl": "https://static.inaturalist.org/sounds/733855.mp3?1686473436",
    "audioCredit": "Jan Vršovský via iNaturalist",
    "audioLicense": "CC BY-SA 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/165270535"
  },
  "koala": {
    "callLabel": "Deep eucalyptus bellow",
    "audioUrl": "https://static.inaturalist.org/sounds/1266133.mp3?1734006505",
    "audioCredit": "Ben Fisher via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/254893210"
  },
  "ring-tailed-lemur": {
    "callLabel": "Troop vocalization",
    "audioUrl": "https://static.inaturalist.org/sounds/1095331.m4a?1718480148",
    "audioCredit": "Светлана Царахова via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/222928244"
  },
  "emperor-penguin": {
    "callLabel": "Colony trumpet call",
    "audioUrl": "https://static.inaturalist.org/sounds/908836.wav?1708998247",
    "audioCredit": "steve b via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/200575498"
  },
  "bald-eagle": {
    "callLabel": "High whistling chatter",
    "audioUrl": "https://static.inaturalist.org/sounds/1771046.m4a?1771436801",
    "audioCredit": "Robert Brewer via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/339186324"
  },
  "barn-owl": {
    "callLabel": "Nighttime screech",
    "audioUrl": "https://static.inaturalist.org/sounds/884688.mp3?1706347125",
    "audioCredit": "Christoph Moning via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/197676575"
  },
  "great-horned-owl": {
    "callLabel": "Classic deep hoot",
    "audioUrl": "https://static.inaturalist.org/sounds/147352.mp3?1604775604",
    "audioCredit": "Linzy L. via iNaturalist",
    "audioLicense": "CC BY-SA 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/64379739"
  },
  "peregrine-falcon": {
    "callLabel": "Cliffside alarm call",
    "audioUrl": "https://static.inaturalist.org/sounds/1303540.wav?1739120286",
    "audioCredit": "Wich’yanan (Jay) Limparungpatthanakij via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/261141262"
  },
  "common-raven": {
    "callLabel": "Deep resonant croak",
    "audioUrl": "https://static.inaturalist.org/sounds/14128.mp3?1502951158",
    "audioCredit": "Wouter Koch via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/6040422"
  },
  "laughing-kookaburra": {
    "callLabel": "Famous laughing chorus",
    "audioUrl": "https://static.inaturalist.org/sounds/802431.wav?1693326436",
    "audioCredit": "Donald Davesne via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/180787539"
  },
  "northern-cardinal": {
    "callLabel": "Bright whistled song",
    "audioUrl": "https://static.inaturalist.org/sounds/174312.mp3?1616193605",
    "audioCredit": "Aleksandr Berdnikov via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/71577658"
  },
  "blue-jay": {
    "callLabel": "Loud forest jay call",
    "audioUrl": "https://static.inaturalist.org/sounds/1857349.mp3?1776110046",
    "audioCredit": "Chase Harris via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/349599336"
  },
  "indian-peafowl": {
    "callLabel": "Resonant woodland call",
    "audioUrl": "https://static.inaturalist.org/sounds/1405311.mp3?1745674623",
    "audioCredit": "Dakota Parish via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/273813415"
  },
  "scarlet-macaw": {
    "callLabel": "Rainforest squawk",
    "audioUrl": "https://static.inaturalist.org/sounds/1292400.wav?1737818837",
    "audioCredit": "Eric Knight via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/259493557"
  },
  "american-alligator": {
    "callLabel": "Water-vibrating bellow",
    "audioUrl": "https://static.inaturalist.org/sounds/388918.m4a?1649552562",
    "audioCredit": "ncb1221 via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/110910311"
  },
  "american-bullfrog": {
    "callLabel": "Deep pond jug-o-rum",
    "audioUrl": "https://static.inaturalist.org/sounds/1853866.mp3?1775956709",
    "audioCredit": "familiarjumpingspider via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/349128529"
  },
  "wood-frog": {
    "callLabel": "Duck-like pond quack",
    "audioUrl": "https://static.inaturalist.org/sounds/5310.mp3?1502868064",
    "audioCredit": "Nick Block via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/2766717"
  },
  "red-eyed-tree-frog": {
    "callLabel": "Rainforest night chirp",
    "audioUrl": "https://static.inaturalist.org/sounds/838978.m4a?1698626648",
    "audioCredit": "Richard Littauer via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/189422062"
  },
  "periodical-cicada": {
    "callLabel": "Summer treetop buzz",
    "audioUrl": "https://static.inaturalist.org/sounds/535948.mp3?1663208403",
    "audioCredit": "William J. Deml via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/135072110"
  },
  "moose": {
    "callLabel": "Forest grunt & call",
    "audioUrl": "https://static.inaturalist.org/sounds/1205112.m4a?1726753247",
    "audioCredit": "Linda Lötjönen via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/242675165"
  },
  "harbor-seal": {
    "callLabel": "Coastal vocalization",
    "audioUrl": "https://static.inaturalist.org/sounds/2230372.m4a?1794763610",
    "audioCredit": "Ben via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/414909800"
  },
  "golden-eagle": {
    "callLabel": "Mountain sky call",
    "audioUrl": "https://static.inaturalist.org/sounds/526707.m4a?1661474134",
    "audioCredit": "LJ Moore-McClelland via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/132349138"
  },
  "burrowing-owl": {
    "callLabel": "Prairie burrow call",
    "audioUrl": "https://static.inaturalist.org/sounds/860931.mp3?1702775342",
    "audioCredit": "Franco Arenas via iNaturalist",
    "audioLicense": "CC BY 4.0",
    "sourceUrl": "https://www.inaturalist.org/observations/194153063"
  },
  "gentoo-penguin": {
    "callLabel": "Antarctic colony trumpet",
    "audioUrl": "https://static.inaturalist.org/sounds/901253.mp3?1708307676",
    "audioCredit": "steve b via iNaturalist",
    "audioLicense": "CC0 (Public Domain)",
    "sourceUrl": "https://www.inaturalist.org/observations/199746957"
  }
};

export function getAnimalAudio(speciesId: string): AnimalAudioRecord | null {
  return ANIMAL_AUDIO_BY_ID[speciesId] ?? null;
}
