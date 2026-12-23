import type { ReactNode } from "react";

export function Reveal({ index = 0, children }: { index?: number; children: ReactNode }) {
  return (
    <div className="animate-fade-in-up" style={{ animationDelay: `${index * 70}ms` }}>
      {children}
    </div>
  );
}
