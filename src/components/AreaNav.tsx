import type { Area } from "../lib/sections";
import { Icon } from "./Icon";

/** A bottom bar on phones, part of the header on larger screens. */
export function AreaNav({ areas, current }: { areas: Area[]; current: string }) {
  return (
    <nav
      aria-label="Areas"
      className="fixed inset-x-0 bottom-0 z-30 bg-(--color-surface-2) pb-[env(safe-area-inset-bottom)] md:static md:bg-transparent md:pb-0"
    >
      <ul className="mx-auto flex max-w-lg px-1.5 py-1.5 md:gap-1 md:p-0">
        {areas.map(({ id, label, icon }) => {
          const isCurrent = id === current;
          return (
            <li key={id} className="min-w-0 flex-1 md:flex-none">
              <a
                href={`#${id}`}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-2xl text-[min(0.75rem,3.8vw)] font-medium transition-colors md:rounded-full md:px-3.5 md:py-2.5 md:text-sm ${
                  isCurrent
                    ? "text-white md:bg-(--color-accent-dim)"
                    : "text-(--color-text-secondary) hover:text-white"
                }`}
              >
                <span
                  className={`flex h-[32px] w-[56px] max-w-full items-center justify-center rounded-full transition-colors md:hidden ${
                    isCurrent ? "bg-(--color-accent-dim)" : ""
                  }`}
                >
                  <Icon path={icon} size={22} />
                </span>
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
