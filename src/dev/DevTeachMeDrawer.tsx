import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  TEACH_ME_CHAPTERS,
  TEACH_ME_STORAGE_KEY,
  computeTeachMeProgress,
  findChapterIdForLocation,
  isQuizChoiceCorrect,
  stepChapterIndex,
} from './teachMeCurriculum';

interface DevTeachMeDrawerProps {
  speciesCount: number;
}

function readStoredCompletedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(TEACH_ME_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function DevTeachMeDrawer({ speciesCount }: DevTeachMeDrawerProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string>(() =>
    findChapterIdForLocation(location.pathname, location.search),
  );
  const [completedIds, setCompletedIds] = useState<string[]>(() => readStoredCompletedIds());
  const [selectedChoices, setSelectedChoices] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(TEACH_ME_STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [completedIds]);

  // Escape closes drawer cleanly
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const activeIndex = useMemo(() => {
    const idx = TEACH_ME_CHAPTERS.findIndex((c) => c.id === activeChapterId);
    return idx >= 0 ? idx : 0;
  }, [activeChapterId]);

  const activeChapter = TEACH_ME_CHAPTERS[activeIndex];
  const progress = useMemo(
    () => computeTeachMeProgress(completedIds, TEACH_ME_CHAPTERS),
    [completedIds],
  );
  const isChapterComplete = completedIds.includes(activeChapter.id);
  const chosenOption = selectedChoices[activeChapter.id];
  const hasAnsweredQuiz = typeof chosenOption === 'number';
  const answeredCorrectly =
    hasAnsweredQuiz && isQuizChoiceCorrect(activeChapter, chosenOption);

  const handleOpenDrawer = () => {
    setActiveChapterId(findChapterIdForLocation(location.pathname, location.search));
    setIsOpen(true);
  };

  const toggleChapterCompleted = (chapterId: string) => {
    setCompletedIds((prev) =>
      prev.includes(chapterId) ? prev.filter((id) => id !== chapterId) : [...prev, chapterId],
    );
  };

  const markChapterCompleted = (chapterId: string) => {
    setCompletedIds((prev) => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
  };

  const handleSelectQuizChoice = (choiceIdx: number) => {
    setSelectedChoices((prev) => ({
      ...prev,
      [activeChapter.id]: choiceIdx,
    }));
    if (isQuizChoiceCorrect(activeChapter, choiceIdx)) {
      markChapterCompleted(activeChapter.id);
    }
  };

  const handleStepChapter = (delta: -1 | 1) => {
    const nextIdx = stepChapterIndex(activeIndex, delta, TEACH_ME_CHAPTERS.length);
    setActiveChapterId(TEACH_ME_CHAPTERS[nextIdx].id);
  };

  const handleJumpLive = (route: string) => {
    navigate(route);
    setIsOpen(false);
  };

  const handleResetProgress = () => {
    setCompletedIds([]);
    setSelectedChoices({});
  };

  return (
    <>
      {/* Discreet Dev-Only Launcher Button (never included in production bundles) */}
      <button
        type="button"
        data-testid="dev-teach-me-launcher"
        onClick={handleOpenDrawer}
        aria-label="Open Teach Me studio walkthrough"
        className="hidden lg:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#172B24] text-white border border-[#2E4A3F] shadow-lg hover:bg-[#1E3A2F] transition-colors text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
      >
        <GraduationCap className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
        <span>Teach Me</span>
        <span className="text-xs font-medium text-emerald-200 tabular-nums">
          {progress.completed}/{progress.total}
        </span>
      </button>

      {/* Slide-Over Studio Walkthrough Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teach-me-drawer-title"
          data-testid="dev-teach-me-drawer"
          className="fixed inset-0 z-50 bg-[#0F2933]/55 backdrop-blur-xs flex justify-end"
          onClick={() => setIsOpen(false)}
        >
          <aside
            className="w-full max-w-2xl h-full bg-[#FCFBF7] border-l border-[#DED6C1] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 bg-[#F5F1E3] border-b border-[#E2DAC4] flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#92400E]">
                  <span>AI Studio Dev Only</span>
                  <span aria-hidden="true">·</span>
                  <span>Stripped from published builds</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#15803D]" data-testid="teach-me-progress">
                    {progress.completed} of {progress.total} completed ({progress.percent}%)
                  </span>
                </div>
                <h2
                  id="teach-me-drawer-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#172B24] leading-tight"
                >
                  Teach Me: How Taxonomy Explorer Works
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {progress.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    aria-label="Reset Teach Me progress"
                    className="inline-flex items-center gap-1 px-2.5 h-10 rounded-xl bg-white border border-[#DED6C1] text-xs font-semibold text-[#4B5563] hover:text-[#172B24] hover:bg-[#F3EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Teach Me panel"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#DED6C1] text-[#172B24] hover:bg-[#F3EFE0] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Progress Bar + Chapter Selector */}
            <div className="px-6 py-3 bg-white border-b border-[#EAE4D3] space-y-2.5 shrink-0">
              <div className="h-1.5 w-full rounded-full bg-[#ECE7D8] overflow-hidden">
                <div
                  className="h-full bg-[#15803D] transition-all duration-300"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <div
                role="tablist"
                aria-label="Teach Me chapters"
                className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
              >
                {TEACH_ME_CHAPTERS.map((chapter) => {
                  const isActive = chapter.id === activeChapter.id;
                  const done = completedIds.includes(chapter.id);
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`teach-me-tab-${chapter.id}`}
                      onClick={() => setActiveChapterId(chapter.id)}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                        isActive
                          ? 'bg-[#172B24] text-white'
                          : 'bg-[#F5F2E8] text-[#374151] hover:bg-[#EBE5D4] hover:text-[#172B24]'
                      }`}
                    >
                      {done ? (
                        <Check
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-emerald-300' : 'text-[#15803D]'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className={`tabular-nums ${
                            isActive ? 'text-amber-300' : 'text-[#6B7280]'
                          }`}
                        >
                          {chapter.number}
                        </span>
                      )}
                      <span>{chapter.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Chapter Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Chapter Intro + Live Route Action */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#15803D] tabular-nums">
                      Chapter {activeChapter.number} of 0{TEACH_ME_CHAPTERS.length} ·{' '}
                      {speciesCount || 355} live species loaded
                    </p>
                    <h3
                      data-testid="teach-me-chapter-title"
                      className="font-display text-2xl font-bold text-[#172B24] text-balance"
                    >
                      {activeChapter.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    data-testid="teach-me-jump-live"
                    onClick={() => handleJumpLive(activeChapter.liveRoute)}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-1"
                  >
                    <span>{activeChapter.liveRouteLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-sm sm:text-[15px] text-[#374151] leading-relaxed">
                  {activeChapter.summary}
                </p>
              </div>

              {/* Clean Linear Flow Diagram */}
              <div className="space-y-2 pt-4 border-t border-[#E6E0CE]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#4B6359]">
                  <BookOpen className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  <span>Data & control flow</span>
                </div>
                <div className="flex flex-wrap items-center gap-y-2 gap-x-1.5 text-xs font-mono text-[#172B24]">
                  {activeChapter.flowSteps.map((step, idx) => (
                    <div key={step} className="inline-flex items-center gap-1.5">
                      <span className="px-2.5 py-1.5 rounded-lg bg-[#F5F2E8] border border-[#E2DAC4]">
                        {step}
                      </span>
                      {idx < activeChapter.flowSteps.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Core Engineering Concepts */}
              <div className="space-y-4 pt-4 border-t border-[#E6E0CE]">
                {activeChapter.concepts.map((concept) => (
                  <div key={concept.heading} className="space-y-1">
                    <h4 className="font-display text-base sm:text-lg font-bold text-[#172B24]">
                      {concept.heading}
                    </h4>
                    <p className="text-sm text-[#374151] leading-relaxed">{concept.body}</p>
                  </div>
                ))}
              </div>

              {/* Key Files Map */}
              <div className="space-y-2.5 pt-4 border-t border-[#E6E0CE]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#4B6359]">
                  <Code2 className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  <span>Where to look in the codebase</span>
                </div>
                <ul className="divide-y divide-[#EDE8D8] border border-[#E6E0CE] rounded-2xl bg-white overflow-hidden">
                  {activeChapter.keyFiles.map((file) => (
                    <li
                      key={file.path}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                    >
                      <code className="font-mono text-xs font-semibold text-[#14532D] shrink-0">
                        {file.path}
                      </code>
                      <span className="text-xs text-[#4B5563] leading-relaxed">{file.role}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Quick Check Mini-Quiz */}
              <div className="rounded-2xl bg-[#F4FAF6] border border-[#C6E4D0] p-5 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                  <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Quick check</span>
                </div>
                <p className="text-sm font-semibold text-[#172B24] leading-snug">
                  {activeChapter.quiz.question}
                </p>

                <div className="space-y-2">
                  {activeChapter.quiz.options.map((option, idx) => {
                    const isPicked = chosenOption === idx;
                    const isCorrectOption = idx === activeChapter.quiz.correctIndex;
                    let stateClasses =
                      'bg-white border-[#D6E7DC] text-[#172B24] hover:border-[#15803D]';
                    if (hasAnsweredQuiz && isPicked && isCorrectOption) {
                      stateClasses = 'bg-[#E6F7EC] border-[#15803D] text-[#14532D]';
                    } else if (hasAnsweredQuiz && isPicked && !isCorrectOption) {
                      stateClasses = 'bg-rose-50 border-rose-400 text-rose-900';
                    } else if (hasAnsweredQuiz && isCorrectOption) {
                      stateClasses = 'bg-[#F0FDF4] border-[#86EFAC] text-[#14532D]';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        data-testid={`teach-me-quiz-option-${idx}`}
                        onClick={() => handleSelectQuizChoice(idx)}
                        className={`w-full text-left px-3.5 py-2.5 min-h-[42px] rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${stateClasses}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {hasAnsweredQuiz && (
                  <p
                    data-testid="teach-me-quiz-feedback"
                    className={`text-xs sm:text-sm leading-relaxed font-medium ${
                      answeredCorrectly ? 'text-[#14532D]' : 'text-rose-800'
                    }`}
                  >
                    {answeredCorrectly ? 'Spot on — ' : 'Close — '}
                    {activeChapter.quiz.explanation}
                  </p>
                )}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="px-6 py-3.5 bg-[#F5F1E3] border-t border-[#E2DAC4] flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                data-testid="teach-me-prev"
                onClick={() => handleStepChapter(-1)}
                className="inline-flex items-center gap-1 px-3.5 min-h-[40px] rounded-xl bg-white border border-[#DED6C1] text-xs sm:text-sm font-semibold text-[#172B24] hover:bg-[#F3EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                data-testid="teach-me-toggle-complete"
                onClick={() => toggleChapterCompleted(activeChapter.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  isChapterComplete
                    ? 'bg-[#E6F7EC] text-[#14532D] border border-[#86EFAC]'
                    : 'bg-white text-[#172B24] border border-[#DED6C1] hover:bg-[#F3EFE0]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isChapterComplete ? 'Completed' : 'Mark complete'}</span>
              </button>

              <button
                type="button"
                data-testid="teach-me-next"
                onClick={() => handleStepChapter(1)}
                className="inline-flex items-center gap-1 px-3.5 min-h-[40px] rounded-xl bg-[#172B24] text-white text-xs sm:text-sm font-semibold hover:bg-[#233F35] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
