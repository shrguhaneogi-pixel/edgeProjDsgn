import { useMemo, useState } from 'react';
import { DistrictProject, ProjectCategory } from '../types';
import { Button, DataBadge, Drawer, SurfacePanel } from './ui';

const CATEGORIES: Array<ProjectCategory | 'ALL'> = ['ALL', 'SAFETY', 'SUSTAINABILITY', 'HEALTH', 'INFRASTRUCTURE', 'EDUCATION'];

interface ProjectBriefingProps {
  projects: DistrictProject[];
}

export function ProjectBriefing({ projects }: ProjectBriefingProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('ALL');
  const [openId, setOpenId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = category === 'ALL' || project.category === category;
      const matchesQuery =
        needle.length === 0 ||
        project.title.toLowerCase().includes(needle) ||
        project.impactSummary.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [projects, query, category]);

  const selected = projects.find((project) => project.id === openId) ?? null;

  return (
    <SurfacePanel variant="hairline" style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <h2 className="bb-display" style={{ margin: 0, fontSize: '1.5rem' }}>Project briefing</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--bb-secondary)' }}>Five seeded proposals compete for one district cap.</p>
        </div>
        <Button variant="ghost" onClick={() => setCollapsed((value) => !value)}>
          {collapsed ? 'Show briefing' : 'Collapse briefing'}
        </Button>
      </div>
      {!collapsed && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <label>
              Search proposals
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                style={{ display: 'block', marginTop: 4, minWidth: 180, padding: 8, border: '1px solid var(--bb-hairline)', background: 'var(--bb-canvas)', color: 'var(--bb-ink)' }}
              />
            </label>
            <label>
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as (typeof CATEGORIES)[number])}
                style={{ display: 'block', marginTop: 4, padding: 8, border: '1px solid var(--bb-hairline)', background: 'var(--bb-canvas)', color: 'var(--bb-ink)' }}
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="bb-briefing-strip">
            {visible.map((project) => (
              <article key={project.id} className="bb-panel bb-panel-hairline" style={{ padding: 12 }}>
                <DataBadge kind="Seeded Demo" />
                <h3 style={{ margin: '8px 0 4px', fontSize: '0.95rem' }}>{project.title}</h3>
                <p className="bb-tabular" style={{ margin: 0, color: 'var(--bb-secondary)', fontSize: '0.75rem' }}>
                  {project.category} · ${(project.costUsd / 1_000_000).toFixed(1)}M
                </p>
                <p style={{ margin: '8px 0', fontSize: '0.85rem' }}>
                  <span className="bb-tabular" style={{ color: 'var(--bb-secondary)' }}>Demo claim: </span>
                  {project.impactSummary}
                </p>
                <Button variant="secondary" onClick={() => setOpenId(project.id)}>Open detail</Button>
              </article>
            ))}
          </div>
        </>
      )}
      <Drawer open={Boolean(selected)} title={selected?.title ?? 'Project detail'} onClose={() => setOpenId(null)}>
        {selected ? (
          <>
            <p className="bb-tabular">{selected.category} · ${(selected.costUsd / 1_000_000).toFixed(1)}M · {selected.votes} seeded votes</p>
            <p>
              <span className="bb-tabular" style={{ color: 'var(--bb-secondary)' }}>Demo claim: </span>
              {selected.detailedDescription}
            </p>
          </>
        ) : null}
      </Drawer>
    </SurfacePanel>
  );
}
