import { KeyboardEvent } from 'react';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  const move = (event: KeyboardEvent<HTMLDivElement>, direction: number) => {
    const index = options.findIndex((option) => option.id === value);
    const next = options[(index + direction + options.length) % options.length];
    onChange(next.id);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button');
    buttons[(index + direction + options.length) % options.length]?.focus();
  };

  return (
    <div
      className="bb-segmented"
      role="radiogroup"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          move(event, 1);
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          move(event, -1);
        }
      }}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={option.id === value}
          tabIndex={option.id === value ? 0 : -1}
          className="bb-btn bb-btn-ghost"
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
