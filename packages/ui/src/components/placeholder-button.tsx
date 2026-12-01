import type { ButtonHTMLAttributes } from "react";

export function PlaceholderButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = "", ...rest } = props;
  return (
    <button
      type="button"
      className={`rounded-[var(--radius)] bg-primary px-4 py-2 text-primary-foreground ${className}`}
      {...rest}
    />
  );
}
