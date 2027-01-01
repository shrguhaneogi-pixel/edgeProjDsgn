export type DataBadgeKind = 'Personal' | 'Seeded Demo' | 'Simulated' | 'Funded' | 'Unfunded' | 'Over Cap';

const KIND_CLASS: Record<DataBadgeKind, string> = {
  Personal: 'bb-badge-personal',
  'Seeded Demo': 'bb-badge-seeded',
  Simulated: 'bb-badge-simulated',
  Funded: 'bb-badge-funded',
  Unfunded: 'bb-badge-unfunded',
  'Over Cap': 'bb-badge-over-cap',
};

export function DataBadge({ kind }: { kind: DataBadgeKind }) {
  return <span className={`bb-badge ${KIND_CLASS[kind]}`}>{kind}</span>;
}
