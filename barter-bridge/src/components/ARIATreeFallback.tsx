import React, { useMemo, useRef } from 'react';
import { ASTNode } from '../types';
import { flattenVisibleTreeIds, nextTreeFocusId, parentMap } from '../utils/treeKeyboard';

interface ARIATreeFallbackProps {
  nodes: Record<string, ASTNode>;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
}

export const ARIATreeFallback: React.FC<ARIATreeFallbackProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
}) => {
  const rootNode = nodes['node-root'];
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const visibleIds = useMemo(
    () => (rootNode ? flattenVisibleTreeIds(nodes, rootNode.id) : []),
    [nodes, rootNode]
  );
  const parents = useMemo(() => parentMap(nodes), [nodes]);
  const childrenById = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const node of Object.values(nodes)) map[node.id] = node.childrenIds ?? [];
    return map;
  }, [nodes]);
  const focusedId = selectedNodeId && visibleIds.includes(selectedNodeId) ? selectedNodeId : visibleIds[0] ?? null;

  const moveFocus = (nextId: string | null) => {
    if (!nextId) return;
    onSelectNode(nextId);
    itemRefs.current[nextId]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLLIElement>, nodeId: string) => {
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      moveFocus(nextTreeFocusId(visibleIds, nodeId, event.key, parents, childrenById));
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      onSelectNode(nodeId);
    }
  };

  const renderTreeNode = (nodeId: string, level: number = 0) => {
    const node = nodes[nodeId];
    if (!node) return null;

    const isSelected = selectedNodeId === nodeId;
    const paddingLeft = `${level * 24 + 16}px`;

    return (
      <li
        key={node.id}
        ref={(el) => {
          itemRefs.current[node.id] = el;
        }}
        role="treeitem"
        tabIndex={focusedId === node.id ? 0 : -1}
        aria-selected={isSelected}
        aria-expanded={node.childrenIds && node.childrenIds.length > 0 ? true : undefined}
        onClick={(e) => {
          e.stopPropagation();
          onSelectNode(node.id);
        }}
        onKeyDown={(e) => handleKeyDown(e, node.id)}
        style={{
          listStyle: 'none',
          padding: '10px 16px',
          paddingLeft,
          background: isSelected ? 'var(--bb-accent)' : 'var(--bb-paper)',
          color: isSelected ? '#111315' : 'var(--bb-ink)',
          border: '1px solid var(--bb-hairline)',
          marginBottom: '6px',
          borderRadius: '4px',
          cursor: 'pointer',
          fontFamily: 'var(--bb-font-mono)',
          fontSize: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <strong>[{node.type}]</strong> {node.label}
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#71717A' }}>SCORE: {node.score}</span>
          </div>
        </div>

        {node.childrenIds && node.childrenIds.length > 0 && (
          <ul role="group" style={{ padding: 0, marginTop: '8px', marginBottom: 0 }}>
            {node.childrenIds.map((childId) => renderTreeNode(childId, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div
      style={{
        background: 'var(--bb-paper)',
        border: '1px solid var(--bb-hairline)',
        borderRadius: '8px',
        padding: '24px',
        maxWidth: '900px',
        margin: '0 auto',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      <div style={{ borderBottom: '2px solid #000000', paddingBottom: '12px', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontFamily: 'Space Grotesk, sans-serif', color: '#18181B' }}>
          ACCESSIBLE AST DECISION TREEVIEW
        </h2>
        <p style={{ color: '#71717A', fontSize: '0.875rem', marginTop: '4px' }}>
          Full screen-reader compatible nested list hierarchy (`role="tree"`). Use `ArrowUp` / `ArrowDown` to navigate.
        </p>
      </div>

      <ul
        role="tree"
        aria-label="District Abstract Syntax Tree Hierarchy"
        style={{ padding: 0, margin: 0 }}
      >
        {rootNode && renderTreeNode(rootNode.id, 0)}
      </ul>
    </div>
  );
};
