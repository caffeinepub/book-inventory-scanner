import { useState } from "react";
import Layout from "./components/Layout";
import { Skeleton } from "./components/ui/skeleton";
import { Toaster } from "./components/ui/sonner";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetBooks } from "./hooks/useQueries";
import LibraryPage from "./pages/LibraryPage";
import LoginPage from "./pages/LoginPage";
import ScanPage from "./pages/ScanPage";
import SettingsPage from "./pages/SettingsPage";

export type Tab = "library" | "scan" | "settings";

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>("library");
  const { data: books = [] } = useGetBooks();

  return (
    <>
      <Layout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        bookCount={books.length}
      >
        {activeTab === "library" ? (
          <LibraryPage onStartScanning={() => setActiveTab("scan")} />
        ) : activeTab === "scan" ? (
          <ScanPage />
        ) : (
          <SettingsPage />
        )}
      </Layout>
      <Toaster richColors position="top-center" />
    </>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center">
            <Skeleton className="w-8 h-8 rounded-lg" />
          </div>
          <p className="text-sm text-muted-foreground font-sans">Loading…</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LoginPage />
        <Toaster richColors position="top-center" />
      </>
    );
  }

  return <AppContent />;
}
