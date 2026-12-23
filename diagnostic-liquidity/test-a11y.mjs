import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: { DiagnosticConfidenceCard } } = await runnerImport('./src/components/DiagnosticConfidenceCard.tsx');
const { module: { CropPhotoSelector } } = await runnerImport('./src/components/CropPhotoSelector.tsx');
const { module: { createInitialState } } = await runnerImport('./src/state/appReducer.ts');

test('toolbar and case cards keep a visible focus style', () => {
  const app = readFileSync(new URL('./src/App.tsx', import.meta.url), 'utf8');
  const cards = readFileSync(new URL('./src/components/CropPhotoSelector.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /outline:\s*'none'/);
  assert.doesNotMatch(cards, /outline:\s*'none'/);
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(html, /:focus-visible/);
});

test('confidence filter range input has a label', () => {
  const { samples, assessment } = createInitialState();
  const html = renderToStaticMarkup(createElement(DiagnosticConfidenceCard, {
    assessment,
    symptoms: samples[0].symptoms,
    confidenceFilter: 75,
    onSetConfidenceFilter() {},
  }));
  assert.match(html, /for="confidence-slider"/);
  assert.match(html, /id="confidence-slider"/);
});

test('crop case buttons remain native keyboard controls', () => {
  const { samples } = createInitialState();
  const html = renderToStaticMarkup(createElement(CropPhotoSelector, {
    samples,
    selectedSampleId: samples[0].id,
    onSelectSample() {},
  }));
  assert.match(html, /<button/);
  assert.match(html, /aria-pressed="true"/);
});
