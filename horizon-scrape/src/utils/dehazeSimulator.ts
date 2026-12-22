import type { HorizonObservation, QualityCheckResult } from '../types';

/**
 * Simulates Koschmieder's Law for meteorological visibility distance:
 * V_ext = 3.912 / beta_ext
 * Where beta_ext is the optical attenuation extinction coefficient.
 */
export function calculateVisibilityDistanceKm(attenuation: number): number {
  const clamped = Math.max(0.05, Math.min(1.0, attenuation));
  // Extinction coefficient scaling: 0.1 (clean air) to 2.0 (dense smog)
  const betaExt = 0.1 + clamped * 1.8;
  const distance = 3.912 / betaExt;
  return Number(distance.toFixed(1));
}

/**
 * Checks simulated slider values for exposure, sharpness and horizon position.
 */
export function validateHorizonPhoto(
  brightness: number, // 0 - 255
  sharpness: number,  // 0 - 100
  horizonYRatio: number // 0.0 - 1.0 (expected ~0.3 - 0.7)
): QualityCheckResult {
  const exposureValid = brightness >= 45 && brightness <= 220;
  const sharpnessValid = sharpness >= 40;
  const horizonDetected = horizonYRatio >= 0.25 && horizonYRatio <= 0.75;

  const warnings: string[] = [];
  if (!exposureValid) {
    warnings.push(brightness < 45 ? 'Under-exposed (too dark for horizon segmentation)' : 'Over-exposed (sky washed out, clipping haze transmission)');
  }
  if (!sharpnessValid) {
    warnings.push('Motion blur detected. Sharp horizon boundary required for contrast calculation.');
  }
  if (!horizonDetected) {
    warnings.push('Horizon line not detected within center 50% of viewport. Ensure composition includes both land and sky.');
  }

  const overallValid = exposureValid && sharpnessValid && horizonDetected;
  const simulatedAttenuation = Number((0.2 + (1.0 - sharpness / 100) * 0.5 + (1.0 - Math.abs(0.5 - horizonYRatio) * 2) * 0.2).toFixed(2));

  return {
    exposureValid,
    sharpnessValid,
    horizonDetected,
    overallValid,
    qualityScore: Math.round((sharpness + (1 - Math.abs(0.5 - horizonYRatio)) * 50) / 1.5),
    message: overallValid ? 'Simulated inputs pass the composition checks.' : warnings.join(' | '),
    opticalAttenuation: Math.min(0.95, Math.max(0.1, simulatedAttenuation)),
    visibilityKm: calculateVisibilityDistanceKm(simulatedAttenuation)
  };
}

export function createSimulatedObservation(
  neighborhood: string,
  quality: QualityCheckResult,
  { now = Date.now, random = Math.random } = {},
): HorizonObservation {
  const timestamp = now();
  const date = new Date(timestamp);
  return {
    id: `obs-${timestamp}`,
    title: `${neighborhood} — simulated observation`,
    neighborhood,
    timestamp: date.toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
    hour: date.getUTCHours(),
    coordinates: {
      lat: 37.77 + (random() - 0.5) * 0.05,
      lng: -122.42 + (random() - 0.5) * 0.05,
      x: Math.round(20 + random() * 60),
      y: Math.round(20 + random() * 60),
    },
    opticalAttenuation: quality.opticalAttenuation,
    visibilityEstimateKm: quality.visibilityKm,
    simulatedPM25: null,
    sensorSource: 'Simulated submission',
    qualityScore: quality.qualityScore,
    humidityPercent: Math.round(40 + random() * 35),
    sunAngleDegrees: Math.round(15 + random() * 50),
    cameraInfo: 'Simulated camera',
    status: 'simulated',
    originalDescription: `Local simulation for ${neighborhood}. No photo was uploaded.`,
    methodologyNotes: 'The sliders determine attenuation. Location, humidity and sun angle are randomly generated.',
  };
}
