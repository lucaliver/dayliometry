import { useData } from "../data/useData";

export function SavedDataBar() {
  const { isSample, storageStatus, saveInBrowser, forgetSavedData } = useData();
  const isSaved = storageStatus === "saved";

  if (isSample) {
    return (
      <p className="px-1 text-sm text-(--color-text-secondary)">
        This is made-up sample data. Use "New upload" to see your own.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-sm text-(--color-text-secondary)">
      <p role="status">
        {isSaved
          ? "Saved in this browser only."
          : storageStatus === "failed"
            ? "This browser could not save your data. It may be too large, or storage may be blocked."
            : "Not saved: refreshing the page clears your data."}
      </p>
      <button
        type="button"
        onClick={isSaved ? forgetSavedData : saveInBrowser}
        className="py-1 font-medium text-(--color-text-primary) underline underline-offset-4"
      >
        {isSaved ? "Delete saved data" : "Save in this browser"}
      </button>
    </div>
  );
}
