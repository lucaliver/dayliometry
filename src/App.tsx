import { lazy, Suspense, useEffect } from "react";
import { DataProvider } from "./data/DataContext";
import { useData } from "./data/useData";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { FileUpload } from "./components/FileUpload";
import { MoodOrderConfirm } from "./components/MoodOrderConfirm";
import { clearSavedData } from "./lib/savedData";
import { Spinner } from "./components/Spinner";

const loadDashboard = () => import("./pages/Dashboard");
const Dashboard = lazy(() => loadDashboard().then((m) => ({ default: m.Dashboard })));

function AppShell() {
  const { rawEntries, moodOrder } = useData();

  // Fetched in the background so it is ready by the time a file is picked.
  useEffect(() => {
    loadDashboard().catch(() => {});
  }, []);

  if (!rawEntries) return <FileUpload />;
  if (!moodOrder) return <MoodOrderConfirm />;
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}

function AppError() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 p-5 text-center">
      <p className="max-w-md text-(--color-text-secondary)">
        Something went wrong. Try reloading the page. If it keeps happening, start again: this also
        deletes any data saved in this browser.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="rounded-full bg-(--color-accent) px-6 py-3 font-medium text-black"
        >
          Reload
        </button>
        <button
          onClick={() => {
            clearSavedData();
            window.location.reload();
          }}
          className="rounded-full border border-(--color-border) px-6 py-3 font-medium"
        >
          Start again
        </button>
      </div>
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
