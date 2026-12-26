import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-radius-lg border border-line bg-white shadow-card ${className}`}
      {...props}
    />
  );
}
