import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: modalFocus } = await runnerImport('./src/utils/modalFocus.ts');
const { module: { PhotoUploadModal } } = await runnerImport('./src/components/PhotoUploadModal.tsx');
const { module: { ComparisonSlider } } = await runnerImport('./src/components/ComparisonSlider.tsx');
const { module: { ObservationMap } } = await runnerImport('./src/components/ObservationMap.tsx');
const { module: { DEMO_OBSERVATIONS } } = await runnerImport('./src/data/demoObservations.ts');

test('modal tab trap wraps from last to first and first to last', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.equal(modalFocus.nextTrappedFocus(items, items[2], false), items[0]);
  assert.equal(modalFocus.nextTrappedFocus(items, items[0], true), items[2]);
  assert.equal(modalFocus.nextTrappedFocus(items, items[0], false), items[1]);
});

test('submission modal labels every range and remains a dialog', () => {
  const html = renderToStaticMarkup(createElement(PhotoUploadModal, {
    isOpen: true,
    onClose() {},
    onSubmit() {},
  }));
  assert.match(html, /role="dialog"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(html, /for="brightness-range"/);
  assert.match(html, /id="brightness-range"/);
  assert.match(html, /for="sharpness-range"/);
  assert.match(html, /id="sharpness-range"/);
  assert.match(html, /for="horizon-range"/);
  assert.match(html, /id="horizon-range"/);
});

test('observatory range inputs keep accessible names', () => {
  const observation = DEMO_OBSERVATIONS[0];
  const slider = renderToStaticMarkup(createElement(ComparisonSlider, {
    observation,
    sliderPosition: 50,
    onSliderChange() {},
  }));
  assert.match(slider, /for="comparison-range-slider"/);
  const map = renderToStaticMarkup(createElement(ObservationMap, {
    observations: DEMO_OBSERVATIONS,
    activeObservationId: observation.id,
    onSelectObservation() {},
    currentHour: 8,
    onHourChange() {},
    showSimulatedSensors: true,
    onToggleSimulatedSensors() {},
    isPlaying: false,
    onTogglePlayback() {},
  }));
  assert.match(map, /aria-label="24 hour time scrubber"/);
});
