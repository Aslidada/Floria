export interface TeachMeConcept {
  heading: string;
  body: string;
}

export interface TeachMeQuiz {
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export interface TeachMeChapter {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  summary: string;
  liveRoute: string;
  liveRouteLabel: string;
  flowSteps: string[];
  keyFiles: Array<{ path: string; role: string }>;
  concepts: TeachMeConcept[];
  quiz: TeachMeQuiz;
}

export const TEACH_ME_STORAGE_KEY = 'taxonomy_explorer_dev_teach_me_completed_v1';

export const TEACH_ME_CHAPTERS: TeachMeChapter[] = [
  {
    id: 'architecture',
    number: '01',
    shortLabel: 'Architecture',
    title: 'App Architecture & Dev-Only Guard',
    summary:
      'Taxonomy Explorer is a React + Vite single-page application that loads its animal catalog once at the root and shares it across five routes with zero external backend required.',
    liveRoute: '/',
    liveRouteLabel: 'Open Home Page',
    flowSteps: [
      'src/main.tsx (BrowserRouter)',
      'src/App.tsx (fetches species.json once)',
      'SiteLayout (3-zone Top Bar + Footer)',
      '5 Routes (/, /animals, /animals/:slug, /tree, /lab)',
    ],
    keyFiles: [
      { path: 'src/App.tsx', role: 'Root state, data loading, route table, and dev-only Teach Me mount' },
      { path: 'src/components/SiteLayout.tsx', role: 'Shared 3-zone header, mobile menu, and quiet footer' },
      { path: 'src/pages/LandingPage.tsx', role: 'Home overview, interactive taxonomy ladder, and surprising cousins' },
      { path: 'vite.config.ts', role: 'Vite bundler configuration (Tailwind v4 + dead-code elimination)' },
    ],
    concepts: [
      {
        heading: 'Single fetch, shared truth',
        body: 'App.tsx fetches public/species.json and public/stage-catalog.json once on mount and passes speciesList down to every route. That keeps navigation between the Field Guide, Tree of Life, and Discovery Lab instant with no redundant network requests.',
      },
      {
        heading: 'Deep-linkable URLs',
        body: 'Query parameters like /tree?compare=hippopotamus,orca, /tree?mode=build, and /lab?tab=comics let any page or Sketchbook Comic science flap jump straight into a specific comparison or lab tab.',
      },
      {
        heading: 'How this Teach Me panel stays out of the published site',
        body: 'App.tsx wraps the lazy import inside `if (import.meta.env.DEV)`. During `npm run build`, Vite replaces `import.meta.env.DEV` with `false` and completely tree-shakes src/dev/* out of dist/—so zero Teach Me code or UI ever ships to visitors.',
      },
    ],
    quiz: {
      question: 'Why does App.tsx guard DevTeachMeDrawer behind `import.meta.env.DEV`?',
      options: [
        'So Vite strips the entire Teach Me module out of production builds completely',
        'So the panel renders faster on mobile browsers',
        'So species.json does not have to load in development',
      ],
      correctIndex: 0,
      explanation:
        'Vite statically replaces `import.meta.env.DEV` with `false` during `npm run build`, allowing Rollup to eliminate the dynamic import and omit all Teach Me code from dist/.',
    },
  },
  {
    id: 'data-assets',
    number: '02',
    shortLabel: 'Data & Assets',
    title: 'Species Catalog & Local Media Strategy',
    summary:
      'Every animal card, branch label, and comic illustration is driven by structured JSON records and local static assets so nothing breaks offline or behind strict firewalls.',
    liveRoute: '/animals',
    liveRouteLabel: 'Open Field Guide',
    flowSteps: [
      'public/species.json (355 species records)',
      'public/stage-catalog.json (phylum & class artwork)',
      'src/utils/fieldGuide.ts (search, filter & related cousins)',
      'FieldGuidePage & AnimalDetailPage',
    ],
    keyFiles: [
      { path: 'public/species.json', role: 'Complete dataset of 355 animals with 7 taxonomic ranks, habitats, and clues' },
      { path: 'public/stage-catalog.json', role: 'Visual stage metadata for Life, Animalia, every Phylum, and every Class' },
      { path: 'src/types/species.ts', role: 'Shared TypeScript interfaces for species records and taxonomy ranks' },
      { path: 'src/utils/fieldGuide.ts', role: 'Pure filtering, sorting, taxonomy ladder builder, and closest-relative lookup' },
    ],
    concepts: [
      {
        heading: '7-rank taxonomic schema',
        body: 'Each entry in species.json carries kingdom, phylum, class, order, family, genus, and scientificName alongside kid-friendly traits and fun facts. Both the Field Guide and Tree of Life derive directly from those same fields.',
      },
      {
        heading: 'Bundled assets vs. public/ files',
        body: 'Generated comic illustrations live in src/assets/images/ and are imported via ES modules so Vite hashes and bundles them cleanly. Cropped notebook sketches live in public/assets/comics/ so unit tests and runtime <img> tags can reference stable paths.',
      },
      {
        heading: 'Zero broken image frames',
        body: 'SpeciesPortrait and SketchbookComicsLab track per-image error state and render a styled botanical or comic fallback container if any asset ever fails to load.',
      },
    ],
    quiz: {
      question: 'What is the main advantage of driving the Field Guide, Tree, and Lab from one species.json file?',
      options: [
        'It reduces the number of Tailwind classes needed',
        'Every view stays 100% consistent—adding or fixing a species updates all features at once',
        'It allows browsers to skip TypeScript type checking',
      ],
      correctIndex: 1,
      explanation:
        'A single canonical species.json dataset guarantees that any animal linked from a Sketchbook Comic flap or Discovery Lab card exists with identical taxonomy on the Tree of Life and Field Guide.',
    },
  },
  {
    id: 'tree-of-life',
    number: '03',
    shortLabel: 'Tree of Life',
    title: 'Tree Builder, LCA Comparisons & Camera Motion',
    summary:
      'The interactive Tree of Life converts a flat array of 355 animals into a navigable hierarchy, finds where any two species split, and animates a smooth camera pan along their shared ancestry.',
    liveRoute: '/tree?compare=hippopotamus,orca',
    liveRouteLabel: 'Compare Hippo & Orca Live',
    flowSteps: [
      'buildTaxonomyTree(speciesList)',
      'computePathComparison(root, idA, idB)',
      'pruneTreeToComparison (focused view)',
      'cameraAnimation.ts (orthogonal waypoints + camera frame)',
    ],
    keyFiles: [
      { path: 'src/utils/taxonomy.ts', role: 'Tree construction, LCA path comparison, tree pruning, and Build-game round picker' },
      { path: 'src/utils/cameraAnimation.ts', role: 'Orthogonal elbow waypoints, polyline sampling, and timeline camera framing' },
      { path: 'src/components/TreeCanvas.tsx', role: 'Interactive SVG/HTML canvas supporting zoom, orientation, and animated dots' },
      { path: 'src/components/BuildView.tsx', role: 'Interactive Build-the-Branch placement game with gentle family hints' },
    ],
    concepts: [
      {
        heading: 'Lowest Common Ancestor (LCA) math',
        body: 'Every node stores its full pathIds array from Life down to itself. Comparing two animals walks both pathIds arrays side-by-side until they diverge—instantly finding the exact taxonomic rank where the cousins split.',
      },
      {
        heading: 'Focused pruning vs. full tree',
        body: '355 species expanded at once would overwhelm any screen. When comparing two animals, pruneTreeToComparison strips unrelated sibling branches by default so the shared trunk and split fork stand out clearly, with a toggle to reveal the full tree.',
      },
      {
        heading: 'Deterministic timeline animation',
        body: 'Rather than scattering timers across React state, evaluateAnimationTimeline takes a single elapsed-time number and returns exact intro, travel, station-pause, and zoom-out camera coordinates—making animation speed (0.25x–1.25x) completely smooth and unit-testable.',
      },
    ],
    quiz: {
      question: 'How does computePathComparison find where two animals split on the Tree of Life?',
      options: [
        'It runs a live web search on Wikipedia',
        'It compares both animals’ pathIds arrays from Life downward until the first rank that differs',
        'It sorts both animals alphabetically by common name',
      ],
      correctIndex: 1,
      explanation:
        'Because every leaf node precomputes its full pathIds from Root Life through Kingdom, Phylum, Class, Order, and Family, finding the split point is a fast linear prefix comparison.',
    },
  },
  {
    id: 'discovery-lab',
    number: '04',
    shortLabel: 'Discovery Lab',
    title: 'Discovery Lab & Science Engines',
    summary:
      'Beyond the Tree, the Discovery Lab turns taxonomy data into three hands-on experiments: Mystery Specimen Scanner, Evolution Plot-Twists, and the Evolution Fork Lab.',
    liveRoute: '/lab',
    liveRouteLabel: 'Open Discovery Lab',
    flowSteps: [
      'DiscoveryLabView (4-tab workspace)',
      'scienceEngine.ts (divergence age, size scale & time machine)',
      'discoveryLab.ts (spoiler-free mystery clues)',
      'traitExplorer.ts (convergent trait lenses)',
    ],
    keyFiles: [
      { path: 'src/components/DiscoveryLabView.tsx', role: '4-tab lab switcher synced with ?tab= URL parameter' },
      { path: 'src/utils/scienceEngine.ts', role: 'Divergence age estimator, Time Machine filter, and linear True Size Scale' },
      { path: 'src/utils/discoveryLab.ts', role: 'Spoiler-free Mystery Specimen clue builder and surprising cousin pairs' },
      { path: 'src/utils/traitExplorer.ts', role: '6 observable trait lenses that highlight convergent evolution across distant classes' },
    ],
    concepts: [
      {
        heading: 'Spoiler-free Mystery Scanner clues',
        body: 'getMysteryClueForAnimal synthesizes habitat, diet, and body clues while explicitly scrubbing taxonomic rank labels and clade names. A unit test checks all 300+ species to guarantee clues never accidentally give away the answer.',
      },
      {
        heading: 'True linear size scaling',
        body: 'computeTrueSizeScale calculates proportional bar lengths and calibrated ruler ticks using real linear measurements (never distorted log charts) paired with everyday comparisons like school buses and bicycles.',
      },
      {
        heading: 'Convergent evolution lenses',
        body: 'traitExplorer.ts lets kids light up traits like Wings & Flight or Armor across the tree, revealing visually why bats (Mammalia), birds (Aves), and moths (Insecta) evolved flight on completely separate branches.',
      },
    ],
    quiz: {
      question: 'What strict rule is verified by unit tests for the Mystery Specimen Scanner?',
      options: [
        'Clues must always include the animal’s Latin genus name',
        'Clues must never leak taxonomy rank labels or clade names',
        'Every animal must be compared to a Great White Shark',
      ],
      correctIndex: 1,
      explanation:
        'getMysteryClueForAnimal is tested across the entire catalog to ensure clues describe observable traits without leaking words like Mammalia, Reptilia, or Carnivora.',
    },
  },
  {
    id: 'sketchbook-comics',
    number: '05',
    shortLabel: 'Sketchbook Comics',
    title: 'Sketchbook Comics & Keyboard Gallery Reader',
    summary:
      'Your son’s 20 hand-drawn creature puns across 3 series are paired with bespoke Sunday-comic artwork, real-taxonomy science flaps, and a zero-scroll flipbook reader.',
    liveRoute: '/lab?tab=comics',
    liveRouteLabel: 'Open Sketchbook Comics',
    flowSteps: [
      'Cropped notebook sketches (public/assets/comics/*.jpg)',
      '20 Sunday-comic illustrations (src/assets/images/)',
      'sketchbookComics.ts (metadata, series filters & gallery math)',
      'SketchbookComicsLab.tsx (Gallery Reader, Filmstrip & Lightbox)',
    ],
    keyFiles: [
      { path: 'src/utils/sketchbookComics.ts', role: 'All 20 comic entries, real species links, series counters, and arrow-key index math' },
      { path: 'src/components/SketchbookComicsLab.tsx', role: 'Single-strip Gallery Reader, Grid toggle, Color/Sketch switcher, and Science Flaps' },
      { path: 'src/utils/sketchbookComics.test.ts', role: 'Checks all 20 sketches on disk, 20 color upgrades, 60 real species IDs, and wrapping math' },
    ],
    concepts: [
      {
        heading: 'Original sketch + Color Comic under one roof',
        body: 'Each card keeps an in-card Color Comic | Original Sketch switcher and Full View lightbox so kids can flip directly between the hand-drawn pen idea and the finished Sunday panel without extra clutter.',
      },
      {
        heading: 'Lift the science flap connects jokes to real biology',
        body: 'Every pun—from Raptors Jersey Devil to gallbladder Meg-Gall-odon and chained-neckties Tie-tano Boa—links to verified real species IDs in public/species.json and a one-click Compare on Tree of Life button.',
      },
      {
        heading: 'Horizontal-only filmstrip scrolling',
        body: 'Instead of calling element.scrollIntoView() (which hijacks vertical page scroll on load), the thumbnail bar calls filmstripRef.current.scrollTo({ left }) to center the active strip horizontally while keeping the page anchored cleanly at the top.',
      },
    ],
    quiz: {
      question: 'Why does the comic thumbnail strip use `filmstripRef.current.scrollTo({ left })` instead of `scrollIntoView()`?',
      options: [
        'Because scrollIntoView() does not work in Chromium',
        'So centering a thumbnail horizontally never unexpectedly scrolls the whole page vertically',
        'Because scrollTo() automatically preloads all 355 animal photos',
      ],
      correctIndex: 1,
      explanation:
        'Calling scrollIntoView() on a lower element causes browsers to jump the outer page scroll down on mount; scrolling only the filmstrip container keeps the top of the comic card locked in view.',
    },
  },
  {
    id: 'testing-verification',
    number: '06',
    shortLabel: 'Tests & Quality',
    title: 'Pure Logic, Automated Tests & Verification',
    summary:
      'Every complex rule in Taxonomy Explorer lives in pure TypeScript modules tested by Node’s built-in test runner, paired with strict TypeScript checks and real-browser verification.',
    liveRoute: '/tree?mode=build',
    liveRouteLabel: 'Try Build-the-Branch Game',
    flowSteps: [
      'Pure logic modules (src/utils/*.ts)',
      'Fast unit tests (npx tsx --test — ~1s for 40+ tests)',
      'TypeScript & production build (tsc --noEmit + vite build)',
      'Headless Chromium visual & console audit',
    ],
    keyFiles: [
      { path: 'src/utils/taxonomy.test.ts', role: 'Verifies 355-species integrity, LCA math, pruning, and Build-game placement' },
      { path: 'src/utils/scienceEngine.test.ts', role: 'Verifies divergence symmetry, Time Machine shrinking, and linear size scales' },
      { path: 'src/utils/sketchbookComics.test.ts', role: 'Verifies all 20 comic strips, disk files, species links, and gallery navigation' },
      { path: 'src/dev/teachMeCurriculum.test.ts', role: 'Verifies every Teach Me chapter, file reference on disk, and quiz helper' },
    ],
    concepts: [
      {
        heading: 'Decoupling pure logic from React UI',
        body: 'Keeping tree algorithms, clue generators, and gallery index math in plain .ts files with zero DOM or React dependencies lets Node execute the entire test suite in ~1 second—catching regressions instantly.',
      },
      {
        heading: 'Data integrity guards on real JSON & assets',
        body: 'Tests read the actual public/species.json, public/stage-catalog.json, and public/assets/comics/ files from disk so a typo in a species ID or a missing sketch image fails immediately before a build ships.',
      },
      {
        heading: 'Visual & interaction verification in a real browser',
        body: 'Compiling cleanly does not guarantee good layout. Checking live desktop (1440×900) and mobile (390×844) renders in headless Chromium catches real issues—like button clipping or unexpected scroll jumps—before finishing a change.',
      },
    ],
    quiz: {
      question: 'Why are calculations like LCA comparison and gallery wrapping placed in src/utils/*.ts instead of inside JSX components?',
      options: [
        'Because React components cannot use TypeScript arrays',
        'So pure logic can be unit-tested deterministically in milliseconds without needing a browser',
        'Because Vite refuses to compile functions inside .tsx files',
      ],
      correctIndex: 1,
      explanation:
        'Pure TypeScript functions take inputs and return outputs without DOM or React lifecycle overhead, letting node:test verify edge cases in milliseconds.',
    },
  },
];

export function stepChapterIndex(currentIndex: number, delta: -1 | 1, total: number): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(currentIndex, total - 1));
  return (clamped + delta + total) % total;
}

export function computeTeachMeProgress(
  completedIds: readonly string[],
  chapters: readonly TeachMeChapter[],
): { completed: number; total: number; percent: number } {
  const total = chapters.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  const validIds = new Set(chapters.map((c) => c.id));
  const uniqueCompleted = new Set(completedIds.filter((id) => validIds.has(id)));
  const completed = uniqueCompleted.size;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function isQuizChoiceCorrect(chapter: TeachMeChapter, choiceIndex: number): boolean {
  return choiceIndex === chapter.quiz.correctIndex;
}

export function findChapterIdForLocation(
  pathname: string,
  search: string,
  chapters: readonly TeachMeChapter[] = TEACH_ME_CHAPTERS,
): string {
  const normalizedPath = pathname.toLowerCase();
  const params = new URLSearchParams(search);

  let targetId = 'architecture';
  if (normalizedPath.startsWith('/lab')) {
    targetId = params.get('tab') === 'comics' ? 'sketchbook-comics' : 'discovery-lab';
  } else if (normalizedPath.startsWith('/tree')) {
    targetId = params.get('mode') === 'build' ? 'testing-verification' : 'tree-of-life';
  } else if (normalizedPath.startsWith('/animals')) {
    targetId = 'data-assets';
  }

  return chapters.some((c) => c.id === targetId) ? targetId : chapters[0]?.id ?? 'architecture';
}
