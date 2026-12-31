import React from 'react';
import { DistrictProject, PairwiseComparison } from '../types';
import { UserCheck, ArrowRight, RotateCcw } from 'lucide-react';
import { outcomesFromChoices, solveBradleyTerry } from '../engine/ranking';
import { solveBudgetCutoff } from '../engine/budget';
import { DISTRICT_BUDGET_CAP_USD } from '../data/projects';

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
    ties
  );
  const rankedProjects = ranking.rows
    .map((row) => ({ row, project: projects.find((project) => project.id === row.projectId) }))
    .filter((item): item is { row: (typeof ranking.rows)[number]; project: DistrictProject } => Boolean(item.project));
  const budget = solveBudgetCutoff(rankedProjects.map((item) => ({ projectId: item.project.id, costUsd: item.project.costUsd })));
  const statusById = Object.fromEntries(budget.rows.map((row) => [row.projectId, row]));

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '2px solid #000000',
        boxShadow: '6px 6px 0px #000000',
        borderRadius: '4px',
        padding: '28px',
        maxWidth: '750px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000000', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserCheck size={24} color="#18181B" aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.35rem', fontFamily: 'Space Grotesk, sans-serif', color: '#18181B' }}>
            YOUR PERSONAL PRIORITY MATRIX
          </h2>
        </div>
        <div style={{ background: '#B2FF05', border: '2px solid #000000', padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
          {Object.keys(userChoices).length} CHOICES RECORDED
        </div>
      </div>

      <p style={{ margin: 0, color: '#52525B', fontSize: '0.9rem', lineHeight: 1.5 }}>
        Projects are ranked with a regularized Bradley-Terry model from your pairwise choices.
        Your choices stay in this browser session. Reloading or resetting clears them.
        They do not change the seeded district demo rankings unless you opt in on the district view.
        Personal ranking provenance: personal. District cutoff uses the $
        {(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M cap.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {rankedProjects.map(({ row, project }) => {
          const funding = statusById[project.id];
          return (
            <div
              key={project.id}
              style={{
                background: '#F9F8F6',
                border: '2px solid #000000',
                padding: '12px 16px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ background: '#18181B', color: '#FFFFFF', width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', fontFamily: 'JetBrains Mono, monospace' }}>
                  #{row.rank}
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: 'Space Grotesk, sans-serif', color: '#18181B' }}>
                    {project.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#71717A', fontFamily: 'JetBrains Mono, monospace' }}>
                    CATEGORY: {project.category} | COST: ${(project.costUsd / 1_000_000).toFixed(1)}M | SCORE: {row.score.toFixed(3)}
                    {row.tied ? ' | TIE' : ''}
                    {row.uncertain ? ' | UNCERTAIN' : ''}
                  </div>
                </div>
              </div>
              <div style={{ background: funding?.status === 'funded' ? '#B2FF05' : '#E4E4E7', border: '1px solid #000000', padding: '4px 8px', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                {funding?.status === 'funded' ? 'FUNDED' : 'OVER CAP'}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
        <button
          type="button"
          onClick={onRestartSurvey}
          style={{
            flex: 1,
            background: '#FFFFFF',
            color: '#18181B',
            border: '2px solid #000000',
            padding: '12px',
            fontWeight: 700,
            fontSize: '0.875rem',
            fontFamily: 'Space Grotesk, sans-serif',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          RETAKE SURVEY
        </button>

        <button
          type="button"
          onClick={onViewAST}
          style={{
            flex: 1,
            background: '#18181B',
            color: '#B2FF05',
            border: '2px solid #000000',
            padding: '12px',
            fontWeight: 700,
            fontSize: '0.875rem',
            fontFamily: 'Space Grotesk, sans-serif',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          INSPECT DISTRICT AST <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
