import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: simulator } = await runnerImport('./src/utils/dehazeSimulator.ts');
const { module: { DEMO_OBSERVATIONS } } = await runnerImport('./src/data/demoObservations.ts');
const { module: { AccessibleObservationList } } = await runnerImport('./src/components/AccessibleObservationList.tsx');
const { module: { ComparisonSlider } } = await runnerImport('./src/components/ComparisonSlider.tsx');
const { module: { MethodologyPanel } } = await runnerImport('./src/components/MethodologyPanel.tsx');
const { module: { PhotoUploadModal } } = await runnerImport('./src/components/PhotoUploadModal.tsx');

test('all fixtures are simulated and derive visibility from attenuation', () => {
  assert.deepEqual(DEMO_OBSERVATIONS.map(o => o.visibilityEstimateKm), [3, 7.9, 2.4, 4.2, 5.4]);
  for (const obs of DEMO_OBSERVATIONS) {
    assert.equal(obs.status, 'simulated');
    assert.match(obs.sensorSource, /simulated/i);
    assert.equal(obs.visibilityEstimateKm, simulator.calculateVisibilityDistanceKm(obs.opticalAttenuation));
  }
});

test('injected clock and random source determine every generated field', () => {
  const quality = simulator.validateHorizonPhoto(130, 75, 0.5);
  assert.equal(quality.overallValid, true);
  const create = () => simulator.createSimulatedObservation('Demo', quality, {
    now: () => 7_200_000, random: () => 0.5,
  });
  const obs = create();
  assert.deepEqual(obs, create());
  assert.equal(obs.id, 'obs-7200000');
  assert.equal(obs.timestamp, '1970-01-01 02:00:00 UTC');
  assert.equal(obs.hour, 2);
  assert.deepEqual(obs.coordinates, { lat: 37.77, lng: -122.42, x: 50, y: 50 });
  assert.equal(obs.humidityPercent, 58);
  assert.equal(obs.sunAngleDegrees, 40);
  assert.equal(obs.status, 'simulated');
  assert.equal(obs.sensorSource, 'Simulated submission');
  assert.equal(obs.simulatedPM25, null);
  assert.equal(obs.visibilityEstimateKm, simulator.calculateVisibilityDistanceKm(obs.opticalAttenuation));
  const other = simulator.createSimulatedObservation('Demo', quality, { now: () => 0, random: () => 0 });
  assert.equal(other.hour, 0);
  assert.equal(other.coordinates.x, 20);
  assert.equal(other.humidityPercent, 40);
});

test('both views label PM2.5 examples and the BAM-1020 collocation as simulated', () => {
  const list = renderToStaticMarkup(createElement(AccessibleObservationList, { observations: DEMO_OBSERVATIONS }));
  assert.match(list, /Simulated PM2\.5/);
  const sensors = DEMO_OBSERVATIONS.filter(o => o.simulatedPM25 !== null);
  assert.deepEqual(sensors.map(o => o.simulatedPM25), [14.2, 22.8]);
  for (const observation of sensors) {
    const detail = renderToStaticMarkup(createElement(ComparisonSlider, { observation, sliderPosition: 50 }));
    assert.match(detail, /Simulated PM2\.5/);
    for (const html of [list, detail]) {
      assert.ok(html.includes(`${observation.simulatedPM25} µg/m³`));
      assert.ok(html.includes(observation.sensorSource));
    }
  }
  assert.match(sensors[0].methodologyNotes, /Simulated BAM-1020 collocation/);
  assert.match(renderToStaticMarkup(createElement(MethodologyPanel)), /BAM-1020 collocation are simulated/);
});

test('submission form describes local simulation, not photo upload', () => {
  const form = renderToStaticMarkup(createElement(PhotoUploadModal, { isOpen: true }));
  assert.match(form, /Simulated Horizon Submission/);
  assert.match(form, /No photo or location is uploaded/);
  assert.match(form, /Add simulated observation/);
});
