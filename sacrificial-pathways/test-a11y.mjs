import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: canvasSupport } = await runnerImport('./src/utils/canvasSupport.ts');
const { module: { RouteSelector } } = await runnerImport('./src/components/RouteSelector.tsx');
const { module: { AccessibleElevationTable } } = await runnerImport('./src/components/AccessibleElevationTable.tsx');
const { module: { createInitialState } } = await runnerImport('./src/state/appReducer.ts');

test('canvas helper treats a missing 2D context as unavailable', () => {
  assert.equal(canvasSupport.hasCanvas2dContext(null), false);
  assert.equal(canvasSupport.hasCanvas2dContext({ getContext: () => null }), false);
  assert.equal(canvasSupport.hasCanvas2dContext({ getContext: () => ({}) }), true);
});

test('hydraulic sliders are labelled and fallback table lists sector data', () => {
  const state = createInitialState();
  const controls = renderToStaticMarkup(createElement(RouteSelector, {
    state,
    dispatch() {},
  }));
  assert.match(controls, /for="discharge-range"/);
  assert.match(controls, /id="discharge-range"/);
  assert.match(controls, /for="water-offset-range"/);
  assert.match(controls, /id="water-offset-range"/);
  const table = renderToStaticMarkup(createElement(AccessibleElevationTable, {
    sectorRisks: state.sectorRisks,
    gateStatus: state.gateStatus,
    dischargeM3PerSec: state.dischargeM3PerSec,
  }));
  assert.match(table, /Accessible Sector Elevation/);
  assert.ok(state.sectorRisks.length > 0);
  assert.match(table, new RegExp(state.sectorRisks[0].sectorName));
});
