import { DistrictProject, PairwiseComparison } from '../types';
import { outcomesFromChoices, solveBradleyTerry } from '../engine/ranking';
import { solveBudgetCutoff } from '../engine/budget';
import { formatPersonalCategoryBreakdown, personalCategoryBreakdown } from '../engine/personalCategoryBreakdown';
import { BRADLEY_TERRY_LAMBDA, DISTRICT_BUDGET_CAP_USD } from '../data/projects';
import { Button, DataBadge, SurfacePanel } from './ui';

interface PersonalSummaryProps {
  userChoices: Record<string, string>;
  projects: DistrictProject[];
  comparisons: PairwiseComparison[];
  onRestartSurvey: () => void;
  onViewAST: () => void;
}

export const PersonalSummary: React.FC<PersonalSummaryProps> = ({
  userChoices,
  projects,
  comparisons,
  onRestartSurvey,
  onViewAST,
}) => {
  const { outcomes, ties } = outcomesFromChoices(comparisons, userChoices);
  const ranking = solveBradleyTerry(
    projects.map((project) => project.id),
    outcomes,
    ties,
    BRADLEY_TERRY_LAMBDA,
    comparisons.length
  );
  const rankedProjects = ranking.rows
    .map((row) => ({ row, project: projects.find((project) => project.id === row.projectId) }))
    .filter((item): item is { row: (typeof ranking.rows)[number]; project: DistrictProject } => Boolean(item.project));
  const budget = solveBudgetCutoff(rankedProjects.map((item) => ({ projectId: item.project.id, costUsd: item.project.costUsd })));
  const statusById = Object.fromEntries(budget.rows.map((row) => [row.projectId, row]));
  const categoryBreakdown = personalCategoryBreakdown(userChoices, comparisons, projects);

  return (
    <SurfacePanel variant="elevated" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h2 className="bb-display" style={{ margin: 0, fontSize: '1.5rem' }}>Personal priorities</h2>
        <DataBadge kind="Personal" />
      </div>
      <p style={{ margin: 0, color: 'var(--bb-secondary)' }}>
        Projects are ranked with a regularized Bradley-Terry model from your pairwise choices.
        Your choices stay in this browser session. Reloading or resetting clears them.
        They do not change the seeded district demo rankings unless you opt in on the district view.
        Personal ranking provenance: personal. Personal ranking cutoff uses the $
        {(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M cap.
      </p>
      {ranking.incomplete ? <p className="bb-tabular">Ballot incomplete: unanswered pairs keep some scores uncertain.</p> : null}
      <div>
        {rankedProjects.map(({ row, project }) => (
          <div key={project.id} className="bb-rank-row">
            <span className="bb-tabular">#{row.rank}</span>
            <div>
              <strong>{project.title}</strong>
              <div className="bb-tabular" style={{ color: 'var(--bb-secondary)', fontSize: '0.75rem' }}>
                SCORE: {Number.isFinite(row.score) ? row.score.toFixed(3) : 'unavailable'}
                {row.tied ? ' | TIE' : ''}
                {row.uncertain ? ' | UNCERTAIN' : ''}
              </div>
            </div>
            <DataBadge kind={statusById[project.id]?.status === 'funded' ? 'Funded' : 'Unfunded'} />
            <span className="bb-tabular">${(project.costUsd / 1_000_000).toFixed(1)}M</span>
          </div>
        ))}
      </div>
      <div className="bb-tabular" style={{ fontSize: '0.8rem' }}>
        Resident selections (personal): {formatPersonalCategoryBreakdown(categoryBreakdown)}
      </div>
      <div>
        <h3 style={{ marginBottom: 8 }}>Choice history</h3>
        {comparisons.map((pair) => (
          <div key={pair.id} className="bb-tabular" style={{ fontSize: '0.8rem' }}>
            {pair.id}: {userChoices[pair.id] ? projects.find((project) => project.id === userChoices[pair.id])?.title ?? userChoices[pair.id] : 'unanswered'}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={onRestartSurvey}>Retake survey</Button>
        <Button variant="primary" onClick={onViewAST}>Test your priorities in District Simulation</Button>
      </div>
    </SurfacePanel>
  );
};
