import { useState } from "react";

/// A controlled number input that always mirrors exactly what was typed (so
/// a lone "-" or partial entry never gets silently overwritten mid-keystroke
/// by React re-rendering the same clamped value) and snaps back to the
/// committed value on blur. Confirmed via a QA report that typing "-50"
/// produced "50". Shared by every numeric field in the studio builder
/// (price, duration, pass mark, max attempts, cooldown, time limit, ...).
export function NumericInput({
  id,
  ariaLabel,
  value,
  min,
  max,
  allowNull = false,
  placeholder,
  onChange,
}: {
  id?: string;
  ariaLabel?: string;
  value: number | null;
  min?: number;
  max?: number;
  /// When true, clearing the field commits `null` (used for "unlimited"/"no
  /// limit" fields like maxAttempts/timeLimitMinutes) instead of clamping to `min`.
  allowNull?: boolean;
  placeholder?: string;
  onChange: (value: number | null) => void;
}) {
  const [text, setText] = useState(value === null ? "" : String(value));

  return (
    <input
      id={id}
      aria-label={ariaLabel}
      type="number"
      min={min}
      max={max}
      step={1}
      placeholder={placeholder}
      value={text}
      onChange={(event) => {
        const raw = event.target.value;
        setText(raw);

        if (raw.trim().length === 0) {
          if (allowNull) onChange(null);
          return;
        }
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) {
          let clamped = parsed;
          if (min !== undefined) clamped = Math.max(min, clamped);
          if (max !== undefined) clamped = Math.min(max, clamped);
          onChange(Math.round(clamped));
        }
      }}
      onBlur={() => {
        setText(value === null ? "" : String(value));
      }}
    />
  );
}
