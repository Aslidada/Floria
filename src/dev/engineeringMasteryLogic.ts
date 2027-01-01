import type {
  DisciplineId,
  DisciplineMeta,
  MasteryConcept,
  MasteryQuizQuestion,
} from './engineeringMasteryData';

export const MASTERY_STORAGE_KEY = 'taxonomy-explorer-eng-mastery-v1';

export type DisciplineFilter = 'all' | DisciplineId;

export interface GroupedDisciplineSection {
  discipline: DisciplineMeta;
  concepts: MasteryConcept[];
  learnedCount: number;
  totalCount: number;
}

export interface MasteryProgressSummary {
  learnedCount: number;
  totalCount: number;
  percent: number;
  byDiscipline: Record<DisciplineId, { learned: number; total: number }>;
}

export interface QuizScoreSummary {
  answeredCount: number;
  correctCount: number;
  totalCount: number;
  percent: number;
}

export function loadMasteryLearnedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((item): item is string => typeof item === 'string')));
  } catch {
    return [];
  }
}

export function saveMasteryLearnedIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Gracefully ignore storage quota or private-mode restrictions
  }
}

export function toggleLearnedConcept(currentIds: string[], conceptId: string): string[] {
  if (!conceptId) return currentIds;
  if (currentIds.includes(conceptId)) {
    return currentIds.filter((id) => id !== conceptId);
  }
  return [...currentIds, conceptId];
}

export function filterMasteryConcepts(
  concepts: MasteryConcept[],
  activeDiscipline: DisciplineFilter,
  searchQuery: string,
  disciplineLookup?: Map<DisciplineId, DisciplineMeta>,
): MasteryConcept[] {
  const trimmed = searchQuery.trim().toLowerCase();

  return concepts.filter((concept) => {
    if (activeDiscipline !== 'all' && concept.disciplineId !== activeDiscipline) {
      return false;
    }
    if (!trimmed) return true;

    const disciplineLabel = disciplineLookup?.get(concept.disciplineId)?.label ?? '';
    const searchable = [
      concept.title,
      concept.level,
      disciplineLabel,
      concept.ruleOfThumb,
      concept.summary,
      concept.inApp,
      concept.tradeoff,
      concept.nextLevelGap,
      ...concept.inspectFiles,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(trimmed);
  });
}

export function groupConceptsByDiscipline(
  visibleConcepts: MasteryConcept[],
  allConcepts: MasteryConcept[],
  disciplines: DisciplineMeta[],
  learnedIds: Iterable<string>,
): GroupedDisciplineSection[] {
  const learnedSet = new Set(learnedIds);
  const sections: GroupedDisciplineSection[] = [];

  for (const discipline of disciplines) {
    const matching = visibleConcepts.filter((c) => c.disciplineId === discipline.id);
    if (matching.length === 0) continue;

    const allInDiscipline = allConcepts.filter((c) => c.disciplineId === discipline.id);
    const learnedCount = allInDiscipline.filter((c) => learnedSet.has(c.id)).length;

    sections.push({
      discipline,
      concepts: matching,
      learnedCount,
      totalCount: allInDiscipline.length,
    });
  }

  return sections;
}

export function computeMasteryProgress(
  learnedIds: Iterable<string>,
  concepts: MasteryConcept[],
  disciplines: DisciplineMeta[],
): MasteryProgressSummary {
  const validIds = new Set(concepts.map((c) => c.id));
  const learnedSet = new Set<string>();
  for (const id of learnedIds) {
    if (validIds.has(id)) learnedSet.add(id);
  }

  const byDiscipline = {} as Record<DisciplineId, { learned: number; total: number }>;
  for (const d of disciplines) {
    const group = concepts.filter((c) => c.disciplineId === d.id);
    byDiscipline[d.id] = {
      learned: group.filter((c) => learnedSet.has(c.id)).length,
      total: group.length,
    };
  }

  const totalCount = concepts.length;
  const learnedCount = learnedSet.size;
  const percent = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

  return {
    learnedCount,
    totalCount,
    percent,
    byDiscipline,
  };
}

export function computeQuizScore(
  selectedAnswers: Record<string, number>,
  questions: MasteryQuizQuestion[],
): QuizScoreSummary {
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    const pick = selectedAnswers[q.id];
    if (typeof pick === 'number') {
      answeredCount += 1;
      if (pick === q.correctIndex) {
        correctCount += 1;
      }
    }
  }

  const totalCount = questions.length;
  const percent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    answeredCount,
    correctCount,
    totalCount,
    percent,
  };
}
