import React from 'react';
import { INITIAL_SECTOR_ASSETS } from '../data/demoTerrainScenarios';
import { AppState } from '../types/stateModel';
import { recalculateHydraulicTelemetry, totalExposureUsd } from '../utils/flowCalculator';

interface Props {
  state: Pick<AppState, 'sectorRisks' | 'telemetry' | 'gateStatus' | 'waterLevelOffsetMeters' | 'selectedSectorId'>;
  onSelectSector: (id: string) => void;
}

export const ConsequenceAnalyzer: React.FC<Props> = ({ state, onSelectSector }) => {
  const { sectorRisks, telemetry, gateStatus, waterLevelOffsetMeters, selectedSectorId } = state;
  const alternate = recalculateHydraulicTelemetry(
    telemetry.dischargeM3PerSec, gateStatus === 'OPEN' ? 'CLOSED' : 'OPEN',
    waterLevelOffsetMeters, INITIAL_SECTOR_ASSETS
  );
  const [closed, open] = gateStatus === 'OPEN' ? [alternate, state] : [state, alternate];
  const depthDrop = closed.telemetry.downstreamDepthMeters - open.telemetry.downstreamDepthMeters;
  const exposureChange = totalExposureUsd(open.sectorRisks) - totalExposureUsd(closed.sectorRisks);

  return (
    <div style={{ background: '#161B22', borderRadius: '8px', border: '1px solid #30363D', padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #30363D', paddingBottom: '0.75rem' }}>
        <h3 style={{ margin: 0, fontSize: '1rem', color: '#F0F6FC' }}>
          Sector Consequence & Asset Exposure Analysis
        </h3>
        <div style={{ fontSize: '0.825rem', color: '#8B949E' }}>
          Total Asset Risk Exposure:{' '}
          <strong style={{ color: '#FF2A6D', fontFamily: 'monospace', fontSize: '0.95rem' }}>
            ${(totalExposureUsd(sectorRisks) / 1_000_000).toFixed(2)}M USD
          </strong>
        </div>
      </div>

      {/* Sector Exposure Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
        {sectorRisks.map(risk => {
          const isSelected = selectedSectorId === risk.sectorId;
          const statusColor = risk.riskStatus === 'CRITICAL' ? '#FF2A6D' : risk.riskStatus === 'WARNING' ? '#FFAB00' : '#00E676';

          return (
            <button
              key={risk.sectorId}
              className="motion-card-zoom"
              type="button"
              onClick={() => onSelectSector(risk.sectorId)}
              aria-pressed={isSelected}
              style={{
                background: isSelected ? 'rgba(255, 61, 0, 0.08)' : '#0D1117',
                borderRadius: '6px',
                border: isSelected ? '2px solid #FF3D00' : '1px solid #30363D',
                padding: '0.85rem 1rem',
                cursor: 'pointer',
                transform: isSelected ? 'translate3d(0, -10px, 0) scale(1.05)' : 'none',
                textAlign: 'left',
                color: 'inherit',
                width: '100%'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.85rem', color: isSelected ? '#FFFFFF' : '#F0F6FC' }}>
                  {risk.sectorName}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    padding: '0.15rem 0.4rem',
                    borderRadius: '4px',
                    color: statusColor,
                    background: `${statusColor}20`,
                    border: `1px solid ${statusColor}`
                  }}
                >
                  {risk.riskStatus} ({risk.riskScorePercent}%)
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#8B949E', marginBottom: '0.35rem' }}>
                <span>Elevation / Depth:</span>
                <strong style={{ color: '#F0F6FC', fontFamily: 'monospace' }}>
                  {risk.elevationMeters}m / {risk.inundationDepthMeters}m depth
                </strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#8B949E' }}>
                <span>Exposed Valuation:</span>
                <strong style={{ color: risk.exposedAssetValueUsd > 0 ? '#FF2A6D' : '#00E676', fontFamily: 'monospace' }}>
                  ${(risk.exposedAssetValueUsd / 1_000_000).toFixed(2)}M / ${(risk.assetValueUsd / 1_000_000).toFixed(0)}M
                </strong>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sacrificial Diversion Trade-off Summary Callout */}
      <div
        style={{
          background: gateStatus === 'OPEN' ? 'rgba(255, 61, 0, 0.1)' : 'rgba(255, 42, 109, 0.1)',
          border: `1px solid ${gateStatus === 'OPEN' ? '#FF3D00' : '#FF2A6D'}`,
          borderRadius: '6px',
          padding: '1rem',
          fontSize: '0.825rem',
          lineHeight: 1.4,
          color: '#F0F6FC'
        }}
      >
        <div style={{ fontWeight: 'bold', color: gateStatus === 'OPEN' ? '#FF3D00' : '#FF2A6D', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Gate comparison · closed → open</span>
          <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>(Gate: {gateStatus})</span>
        </div>
        At {telemetry.dischargeM3PerSec} m³/s and {waterLevelOffsetMeters} m offset, opening the gate
        diverts <strong>{open.telemetry.divertedFlowM3PerSec} m³/s</strong> into the basin.
        {' '}Channel depth: {closed.telemetry.downstreamDepthMeters.toFixed(2)} m → {open.telemetry.downstreamDepthMeters.toFixed(2)} m
        {' '}({depthDrop.toFixed(2)} m reduction). Total modeled exposure{' '}
        {exposureChange === 0 ? 'is unchanged' :
          `${exposureChange > 0 ? 'increases' : 'decreases'} by $${(Math.abs(exposureChange) / 1e6).toFixed(2)}M`}.
        {' '}Exposure is not a damage estimate.
      </div>
    </div>
  );
};
