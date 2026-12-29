export interface SpeciesRecord {
  id: string;
  name: string;
  genus: string;
  species: string;
  kingdom: string;
  phylum: string;
  class: string;
  order: string;
  family: string;
  habitat: string;
  clues: string;
  cousin: string;
  imageUrl: string;
  photoCredit?: string;
  photoLicense?: string;
}

export type TaxonomyRank =
  | 'root'
  | 'kingdom'
  | 'phylum'
  | 'class'
  | 'order'
  | 'family'
  | 'species';

export interface TreeNode {
  id: string;
  rank: TaxonomyRank;
  label: string;
  /** The normalized Class name if this node is at Class level or deeper (for consistent branch colors) */
  className: string | null;
  /** Full path of node IDs from root to this node (inclusive) */
  pathIds: string[];
  /** Species records under this branch */
  speciesList: SpeciesRecord[];
  /** For leaf species nodes only */
  speciesRecord?: SpeciesRecord;
  children: TreeNode[];
}

export interface ClassColorPalette {
  name: string;
  /** Soft pastel background fill */
  bg: string;
  /** Stronger pastel gradient end */
  bgTo: string;
  /** Crisp accessible border */
  border: string;
  /** High-contrast dark ink text */
  text: string;
  /** Rank label muted ink */
  subtext: string;
  /** Connector & accent stroke */
  accent: string;
  /** Soft ring / glow */
  ring: string;
  /** Hex swatch for SVG / inline illustration backdrops */
  hexBg: string;
  hexAccent: string;
  hexInk: string;
}
