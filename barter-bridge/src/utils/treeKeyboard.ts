export interface TreeNodeLike {
  id: string;
  childrenIds?: string[];
}

export function flattenVisibleTreeIds(
  nodes: Record<string, TreeNodeLike>,
  rootId: string
): string[] {
  const ids: string[] = [];
  const walk = (id: string) => {
    const node = nodes[id];
    if (!node) return;
    ids.push(id);
    for (const childId of node.childrenIds ?? []) walk(childId);
  };
  walk(rootId);
  return ids;
}

export function nextTreeFocusId(
  ids: string[],
  currentId: string | null,
  key: string,
  parentById: Record<string, string | undefined> = {},
  childrenById: Record<string, string[] | undefined> = {}
): string | null {
  if (ids.length === 0) return null;
  const current = currentId && ids.includes(currentId) ? currentId : ids[0];
  const index = ids.indexOf(current);

  if (key === 'ArrowDown') return ids[Math.min(ids.length - 1, index + 1)];
  if (key === 'ArrowUp') return ids[Math.max(0, index - 1)];
  if (key === 'Home') return ids[0];
  if (key === 'End') return ids[ids.length - 1];
  if (key === 'ArrowRight') {
    const children = childrenById[current] ?? [];
    return children.find((id) => ids.includes(id)) ?? current;
  }
  if (key === 'ArrowLeft') {
    return parentById[current] ?? current;
  }
  return current;
}

export function parentMap(nodes: Record<string, TreeNodeLike>): Record<string, string> {
  const parents: Record<string, string> = {};
  for (const node of Object.values(nodes)) {
    for (const childId of node.childrenIds ?? []) parents[childId] = node.id;
  }
  return parents;
}
