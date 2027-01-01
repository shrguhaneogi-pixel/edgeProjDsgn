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
    const liveVotes = ranking?.votes ?? project.votes;
    const voteCopy =
      ranking?.provenance === 'simulated' && liveVotes !== project.votes
        ? `Blended votes ${liveVotes} (seeded catalog votes ${project.votes})`
        : `Seeded votes ${project.votes}`;
    nodes[project.id] = {
      id: project.id,
      label: project.title,
      type: 'PROJECT_LEAF',
      weight: options.categoryWeights[project.category] ?? initialCategoryWeights[project.category],
      score: ranking?.simulatedScore ?? 0,
      description: `${project.title} leaf. ${voteCopy}. Cost $${project.costUsd}. ${options.provenanceLabel}`,
      childrenIds: [],
    };
  }

  for (const category of CATEGORY_ORDER) {
    const project = projectList.find((item) => item.category === category);
    const ranking = project ? rankingById[project.id] : undefined;
    const categoryWeight = options.categoryWeights[category] ?? initialCategoryWeights[category];
    const categoryScore = ranking?.simulatedScore ?? 0;
    const contribution = Number((categoryScore * categoryWeight).toFixed(3));
    nodes[CATEGORY_NODE_IDS[category]] = {
      id: CATEGORY_NODE_IDS[category],
      label: category.charAt(0) + category.slice(1).toLowerCase(),
      type: 'CATEGORY',
      weight: categoryWeight,
      score: categoryScore,
      description: `${category} category score ${categoryScore} under weight ${categoryWeight.toFixed(2)}. Weighted contribution is score × weight = ${contribution.toFixed(3)}.`,
      childrenIds: project ? [project.id] : [],
    };
  }

  const districtScore = Number(
    options.rankings
      .reduce((sum, row) => sum + row.simulatedScore * (options.categoryWeights[row.category] ?? 0), 0)
      .toFixed(2)
  );
  const cutoffRatio = options.budget.cumulativeSpendUsd / DISTRICT_BUDGET_CAP_USD;

  nodes['node-budget-cutoff'] = {
    id: 'node-budget-cutoff',
    label: 'Budget Cutoff',
    type: 'BUDGET_CUTOFF',
    weight: 1,
    score: cutoffRatio,
    description: `Budget cutoff output ${Number(cutoffRatio.toFixed(2))} is allocated spend $${options.budget.cumulativeSpendUsd} divided by the $${DISTRICT_BUDGET_CAP_USD} cap. Remaining $${options.budget.remainingUsd}. Shortfall versus all proposals: $${options.budget.shortfallUsd}. This sibling node does not enter the root score of ${districtScore}.`,
    childrenIds: [],
  };

  nodes['node-op-weighted-sum'] = {
    id: 'node-op-weighted-sum',
    label: 'WEIGHTED_SUM(Categories)',
    type: 'OPERATOR',
    operator: 'WEIGHTED_SUM',
    weight: 1,
    score: districtScore,
    description: `This operator adds category contributions using the current policy weights. Output ${districtScore}.`,
    childrenIds: CATEGORY_ORDER.map((category) => CATEGORY_NODE_IDS[category]),
  };

  nodes['node-root'] = {
    id: 'node-root',
    label: 'District Recommended Priority AST',
    type: 'ROOT',
    operator: 'WEIGHTED_SUM',
    weight: 1,
    score: districtScore,
    description: `Decision root output ${districtScore} is the weighted sum of category scores: sum(project score × category weight). The budget cutoff is a sibling node and does not enter this score. ${options.provenanceLabel}`,
    childrenIds: ['node-op-weighted-sum', 'node-budget-cutoff'],
  };

  return nodes;
}
