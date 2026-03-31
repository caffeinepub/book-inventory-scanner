import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  BookOpen,
  BookPlus,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  ScanLine,
} from "lucide-react";
import type { Book } from "../backend";

interface ScanResultSheetProps {
  book: Book | null;
  isbn: string;
  isOpen: boolean;
  isInLibrary: boolean;
  isAdding: boolean;
  onAddToLibrary: () => void;
  onScanAgain: () => void;
  onClose: () => void;
}

export default function ScanResultSheet({
  book,
  isbn,
  isOpen,
  isInLibrary,
  isAdding,
  onAddToLibrary,
  onScanAgain,
  onClose,
}: ScanResultSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        data-ocid="scan.result.sheet"
        side="bottom"
        className="h-[88dvh] rounded-t-2xl p-0 flex flex-col"
      >
        <SheetHeader className="px-6 pt-6 pb-4 shrink-0 border-b border-border">
          <SheetTitle className="font-display text-lg flex items-center gap-2">
            <BookPlus className="w-5 h-5 text-accent" />
            Book Found
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 overflow-hidden">
          <div className="px-6 py-5 space-y-5">
            {book ? (
              <>
                {/* Cover + Title */}
                <div className="flex gap-5">
                  <div className="relative w-24 h-36 shrink-0 rounded-lg overflow-hidden bg-secondary shadow-book">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.style.display = "none";
                          const fb = target.nextElementSibling as HTMLElement;
                          if (fb) fb.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      className="w-full h-full items-center justify-center"
                      style={{ display: book.coverUrl ? "none" : "flex" }}
                    >
                      <BookOpen className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 pt-1">
                    <h2 className="font-display text-xl font-semibold leading-tight text-foreground mb-2">
                      {book.title}
                    </h2>
                    <p className="text-base text-muted-foreground font-sans mb-3">
                      {book.author}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {book.year ? (
                        <Badge
                          variant="secondary"
                          className="gap-1 font-sans text-xs"
                        >
                          <Calendar className="w-3 h-3" />
                          {book.year}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </div>

                {book.publisher ? (
                  <div className="flex items-start gap-3">
                    <Building2 className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-sans uppercase tracking-wide mb-0.5">
                        Publisher
                      </p>
                      <p className="text-sm font-sans text-foreground">
                        {book.publisher}
                      </p>
                    </div>
                  </div>
                ) : null}

                {book.description ? (
                  <>
                    <Separator />
                    <p className="text-sm font-sans text-foreground/80 leading-relaxed">
                      {book.description.length > 300
                        ? `${book.description.slice(0, 300)}…`
                        : book.description}
                    </p>
                  </>
                ) : null}

                {isbn ? (
                  <p className="text-xs font-mono text-muted-foreground">
                    ISBN: {isbn}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </ScrollArea>

        {/* Action buttons */}
        <div className="px-6 pb-6 pt-4 shrink-0 border-t border-border space-y-3">
          {isInLibrary ? (
            <div className="flex items-center justify-center gap-2 py-3 bg-secondary rounded-xl">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm font-sans text-foreground font-medium">
                Already in your library
              </span>
            </div>
          ) : (
            <Button
              data-ocid="scan.result.add_button"
              className="w-full gap-2 font-sans h-12 text-base"
              onClick={onAddToLibrary}
              disabled={isAdding}
            >
              {isAdding ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <BookPlus className="w-5 h-5" />
              )}
              {isAdding ? "Adding…" : "Add to Library"}
            </Button>
          )}
          <Button
            data-ocid="scan.result.cancel_button"
            variant="outline"
            className="w-full gap-2 font-sans h-11"
            onClick={onScanAgain}
          >
            <ScanLine className="w-4 h-4" />
            Scan Another Book
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
