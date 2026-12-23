import { DataProvider } from "./data/DataContext";
import { useData } from "./data/useData";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { FileUpload } from "./components/FileUpload";
import { MoodOrderConfirm } from "./components/MoodOrderConfirm";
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
      <p className="text-(--color-text-secondary)">
        Something went wrong while reading your data.
      </p>
      <button
        onClick={() => window.location.reload()}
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
