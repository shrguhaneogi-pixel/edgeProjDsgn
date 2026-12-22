export type ObservationStatus = 'live' | 'stale' | 'simulated' | 'unavailable';

export interface HorizonObservation {
  id: string;
  title: string;
  neighborhood: string;
  timestamp: string;
  hour: number; // 0-23 for scrubber
  coordinates: {
    lat: number;
    lng: number;
    x: number; // 0-100% normalized canvas
    y: number; // 0-100% normalized canvas
  };
  opticalAttenuation: number; // 0.0–1.0, seeded or simulated from slider inputs
  visibilityEstimateKm: number;
  simulatedPM25: number | null; // Illustrative fixture only, never derived from visibility
  sensorSource: string;
  qualityScore: number;
  humidityPercent: number;
  sunAngleDegrees: number;
  cameraInfo: string;
  status: ObservationStatus;
  originalDescription: string;
  methodologyNotes: string;
}

export interface QualityCheckResult {
  exposureValid: boolean;
  sharpnessValid: boolean;
  horizonDetected: boolean;
  overallValid: boolean;
  qualityScore: number;
  message: string;
  opticalAttenuation: number;
  visibilityKm: number;
}
