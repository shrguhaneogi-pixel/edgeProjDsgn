import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: tree } = await runnerImport('./src/utils/treeKeyboard.ts');
const { module: { demoASTNodes } } = await runnerImport('./src/data/demoDistrictData.ts');
const { module: { ARIATreeFallback } } = await runnerImport('./src/components/ARIATreeFallback.tsx');
const { module: { ASTNodeInspector } } = await runnerImport('./src/components/ASTNodeInspector.tsx');
const { module: { initialCategoryWeights } } = await runnerImport('./src/state/appReducer.ts');

test('tree keyboard helper moves through the visible AST order', () => {
  const ids = tree.flattenVisibleTreeIds(demoASTNodes, 'node-root');
  assert.deepEqual(ids, [
    'node-root',
    'node-op-weighted-sum',
    'node-cat-safety',
    'proj-safety-1',
    'node-cat-sust',
    'proj-sust-2',
    'node-cat-health',
    'proj-health-4',
    'node-cat-infra',
    'proj-infra-3',
    'node-cat-edu',
    'proj-edu-5',
    'node-budget-cutoff',
  ]);
  const parents = tree.parentMap(demoASTNodes);
  const children = Object.fromEntries(Object.values(demoASTNodes).map((node) => [node.id, node.childrenIds ?? []]));
  assert.equal(tree.nextTreeFocusId(ids, 'node-root', 'ArrowDown', parents, children), 'node-op-weighted-sum');
  assert.equal(tree.nextTreeFocusId(ids, 'node-budget-cutoff', 'ArrowDown', parents, children), 'node-budget-cutoff');
  assert.equal(tree.nextTreeFocusId(ids, 'node-cat-edu', 'ArrowDown', parents, children), 'proj-edu-5');
  assert.equal(tree.nextTreeFocusId(ids, 'node-cat-safety', 'ArrowUp', parents, children), 'node-op-weighted-sum');
  assert.equal(tree.nextTreeFocusId(ids, 'node-root', 'Home', parents, children), 'node-root');
  assert.equal(tree.nextTreeFocusId(ids, 'node-root', 'End', parents, children), 'node-budget-cutoff');
  assert.equal(tree.nextTreeFocusId(ids, 'node-op-weighted-sum', 'ArrowRight', parents, children), 'node-cat-safety');
  assert.equal(tree.nextTreeFocusId(ids, 'node-cat-safety', 'ArrowLeft', parents, children), 'node-op-weighted-sum');
});

test('accessible tree items are keyboard reachable and weight sliders are labelled', () => {
  const html = renderToStaticMarkup(createElement(ARIATreeFallback, {
    nodes: demoASTNodes,
    selectedNodeId: 'node-root',
    onSelectNode() {},
  }));
  assert.match(html, /role="tree"/);
  assert.match(html, /tabindex="0"/);
  assert.match(html, /ArrowUp/);
  const inspector = renderToStaticMarkup(createElement(ASTNodeInspector, {
    selectedNode: demoASTNodes['node-root'],
    categoryWeights: initialCategoryWeights,
    onWeightChange() {},
    onResetWeights() {},
    includePersonalInSimulation: false,
    canBlendPersonal: false,
    onTogglePersonal() {},
  }));
  for (const category of Object.keys(initialCategoryWeights)) {
    assert.match(inspector, new RegExp(`for="weight-${category}"`));
    assert.match(inspector, new RegExp(`id="weight-${category}"`));
  }
});
