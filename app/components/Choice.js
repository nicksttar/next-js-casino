"use client";
/** Выбор одного варианта из нескольких */
export default function Choice({ label, value, onChange, options, off }) {
  return (
    <div className="choice" role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map(([v, text]) => <button key={v} type="button" disabled={off} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}</div>
    </div>
  );
}
