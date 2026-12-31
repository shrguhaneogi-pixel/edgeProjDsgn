import { DistrictProject, PairwiseComparison, ProjectCategory } from '../types';

export type DataProvenance = 'personal' | 'seeded-district' | 'simulated';

export const DISTRICT_BUDGET_CAP_USD = 5_000_000;
export const SEEDED_VOTE_SCALE = 200;
export const BRADLEY_TERRY_LAMBDA = 0.25;

export const PROJECT_PROVENANCE: DataProvenance = 'seeded-district';
export const PERSONAL_PROVENANCE: DataProvenance = 'personal';
export const SIMULATED_PROVENANCE: DataProvenance = 'simulated';

export const projects: DistrictProject[] = [
  {
    id: 'proj-safety-1',
    title: 'River Basin Flood Barrier & Drainage',
    category: 'SAFETY',
    costUsd: 2_100_000,
    impactSummary: 'Protects 12,000 homes from seasonal river flooding and storm surges.',
    detailedDescription:
      'Constructs reinforced levees, automated floodgates, and high-capacity drainage pump stations along the North River embankment.',
    votes: 185,
    provenance: PROJECT_PROVENANCE,
  },
  {
    id: 'proj-sust-2',
    title: 'Community Solar Power Microgrid',
    category: 'SUSTAINABILITY',
    costUsd: 1_800_000,
    impactSummary: 'Provides clean emergency backup power to critical district facilities.',
    detailedDescription:
      'Installs rooftop solar panels and battery energy storage across municipal buildings, reducing carbon emissions by 40%.',
    votes: 162,
    provenance: PROJECT_PROVENANCE,
  },
  {
    id: 'proj-infra-3',
    title: 'Main Street Transit & Road Resurfacing',
    category: 'INFRASTRUCTURE',
    costUsd: 1_200_000,
    impactSummary: 'Repairs critical transit corridors and builds dedicated bike lanes.',
    detailedDescription:
      'Full asphalt resurfacing, bus rapid transit lane markings, and pedestrian safety island installations along Commercial Avenue.',
    votes: 140,
    provenance: PROJECT_PROVENANCE,
  },
  {
    id: 'proj-health-4',
    title: 'Regional Emergency Medical Clinic',
    category: 'HEALTH',
    costUsd: 1_500_000,
    impactSummary: 'Expands local triage capacity and 24/7 urgent care access.',
    detailedDescription:
      'Constructs a modern 15-bed urgent care annex equipped with diagnostic imaging and emergency response ambulance bays.',
    votes: 175,
    provenance: PROJECT_PROVENANCE,
  },
  {
    id: 'proj-edu-5',
    title: 'Public Library Digital & Tech Hub',
    category: 'EDUCATION',
    costUsd: 800_000,
    impactSummary: 'Free gigabit internet, STEM lab, and workforce training center.',
    detailedDescription:
      'Upgrades the Central Library with 50 high-speed workstations, 3D printing equipment, and digital literacy classrooms.',
    votes: 110,
    provenance: PROJECT_PROVENANCE,
  },
];

export const TOTAL_PROPOSAL_COST_USD = projects.reduce((sum, project) => sum + project.costUsd, 0);
export const FUNDING_SHORTFALL_USD = TOTAL_PROPOSAL_COST_USD - DISTRICT_BUDGET_CAP_USD;

export const initialCategoryWeights: Record<ProjectCategory, number> = {
  SAFETY: 0.3,
  SUSTAINABILITY: 0.25,
  HEALTH: 0.2,
  INFRASTRUCTURE: 0.15,
  EDUCATION: 0.1,
};

export const quickComparisons: PairwiseComparison[] = [
  {
    id: 'step-1',
    stepNumber: 1,
    projectA: projects[0],
    projectB: projects[1],
    tradeoffRationale: 'Choose between immediate flood risk reduction versus long-term clean energy resilience.',
  },
  {
    id: 'step-2',
    stepNumber: 2,
    projectA: projects[2],
    projectB: projects[3],
    tradeoffRationale: 'Choose between smooth transport infrastructure versus expanded emergency health capacity.',
  },
  {
    id: 'step-3',
    stepNumber: 3,
    projectA: projects[4],
    projectB: projects[0],
    tradeoffRationale: 'Choose between youth education & tech access versus flood safety levee construction.',
  },
  {
    id: 'step-4',
    stepNumber: 4,
    projectA: projects[1],
    projectB: projects[3],
    tradeoffRationale: 'Choose between environmental energy sustainability versus community health infrastructure.',
  },
  {
    id: 'step-5',
    stepNumber: 5,
    projectA: projects[2],
    projectB: projects[4],
    tradeoffRationale: 'Choose between transit road repairs versus digital workforce literacy.',
  },
];

function pairId(a: string, b: string): string {
  return [a, b].sort().join('::');
}

export const fullComparisons: PairwiseComparison[] = (() => {
  const pairs: PairwiseComparison[] = [];
  let step = 1;
  for (let i = 0; i < projects.length; i += 1) {
    for (let j = i + 1; j < projects.length; j += 1) {
      const projectA = projects[i];
      const projectB = projects[j];
      const existing = quickComparisons.find(
        (item) => pairId(item.projectA.id, item.projectB.id) === pairId(projectA.id, projectB.id)
      );
      pairs.push({
        id: `full-${step}`,
        stepNumber: step,
        projectA,
        projectB,
        tradeoffRationale:
          existing?.tradeoffRationale ??
          `Choose between ${projectA.title} (${projectA.category.toLowerCase()}) and ${projectB.title} (${projectB.category.toLowerCase()}).`,
      });
      step += 1;
    }
  }
  return pairs;
})();

export function proposalCostTotal(list: DistrictProject[] = projects): number {
  return list.reduce((sum, project) => sum + project.costUsd, 0);
}

export function projectById(id: string): DistrictProject | undefined {
  return projects.find((project) => project.id === id);
}

export type ComparisonMode = 'quick' | 'full';

export function comparisonsForMode(mode: ComparisonMode): PairwiseComparison[] {
  return mode === 'full' ? fullComparisons : quickComparisons;
}
