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
  /** Optional deeper explanation for older kids / Scientist mode (Milestone 3 ready) */
  deepClues?: string;
  cousin: string;
  imageUrl: string;
  photoCredit?: string;
  photoLicense?: string;
  /** Source page URL for full open-license attribution compliance */
  photoSourceUrl?: string;
  /** Optional open-licensed animal sound clip & credit (Milestone 3 ready) */
  audioUrl?: string;
  audioCredit?: string;
  /** Optional explicit evolutionary clade overrides (Milestone 2 ready) */
  cladeTags?: string[];
  /** Optional themed pack identifier for scalable catalog expansion (Milestone 4 ready) */
  packId?: string;
}

export type TaxonomyRank =
  | 'root'
  | 'kingdom'
  | 'phylum'
  | 'class'
  | 'order'
  | 'family'
  | 'genus'
  | 'clade'
  | 'species';

export type TreeNodeKind = 'rank' | 'clade';

export interface TreeNode {
  id: string;
  rank: TaxonomyRank;
  /** Distinguishes traditional Linnaean rank nodes from evolutionary clades */
  nodeKind?: TreeNodeKind;
  /** Primary scientific label (or common animal name on species leaves) */
  label: string;
  /** Kid-friendly common name displayed alongside the scientific name */
  commonName?: string;
  /** Short kid-friendly description of this group */
  summary?: string;
  /** Real-world biodiversity note so app counts are never mistaken for all life on Earth */
  realWorldScale?: string;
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
