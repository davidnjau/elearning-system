import { Minus, Plus } from "lucide-react";

/// The reference's "Duration" field is a −/value/+ stepper, not a plain
/// number input — the only field in the builder styled this way, so it
/// isn't folded into NumericInput's text-buffer pattern.
export function DurationStepper({
  value,
  onChange,
  labelledBy,
}: {
  value: number;
  onChange: (value: number) => void;
  labelledBy?: string;
}) {
  return (
    <div className="duration-stepper" role="group" aria-labelledby={labelledBy}>
      <button
        type="button"
        aria-label="Decrease duration"
        disabled={value <= 1}
        onClick={() => {
          onChange(Math.max(1, value - 5));
        }}
      >
        <Minus size={14} />
      </button>
      <span>{value} min</span>
      <button
        type="button"
        aria-label="Increase duration"
        onClick={() => {
          onChange(value + 5);
        }}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
