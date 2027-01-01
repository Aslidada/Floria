export type DisciplineId =
  | 'testing-deployment'
  | 'agentic-coding'
  | 'cybersecurity'
  | 'system-design'
  | 'observability'
  | 'product-sense'
  | 'performance'
  | 'cost-finops';

export type ConceptLevel = 'Foundational' | 'Intermediate' | 'Staff';

export interface DisciplineMeta {
  id: DisciplineId;
  label: string;
  shortLabel: string;
  tagline: string;
}

export interface MasteryConcept {
  id: string;
  disciplineId: DisciplineId;
  level: ConceptLevel;
  title: string;
  ruleOfThumb: string;
  summary: string;
  inApp: string;
  tradeoff: string;
  nextLevelGap: string;
  inspectFiles: string[];
}

export interface ProductionCodePattern {
  id: string;
  title: string;
  category: string;
  filePath: string;
  lineHint: string;
  protects: string;
  code: string;
  annotations: Array<{
    label: string;
    detail: string;
  }>;
}

export interface MasteryQuizQuestion {
  id: string;
  disciplineId: DisciplineId;
  scenario: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  why: string;
}

export const DISCIPLINES: DisciplineMeta[] = [
  {
    id: 'testing-deployment',
    label: 'Testing & Deployment',
    shortLabel: 'Testing',
    tagline: 'Prove invariants quickly and ship only what end users should execute.',
  },
  {
    id: 'agentic-coding',
    label: 'Agentic Coding',
    shortLabel: 'Agentic',
    tagline: 'Structure code, anchors, and guardrails so AI edits stay fast and safe.',
  },
  {
    id: 'cybersecurity',
    label: 'Cybersecurity',
    shortLabel: 'Security',
    tagline: 'Shrink attack surfaces, protect kids’ privacy, and harden browser boundaries.',
  },
  {
    id: 'system-design',
    label: 'System Design',
    shortLabel: 'System Design',
    tagline: 'Keep state models, projections, and UI layers coherent as features grow.',
  },
  {
    id: 'observability',
    label: 'Observability',
    shortLabel: 'Observability',
    tagline: 'Know when silent fallbacks, broken third-party URLs, or crashes hit real users.',
  },
  {
    id: 'product-sense',
    label: 'Product Sense',
    shortLabel: 'Product',
    tagline: 'Serve wide age ranges with calm craft, clarity, and intrinsic motivation.',
  },
  {
    id: 'performance',
    label: 'Performance',
    shortLabel: 'Performance',
    tagline: 'Deliver fast first paint and smooth 60 fps canvas navigation at full scale.',
  },
  {
    id: 'cost-finops',
    label: 'Cost (FinOps)',
    shortLabel: 'FinOps',
    tagline: 'Keep runtime bills near $0/month without painting yourself into a scaling corner.',
  },
];

export const MASTERY_CONCEPTS: MasteryConcept[] = [
  // =========================================================================
  // 1. TESTING & DEPLOYMENT (4)
  // =========================================================================
  {
    id: 'td-pure-logic-tests',
    disciplineId: 'testing-deployment',
    level: 'Foundational',
    title: 'Pure-Logic Decoupling for Sub-2s Unit Tests',
    ruleOfThumb: 'Extract deterministic domain rules out of React so tests run in milliseconds without a browser.',
    summary:
      'Separating tree builders, badge evaluators, and search filters into plain TypeScript functions lets a test suite verify core behavior directly in Node. Fast unit feedback catches logic regressions long before UI rendering starts.',
    inApp:
      'Running npm test executes 63+ Node assertions across all pure-logic and curriculum suites in under two seconds via tsx, and npm run check chains lint, data validation, unit tests, production build, and dev-strip audit in one command.',
    tradeoff:
      'Testing pure utilities skips real DOM event wiring, CSS clipping, and React hook timing bugs—which still require browser verification.',
    nextLevelGap:
      'Wire npm run check into a GitHub Actions workflow so every pull request automatically enforces lint, data validation, unit tests, and clean production bundles.',
    inspectFiles: [
      'src/utils/taxonomy.ts',
      'src/utils/evolutionTree.ts',
      'src/utils/passport.ts',
      'src/utils/taxonomy.test.ts',
      'package.json',
    ],
  },
  {
    id: 'td-automated-data-gating',
    disciplineId: 'testing-deployment',
    level: 'Intermediate',
    title: 'Automated Data, License & Cladistic Gating',
    ruleOfThumb: 'Treat static content datasets like code—validate schema, licenses, and graph integrity automatically.',
    summary:
      'Content-heavy apps fail quietly when a single record drops a required field, duplicates an identifier, or introduces a non-commercial license. A dedicated validator checks every record and cross-reference in one deterministic pass.',
    inApp:
      'The validate:data script audits all 355 species records, open-license allowlists (CC0, CC BY, CC BY-SA), photo/audio credits, 33 curated wildlife calls, and zero mode-toggle snap-backs across both tree views.',
    tradeoff:
      'Running the validator adds an extra command to remember and currently verifies URL format rather than live remote HTTP 200 status so it stays fast offline.',
    nextLevelGap:
      'Wire validate:data as a mandatory pre-build CI gate and schedule a weekly link-checker job to catch upstream Wikimedia or iNaturalist URL removals.',
    inspectFiles: [
      'scripts/validate-data.ts',
      'public/species.json',
      'src/data/animalAudio.ts',
      'package.json',
    ],
  },
  {
    id: 'td-dev-only-stripping',
    disciplineId: 'testing-deployment',
    level: 'Intermediate',
    title: 'Compile-Time Dev-Only Code Elimination',
    ruleOfThumb: 'Gate internal learning tools behind compile-time flags so zero bytes ever reach production users.',
    summary:
      'Hiding internal tools with CSS or runtime flags still ships their source text and routes inside public JavaScript bundles. Using static build-time constants lets the bundler dead-code-eliminate entire modules.',
    inApp:
      'Both the Teach Me drawer and this Engineering Mastery page are lazy-imported only when Vite’s compile-time DEV flag is true, removing routes, nav links, and chunks completely from production output.',
    tradeoff:
      'Production previews cannot inspect internal study pages unless a separate study-flagged build is explicitly created.',
    nextLevelGap:
      'Run the verify:prod-clean bundle audit inside CI right after every production build to guarantee no accidental static import re-introduces dev modules.',
    inspectFiles: [
      'src/App.tsx',
      'src/components/SiteLayout.tsx',
      'src/dev/DevTeachMeDrawer.tsx',
      'scripts/verify-prod-clean.ts',
    ],
  },
  {
    id: 'td-spa-routing-assets',
    disciplineId: 'testing-deployment',
    level: 'Foundational',
    title: 'SPA History-Fallback Routing & Asset Copying',
    ruleOfThumb: 'Client-side routers require explicit host rewrites and clean asset pipelines to survive hard refreshes.',
    summary:
      'Single-page applications intercept routes in browser history, so direct loads on deep links return 404 unless the static host rewrites unmatched paths to the HTML entry point. Custom build plugins must also ensure unbundled assets survive deploys.',
    inApp:
      'Vercel rewrites client routes to index.html so deep links like /animals/african-lion or /tree?view=evolution survive hard refresh, sends immutable Cache-Control headers on /assets/*, and caches JSON catalogs with stale-while-revalidate.',
    tradeoff:
      'A catch-all rewrite returns HTTP 200 even for truly nonexistent URLs (soft 404s) and the custom Vite closeBundle hook copies unbundled src/assets into dist.',
    nextLevelGap:
      'Exclude missing static file extensions from the SPA HTML rewrite and migrate remaining src/assets images into public/ or hashed imports cleanly.',
    inspectFiles: ['vercel.json', 'vite.config.ts', 'src/main.tsx'],
  },

  // =========================================================================
  // 2. AGENTIC CODING (4)
  // =========================================================================
  {
    id: 'ac-deterministic-test-anchors',
    disciplineId: 'agentic-coding',
    level: 'Foundational',
    title: 'Deterministic Test Anchors Over Fragile Selectors',
    ruleOfThumb: 'Attach semantic data attributes to critical UI controls so automated checks survive copy or styling tweaks.',
    summary:
      'Browser automation that relies on Tailwind classes or button text breaks whenever copy is polished or layouts shift. Explicit semantic test attributes create a stable contract between UI components and headless verification scripts.',
    inApp:
      'Key interactive flows expose stable attributes like tool-find-btn, badge-explainer, open-passport-btn, field-passport-modal, data-node-id, and data-badge-key for reliable Playwright runs.',
    tradeoff:
      'Test attributes add minor markup verbosity and stay in DOM nodes unless stripped by a custom compiler transform.',
    nextLevelGap:
      'Commit a repeatable Playwright smoke-test script covering core user journeys so every agentic turn verifies regressions identically.',
    inspectFiles: [
      'src/components/ExploreView.tsx',
      'src/components/TreeCanvas.tsx',
      'src/components/DualLineageStrip.tsx',
      'src/components/FieldPassportModal.tsx',
    ],
  },
  {
    id: 'ac-invariant-guardrails',
    disciplineId: 'agentic-coding',
    level: 'Intermediate',
    title: 'Executable Invariants Against AI Data Drift',
    ruleOfThumb: 'Encode non-negotiable domain rules in executable checks instead of relying on prompt memory alone.',
    summary:
      'Across long multi-turn sessions or context compactions, subtle domain rules—like license allowlists, comic species links, or clade relationships—can quietly regress. Automated invariant tests catch drift immediately.',
    inApp:
      'Unit tests and the data validator mathematically assert that all 355 animals appear once in both trees, crocodiles sit closer to penguins than lizards, and every comic references a real species.',
    tradeoff:
      'Writing strict assertions takes upfront design time and requires updating tests deliberately whenever scientific classifications evolve.',
    nextLevelGap:
      'Add a concise repository AGENTS.md architecture contract plus a pre-commit hook that blocks commits whenever lint, data validation, or tests fail.',
    inspectFiles: [
      'scripts/validate-data.ts',
      'src/utils/evolutionTree.test.ts',
      'src/utils/sketchbookComics.test.ts',
    ],
  },
  {
    id: 'ac-container-vite-config',
    disciplineId: 'agentic-coding',
    level: 'Intermediate',
    title: 'Container-Safe Dev Bundling During Rapid Edits',
    ruleOfThumb: 'Prevent split runtime instances and watcher churn when tools edit multiple files in parallel.',
    summary:
      'In sandboxed workspaces where agents write several files per turn, aggressive file watchers and lazy dependency discovery can spike CPU or split React across mismatched cache hashes. Pre-bundling core libraries stabilizes dev reloads.',
    inApp:
      'The Vite configuration explicitly dedupes React, pre-bundles core UI libraries at startup, and disables HMR and file watching whenever DISABLE_HMR is active.',
    tradeoff:
      'Turning off live HMR trades instant hot-swap updates for stability, meaning edits require a clean dev server restart or full reload to observe.',
    nextLevelGap:
      'Document local versus sandbox dev flags clearly and verify dependency pre-bundling whenever adding new React hook libraries.',
    inspectFiles: ['vite.config.ts'],
  },
  {
    id: 'ac-file-blast-radius',
    disciplineId: 'agentic-coding',
    level: 'Staff',
    title: 'File-Size Blast Radius & Monolith Friction',
    ruleOfThumb: 'Keep UI files small and single-purpose so targeted edits cannot break unrelated behaviors.',
    summary:
      'Files over a thousand lines mix layout geometry, state orchestration, and rendering markup in one place. Both human reviewers and coding agents burn extra context and risk subtle regressions whenever modifying monoliths.',
    inApp:
      'TreeCanvas was decomposed from a 2,060-line monolith into a ~335-line orchestrator backed by focused modules for node cards, toolbar/options, pan/pinch gestures, 60fps growth animation, SVG overlays, and pure WAI-ARIA arrow-key navigation.',
    tradeoff:
      'Splitting a canvas into six cohesive modules adds small prop and hook boundaries to trace, but isolates gesture bugs, animation timing, and keyboard focus into independent, unit-testable files.',
    nextLevelGap:
      'Add canvas viewport virtualization (windowing off-screen branches) if the catalog grows past 600+ species and expanded DOM node counts exceed ~1,500.',
    inspectFiles: [
      'src/components/TreeCanvas.tsx',
      'src/components/tree/TreeNodeCards.tsx',
      'src/components/tree/useTreeViewportGestures.ts',
      'src/components/tree/useTreeGrowthAnimation.ts',
      'src/utils/treeKeyboardNav.ts',
    ],
  },

  // =========================================================================
  // 3. CYBERSECURITY (4)
  // =========================================================================
  {
    id: 'sec-coppa-zero-pii',
    disciplineId: 'cybersecurity',
    level: 'Foundational',
    title: 'Privacy-by-Architecture (COPPA-Safe Zero-PII)',
    ruleOfThumb: 'The safest child data is data you never collect, transmit, or store on a server.',
    summary:
      'Apps built for kids under 13 face strict legal and ethical obligations around accounts, behavioral tracking, and personal identifiers. Keeping progress strictly local eliminates database breach liability and consent friction.',
    inApp:
      'Explorer Field Passport, Mystery Lab discoveries, and Plot Twists progress persist strictly in browser localStorage with zero accounts, zero cookies, and zero third-party analytics trackers.',
    tradeoff:
      'Progress is bound to one browser profile—switching devices or clearing browser storage resets a child’s stamps and badges.',
    nextLevelGap:
      'If cross-device sync is ever requested, add an anonymous export/import code first—or build verified parental-consent auth before storing any child profile remotely.',
    inspectFiles: [
      'src/utils/passport.ts',
      'src/components/FieldPassportModal.tsx',
      'src/components/MysterySpecimenLab.tsx',
      'src/components/PlotTwistsLab.tsx',
    ],
  },
  {
    id: 'sec-safe-react-xss',
    disciplineId: 'cybersecurity',
    level: 'Foundational',
    title: 'Safe React Rendering & Input Whitelisting',
    ruleOfThumb: 'Never inject untrusted strings into raw HTML—validate URL parameters and stored state against known records.',
    summary:
      'Cross-site scripting happens when query parameters, stored JSON, or API text bypass framework escaping. Strict lookup whitelisting and defensive runtime parsing turn malformed inputs into harmless no-ops.',
    inApp:
      'The codebase has zero raw HTML injection calls, matches URL query parameters strictly against known species IDs, and validates every array item read back from localStorage before updating React state.',
    tradeoff:
      'Defensive filtering silently drops corrupted local entries rather than alerting the user, prioritizing uninterrupted play.',
    nextLevelGap:
      'If future features add custom explorer notes or external CMS markdown, enforce strict text-only rendering or a vetted sanitizer like DOMPurify alongside automated XSS tests.',
    inspectFiles: [
      'src/App.tsx',
      'src/pages/AnimalDetailPage.tsx',
      'src/pages/FieldGuidePage.tsx',
      'src/utils/passport.ts',
    ],
  },
  {
    id: 'sec-headers-csp-media',
    disciplineId: 'cybersecurity',
    level: 'Intermediate',
    title: 'Third-Party Media Trust & HTTP Security Headers',
    ruleOfThumb: 'Lock down browser capabilities with Content-Security-Policy and security headers before public launch.',
    summary:
      'Even static apps load remote fonts, images, and audio across multiple origins. Without explicit HTTP security headers, browsers fall back to permissive defaults that widen the impact of supply-chain or injection flaws.',
    inApp:
      'Vercel response headers now enforce Content-Security-Policy (allowlisting self, Wikimedia, iNaturalist images/audio, and Google Fonts), X-Content-Type-Options: nosniff, Referrer-Policy, X-Frame-Options, and Permissions-Policy alongside no-referrer wildlife image tags.',
    tradeoff:
      'Allowing unsafe-inline in script-src keeps static JSON-LD structured data working cleanly without a build-time hash generator.',
    nextLevelGap:
      'Replace unsafe-inline in Content-Security-Policy with SHA-256 script hashes for JSON-LD and monitor CSP violation reports after public launch.',
    inspectFiles: [
      'vercel.json',
      'index.html',
      'src/components/SpeciesPortrait.tsx',
      'src/components/AnimalCallPlayer.tsx',
    ],
  },
  {
    id: 'sec-supply-chain-hygiene',
    disciplineId: 'cybersecurity',
    level: 'Intermediate',
    title: 'Supply-Chain Hygiene & Unused Dependencies',
    ruleOfThumb: 'Every unused package in your manifest is free attack surface and maintenance drag.',
    summary:
      'Starter templates frequently leave backend libraries or AI SDKs installed even when an app ships as a pure static site. Removing unused dependencies shrinks lockfiles, speeds installs, and eliminates false-positive CVE alerts.',
    inApp:
      'Unused scaffold packages (express, @types/express, dotenv, and @google/genai) have been removed from package.json so the dependency graph matches the 100% static client runtime.',
    tradeoff:
      'Pruning server libraries now means re-installing an HTTP framework if a backend route is ever introduced in the future.',
    nextLevelGap:
      'Run npm audit in CI and enable automated dependency security update PRs before opening to broad school traffic.',
    inspectFiles: ['package.json'],
  },

  // =========================================================================
  // 4. SYSTEM DESIGN (4)
  // =========================================================================
  {
    id: 'sd-dual-projection-tree',
    disciplineId: 'system-design',
    level: 'Intermediate',
    title: 'Dual-Projection Tree Model (“Subway Map”)',
    ruleOfThumb: 'Keep one canonical dataset and derive specialized views as pure projections instead of duplicating data.',
    summary:
      'Maintaining separate JSON files for school taxonomy and evolutionary clades invites divergence bugs. Projecting one canonical species catalog into two tree structures guarantees both views always agree on every species.',
    inApp:
      'One 355-species JSON catalog feeds both the formal Linnaean tree builder and the evolutionary clade tree builder, inserting scientific milestones like Sauropsida, Archosauria, Dinosauria, and Whippomorpha in place.',
    tradeoff:
      'Clade placement rules live in TypeScript logic rather than external data tables, requiring code changes when introducing new higher-order clades.',
    nextLevelGap:
      'Externalize clade rules into a versioned JSON ontology schema if the catalog scales beyond 1,000 species or incorporates plants and fungi.',
    inspectFiles: [
      'src/utils/taxonomy.ts',
      'src/utils/evolutionTree.ts',
      'src/data/taxonomyRegistry.ts',
      'public/species.json',
    ],
  },
  {
    id: 'sd-stateful-mode-translation',
    disciplineId: 'system-design',
    level: 'Staff',
    title: 'Lossless State Translation Across Tree Modes',
    ruleOfThumb: 'When users toggle views, translate their current focus across data models instead of resetting to root.',
    summary:
      'Node IDs differ between a 7-rank classification tree and a deeper cladistic tree. Naively resetting expansion state on toggle disorients users and forces them to re-navigate from scratch.',
    inApp:
      'A dedicated state-mapping helper translates open branches bidirectionally when toggling Show common ancestors—stepping across single-child bridges like Chordata to Vertebrata and unfolding Sauropsida from Reptilia without snap-backs.',
    tradeoff:
      'Cross-mode mapping introduces non-trivial traversal rules and edge cases (such as paraphyletic Reptilia) that must stay covered by unit tests.',
    nextLevelGap:
      'Track a canonical selected species or taxon URI alongside expanded IDs so camera scroll position also centers smoothly across mode toggles.',
    inspectFiles: [
      'src/utils/evolutionTree.ts',
      'src/utils/taxonomy.ts',
      'src/App.tsx',
    ],
  },
  {
    id: 'sd-url-state-vs-lifted-props',
    disciplineId: 'system-design',
    level: 'Intermediate',
    title: 'URL-Driven Deep Links vs. Lifted App State',
    ruleOfThumb: 'Put shareable navigation state in the URL and keep workspace state scoped close to the routes that use it.',
    summary:
      'Encoding active views, filters, and comparisons in query parameters makes every discovery bookmarkable and linkable across pages. Lifting too much local state to the root component, however, creates deep prop chains.',
    inApp:
      'Deep links like /tree?view=evolution&focus=emperor-penguin and /animals?class=Aves hydrate seamlessly, but App.tsx currently holds roughly 25 state hooks and passes dozens of props down into the Tree workspace.',
    tradeoff:
      'Centralizing state in App.tsx kept cross-route transitions (like starting a comparison from a modal) straightforward without adding state libraries.',
    nextLevelGap:
      'Extract Tree workspace state into a dedicated React Context or lightweight store so Landing and Field Guide pages never re-render when tree zoom or pan state changes.',
    inspectFiles: [
      'src/App.tsx',
      'src/pages/FieldGuidePage.tsx',
      'src/pages/AnimalDetailPage.tsx',
    ],
  },
  {
    id: 'sd-overlay-zindex-escape',
    disciplineId: 'system-design',
    level: 'Intermediate',
    title: 'Overlay Stacking & Escape-Key Ownership',
    ruleOfThumb: 'Define an explicit z-index scale and topmost-wins Escape handling whenever full-screen canvases host modals.',
    summary:
      'Interactive apps stack sticky headers, full-screen workspaces, detail modals, and toast alerts. Without a disciplined layer contract, pressing Escape closes the wrong layer or headers bleed over full-screen canvases.',
    inApp:
      'Layers follow a deliberate hierarchy—sticky header (40), full-screen tree/game overlay (45), species and passport modals (50), and badge toasts (55)—while full-screen Escape listeners yield whenever a dialog role is mounted.',
    tradeoff:
      'Checking document.querySelector for open dialogs is simple and zero-dependency, but couples keyboard ownership to DOM attribute conventions.',
    nextLevelGap:
      'Introduce a small central overlay/modal stack hook so nested dialogs, drawers, and full-screen views manage focus traps and Escape order deterministically.',
    inspectFiles: [
      'src/components/SiteLayout.tsx',
      'src/components/ExploreView.tsx',
      'src/components/BuildView.tsx',
      'src/components/SpeciesModal.tsx',
      'src/components/FieldPassportModal.tsx',
    ],
  },

  // =========================================================================
  // 5. OBSERVABILITY (4)
  // =========================================================================
  {
    id: 'obs-async-state-machines',
    disciplineId: 'observability',
    level: 'Foundational',
    title: 'Explicit Async State Machines With Retry Paths',
    ruleOfThumb: 'Model every network fetch as explicit loading, ready, and error states—never assume data is always present.',
    summary:
      'Relying on empty arrays to represent both loading and failure leaves users staring at blank screens when requests drop. Explicit state machines give clear skeletons and actionable recovery buttons.',
    inApp:
      'Data loading tracks loading, ready, and error states across the Tree workspace, Field Guide, and Animal Detail pages, presenting calm skeletons and one-click retry actions on failure.',
    tradeoff:
      'Error banners help the individual visitor recover, but the app records zero metrics about how often fetches fail or how long cold loads take.',
    nextLevelGap:
      'Emit privacy-safe load latency and HTTP failure counters to an observability endpoint so CDN or asset regressions trigger alerts before users complain.',
    inspectFiles: [
      'src/App.tsx',
      'src/pages/FieldGuidePage.tsx',
      'src/pages/AnimalDetailPage.tsx',
    ],
  },
  {
    id: 'obs-media-degradation-link-rot',
    disciplineId: 'observability',
    level: 'Intermediate',
    title: 'Graceful Media Degradation vs. Silent Link Rot',
    ruleOfThumb: 'Always design graceful fallbacks for third-party media—then monitor fallback rates so rot doesn’t hide forever.',
    summary:
      'External wildlife photos and audio clips can move, throttle, or return 404 years after launch. Good fallbacks protect user experience immediately, but without visibility a broken asset stays broken indefinitely.',
    inApp:
      'Failed wildlife photos fall back smoothly to 65 tailored SVG creature portraits, and unreachable wildlife calls show an inline offline notice without throwing uncaught exceptions.',
    tradeoff:
      'Because fallbacks look clean and never crash, an upstream Wikimedia or iNaturalist URL breaking affects real users silently with zero maintainer alert.',
    nextLevelGap:
      'Add a scheduled CI synthetic media check (HTTP HEAD across all 355 image URLs and 33 audio URLs) to surface broken third-party links weekly.',
    inspectFiles: [
      'src/components/SpeciesPortrait.tsx',
      'src/components/AnimalCallPlayer.tsx',
      'src/data/animalAudio.ts',
    ],
  },
  {
    id: 'obs-silent-catch-blocks',
    disciplineId: 'observability',
    level: 'Intermediate',
    title: 'Silent Catch Swallowing in Browser APIs',
    ruleOfThumb: 'Catching browser API failures prevents crashes, but swallowing them with zero diagnostics blinds debugging.',
    summary:
      'Browser features like localStorage, Web Audio, and Web Speech throw in private browsing, sandboxed iframes, or autoplay-locked tabs. Guarding them is vital, yet empty catch blocks hide real regressions like quota overflow or malformed JSON.',
    inApp:
      'Storage writes, stage-catalog JSON parsing, pentatonic audio chimes, and speech synthesis all wrap browser APIs in empty catch blocks so kids never face abrupt crash dialogs.',
    tradeoff:
      'Zero-noise error handling delivers a calm classroom UX, at the cost of making malformed catalog data or storage quota errors invisible during development.',
    nextLevelGap:
      'Route caught unexpected failures (like malformed JSON) to a tiny dev-only console warning helper and privacy-safe production error counter.',
    inspectFiles: [
      'src/utils/soundAndSpeech.ts',
      'src/utils/passport.ts',
      'src/App.tsx',
    ],
  },
  {
    id: 'obs-error-boundaries-telemetry',
    disciplineId: 'observability',
    level: 'Staff',
    title: 'React Error Boundaries & Missing Client Telemetry',
    ruleOfThumb: 'Wrap complex visual canvases in Error Boundaries so one unexpected render bug never white-screens the whole app.',
    summary:
      'In React, a single uncaught exception during render unmounts the entire component tree unless an Error Boundary catches it. Pair route-level boundaries with zero-PII crash reporting to spot real-world device failures.',
    inApp:
      'A warm-parchment ErrorBoundary now wraps the root app, top-level routes, and the Tree/Build workspace so render exceptions fail gracefully with a Try again reset—though zero-PII crash and Core Web Vitals telemetry remain unconfigured.',
    tradeoff:
      'Skipping external crash SDKs keeps the bundle lightweight and privacy footprint strictly zero-PII, but leaves real-world client exceptions unmonitored.',
    nextLevelGap:
      'Connect ErrorBoundary’s componentDidCatch hook to an optional zero-PII error counter and capture Core Web Vitals (LCP, INP, CLS) in production.',
    inspectFiles: [
      'src/components/ErrorBoundary.tsx',
      'src/main.tsx',
      'src/App.tsx',
      'src/pages/TreeWorkspacePage.tsx',
    ],
  },

  // =========================================================================
  // 6. PRODUCT SENSE (4)
  // =========================================================================
  {
    id: 'ps-progressive-disclosure',
    disciplineId: 'product-sense',
    level: 'Foundational',
    title: 'Progressive Disclosure for Mixed Ages (7+ & 9+)',
    ruleOfThumb: 'Show the simple mental model first and let curious users peel back deeper rigor in place.',
    summary:
      'Teaching both school taxonomy and modern evolutionary clades on one screen risks overwhelming younger readers or boring older enthusiasts. Layered disclosure lets each learner pull complexity at their own pace.',
    inApp:
      'One calm Tree of Life teaches formal ranks by default while a single toggle unfolds evolutionary ancestors in place, paired with a clickable Dual-Row ID Strip that explains any badge on demand.',
    tradeoff:
      'Packing both formal ranks and clade milestones into one unified view requires tighter visual hierarchy and careful naming (like Spine-Rod Animals vs. Backbone Animals).',
    nextLevelGap:
      'Add optional read-aloud narration inside badge explainers and mini visual trait icons for abstract clades like Amniota or Deuterostomia.',
    inspectFiles: [
      'src/components/DualLineageStrip.tsx',
      'src/components/ExploreView.tsx',
      'src/utils/evolutionTree.ts',
    ],
  },
  {
    id: 'ps-calm-manual-motion',
    disciplineId: 'product-sense',
    level: 'Foundational',
    title: 'Calm, Manual-Only Motion & Sensory Defaults',
    ruleOfThumb: 'Let the user trigger motion and sound explicitly—never hijack attention with auto-playing noise.',
    summary:
      'Kids, parents, and classrooms frequently explore educational apps in quiet spaces or with sensory sensitivities. Defaulting sound off and making animations user-triggered builds trust and focus.',
    inApp:
      'Tree journey animations play only when clicking Play journey, chimes and narration default to muted, real animal calls stream only on click, and wrong Build Game placements give a soft wooden nudge instead of a harsh buzzer.',
    tradeoff:
      'Muting audio and motion by default means some visitors may not immediately notice the narration or journey playback controls.',
    nextLevelGap:
      'Honor the OS prefers-reduced-motion media query across all CSS animations and provide an instant pause/skip control during active camera journeys.',
    inspectFiles: [
      'src/components/TreeCanvas.tsx',
      'src/utils/soundAndSpeech.ts',
      'src/components/BuildView.tsx',
    ],
  },
  {
    id: 'ps-intrinsic-science-badges',
    disciplineId: 'product-sense',
    level: 'Intermediate',
    title: 'Intrinsic Scientific Motivation Over Dark Patterns',
    ruleOfThumb: 'Design progression around real moments of curiosity—not manipulative daily streaks or paywalls.',
    summary:
      'Gamification fails in education when it rewards mindless clicking instead of genuine understanding. Tying milestones to surprising biological discoveries turns curiosity itself into the reward loop.',
    inApp:
      'The Explorer Field Passport tracks 8 phyla and awards 8 Science Detective Badges for authentic discoveries—like proving birds are living dinosaurs, linking whales with hippos, and traveling deep geologic eras.',
    tradeoff:
      'Gentle discovery badges drive lower artificial daily-return metrics than streak-pressure notifications, but earn far higher parent and teacher trust.',
    nextLevelGap:
      'Add a printable Field Explorer Certificate or classroom scavenger-hunt sheet generated from the child’s stamped passport.',
    inspectFiles: [
      'src/utils/passport.ts',
      'src/components/FieldPassportModal.tsx',
    ],
  },
  {
    id: 'ps-keyboard-mobile-discipline',
    disciplineId: 'product-sense',
    level: 'Intermediate',
    title: 'Keyboard Accessibility & Mobile Viewport Discipline',
    ruleOfThumb: 'Test real narrow mobile widths and keyboard-only navigation—desktop perfection hides cramped touch bugs.',
    summary:
      'A single extra header button can clip off-screen on 390px phones, while interactive modals and dropdowns break without Escape handling and ARIA roles. Real-viewport checks catch polish issues immediately.',
    inApp:
      'The header adapts cleanly to 390px mobile without horizontal overflow, modals lock focus and respect Escape, and the Animal Search Picker supports full arrow-key and Enter selection.',
    tradeoff:
      'Compact mobile controls hide secondary labels (like the Passport text label below 640px) in favor of icon-plus-count pills to protect tap targets.',
    nextLevelGap:
      'Add arrow-key node traversal and keyboard panning inside TreeCanvas so screen-reader and keyboard-only learners can navigate every branch without a mouse.',
    inspectFiles: [
      'src/components/SiteLayout.tsx',
      'src/components/AnimalSearchPicker.tsx',
      'src/components/SpeciesModal.tsx',
    ],
  },

  // =========================================================================
  // 7. PERFORMANCE (4)
  // =========================================================================
  {
    id: 'perf-monolithic-bundle',
    disciplineId: 'performance',
    level: 'Intermediate',
    title: 'Route-Level Code Splitting & Lazy SVG Fallbacks',
    ruleOfThumb: 'Code-split heavy interactive routes so first-time visitors don’t download pages they haven’t opened.',
    summary:
      'Bundling every route, interactive canvas, and fallback vector library into one JavaScript entry delays initial parse and hydration on slower school Chromebooks and mobile connections.',
    inApp:
      'Landing stays eager for instant first paint, while /tree, /lab, /animals, /animals/:slug, BuildView, modals, and the 1,050-line SpeciesSvgFallback portrait library now load on demand via React.lazy chunks.',
    tradeoff:
      'Splitting routes introduces a brief Suspense fallback on first navigation to a cold tab and adds minor chunk coordination overhead.',
    nextLevelGap:
      'Prefetch likely next chunks (like TreeWorkspacePage) on nav-link hover and enforce an automated bundle-size budget check in CI.',
    inspectFiles: [
      'src/App.tsx',
      'src/pages/TreeWorkspacePage.tsx',
      'src/components/SpeciesPortrait.tsx',
      'src/components/SpeciesSvgFallback.tsx',
    ],
  },
  {
    id: 'perf-ondemand-media',
    disciplineId: 'performance',
    level: 'Foundational',
    title: 'On-Demand Audio & Lazy Images vs. Uncompressed Comics',
    ruleOfThumb: 'Defer off-screen images and audio until user intent, and serve modern compressed formats for large art.',
    summary:
      'Preloading dozens of audio files or hundreds of high-res photos saturates mobile bandwidth. Lazy attributes keep initial loads nimble, while modern image compression trims megabytes from bundled artwork.',
    inApp:
      'Wildlife calls instantiate Audio strictly on click with preload="none" and full unmount cleanup, and species photos use loading="lazy"—yet 20 bundled Sketchbook Comic JPEGs still total roughly 5.3 MB.',
    tradeoff:
      'Clicking Hear real call incurs a short network fetch (~200–500ms) instead of instant playback, and keeping JPEGs simplified comic authoring.',
    nextLevelGap:
      'Convert bundled Sketchbook Comics to WebP/AVIF with responsive srcset sizes to cut comic payload size by 60–70%.',
    inspectFiles: [
      'src/components/AnimalCallPlayer.tsx',
      'src/components/SpeciesPortrait.tsx',
      'src/components/SketchbookComicsLab.tsx',
    ],
  },
  {
    id: 'perf-memo-vs-unbounded-tree',
    disciplineId: 'performance',
    level: 'Staff',
    title: 'Memoized Trees vs. Unbounded Canvas Rendering',
    ruleOfThumb: 'Memoize pure data derivations, then virtualize rendering once expanded DOM/SVG node counts hit hundreds.',
    summary:
      'Wrapping expensive tree builds in useMemo avoids wasted recalculation during unrelated UI state updates, but expanding an entire 355-species hierarchy still mounts hundreds of SVG paths and cards simultaneously.',
    inApp:
      'Both tree models, trait highlights, time-machine filters, and passport progress are memoized, and camera journeys animate via requestAnimationFrame—but clicking Open all renders every expanded branch in the DOM at once.',
    tradeoff:
      'Rendering all expanded nodes directly keeps browser text search, focus handling, and SVG elbow geometry simple without virtualizer math.',
    nextLevelGap:
      'Add viewport culling inside TreeCanvas when visible nodes exceed 120 so Open all stays locked at 60 fps even on low-end tablets.',
    inspectFiles: [
      'src/App.tsx',
      'src/components/TreeCanvas.tsx',
      'src/utils/cameraAnimation.ts',
    ],
  },
  {
    id: 'perf-nocache-json-fetch',
    disciplineId: 'performance',
    level: 'Intermediate',
    title: 'Dev-Only Cache Busting vs. Production JSON Caching',
    ruleOfThumb: 'Avoid disabling HTTP caching on large, rarely changing static datasets—use content hashes or stale-while-revalidate instead.',
    summary:
      'Fetching static catalog files with cache: "no-cache" forces conditional network round-trips on every page reload. Content-hashed assets or stale-while-revalidate caching let repeat visitors boot almost instantaneously.',
    inApp:
      'App.tsx now applies { cache: "no-cache" } strictly during local development, while production serves the 331 KB species catalog and stage catalog with HTTP stale-while-revalidate caching configured in Vercel.',
    tradeoff:
      'A one-hour max-age plus 24-hour stale-while-revalidate window means freshly deployed species edits can take up to one repeat visit to propagate to cached browsers.',
    nextLevelGap:
      'Add content-hashed data filenames or an offline PWA service worker so museum and zoo field trips work seamlessly without signal.',
    inspectFiles: ['src/App.tsx', 'vercel.json', 'public/species.json', 'public/stage-catalog.json'],
  },

  // =========================================================================
  // 8. COST (FINOPS) (4)
  // =========================================================================
  {
    id: 'finops-static-zero-dollar',
    disciplineId: 'cost-finops',
    level: 'Foundational',
    title: 'Static-First $0/Month Operating Architecture',
    ruleOfThumb: 'Do not pay for servers, databases, or AI APIs until a real user workflow truly requires server state.',
    summary:
      'Every always-on database, serverless function, and runtime LLM call introduces monthly bills, cold starts, and quota risk. Serving pre-curated JSON and static bundles from a CDN scales to thousands of students for pennies or zero.',
    inApp:
      'Taxonomy Explorer runs as a 100% static Vite SPA with localStorage persistence and pre-curated open-licensed data—carrying $0/month in compute, database, and runtime AI API costs.',
    tradeoff:
      'Zero backend means no cross-device cloud sync, no teacher classroom dashboards, and no live server-side search analytics.',
    nextLevelGap:
      'If multi-device classroom features are added later, keep read traffic static on CDN and restrict paid database writes strictly to tiny progress-delta syncs.',
    inspectFiles: ['src/App.tsx', 'src/utils/passport.ts', 'vercel.json'],
  },
  {
    id: 'finops-browser-native-audio',
    disciplineId: 'cost-finops',
    level: 'Foundational',
    title: 'Browser-Native Audio & Speech vs. Paid Voice APIs',
    ruleOfThumb: 'Use built-in Web Audio and Speech APIs before paying per-character fees for cloud TTS.',
    summary:
      'Cloud text-to-speech APIs charge per character and require server proxies to protect API keys. Browser-native Web Audio oscillators and SpeechSynthesis deliver interactive feedback at $0 marginal cost.',
    inApp:
      'Pentatonic chimes synthesize in real time via Web Audio API, Read Aloud uses browser SpeechSynthesis, and 33 iconic wildlife calls stream free open-licensed recordings from iNaturalist.',
    tradeoff:
      'Built-in TTS voice warmth varies across macOS, Windows, iOS, and Chromebooks, and 322 of 355 species do not yet have curated wildlife recordings.',
    nextLevelGap:
      'Expand curated open-licensed wildlife calls to cover every taxonomic Order while keeping cloud TTS strictly unnecessary.',
    inspectFiles: [
      'src/utils/soundAndSpeech.ts',
      'src/components/AnimalCallPlayer.tsx',
      'src/data/animalAudio.ts',
    ],
  },
  {
    id: 'finops-third-party-media-egress',
    disciplineId: 'cost-finops',
    level: 'Intermediate',
    title: 'Third-Party Media Offloading vs. Egress Risk',
    ruleOfThumb: 'Know which assets ride free public CDNs and which ones burn your own host’s bandwidth budget.',
    summary:
      'Hotlinking open-licensed Wikimedia and iNaturalist assets avoids self-hosting egress bills, whereas large self-hosted image galleries count directly against static-host bandwidth limits as traffic grows.',
    inApp:
      '354 wildlife photos and 33 audio tracks stream from Wikimedia and iNaturalist at $0 host egress, while 20 bundled Sketchbook Comic JPEGs (~5.3 MB) serve directly from your own deployment.',
    tradeoff:
      'Offloading photos saves hosting bandwidth but surrenders uptime control and exposes the app to upstream rate-limiting or URL changes.',
    nextLevelGap:
      'Compress self-hosted comics to WebP (~1.5 MB total) and consider an inexpensive object-storage CDN mirror (like R2) if viral traffic triggers Wikimedia throttling.',
    inspectFiles: [
      'public/species.json',
      'src/data/animalAudio.ts',
      'src/components/SketchbookComicsLab.tsx',
    ],
  },
  {
    id: 'finops-build-bloat-control',
    disciplineId: 'cost-finops',
    level: 'Intermediate',
    title: 'Build-Minute & Asset-Duplication Control',
    ruleOfThumb: 'Eliminate unused packages and duplicate build copies so CI minutes and deploy artifacts stay lean.',
    summary:
      'Bloated dependency trees and redundant asset-copy plugins waste CI build minutes, inflate preview deployments, and slow down developer onboarding over time.',
    inApp:
      'Unused backend dependencies have been pruned and npm run check guards production purity, though the custom Vite closeBundle plugin still copies src/assets directly into dist.',
    tradeoff:
      'Keeping the copy plugin ensured root-relative image paths never broke during rapid asset generation.',
    nextLevelGap:
      'Audit dist/ for duplicate copied comic/asset files and add an automated bundle-size budget check to keep deploys fast and free-tier friendly.',
    inspectFiles: ['package.json', 'vite.config.ts', 'public/species.json'],
  },
];

export const PRODUCTION_CODE_PATTERNS: ProductionCodePattern[] = [
  {
    id: 'pattern-dev-strip',
    title: 'Compile-Time Dev-Only Lazy Boundary',
    category: 'Testing & Deployment · Zero-Byte Stripping',
    filePath: 'src/App.tsx',
    lineHint: 'Lines 56–71',
    protects: 'Security, bundle size, and clean user separation in production deploys',
    code: `// Vite replaces import.meta.env.DEV with false during production builds
// so src/dev/* is completely tree-shaken out of dist/.
const DevTools = import.meta.env.DEV
  ? {
      Drawer: lazy(() =>
        import('./dev/DevTeachMeDrawer').then((mod) => ({
          default: mod.DevTeachMeDrawer,
        })),
      ),
      MasteryPage: lazy(() =>
        import('./dev/EngineeringMasteryPage').then((mod) => ({
          default: mod.EngineeringMasteryPage,
        })),
      ),
    }
  : null;`,
    annotations: [
      {
        label: 'Compile-time constant folding',
        detail:
          'Unlike runtime flags or CSS hiding, Vite evaluates import.meta.env.DEV to false at build time and deletes the entire import() branch.',
      },
      {
        label: 'Zero leak into production',
        detail:
          'Neither the route, nav links, nor curriculum copy ever appear in dist/assets/*.js, protecting kids from seeing internal engineering notes.',
      },
    ],
  },
  {
    id: 'pattern-mode-translation',
    title: 'Bidirectional Tree State Translation (Subway Map)',
    category: 'System Design · Zero Snap-Backs',
    filePath: 'src/utils/evolutionTree.ts',
    lineHint: 'Lines 920–968',
    protects: 'Reliability and spatial continuity when toggling Common Ancestors ON/OFF',
    code: `if (directMatches && directMatches.length > 0) {
  for (const match of directMatches) {
    for (const ancestorId of match.pathIds) {
      nextExpanded.add(ancestorId);
    }
    // Step cleanly across single-child ancestor bridges (Chordata -> Vertebrata)
    let cursor = match;
    while (cursor.children.length === 1) {
      const onlyChild = cursor.children[0];
      if ((cursor.rank === 'phylum' && onlyChild.rank === 'clade') ||
          (cursor.rank === 'clade' && onlyChild.rank === 'class')) {
        nextExpanded.add(onlyChild.id);
        cursor = onlyChild;
      } else break;
    }
  }
} else if (node.rank === 'class' && node.label.toLowerCase() === 'reptilia') {
  // Traditional Reptilia splits inside Sauropsida alongside Archosauria & Birds
  const sauropsidaMatches = targetIndex.get('clade:sauropsida');
  sauropsidaMatches?.forEach((m) => m.pathIds.forEach((id) => nextExpanded.add(id)));
}`,
    annotations: [
      {
        label: 'Pure & unit-testable',
        detail:
          'Runs purely on TreeNode structures with zero React state, verified across all 7 clade fallbacks in under 25ms by node:test.',
      },
      {
        label: 'Handles paraphyletic biology honestly',
        detail:
          'Explicitly translates traditional Class Reptilia into Clade Sauropsida so learners never get snapped back to Animal Kingdom.',
      },
    ],
  },
  {
    id: 'pattern-ondemand-audio',
    title: 'On-Demand Audio Lifecycle With TTS Mutual Exclusion',
    category: 'Performance & FinOps · Zero Wasted Bandwidth',
    filePath: 'src/components/AnimalCallPlayer.tsx',
    lineHint: 'Lines 25–63',
    protects: 'Network cost, memory leak prevention, and calm audio UX',
    code: `useEffect(() => {
  setStatus('idle');
  return () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  };
}, [speciesId]);

// On click only:
stopSpeaking();
const audio = new Audio(record.audioUrl);
audio.preload = 'none';
audio.onended = () => setStatus('idle');
audio.onerror = () => setStatus('error');`,
    annotations: [
      {
        label: 'Strict lazy loading',
        detail:
          'Zero MP3/WAV bytes are fetched when opening an animal card—network requests happen strictly after explicit user intent.',
      },
      {
        label: 'Clean unmount & audio mutual exclusion',
        detail:
          'Switching animals or closing the modal immediately pauses and frees the Audio instance, while stopSpeaking() prevents TTS overlap.',
      },
    ],
  },
  {
    id: 'pattern-defensive-storage',
    title: 'Defensive COPPA-Safe localStorage Hydration',
    category: 'Cybersecurity & Observability · Resilient Client Persistence',
    filePath: 'src/utils/passport.ts',
    lineHint: 'Lines 269–294',
    protects: 'Crash resilience, child privacy ($0 backend), and type safety against corrupted JSON',
    code: `export function loadPassportState(): PassportState {
  if (typeof window === 'undefined') return createEmptyPassportState();
  try {
    const raw = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    if (!raw) return createEmptyPassportState();
    const parsed = JSON.parse(raw) as Partial<PassportState>;
    return {
      discoveredSpeciesIds: Array.isArray(parsed.discoveredSpeciesIds)
        ? parsed.discoveredSpeciesIds.filter((x): x is string => typeof x === 'string')
        : [],
      comparedPairs: Array.isArray(parsed.comparedPairs)
        ? parsed.comparedPairs.filter((x): x is string => typeof x === 'string')
        : [],
      exploredEras: Array.isArray(parsed.exploredEras)
        ? parsed.exploredEras.filter((x): x is number => typeof x === 'number')
        : [],
      usedCommonAncestors: Boolean(parsed.usedCommonAncestors),
      buildRoundsCompleted:
        typeof parsed.buildRoundsCompleted === 'number' && parsed.buildRoundsCompleted > 0
          ? Math.floor(parsed.buildRoundsCompleted)
          : 0,
    };
  } catch {
    return createEmptyPassportState();
  }
}`,
    annotations: [
      {
        label: 'Zero blind trust of stored JSON',
        detail:
          'Even data written by your own app can be corrupted by extensions, schema changes, or partial writes—every field is narrowed at runtime.',
      },
      {
        label: 'SSR & sandbox safe',
        detail:
          'Guards typeof window === "undefined" for Node unit tests and catches SecurityError in strict privacy iframes.',
      },
    ],
  },
];

export const MASTERY_QUIZ_QUESTIONS: MasteryQuizQuestion[] = [
  {
    id: 'q-dev-strip',
    disciplineId: 'testing-deployment',
    scenario:
      'You want to keep the Engineering Mastery page visible in local dev and AI Studio, but guarantee zero bytes ship to kids in production. Which approach actually guarantees this?',
    options: [
      'Hide the Engineering nav link with a Tailwind "hidden" class in production.',
      'Gate the lazy import, route, and nav links behind import.meta.env.DEV and verify dist/ contains zero dev strings.',
      'Check window.location.hostname === "localhost" inside EngineeringMasteryPage.',
      'Move the route to /secret-engineering so users will not guess the URL.',
    ],
    correctIndex: 1,
    why: 'CSS hiding, hostname checks, and obscure URLs still bundle the entire page into dist/assets/*.js. Only compile-time constant folding via import.meta.env.DEV lets Vite tree-shake src/dev/* down to 0 bytes.',
  },
  {
    id: 'q-data-validator',
    disciplineId: 'testing-deployment',
    scenario:
      'A contributor adds 10 new animals to public/species.json, accidentally pasting a "CC BY-NC 4.0" photo license on one frog. What stops it before release?',
    options: [
      'TypeScript tsc --noEmit will fail on the JSON string.',
      'Vite build checks image licenses automatically.',
      'Running npm run validate:data catches disallowed NC/ND licenses, missing credits, and tree integrity errors across all species.',
      'React SpeciesPortrait blocks non-commercial URLs at runtime.',
    ],
    correctIndex: 2,
    why: 'TypeScript and Vite never inspect semantic license rules inside public/species.json. scripts/validate-data.ts explicitly enforces the open-license allowlist (CC0, CC BY, CC BY-SA) and rejects NC/ND licenses.',
  },
  {
    id: 'q-test-anchors',
    disciplineId: 'agentic-coding',
    scenario:
      'An AI agent renames the button label "Find" to "Search tree" while polishing copy. Why did the Playwright verification script keep passing?',
    options: [
      'Playwright automatically translates synonyms for button text.',
      'The test targeted stable semantic attributes like data-testid="tool-find-btn" instead of brittle display copy or Tailwind classes.',
      'Vite caches the previous button text during tests.',
      'React Router ignores button label changes.',
    ],
    correctIndex: 1,
    why: 'Semantic data-testid, data-node-id, and data-badge-key attributes decouple automated verification from visual styling and copy polish.',
  },
  {
    id: 'q-monolith-blast-radius',
    disciplineId: 'agentic-coding',
    scenario:
      'Which refactoring would most reduce edit risk and bundle weight across Taxonomy Explorer right now?',
    options: [
      'Combining all 8 pure-logic utility files into one mega utils.ts file.',
      'Splitting TreeCanvas (1,961 lines) into focused geometry/gesture/node modules and lazy-loading SpeciesPortrait’s 1,123-line SVG fallback library.',
      'Moving public/species.json directly inside App.tsx as a hardcoded constant.',
      'Disabling TypeScript strict mode so edits compile faster.',
    ],
    correctIndex: 1,
    why: 'Breaking up the largest UI monoliths lowers context overhead and regression risk for both humans and coding agents while unlocking real bundle savings.',
  },
  {
    id: 'q-coppa-storage',
    disciplineId: 'cybersecurity',
    scenario:
      'A stakeholder suggests adding kid email logins and a cloud database for Explorer Field Passport before launching publicly to 8-year-olds. What is the sharpest engineering judgment?',
    options: [
      'Add email/password signup immediately—it only takes an hour.',
      'Keep localStorage as the COPPA-safe default ($0 cost, zero PII liability); if cross-device sync is needed later, consider anonymous backup codes or verified parental-consent flows.',
      'Store kids’ emails in localStorage so it does not count as a database.',
      'Use cookies without a privacy policy because the app is educational.',
    ],
    correctIndex: 1,
    why: 'Collecting personal data from children under 13 triggers strict COPPA compliance requirements. Staying zero-PII on device eliminates breach exposure and legal complexity while preserving full gameplay.',
  },
  {
    id: 'q-missing-csp',
    disciplineId: 'cybersecurity',
    scenario:
      'During a security audit of vercel.json, you find only a single catch-all rewrite to /index.html. What is the highest-impact security hardening step to add next?',
    options: [
      'Encrypt public/species.json with Base64 before serving it.',
      'Add HTTP security headers (Content-Security-Policy allowlisting self, Wikimedia, iNaturalist, Google Fonts; X-Content-Type-Options: nosniff; Referrer-Policy; Permissions-Policy).',
      'Move React from dependencies to devDependencies.',
      'Block all mobile user agents from opening /tree.',
    ],
    correctIndex: 1,
    why: 'Static hosts need explicit response headers to enforce browser security policies. A tailored CSP plus nosniff and Permissions-Policy hardens every page load with zero runtime overhead.',
  },
  {
    id: 'q-subway-map-reptilia',
    disciplineId: 'system-design',
    scenario:
      'A child expands Class Reptilia in Classification mode, then clicks "Show common ancestors". Why does the tree unfold Sauropsida instead of snapping back to Animal Kingdom?',
    options: [
      'Reptilia and Sauropsida share the exact same node ID string.',
      'mapExpandedIdsAcrossMode explicitly translates paraphyletic Class Reptilia to Clade Sauropsida so the learner stays in the exact same neighborhood.',
      'React preserves scroll position automatically when a tree is replaced.',
      'Show common ancestors only changes badge colors without altering tree nodes.',
    ],
    correctIndex: 1,
    why: 'Because birds evolved inside reptiles, traditional Class Reptilia splits inside Sauropsida. Explicit mode translation preserves the child’s mental context across structural changes.',
  },
  {
    id: 'q-escape-stacking',
    disciplineId: 'system-design',
    scenario:
      'In Full Screen Explore Tree (z-[45]), a user clicks Emperor Penguin to open SpeciesModal (z-50) and presses Escape. What should happen—and how does this app enforce it?',
    options: [
      'Both the modal and full screen should close simultaneously.',
      'Only SpeciesModal closes while Full Screen stays open, because ExploreView’s Escape listener checks that no [role="dialog"] is currently mounted.',
      'Escape should be disabled in full-screen mode.',
      'The browser navigates back to the Landing page.',
    ],
    correctIndex: 1,
    why: 'Topmost-wins Escape ownership prevents jarring context loss when dismissing a detail card inside full-screen mode.',
  },
  {
    id: 'q-silent-link-rot',
    disciplineId: 'observability',
    scenario:
      'Wikimedia renames the photo file for Snow Leopard next month. What happens in Taxonomy Explorer today, and what is the real observability gap?',
    options: [
      'The whole app crashes with an unhandled promise rejection.',
      'SpeciesPortrait gracefully swaps in its Snow Leopard SVG archetype—so kids still have a smooth experience, but maintainers never know the photo broke without a scheduled link-check monitor.',
      'validate:data automatically fixes the URL in production.',
      'The browser permanently caches every Wikimedia image forever.',
    ],
    correctIndex: 1,
    why: 'Graceful degradation protects UX, but silent fallbacks hide link rot. Combining resilient fallbacks with periodic synthetic HEAD checks gives both great UX and operational visibility.',
  },
  {
    id: 'q-error-boundary',
    disciplineId: 'observability',
    scenario:
      'A malformed edge case throws a runtime TypeError inside TreeCanvas during render. Why did we wrap TreeWorkspacePage and root routes in a React ErrorBoundary?',
    options: [
      'ErrorBoundary automatically fixes TypeScript type mismatches at compile time.',
      'Without an ErrorBoundary, an uncaught render error unmounts the entire SPA to a blank white screen—whereas a boundary isolates the crash and shows a calm Try again recovery card.',
      'Vite catches production render errors automatically and shows a retry button.',
      'localStorage rolls back the previous React frame.',
    ],
    correctIndex: 1,
    why: 'React unmounts the full tree on an uncaught render error unless contained by an ErrorBoundary. Wrapping heavy interactive surfaces like TreeCanvas isolates faults cleanly.',
  },
  {
    id: 'q-bundle-and-cache',
    disciplineId: 'performance',
    scenario:
      'When optimizing an initial 1.5 MB single JS chunk plus cache: "no-cache" JSON fetches, which two upgrades yield the biggest real-world speed win on school Chromebooks?',
    options: [
      'Adding 50 more useCallback hooks to LandingPage and minifying JSON keys to 1-letter codes.',
      'Route-level React.lazy code splitting (plus lazy SVG fallbacks) and switching production species.json from cache: "no-cache" to stale-while-revalidate caching.',
      'Converting all Tailwind classes to inline style objects.',
      'Preloading all 33 animal audio files on the Landing page.',
    ],
    correctIndex: 1,
    why: 'Cutting initial JS parse weight via route splitting and eliminating forced cache revalidation on 331 KB of static JSON directly improve LCP and repeat-visit responsiveness.',
  },
  {
    id: 'q-finops-comics-egress',
    disciplineId: 'cost-finops',
    scenario:
      'Taxonomy Explorer goes viral in 500 schools. Which asset category is most likely to drive your own static hosting bandwidth bill first, and why?',
    options: [
      'The 354 Wikimedia wildlife photos, because they are served from your Vercel project.',
      'The 20 self-hosted Sketchbook Comic JPEGs (~5.3 MB total in dist/assets), whereas Wikimedia photos and iNaturalist calls offload egress to third-party CDNs.',
      'Web Speech API narration, because browsers bill per spoken sentence.',
      'The Explorer Field Passport localStorage writes.',
    ],
    correctIndex: 1,
    why: 'Wikimedia photos, iNaturalist audio, Web Speech TTS, and localStorage cost $0 in host egress, while ~5.3 MB of self-hosted comic JPEGs count directly against your static host’s bandwidth. Converting comics to WebP trims that by ~60–70%.',
  },
];
