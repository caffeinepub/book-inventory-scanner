import { cn } from "@/lib/utils";
import { BookMarked, Library, ScanLine, Settings2 } from "lucide-react";
import type { ReactNode } from "react";
import type { Tab } from "../App";

interface LayoutProps {
  children: ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  bookCount?: number;
}

export default function Layout({
  children,
  activeTab,
  onTabChange,
  bookCount,
}: LayoutProps) {
  return (
    <div className="flex flex-col h-dvh bg-background">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-5 py-4 bg-card border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <BookMarked className="w-4 h-4 text-primary-foreground" />
          </div>
          <h1 className="font-display text-xl font-semibold text-foreground">
            My Library
          </h1>
          {typeof bookCount === "number" && bookCount > 0 ? (
            <span className="inline-flex items-center justify-center min-w-[1.4rem] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-sans font-semibold">
              {bookCount}
            </span>
          ) : null}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">{children}</main>

      {/* Bottom nav */}
      <nav className="shrink-0 flex bg-card border-t border-border safe-bottom">
        <button
          type="button"
          data-ocid="nav.library.link"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-3 px-4 transition-colors font-sans text-xs font-medium",
            activeTab === "library"
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => onTabChange("library")}
        >
          <Library
            className={cn(
              "w-5 h-5 transition-all",
              activeTab === "library" && "fill-primary/10",
            )}
          />
          Library
        </button>

        <button
          type="button"
          data-ocid="nav.scan.link"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-3 px-4 transition-colors font-sans text-xs font-medium",
            activeTab === "scan"
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => onTabChange("scan")}
        >
          <div
            className={cn(
              "w-5 h-5 flex items-center justify-center rounded-md transition-all",
              activeTab === "scan" && "bg-primary/10",
            )}
          >
            <ScanLine
              className={cn(
                "w-4 h-4",
                activeTab === "scan" ? "text-primary" : "",
              )}
            />
          </div>
          Scan
        </button>

        <button
          type="button"
          data-ocid="nav.settings.link"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-3 px-4 transition-colors font-sans text-xs font-medium",
            activeTab === "settings"
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => onTabChange("settings")}
        >
          <Settings2
            className={cn(
              "w-5 h-5 transition-all",
              activeTab === "settings" && "fill-primary/10",
            )}
          />
          Sharing
        </button>
      </nav>
    </div>
  );
}
