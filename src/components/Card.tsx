import type { ReactNode } from "react";
import { SECTIONS, type SectionId } from "../lib/sections";
import { IconDisc } from "./Icon";

export function Card({
  section,
  subtitle,
  action,
  children,
}: {
  section: SectionId;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { label, icon, color } = SECTIONS[section];
  return (
    <section className="rounded-3xl bg-(--color-surface) p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-60 items-start gap-3.5">
          <IconDisc path={icon} color={color} />
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight">{label}</h2>
            {subtitle && <p className="text-sm text-(--color-text-secondary)">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A titled part of a card, separated from the one above by a thin line. */
export function CardPart({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-7 border-t border-(--color-border)/60 pt-5">
      <h3 className="font-semibold">{title}</h3>
      {note && <p className="text-sm text-(--color-text-tertiary)">{note}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}
