import { DistrictProject, PairwiseComparison, ProjectCategory } from '../types';

export const PERSONAL_CATEGORY_ORDER: ProjectCategory[] = [
  'SAFETY',
  'SUSTAINABILITY',
  'HEALTH',
  'INFRASTRUCTURE',
  'EDUCATION',
];

export interface PersonalCategoryBreakdown {
  counts: Record<ProjectCategory, number>;
  percentages: Record<ProjectCategory, number>;
  totalSelections: number;
}

function emptyCounts(): Record<ProjectCategory, number> {
  return {
    SAFETY: 0,
    SUSTAINABILITY: 0,
    HEALTH: 0,
    INFRASTRUCTURE: 0,
    EDUCATION: 0,
  };
}

export function personalCategoryBreakdown(
  choices: Record<string, string>,
  comparisons: PairwiseComparison[],
  projects: DistrictProject[]
): PersonalCategoryBreakdown {
  const counts = emptyCounts();
  const projectById = Object.fromEntries(projects.map((project) => [project.id, project]));
  let totalSelections = 0;

  for (const comparison of comparisons) {
    const selected = choices[comparison.id];
    if (!selected || selected === 'tie') continue;
    const project = projectById[selected];
    if (!project) continue;
    if (selected !== comparison.projectA.id && selected !== comparison.projectB.id) continue;
    counts[project.category] += 1;
    totalSelections += 1;
  }

  const percentages = emptyCounts();
  for (const category of PERSONAL_CATEGORY_ORDER) {
    percentages[category] = totalSelections === 0 ? 0 : Math.round((counts[category] / totalSelections) * 100);
  }

  return { counts, percentages, totalSelections };
}

export function formatPersonalCategoryBreakdown(result: PersonalCategoryBreakdown): string {
  return PERSONAL_CATEGORY_ORDER.map(
    (category) => `${category} ${result.counts[category]} (${result.percentages[category]}%)`
  ).join(' · ');
}
