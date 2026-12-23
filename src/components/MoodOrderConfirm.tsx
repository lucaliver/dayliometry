import { mdiChevronDown, mdiChevronUp, mdiDrag } from "@mdi/js";
import { useState } from "react";
import { suggestMoodOrder } from "../parser/moodInference";
import { useData } from "../data/useData";
import { moodColor } from "../lib/color";
import { MoodFace } from "./MoodFace";
import { Icon } from "./Icon";

export function MoodOrderConfirm() {
  const { rawEntries, previousOrder, storageStatus, confirmMoodOrder } = useData();
  const [remember, setRemember] = useState(storageStatus === "saved");
  // Shown best to worst here. The rest of the app uses worst to best, so the order is reversed
  // on the way in and out.
  const [suggestion] = useState(() => suggestMoodOrder(rawEntries ?? [], previousOrder));
  const [order, setOrder] = useState<string[]>(() => [...suggestion.order].reverse());
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function moveTo(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(targetIndex);
  }

  // HTML5 drag and drop does not work on touch screens or from the keyboard.
  function moveBy(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 pt-8">
      <main className="w-full max-w-md animate-fade-in-up">
        <h1 className="mb-2 text-center text-3xl font-extrabold tracking-tight">Your moods</h1>
        <p className="mb-6 text-center text-(--color-text-secondary)">
          {suggestion.isKnown ? (
            <>
              Are they in order, from best to worst? <br />
              If not, use the arrows or drag them.
            </>
          ) : (
            <>
              <strong className="text-(--color-text-primary)">
                Put them in order, from best to worst.
              </strong>{" "}
              Some are your own, so we can't guess their place, and every chart depends on it. Use
              the arrows or drag them.
            </>
          )}
        </p>

        <ul className="mb-6 rounded-3xl bg-(--color-surface) px-3 py-2">
          {order.map((mood, i) => (
            <li
              key={mood}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => {
                e.preventDefault();
                moveTo(i);
              }}
              onDragEnd={() => setDragIndex(null)}
              className="group flex cursor-grab items-center gap-3.5 transition-opacity active:cursor-grabbing"
              style={{ opacity: dragIndex === i ? 0.5 : 1 }}
            >
              <MoodFace index={order.length - 1 - i} total={order.length} size={48} />
              <div className="flex min-w-0 flex-1 items-center gap-1 border-b border-(--color-border)/60 py-2.5 group-last:border-transparent">
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-lg leading-tight font-bold wrap-anywhere"
                    style={{ color: moodColor(order.length - 1 - i, order.length) }}
                  >
                    {mood}
                  </span>
                  <span className="text-sm text-(--color-text-tertiary)">
                    {i === 0 ? "Best" : i === order.length - 1 ? "Worst" : ""}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => moveBy(i, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${mood} up`}
                  className="flex h-11 w-10 items-center justify-center rounded-full text-(--color-text-secondary) transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2) disabled:opacity-25"
                >
                  <Icon path={mdiChevronUp} size={24} />
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(i, 1)}
                  disabled={i === order.length - 1}
                  aria-label={`Move ${mood} down`}
                  className="flex h-11 w-10 items-center justify-center rounded-full text-(--color-text-secondary) transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2) disabled:opacity-25"
                >
                  <Icon path={mdiChevronDown} size={24} />
                </button>
                <Icon
                  path={mdiDrag}
                  className="hidden shrink-0 text-(--color-text-tertiary) sm:block"
                />
              </div>
            </li>
          ))}
        </ul>

        <label className="mb-4 flex cursor-pointer items-start gap-3 px-3 text-sm">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-(--color-accent)"
          />
          <span>
            Remember my data in this browser
            <span className="block text-(--color-text-secondary)">
              Skips the upload next time. Leave it off on a shared computer.
            </span>
          </span>
        </label>

        {/* Stays in reach under a long list. */}
        <div className="sticky bottom-0 bg-linear-to-t from-(--color-bg) from-70% to-transparent pt-6 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          <button
            type="button"
            onClick={() => confirmMoodOrder([...order].reverse(), remember)}
            className="w-full rounded-full bg-(--color-accent) py-3.5 font-semibold text-black transition-transform active:scale-[0.98] active:opacity-90"
          >
            Confirm
          </button>
        </div>
      </main>
    </div>
  );
}
