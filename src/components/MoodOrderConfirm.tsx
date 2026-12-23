import { useState } from "react";
import { suggestMoodOrder } from "../parser/moodInference";
import { useData } from "../data/useData";
import { MoodSorter } from "./MoodSorter";

export function MoodOrderConfirm() {
  const { rawEntries, previousOrder, storageStatus, confirmMoodOrder } = useData();
  // On, unless it was turned off for the previous upload.
  const [remember, setRemember] = useState(previousOrder === null || storageStatus !== "off");
  // Shown best to worst here. The rest of the app uses worst to best, so the order is reversed
  // on the way in and out.
  const [suggestion] = useState(() => suggestMoodOrder(rawEntries ?? [], previousOrder));
  const [order, setOrder] = useState<string[]>(() => [...suggestion.order].reverse());

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 pt-8">
      <main className="w-full max-w-md animate-fade-in-up">
        <h1 className="mb-2 text-center text-3xl font-extrabold tracking-tight">Your moods</h1>
        <p className="mb-6 text-center text-(--color-text-secondary)">
          {suggestion.isKnown
            ? "Does each mood match its face?"
            : "Move each mood next to its face. Every chart depends on it."}
        </p>

        <div className="mb-6">
          <MoodSorter order={order} onChange={setOrder} />
        </div>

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
              Turn it off on a shared computer.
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
