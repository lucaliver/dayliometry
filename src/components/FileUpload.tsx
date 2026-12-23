import { mdiChevronDown, mdiFileUploadOutline } from "@mdi/js";
import { useCallback, useEffect, useRef, useState } from "react";
import sampleCsvUrl from "../../sample-data/daylio_export_full.csv?url";
import { parseDaylioCsv } from "../parser/csvParser";
import { normalizeRows } from "../parser/normalizer";
import { useData } from "../data/useData";
import { Logo } from "./Logo";
import { Spinner } from "./Spinner";
import { Icon } from "./Icon";
import { MoodFace } from "./MoodFace";

/** Decorative: the middle face is the largest. */
function FaceRow() {
  return (
    <div className="mb-7 flex items-center justify-center gap-2.5" aria-hidden>
      {[44, 56, 72, 56, 44].map((size, i) => (
        <MoodFace key={i} index={i} total={5} size={size} />
      ))}
    </div>
  );
}

function AppLabel({ children }: { children: string }) {
  return <b className="font-semibold text-(--color-text-primary)">{children}</b>;
}

export function FileUpload() {
  const { loadEntries, loadSample } = useData();
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // The native picker can take a moment to open and fires no event, so this is set on tap and
  // cleared when a file arrives or the window regains focus.
  const [isOpening, setIsOpening] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpening) return;
    const handleFocus = () => setIsOpening(false);
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [isOpening]);

  useEffect(() => {
    if (!showHelp) return;
    function handlePointerDown(e: PointerEvent) {
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) setShowHelp(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setShowHelp(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showHelp]);

  const handleFile = useCallback(
    async function handleFile(file: File, onLoaded = loadEntries) {
      setError(null);
      setIsOpening(false);
      setIsLoading(true);
      const startedAt = Date.now();
      // Without a minimum, the loading state would just flash.
      const MIN_VISIBLE_MS = 500;

      try {
        const rows = await parseDaylioCsv(file);
        const entries = normalizeRows(rows);
        if (entries.length === 0) {
          setError("No valid entries found in this file. Is it a Daylio CSV export?");
          return;
        }
        const remaining = MIN_VISIBLE_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));
        onLoaded(entries);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not read that file.");
      } finally {
        setIsLoading(false);
      }
    },
    [loadEntries],
  );

  async function handleSample() {
    setIsLoading(true);
    try {
      const response = await fetch(sampleCsvUrl);
      if (!response.ok) throw new Error();
      await handleFile(new File([await response.blob()], "sample.csv"), loadSample);
    } catch {
      setError("Could not load the sample data. Check your connection and try again.");
      setIsLoading(false);
    }
  }

  // The whole window accepts drops. Without preventDefault everywhere, a near miss makes the
  // browser open the file.
  useEffect(() => {
    // dragenter and dragleave also fire for every child element, so only the depth tells a real
    // exit.
    let depth = 0;
    const carriesFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes("Files");

    function handleDragEnter(e: DragEvent) {
      if (!carriesFiles(e)) return;
      e.preventDefault();
      depth += 1;
      setIsDragging(true);
    }
    function handleDragOver(e: DragEvent) {
      if (!carriesFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    }
    function handleDragLeave(e: DragEvent) {
      if (!carriesFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setIsDragging(false);
    }
    function handleDrop(e: DragEvent) {
      e.preventDefault();
      depth = 0;
      setIsDragging(false);
      if (isLoading) return;
      const file = e.dataTransfer?.files[0];
      if (file) void handleFile(file);
    }

    // A drag cancelled with Escape may never fire dragleave.
    function handleDragEnd() {
      depth = 0;
      setIsDragging(false);
    }

    window.addEventListener("dragenter", handleDragEnter);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("dragend", handleDragEnd);
    window.addEventListener("drop", handleDrop);
    return () => {
      window.removeEventListener("dragenter", handleDragEnter);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("dragend", handleDragEnd);
      window.removeEventListener("drop", handleDrop);
    };
  }, [handleFile, isLoading]);

  return (
    <div className="flex min-h-dvh flex-col items-center p-5">
      {isDragging && (
        <div className="pointer-events-none fixed inset-0 z-40 m-2 rounded-3xl border-2 border-dashed border-(--color-accent) bg-(--color-accent)/5" />
      )}
      <div className="flex w-full flex-1 items-center justify-center">
        <div className="w-full max-w-md animate-fade-in-up text-center">
          <FaceRow />
          <Logo className="mb-2 text-4xl" />
          <p className="mb-8 text-(--color-text-secondary)">
            See your Daylio history from a different angle, entirely in your browser.
          </p>

          {isLoading ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-(--color-surface) p-10">
              <Spinner />
              <p className="text-sm text-(--color-text-secondary)">Reading your data…</p>
            </div>
          ) : (
            <label
              onClick={() => setIsOpening(true)}
              className={`block cursor-pointer rounded-3xl border-2 border-dashed px-6 py-8 transition-all duration-200 focus-within:border-(--color-accent) ${
                isDragging
                  ? "scale-[1.02] border-(--color-accent) bg-(--color-surface-2)"
                  : "border-(--color-border) bg-(--color-surface) hover:bg-(--color-surface-2)"
              } ${isOpening ? "opacity-70" : ""}`}
            >
              {isOpening ? (
                <div className="flex flex-col items-center gap-3 py-2">
                  <Spinner size={22} />
                  <p className="text-sm text-(--color-text-secondary)">Opening file picker…</p>
                </div>
              ) : (
                <>
                  <Icon
                    path={mdiFileUploadOutline}
                    size={36}
                    className="mx-auto mb-2 text-(--color-accent)"
                  />
                  <p className="font-semibold">
                    {isDragging
                      ? "Drop it anywhere on this page"
                      : "Drop your Daylio CSV export here"}
                  </p>
                  <p className="mt-1 text-sm text-(--color-text-secondary)">
                    or tap to choose a file
                  </p>
                </>
              )}
              <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                  else setIsOpening(false);
                }}
              />
            </label>
          )}

          {!isLoading && (
            <button
              type="button"
              onClick={() => void handleSample()}
              className="mt-4 w-full rounded-full bg-(--color-button) py-3.5 font-semibold transition-colors hover:bg-(--color-border) active:bg-(--color-border)"
            >
              Try it with sample data
            </button>
          )}

          {error && (
            <p className="mt-4 text-sm" style={{ color: "var(--color-negative)" }}>
              {error}
            </p>
          )}

          <div className="relative mt-8 inline-block" ref={helpRef}>
            <button
              type="button"
              onClick={() => setShowHelp((v) => !v)}
              aria-expanded={showHelp}
              aria-haspopup="true"
              className="flex items-center gap-1 py-2 text-sm font-medium text-(--color-text-secondary) transition-colors active:text-(--color-text-primary)"
            >
              Don't have the CSV file yet?
              <Icon
                path={mdiChevronDown}
                size={18}
                className={`transition-transform ${showHelp ? "rotate-180" : ""}`}
              />
            </button>

            {showHelp && (
              <div
                role="dialog"
                aria-label="How to export your Daylio data"
                className="absolute left-1/2 top-[calc(100%+0.75rem)] z-20 w-[calc(100vw-3rem)] max-w-72 -translate-x-1/2 rounded-2xl bg-(--color-surface-2) p-4 text-left shadow-xl shadow-black"
              >
                <p className="mb-2 text-sm font-semibold text-(--color-text-primary)">
                  Export from Daylio
                </p>
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-(--color-text-secondary)">
                  <li>
                    Open Daylio and tap <AppLabel>More</AppLabel> in the bottom bar.
                  </li>
                  <li>
                    Scroll down to <AppLabel>Export entries</AppLabel>.
                  </li>
                  <li>
                    Pick <AppLabel>CSV table</AppLabel> and save the file.
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-6 mb-2 w-full max-w-md text-center text-sm text-(--color-text-tertiary)">
        No data collected. <br />
        Everything runs locally in your browser. <br />
        Not affiliated with Daylio.
      </p>
    </div>
  );
}
