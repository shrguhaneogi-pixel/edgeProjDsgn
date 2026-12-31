interface SliderProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}

export function Slider({ id, label, value, min = 0.05, max = 0.6, step = 0.05, onChange }: SliderProps) {
  return (
    <div className="bb-slider">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <label htmlFor={id}>{label}</label>
        <strong className="bb-tabular">{value.toFixed(2)}</strong>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={value.toFixed(2)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
