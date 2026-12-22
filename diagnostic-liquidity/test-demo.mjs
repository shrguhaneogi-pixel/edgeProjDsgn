import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: { createInitialState } } = await runnerImport('./src/state/appReducer.ts');
const { module: { CropPhotoSelector } } = await runnerImport('./src/components/CropPhotoSelector.tsx');
const { module: { ClaimSettlementCard } } = await runnerImport('./src/components/ClaimSettlementCard.tsx');
const { module: { AccessibleCropCaseReport } } = await runnerImport('./src/components/AccessibleCropCaseReport.tsx');

for (const [id, confidence, damage] of [
  ['sample-maize-blight', 92, 38],
  ['sample-wheat-rust', 89, 62],
  ['sample-soy-healthy', 98, 4],
]) {
  test(`${id}: computed and fixture confidence agree; seeded severity is unchanged`, () => {
    const { samples, assessment } = createInitialState(id);
    const sample = samples.find(s => s.id === id);
    assert.equal(assessment.sampleId, id);
    assert.equal(assessment.confidenceScorePercent, confidence);
    assert.equal(sample.overallConfidencePercent, assessment.confidenceScorePercent);
    assert.equal(assessment.damageSeverityPercent, damage);
    if (sample.cropType === 'SOY') {
      assert.equal(sample.symptoms[0].matched, true);
      assert.equal(assessment.eligibleSubsidyUsd, 0);
    }
  });
}

test('case selector, settlement and accessible report identify seeded damage severity', () => {
  const { samples, assessment, claimStatus } = createInitialState('sample-soy-healthy');
  const sample = samples.find(s => s.id === assessment.sampleId);
  const selector = renderToStaticMarkup(createElement(CropPhotoSelector, { samples, selectedSampleId: sample.id }));
  assert.equal(selector.split('Seeded demo data').length - 1, samples.length);
  for (const component of [ClaimSettlementCard, AccessibleCropCaseReport]) {
    const html = renderToStaticMarkup(createElement(component, { sample, assessment, claimStatus }));
    assert.match(html, /Damage severity \(D_ratio\) · Seeded demo data/);
  }
});
