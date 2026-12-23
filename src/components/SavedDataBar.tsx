import { useData } from "../data/useData";

export function SavedDataBar() {
  const { isSample, storageStatus, saveInBrowser, forgetSavedData } = useData();
  const isSaved = storageStatus === "saved";

  if (isSample) {
    return <p className="px-1 text-sm text-(--color-text-secondary)">Sample data, all made up.</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-sm text-(--color-text-secondary)">
      <p role="status">
        {isSaved
          ? "Saved in this browser only."
          : storageStatus === "failed"
            ? "Couldn't save your data in this browser."
            : "Not saved. Closing the page clears your data."}
      </p>
      <button
        type="button"
        onClick={isSaved ? forgetSavedData : saveInBrowser}
        className="py-2.5 font-medium text-(--color-text-primary) underline underline-offset-4"
      >
        {isSaved ? "Delete saved data" : "Save in this browser"}
      </button>
    </div>
  );
}
