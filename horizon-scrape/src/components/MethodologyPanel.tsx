import React from 'react';

export const MethodologyPanel: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        background: '#1E293B',
        borderRadius: '8px',
        padding: '20px',
        border: '1px solid #334155',
        color: '#F8FAFC',
      }}
    >
      <div style={{ borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '18px', color: '#FFD600', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>Observatory Methodology & Epistemological Boundaries</span>
        </h2>
        <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94A3B8' }}>
          The scenes, submissions and PM2.5 examples are simulated. No photos or sensor feeds are analyzed.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        {/* Core Limitation Box */}
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #EF4444',
            borderRadius: '6px',
            padding: '14px',
          }}
        >
          <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: '#F87171' }}>
            ⚠️ What the simulation cannot measure
          </h3>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#CBD5E1', lineHeight: '1.6' }}>
            <li><strong>Not Calibrated PM2.5:</strong> Visual attenuation measures photon scattering along a line-of-sight path, NOT microgram mass per cubic meter.</li>
            <li><strong>Hygroscopic Growth:</strong> Ambient humidity &gt;70% causes aerosols to swell optically, dramatically reducing visibility without a corresponding increase in dry particle mass.</li>
            <li><strong>Camera Artifacts:</strong> Automatic camera tone-mapping, HDR bracketing, and edge sharpening alter dark-channel prior estimates.</li>
          </ul>
        </div>

        {/* What It Does Reveal Box */}
        <div
          style={{
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid #38BDF8',
            borderRadius: '6px',
            padding: '14px',
          }}
        >
          <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: '#38BDF8' }}>
            🔍 What you can compare
          </h3>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#CBD5E1', lineHeight: '1.6' }}>
            <li>Compare illustrated horizons with different amounts of haze.</li>
            <li>Use the timeline to inspect the nearest simulated observation by hour.</li>
            <li>The map uses example locations, not measured pollution patterns.</li>
          </ul>
        </div>
      </div>

      {/* Koschmieder Law Formulation Card */}
      <div
        style={{
          background: '#0F172A',
          padding: '14px',
          borderRadius: '6px',
          border: '1px solid #334155',
          fontSize: '12px',
          color: '#CBD5E1',
          lineHeight: '1.6',
        }}
      >
        <h4 style={{ margin: '0 0 6px', fontSize: '13px', color: '#FFD600' }}>
          Illustrative visibility model
        </h4>
        <p style={{ margin: '0 0 6px' }}>
          The demo uses <code>V = 3.912 / (0.1 + 1.8 × attenuation)</code> km, with attenuation limited to 0.05–1.00. The input comes from a fixture or sliders, not image processing.
        </p>
        <p style={{ margin: 0, color: '#94A3B8' }}>
          All PM2.5 values and the BAM-1020 collocation are simulated. No real monitor was paired with these examples. Visibility is not converted to PM2.5.
        </p>
      </div>
    </div>
  );
};
