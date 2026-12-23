import { mdiChevronDown, mdiChevronUp, mdiDrag } from "@mdi/js";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Icon } from "./Icon";
import { MoodFace } from "./MoodFace";

/** How close to the edge of the screen a dragged mood makes the page scroll. */
const SCROLL_EDGE = 90;
const SCROLL_STEP = 8;

// In pixels, so that large text leaves room for the names.
const arrowClass =
  "flex h-[44px] w-[40px] shrink-0 items-center justify-center rounded-full text-(--color-text-secondary) transition-colors hover:bg-(--color-button) active:bg-(--color-button) disabled:opacity-25";

function findMood(list: HTMLElement | null, mood: string) {
  const cards = Array.from(list?.querySelectorAll<HTMLElement>("[data-mood]") ?? []);
  return cards.find((card) => card.dataset.mood === mood);
}

/** Keeps the dragged card under the pointer, whatever row it is in. */
function follow(card: HTMLElement | undefined, { y, grab }: { y: number; grab: number }) {
  if (!card) return;
  card.style.transform = "";
  card.style.transform = `translateY(${y - grab - card.getBoundingClientRect().top}px)`;
}

/** Faces stay still, best to worst, and each one takes the mood dragged next to it. */
export function MoodSorter({
  order,
  onChange,
}: {
  order: string[]; // best -> worst
  onChange: (order: string[]) => void;
}) {
  const [dragged, setDragged] = useState<string | null>(null);
  // While dragging only the grid rows change: moving the element itself would end a touch.
  const [rendered, setRendered] = useState(order);
  const listRef = useRef<HTMLUListElement>(null);
  const pointer = useRef({ y: 0, grab: 0 });
  const refocus = useRef<{ mood: string; direction: -1 | 1 } | null>(null);
  const latest = useRef({ order, onChange });
  useLayoutEffect(() => {
    latest.current = { order, onChange };
  });

  useLayoutEffect(() => {
    if (dragged !== null) follow(findMood(listRef.current, dragged), pointer.current);
  }, [order, dragged]);

  useEffect(() => {
    if (dragged === null) return;
    const card = findMood(listRef.current, dragged);
    let frame = 0;

    function update() {
      const { y } = pointer.current;
      const faces = Array.from(listRef.current?.querySelectorAll("[data-face]") ?? []);
      const distances = faces.map((face) => {
        const { top, height } = face.getBoundingClientRect();
        return Math.abs(y - top - height / 2);
      });
      const target = distances.indexOf(Math.min(...distances));
      const { order, onChange } = latest.current;
      if (order[target] !== dragged) {
        const next = order.filter((mood) => mood !== dragged);
        next.splice(target, 0, dragged!);
        onChange(next);
      }
      follow(card, pointer.current);
    }
    function scroll() {
      const { y } = pointer.current;
      const step =
        y < SCROLL_EDGE ? -SCROLL_STEP : y > window.innerHeight - SCROLL_EDGE ? SCROLL_STEP : 0;
      const before = window.scrollY;
      if (step) window.scrollBy(0, step);
      if (window.scrollY !== before) update();
      frame = requestAnimationFrame(scroll);
    }
    function handleMove(e: globalThis.PointerEvent) {
      pointer.current.y = e.clientY;
      update();
    }
    function handleEnd() {
      if (card) card.style.transform = "";
      setRendered(latest.current.order);
      setDragged(null);
    }

    frame = requestAnimationFrame(scroll);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
    };
  }, [dragged]);

  function startDrag(e: PointerEvent<HTMLElement>, mood: string) {
    if (e.button !== 0 || !e.isPrimary) return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;
    // Elsewhere a finger scrolls the page.
    if (e.pointerType !== "mouse" && !target.closest("[data-handle]")) return;
    e.preventDefault();
    pointer.current = {
      y: e.clientY,
      grab: e.clientY - e.currentTarget.getBoundingClientRect().top,
    };
    setDragged(mood);
  }

  function moveBy(mood: string, direction: -1 | 1) {
    const index = order.indexOf(mood);
    const next = [...order];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    refocus.current = { mood, direction };
    setRendered(next);
    onChange(next);
  }

  // The moved button loses focus, or is disabled once the mood reaches an end.
  useLayoutEffect(() => {
    if (!refocus.current) return;
    const { mood, direction } = refocus.current;
    refocus.current = null;
    const [up, down] = findMood(listRef.current, mood)?.querySelectorAll("button") ?? [];
    const preferred = direction === -1 ? up : down;
    (preferred?.disabled ? (direction === -1 ? down : up) : preferred)?.focus();
  }, [rendered]);

  return (
    <div className="rounded-3xl bg-(--color-surface) p-4">
      <p className="mb-1.5 min-w-[48px] text-sm text-(--color-text-secondary)">Best</p>
      <ul
        ref={listRef}
        className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-[12px] gap-y-2"
      >
        {rendered.map((mood, i) => {
          const position = order.indexOf(mood);
          const isDragged = mood === dragged;
          return (
            <Fragment key={mood}>
              <li
                data-face
                aria-hidden
                className="flex items-center"
                style={{ gridRow: i + 1, gridColumn: 1 }}
              >
                <MoodFace index={order.length - 1 - i} total={order.length} size={48} />
              </li>
              <li
                data-mood={mood}
                onPointerDown={(e) => startDrag(e, mood)}
                className={`flex min-h-14 cursor-grab items-center rounded-2xl pl-[14px] select-none ${
                  isDragged
                    ? "relative z-10 cursor-grabbing bg-(--color-button) shadow-lg shadow-black"
                    : "bg-(--color-surface-2)"
                }`}
                style={{ gridRow: position + 1, gridColumn: 2 }}
              >
                <span className="min-w-0 flex-1 py-2 leading-tight font-semibold wrap-anywhere">
                  {mood}
                  <span className="sr-only">{`, ${position + 1} of ${order.length}`}</span>
                </span>
                <button
                  type="button"
                  onClick={() => moveBy(mood, -1)}
                  disabled={position === 0}
                  aria-label={`Move ${mood} up`}
                  className={arrowClass}
                >
                  <Icon path={mdiChevronUp} size={24} />
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(mood, 1)}
                  disabled={position === order.length - 1}
                  aria-label={`Move ${mood} down`}
                  className={arrowClass}
                >
                  <Icon path={mdiChevronDown} size={24} />
                </button>
                <span
                  data-handle
                  className="flex h-14 w-[44px] shrink-0 touch-none items-center justify-center text-(--color-text-tertiary)"
                >
                  <Icon path={mdiDrag} size={24} />
                </span>
              </li>
            </Fragment>
          );
        })}
      </ul>
      <p className="mt-1.5 min-w-[48px] text-sm text-(--color-text-secondary)">Worst</p>
    </div>
  );
}
