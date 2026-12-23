import { DataProvider } from "./data/DataContext";
import { useData } from "./data/useData";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { FileUpload } from "./components/FileUpload";
import { MoodOrderConfirm } from "./components/MoodOrderConfirm";
import { clearSavedData } from "./lib/savedData";
import { Dashboard } from "./pages/Dashboard";

function AppShell() {
  const { rawEntries, moodOrder } = useData();

  if (!rawEntries) return <FileUpload />;
  if (!moodOrder) return <MoodOrderConfirm />;
  return <Dashboard />;
}

function AppError() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 p-5 text-center">
      <p className="max-w-md text-(--color-text-secondary)">
        Something went wrong while reading your data. Starting again also deletes any copy saved in
        this browser.
      </p>
      <button
        onClick={() => {
          clearSavedData();
          window.location.reload();
        }}
        className="rounded-full bg-(--color-accent) px-6 py-3 font-medium text-black"
      >
        Start again
      </button>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary fallback={<AppError />}>
      <DataProvider>
        <AppShell />
      </DataProvider>
    </ErrorBoundary>
  );
}
