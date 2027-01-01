import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  FileCode2,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  DISCIPLINES,
  MASTERY_CONCEPTS,
  MASTERY_QUIZ_QUESTIONS,
  PRODUCTION_CODE_PATTERNS,
  type DisciplineId,
  type DisciplineMeta,
  type MasteryConcept,
} from './engineeringMasteryData';
import {
  computeMasteryProgress,
  computeQuizScore,
  filterMasteryConcepts,
  groupConceptsByDiscipline,
  loadMasteryLearnedIds,
  saveMasteryLearnedIds,
  toggleLearnedConcept,
  type DisciplineFilter,
} from './engineeringMasteryLogic';

type MasteryTab = 'disciplines' | 'code' | 'quiz';

const LEVEL_STYLES: Record<MasteryConcept['level'], string> = {
  Foundational: 'text-[#15803D]',
  Intermediate: 'text-[#0F766E]',
  Staff: 'text-[#9A3412]',
};

export function EngineeringMasteryPage() {
  const [activeTab, setActiveTab] = useState<MasteryTab>('disciplines');
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [learnedIds, setLearnedIds] = useState<string[]>(() => loadMasteryLearnedIds());
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    saveMasteryLearnedIds(learnedIds);
  }, [learnedIds]);

  const disciplineMap = useMemo(() => {
    const map = new Map<DisciplineId, DisciplineMeta>();
    for (const d of DISCIPLINES) map.set(d.id, d);
    return map;
  }, []);

  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds]);

  const progress = useMemo(
    () => computeMasteryProgress(learnedIds, MASTERY_CONCEPTS, DISCIPLINES),
    [learnedIds],
  );

  const filteredConcepts = useMemo(
    () => filterMasteryConcepts(MASTERY_CONCEPTS, activeDiscipline, searchQuery, disciplineMap),
    [activeDiscipline, searchQuery, disciplineMap],
  );

  const groupedSections = useMemo(
    () => groupConceptsByDiscipline(filteredConcepts, MASTERY_CONCEPTS, DISCIPLINES, learnedSet),
    [filteredConcepts, learnedSet],
  );

  const quizScore = useMemo(
    () => computeQuizScore(selectedAnswers, MASTERY_QUIZ_QUESTIONS),
    [selectedAnswers],
  );

  const handleToggleLearned = (conceptId: string) => {
    setLearnedIds((prev) => toggleLearnedConcept(prev, conceptId));
  };

  const handleResetProgress = () => {
    setLearnedIds([]);
  };

  const handleSelectQuizOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
  };

  const renderConceptCard = (concept: MasteryConcept) => {
    const discipline = disciplineMap.get(concept.disciplineId);
    const isLearned = learnedSet.has(concept.id);

    return (
      <article
        key={concept.id}
        data-testid={`mastery-card-${concept.id}`}
        className={`rounded-2xl border transition-colors flex flex-col justify-between overflow-hidden ${
          isLearned
            ? 'bg-[#F8FCF9] border-[#B6DEC5]'
            : 'bg-white border-[#E6DFC8] hover:border-[#D5CCB0]'
        }`}
      >
        <div className="p-5 space-y-3.5">
          {/* Header: Discipline · Level, Title, Mark Done / Learned toggle */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526B60] flex items-center gap-1.5 flex-wrap">
                <span>{discipline?.label}</span>
                <span aria-hidden="true" className="text-[#C2CBBF]">
                  ·
                </span>
                <span className={LEVEL_STYLES[concept.level]}>{concept.level}</span>
              </p>
              <h3 className="font-display text-lg font-bold text-[#172B24] leading-snug mt-1">
                {concept.title}
              </h3>
            </div>

            <button
              type="button"
              aria-pressed={isLearned}
              data-testid={`toggle-learned-${concept.id}`}
              onClick={() => handleToggleLearned(concept.id)}
              className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                isLearned
                  ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                  : 'bg-[#FAF6EA] border border-[#DFD7BF] text-[#2D443B] hover:bg-[#F1EAD4]'
              }`}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isLearned ? 'Learned' : 'Mark Done'}</span>
            </button>
          </div>

          {/* Rule of Thumb */}
          <div className="rounded-xl bg-[#F3FAF6] border border-[#CBE7D6] px-3.5 py-2.5 flex items-start gap-2">
            <Lightbulb className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-[13px] font-semibold text-[#14532D] leading-snug">
              <span className="uppercase tracking-wider text-[10px] font-bold text-[#15803D] mr-1.5">
                Rule of Thumb:
              </span>
              {concept.ruleOfThumb}
            </p>
          </div>

          {/* Summary (no inline file paths) */}
          <p className="text-sm text-[#2D443B] leading-relaxed">{concept.summary}</p>

          {/* Grounded Architecture Breakdown */}
          <dl className="space-y-2.5 pt-2 border-t border-[#EFEAD8] text-[13px] leading-relaxed">
            <div>
              <dt className="inline font-semibold text-[#172B24]">In Taxonomy Explorer: </dt>
              <dd className="inline text-[#3B5248]">{concept.inApp}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#7C4A03]">Tradeoff: </dt>
              <dd className="inline text-[#4B5563]">{concept.tradeoff}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#9F1239]">Next-Level Gap: </dt>
              <dd className="inline text-[#3B5248]">{concept.nextLevelGap}</dd>
            </div>
          </dl>
        </div>

        {/* Inspect Footer: Quiet monospace strip listing exact repo files */}
        <footer
          data-testid={`inspect-footer-${concept.id}`}
          className="px-5 py-2.5 bg-[#FAF7EE] border-t border-[#ECE5D3] flex items-center gap-2 text-[11px] font-mono text-[#526B60] overflow-x-auto"
        >
          <FileCode2 className="w-3.5 h-3.5 text-[#758C82] shrink-0" aria-hidden="true" />
          <span className="uppercase tracking-wider font-sans text-[10px] font-semibold text-[#6B8076] shrink-0">
            Inspect
          </span>
          <span className="whitespace-nowrap">{concept.inspectFiles.join('  ·  ')}</span>
        </footer>
      </article>
    );
  };

  return (
    <main className="flex-1 py-6 sm:py-9" data-testid="engineering-mastery-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Executive Page Header + Persisted Progress Tracker */}
        <section className="rounded-3xl bg-white border border-[#E6DFC8] p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Dev-Only Studio View · Stripped to 0 bytes in production builds</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] tracking-tight">
                Engineering Mastery
              </h1>
              <p className="text-sm text-[#4B6359] leading-relaxed">
                Production engineering judgment grounded strictly in Taxonomy Explorer&apos;s real
                files, architecture tradeoffs, and honest hardening gaps across 8 disciplines.
              </p>
            </div>

            {/* Persisted Progress Tracker */}
            <div
              data-testid="mastery-progress-tracker"
              className="rounded-2xl bg-[#FAF7EE] border border-[#E6DFC8] px-4 py-3.5 sm:min-w-[300px] space-y-2"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#526B60] whitespace-nowrap">
                  Mastery Progress
                </span>
                <span className="font-display text-base font-bold text-[#172B24] tabular-nums whitespace-nowrap">
                  {progress.learnedCount} / {progress.totalCount} learned
                  <span className="ml-1.5 text-xs font-sans font-semibold text-[#15803D]">
                    ({progress.percent}%)
                  </span>
                </span>
              </div>
              <div
                className="h-2 w-full rounded-full bg-[#E8E1CC] overflow-hidden"
                role="progressbar"
                aria-valuenow={progress.learnedCount}
                aria-valuemin={0}
                aria-valuemax={progress.totalCount}
                aria-label="Engineering concepts learned"
              >
                <div
                  className="h-full rounded-full bg-[#15803D] transition-[width] duration-300"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#5E766C]">
                <span>Saved in localStorage</span>
                {progress.learnedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="inline-flex items-center gap-1 text-[#7C4A03] hover:text-[#172B24] font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3 Primary Sub-Tabs */}
          <div
            role="tablist"
            aria-label="Engineering Mastery sections"
            className="mt-5 pt-4 border-t border-[#EFEAD8] flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'disciplines'}
              data-testid="tab-disciplines"
              onClick={() => setActiveTab('disciplines')}
              className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                activeTab === 'disciplines'
                  ? 'bg-[#15803D] text-white shadow-2xs'
                  : 'bg-[#FAF6EA] text-[#2D443B] hover:bg-[#F1EAD4]'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Core Disciplines</span>
              <span
                className={`text-xs tabular-nums ${
                  activeTab === 'disciplines' ? 'text-emerald-100' : 'text-[#5E766C]'
                }`}
              >
                ({MASTERY_CONCEPTS.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'code'}
              data-testid="tab-code"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                activeTab === 'code'
                  ? 'bg-[#15803D] text-white shadow-2xs'
                  : 'bg-[#FAF6EA] text-[#2D443B] hover:bg-[#F1EAD4]'
              }`}
            >
              <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Production Code</span>
              <span
                className={`text-xs tabular-nums ${
                  activeTab === 'code' ? 'text-emerald-100' : 'text-[#5E766C]'
                }`}
              >
                ({PRODUCTION_CODE_PATTERNS.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quiz'}
              data-testid="tab-quiz"
              onClick={() => setActiveTab('quiz')}
              className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                activeTab === 'quiz'
                  ? 'bg-[#15803D] text-white shadow-2xs'
                  : 'bg-[#FAF6EA] text-[#2D443B] hover:bg-[#F1EAD4]'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mastery Quiz</span>
              <span
                className={`text-xs tabular-nums ${
                  activeTab === 'quiz' ? 'text-emerald-100' : 'text-[#5E766C]'
                }`}
              >
                ({MASTERY_QUIZ_QUESTIONS.length})
              </span>
            </button>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SUB-TAB 1: CORE DISCIPLINES (32 CONCEPTS)                         */}
        {/* ================================================================= */}
        {activeTab === 'disciplines' && (
          <section aria-label="Core engineering disciplines" className="space-y-5">
            {/* Search Box + Compact Single-Row Discipline Filter Bar */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#5E766C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="mastery-search-input"
                    placeholder="Filter by topic, tradeoff, gap, or exact filename (e.g. TreeCanvas.tsx, vercel.json, CSP)…"
                    aria-label="Search engineering mastery concepts and files"
                    className="w-full h-11 pl-10 pr-10 rounded-2xl bg-white border border-[#DFD7BF] text-sm text-[#172B24] placeholder:text-[#758C82] focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#5E766C] hover:bg-[#FAF6EA] hover:text-[#172B24] cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {(searchQuery.trim() || activeDiscipline !== 'all') && (
                  <p className="text-xs font-semibold text-[#526B60] tabular-nums shrink-0">
                    Showing {filteredConcepts.length} of {MASTERY_CONCEPTS.length} concepts
                  </p>
                )}
              </div>

              {/* Compact Single-Row Discipline Filter Bar with counts */}
              <div
                data-testid="discipline-filter-bar"
                role="group"
                aria-label="Filter by discipline"
                className="flex items-center flex-nowrap gap-1.5 overflow-x-auto pb-1"
              >
                <button
                  type="button"
                  aria-pressed={activeDiscipline === 'all'}
                  data-testid="filter-discipline-all"
                  onClick={() => setActiveDiscipline('all')}
                  className={`px-3 h-9 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                    activeDiscipline === 'all'
                      ? 'bg-[#172B24] text-white'
                      : 'bg-white border border-[#E5DEC9] text-[#3B5248] hover:bg-[#FAF6EA]'
                  }`}
                >
                  All ({MASTERY_CONCEPTS.length})
                </button>

                {DISCIPLINES.map((discipline) => {
                  const isActive = activeDiscipline === discipline.id;
                  const count = progress.byDiscipline[discipline.id]?.total ?? 4;
                  return (
                    <button
                      key={discipline.id}
                      type="button"
                      aria-pressed={isActive}
                      data-testid={`filter-discipline-${discipline.id}`}
                      onClick={() => setActiveDiscipline(discipline.id)}
                      className={`px-3 h-9 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                        isActive
                          ? 'bg-[#15803D] text-white'
                          : 'bg-white border border-[#E5DEC9] text-[#3B5248] hover:bg-[#FAF6EA]'
                      }`}
                    >
                      {discipline.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Concept Cards — Grouped by Discipline when viewing All */}
            {filteredConcepts.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#E6DFC8] p-10 text-center space-y-3">
                <p className="font-display text-xl font-bold text-[#172B24]">
                  No concepts match &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-sm text-[#4B6359]">
                  Try searching a file name like <code className="px-1.5 py-0.5 rounded bg-[#FAF6EA]">vercel.json</code>,{' '}
                  <code className="px-1.5 py-0.5 rounded bg-[#FAF6EA]">TreeCanvas.tsx</code>, or a topic like{' '}
                  <code className="px-1.5 py-0.5 rounded bg-[#FAF6EA]">COPPA</code>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveDiscipline('all');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : activeDiscipline === 'all' ? (
              <div className="space-y-8">
                {groupedSections.map((section) => (
                  <div
                    key={section.discipline.id}
                    data-testid={`discipline-section-${section.discipline.id}`}
                    className="space-y-3.5"
                  >
                    <header className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#E6DFC8]">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#172B24]">
                          {section.discipline.label}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#526B60] mt-0.5">
                          {section.discipline.tagline}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#15803D] tabular-nums shrink-0">
                        {section.learnedCount} / {section.totalCount} learned
                      </span>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {section.concepts.map(renderConceptCard)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {disciplineMap.get(activeDiscipline) && (
                  <header className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#E6DFC8]">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172B24]">
                        {disciplineMap.get(activeDiscipline)!.label}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#526B60] mt-0.5">
                        {disciplineMap.get(activeDiscipline)!.tagline}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#15803D] tabular-nums shrink-0">
                      {progress.byDiscipline[activeDiscipline]?.learned ?? 0} /{' '}
                      {progress.byDiscipline[activeDiscipline]?.total ?? 4} learned
                    </span>
                  </header>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredConcepts.map(renderConceptCard)}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================================================================= */}
        {/* SUB-TAB 2: PRODUCTION CODE (4 PATTERNS)                           */}
        {/* ================================================================= */}
        {activeTab === 'code' && (
          <section aria-label="Production code patterns" className="space-y-5">
            <div className="grid grid-cols-1 gap-5">
              {PRODUCTION_CODE_PATTERNS.map((pattern, index) => (
                <article
                  key={pattern.id}
                  data-testid={`code-pattern-${pattern.id}`}
                  className="rounded-3xl bg-white border border-[#E6DFC8] overflow-hidden shadow-2xs"
                >
                  <div className="p-5 sm:p-6 border-b border-[#EFEAD8] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">
                        Pattern 0{index + 1} · {pattern.category}
                      </p>
                      <h2 className="font-display text-xl font-bold text-[#172B24]">
                        {pattern.title}
                      </h2>
                      <p className="text-sm text-[#4B6359]">
                        <strong className="font-semibold text-[#172B24]">Protects:</strong>{' '}
                        {pattern.protects}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF6EA] border border-[#E6DFC8] font-mono text-xs text-[#3B5248] shrink-0">
                      <FileCode2 className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                      <span>{pattern.filePath}</span>
                      <span className="text-[#8FA199]">({pattern.lineHint})</span>
                    </div>
                  </div>

                  {/* Code Snippet */}
                  <div className="bg-[#15221D] text-[#ECFDF5] px-5 py-4 overflow-x-auto">
                    <pre className="text-xs sm:text-[13px] font-mono leading-relaxed">
                      <code>{pattern.code}</code>
                    </pre>
                  </div>

                  {/* Engineering Annotations */}
                  <div className="p-5 sm:p-6 bg-[#FCFBF6] grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pattern.annotations.map((ann) => (
                      <div
                        key={ann.label}
                        className="rounded-2xl bg-white border border-[#E8E2CF] p-4 space-y-1"
                      >
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                          {ann.label}
                        </h3>
                        <p className="text-sm text-[#3B5248] leading-relaxed">{ann.detail}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* SUB-TAB 3: MASTERY QUIZ (12 SCENARIOS)                            */}
        {/* ================================================================= */}
        {activeTab === 'quiz' && (
          <section aria-label="Engineering mastery quiz" className="space-y-5">
            {/* Live Score Bar + Reset Quiz */}
            <div
              data-testid="quiz-score-bar"
              className="rounded-2xl bg-white border border-[#E6DFC8] px-5 py-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526B60]">
                    Live Score
                  </p>
                  <p className="font-display text-2xl font-bold text-[#172B24] tabular-nums">
                    {quizScore.correctCount} / {quizScore.totalCount}
                    <span className="ml-2 text-sm font-sans font-medium text-[#526B60]">
                      ({quizScore.answeredCount} answered)
                    </span>
                  </p>
                </div>
                {quizScore.answeredCount === quizScore.totalCount && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] text-xs font-semibold text-[#14532D]">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span>
                      Completed · {quizScore.percent}% accuracy
                    </span>
                  </span>
                )}
              </div>

              <button
                type="button"
                data-testid="reset-quiz-btn"
                onClick={handleResetQuiz}
                disabled={quizScore.answeredCount === 0}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl border border-[#DFD7BF] bg-[#FAF6EA] text-[#172B24] text-sm font-semibold hover:bg-[#F1EAD4] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Quiz</span>
              </button>
            </div>

            {/* 12 Scenario Cards */}
            <div className="space-y-4">
              {MASTERY_QUIZ_QUESTIONS.map((question, qIndex) => {
                const selectedIdx = selectedAnswers[question.id];
                const isAnswered = typeof selectedIdx === 'number';
                const isCorrect = isAnswered && selectedIdx === question.correctIndex;
                const discipline = disciplineMap.get(question.disciplineId);

                return (
                  <article
                    key={question.id}
                    data-testid={`quiz-question-${question.id}`}
                    className="rounded-2xl bg-white border border-[#E6DFC8] p-5 sm:p-6 space-y-4"
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D] flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Scenario {qIndex + 1} of {MASTERY_QUIZ_QUESTIONS.length} ·{' '}
                          {discipline?.label}
                        </span>
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#172B24] leading-snug">
                        {question.scenario}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {question.options.map((option, optIdx) => {
                        const isPicked = selectedIdx === optIdx;
                        const isRightOption = optIdx === question.correctIndex;

                        let optionClasses =
                          'bg-[#FCFBF6] border-[#E5DEC9] text-[#172B24] hover:bg-[#F5F0DF] hover:border-[#CFC5A8]';
                        if (isAnswered) {
                          if (isRightOption) {
                            optionClasses =
                              'bg-[#ECFDF3] border-[#4ADE80] text-[#14532D] font-semibold';
                          } else if (isPicked && !isRightOption) {
                            optionClasses =
                              'bg-rose-50 border-rose-300 text-rose-950 font-medium';
                          } else {
                            optionClasses = 'bg-[#FCFBF6] border-[#EFEAD8] text-[#6B8076]';
                          }
                        }

                        return (
                          <button
                            key={option}
                            type="button"
                            data-testid={`quiz-opt-${question.id}-${optIdx}`}
                            aria-pressed={isPicked}
                            onClick={() => handleSelectQuizOption(question.id, optIdx)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-sm leading-snug transition-colors flex items-start justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${optionClasses}`}
                          >
                            <span>
                              <span className="font-mono text-xs font-bold mr-2 opacity-70">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {option}
                            </span>
                            {isAnswered && isRightOption && (
                              <CheckCircle2
                                className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                            {isAnswered && isPicked && !isRightOption && (
                              <XCircle
                                className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        data-testid={`quiz-why-${question.id}`}
                        role="status"
                        className={`rounded-xl px-4 py-3 text-sm leading-relaxed border ${
                          isCorrect
                            ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
                            : 'bg-amber-50 border-amber-200 text-amber-950'
                        }`}
                      >
                        <strong className="font-bold">Why:</strong> {question.why}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
