import { mdiTuneVariant } from "@mdi/js";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, type SectionId } from "../lib/sections";
import { IconButton } from "./IconButton";

export function SectionsMenu({
  sections,
  hidden,
  onToggle,
}: {
  sections: SectionId[];
  hidden: ReadonlySet<string>;
  onToggle: (id: SectionId) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <IconButton
        icon={mdiTuneVariant}
        label="Sections"
        expanded={open}
        onClick={() => setOpen((v) => !v)}
      />

      {open && (
        <div
          role="group"
          aria-label="Toggle visible sections"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-40 max-h-[calc(100dvh-10rem)] w-64 overflow-y-auto rounded-2xl bg-(--color-surface-2) p-2 shadow-xl shadow-black"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-sm font-medium uppercase tracking-wide text-(--color-text-tertiary)">
            Show sections
          </p>
          {sections.map((id) => (
            <label
              key={id}
              className="flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm transition-colors hover:bg-(--color-button) active:bg-(--color-button)"
            >
              <input
                type="checkbox"
                checked={!hidden.has(id)}
                onChange={() => onToggle(id)}
                className="h-4 w-4 accent-(--color-accent)"
              />
              {SECTIONS[id].label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
