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

    return (
      <li
        key={node.id}
        ref={(el) => {
          itemRefs.current[node.id] = el;
        }}
        className="bb-tree-item"
        data-level={level}
        role="treeitem"
        tabIndex={focusedId === node.id ? 0 : -1}
        aria-selected={isSelected}
        aria-expanded={node.childrenIds && node.childrenIds.length > 0 ? true : undefined}
        onClick={(e) => {
          e.stopPropagation();
          onSelectNode(node.id);
        }}
        onKeyDown={(e) => handleKeyDown(e, node.id)}
        style={{ marginLeft: level === 0 ? 0 : Math.min(level, 3) * 8 }}
      >
        <div className="bb-tree-item-row">
          <div>
            <strong>[{node.type}]</strong> {node.label}
          </div>
          <div>
            <span className="bb-tree-score">SCORE: {node.score}</span>
          </div>
        </div>

        {node.childrenIds && node.childrenIds.length > 0 && (
          <ul role="group" className="bb-tree-group">
            {node.childrenIds.map((childId) => renderTreeNode(childId, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="bb-tree-panel">
      <div style={{ borderBottom: '1px solid var(--bb-hairline)', paddingBottom: '12px', marginBottom: '16px' }}>
        <h2>Accessible AST decision tree</h2>
        <p>
          Nested list hierarchy for screen readers. Use ArrowUp / ArrowDown to navigate.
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
