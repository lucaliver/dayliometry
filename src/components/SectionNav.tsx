import { useEffect, useRef, useState } from "react";

/** Distance from the top of the window at which a section counts as current. Slightly more than
 * the sections' scroll margin. */
const CURRENT_OFFSET = 150;

function findCurrent(ids: string[]): string | undefined {
  const { scrollHeight } = document.documentElement;
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2) {
    return ids[ids.length - 1];
  }
  const passed = ids.filter(
    (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= CURRENT_OFFSET,
  );
  return passed[passed.length - 1] ?? ids[0];
}

export function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState<string>();
  const listRef = useRef<HTMLUListElement>(null);
  const idList = sections.map((s) => s.id).join(" ");

  useEffect(() => {
    const update = () => setCurrent(findCurrent(idList.split(" ")));
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [idList]);

  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !link) return;
    list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2 });
  }, [current]);

  return (
    <nav aria-label="Jump to section">
      <ul ref={listRef} className="no-scrollbar relative flex gap-1 overflow-x-auto px-3 pb-2 sm:px-5">
        {sections.map((s) => (
          <li key={s.id} className="shrink-0">
            <a
              href={`#${s.id}`}
              aria-current={s.id === current ? "true" : undefined}
              className={`block rounded-full px-3 py-1.5 text-sm transition-colors ${
                s.id === current
                  ? "bg-(--color-surface-2) font-medium text-(--color-text-primary)"
                  : "text-(--color-text-secondary) hover:text-(--color-text-primary)"
              }`}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
