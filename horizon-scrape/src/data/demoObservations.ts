import { HorizonObservation } from '../types';
import { calculateVisibilityDistanceKm } from '../utils/dehazeSimulator';

const fixtures: Omit<HorizonObservation, 'visibilityEstimateKm' | 'status'>[] = [
  {
    id: 'obs-bay-ridge',
    title: 'Bay Ridge Vista Point',
    neighborhood: 'South Coast Ridge',
    timestamp: '2026-10-15 08:30:00 UTC',
    hour: 8,
    coordinates: { lat: 37.7651, lng: -122.4412, x: 28, y: 35 },
    opticalAttenuation: 0.68,
    simulatedPM25: null,
    sensorSource: 'Simulated smartphone photo',
    qualityScore: 94,
    humidityPercent: 78,
    sunAngleDegrees: 22,
    cameraInfo: '24mm eq, f/1.8, 1/400s, ISO 50',
    originalDescription: 'Dense marine haze mixed with light urban inversion along the harbor rim.',
    methodologyNotes: 'Simulated coastal haze. High humidity can increase scattering without indicating particulate mass.'
  },
  {
    id: 'obs-downtown-skyline',
    title: 'Financial District Tower Panorama',
    neighborhood: 'Central Core',
    timestamp: '2026-10-15 12:15:00 UTC',
    hour: 12,
    coordinates: { lat: 37.7892, lng: -122.4014, x: 55, y: 45 },
    opticalAttenuation: 0.22,
    simulatedPM25: 14.2,
    sensorSource: 'Simulated BAM-1020 collocation',
    qualityScore: 98,
    humidityPercent: 45,
    sunAngleDegrees: 58,
    cameraInfo: '35mm fixed, f/4.0, 1/1200s, ISO 100',
    originalDescription: 'Clear midday horizon with unobstructed boundary layer and low ambient scattering.',
    methodologyNotes: 'Simulated BAM-1020 collocation. The PM2.5 value is a demo example, not a reading from a monitor.'
  },
  {
    id: 'obs-industrial-corridor',
    title: 'Port Refinery Basin',
    neighborhood: 'Industrial Basin',
    timestamp: '2026-10-15 15:45:00 UTC',
    hour: 15,
    coordinates: { lat: 37.7214, lng: -122.3887, x: 75, y: 65 },
    opticalAttenuation: 0.84,
    simulatedPM25: null,
    sensorSource: 'Simulated mobile camera',
    qualityScore: 89,
    humidityPercent: 52,
    sunAngleDegrees: 34,
    cameraInfo: '26mm eq, f/1.9, 1/250s, ISO 160',
    originalDescription: 'Thick brownish-amber plume hugging the lower atmospheric boundary layer.',
    methodologyNotes: 'Simulated high attenuation. No PM2.5 concentration is inferred from the haze.'
  },
  {
    id: 'obs-sunset-plateau',
    title: 'Twin Peaks Western Horizon',
    neighborhood: 'Western Uplands',
    timestamp: '2026-10-15 18:00:00 UTC',
    hour: 18,
    coordinates: { lat: 37.7544, lng: -122.4477, x: 38, y: 72 },
    opticalAttenuation: 0.46,
    simulatedPM25: 22.8,
    sensorSource: 'Simulated regional monitor',
    qualityScore: 92,
    humidityPercent: 64,
    sunAngleDegrees: 12,
    cameraInfo: '50mm eq, f/2.8, 1/320s, ISO 80',
    originalDescription: 'Late afternoon horizon showing thermal inversion layer with distinct optical boundary line.',
    methodologyNotes: 'Low sun angle can affect visibility. The simulated PM2.5 value is independent of the optical model.'
  },
  {
    id: 'obs-eastern-valley',
    title: 'East Valley Valley Gate',
    neighborhood: 'Valley Foothills',
    timestamp: '2026-10-15 21:00:00 UTC',
    hour: 21,
    coordinates: { lat: 37.8012, lng: -122.4688, x: 20, y: 22 },
    opticalAttenuation: 0.35,
    simulatedPM25: null,
    sensorSource: 'Simulated community monitor',
    qualityScore: 91,
    humidityPercent: 70,
    sunAngleDegrees: 0,
    cameraInfo: 'Night landscape mode, f/1.7, 1/30s, ISO 640',
    originalDescription: 'Simulated dusk horizon with ambient light.',
    methodologyNotes: 'Artificial lighting can affect nighttime visibility estimates.'
  }
];

export const DEMO_OBSERVATIONS: HorizonObservation[] = fixtures.map(fixture => ({
  ...fixture,
  status: 'simulated',
  visibilityEstimateKm: calculateVisibilityDistanceKm(fixture.opticalAttenuation),
}));
