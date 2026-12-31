import { DISTRICT_BUDGET_CAP_USD, initialCategoryWeights, projects } from '../data/projects';
import { ASTNode, DistrictProject, DistrictRanking, ProjectCategory } from '../types';
import { BudgetCutoffResult } from './budget';

const CATEGORY_NODE_IDS: Record<ProjectCategory, string> = {
  SAFETY: 'node-cat-safety',
  SUSTAINABILITY: 'node-cat-sust',
  HEALTH: 'node-cat-health',
  INFRASTRUCTURE: 'node-cat-infra',
  EDUCATION: 'node-cat-edu',
};

const CATEGORY_ORDER: ProjectCategory[] = ['SAFETY', 'SUSTAINABILITY', 'HEALTH', 'INFRASTRUCTURE', 'EDUCATION'];

export function collectAstChildIds(nodes: Record<string, ASTNode>): string[] {
  return Object.values(nodes).flatMap((node) => node.childrenIds ?? []);
}

export function astGraphIsIntegral(nodes: Record<string, ASTNode>): boolean {
  return collectAstChildIds(nodes).every((id) => Boolean(nodes[id]));
}

export function evaluateAst(options: {
  projectList?: DistrictProject[];
  rankings: DistrictRanking[];
  categoryWeights: Record<string, number>;
  budget: BudgetCutoffResult;
  provenanceLabel: string;
}): Record<string, ASTNode> {
  const projectList = options.projectList ?? projects;
  const rankingById = Object.fromEntries(options.rankings.map((row) => [row.projectId, row]));
  const nodes: Record<string, ASTNode> = {};

  for (const project of projectList) {
    const ranking = rankingById[project.id];
    nodes[project.id] = {
      id: project.id,
      label: project.title,
      type: 'PROJECT_LEAF',
      weight: options.categoryWeights[project.category] ?? initialCategoryWeights[project.category],
      score: ranking?.simulatedScore ?? 0,
      description: `${project.title} leaf. Seeded votes ${project.votes}. Cost $${project.costUsd}. ${options.provenanceLabel}`,
      childrenIds: [],
    };
  }

  for (const category of CATEGORY_ORDER) {
    const project = projectList.find((item) => item.category === category);
    const ranking = project ? rankingById[project.id] : undefined;
    nodes[CATEGORY_NODE_IDS[category]] = {
      id: CATEGORY_NODE_IDS[category],
      label: `${category.charAt(0)}${category.slice(1).toLowerCase()} Category Node`,
      type: 'CATEGORY',
      weight: options.categoryWeights[category] ?? initialCategoryWeights[category],
      score: ranking?.simulatedScore ?? 0,
      description: `Evaluates the ${category.toLowerCase()} proposal under the current policy weight.`,
      childrenIds: project ? [project.id] : [],
    };
  }

  const districtScore = Number(
    options.rankings
      .reduce((sum, row) => sum + row.simulatedScore * (options.categoryWeights[row.category] ?? 0), 0)
      .toFixed(2)
  );

  nodes['node-budget-cutoff'] = {
    id: 'node-budget-cutoff',
    label: 'Budget Cutoff',
    type: 'BUDGET_CUTOFF',
    weight: 1,
    score: options.budget.cumulativeSpendUsd / DISTRICT_BUDGET_CAP_USD,
    description: `Funds highest-ranked affordable projects until the $${DISTRICT_BUDGET_CAP_USD} cap. Remaining $${options.budget.remainingUsd}. Shortfall versus all proposals: $${options.budget.shortfallUsd}.`,
    childrenIds: [],
  };

  nodes['node-op-weighted-sum'] = {
    id: 'node-op-weighted-sum',
    label: 'WEIGHTED_SUM(Categories)',
    type: 'OPERATOR',
    operator: 'WEIGHTED_SUM',
    weight: 1,
    score: districtScore,
    description: 'Aggregates category scores using the current policy weights.',
    childrenIds: CATEGORY_ORDER.map((category) => CATEGORY_NODE_IDS[category]),
  };

  nodes['node-root'] = {
    id: 'node-root',
    label: 'District Recommended Priority AST',
    type: 'ROOT',
    operator: 'WEIGHTED_SUM',
    weight: 1,
    score: districtScore,
    description: `Decision root. ${options.provenanceLabel}`,
    childrenIds: ['node-op-weighted-sum', 'node-budget-cutoff'],
  };

  return nodes;
}
