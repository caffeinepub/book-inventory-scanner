import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
  Building2,
  Calendar,
  Hash,
  Loader2,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Book } from "../backend";
import { useRemoveBook } from "../hooks/useQueries";

interface BookDetailSheetProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookDetailSheet({
  book,
  isOpen,
  onClose,
}: BookDetailSheetProps) {
  const removeBook = useRemoveBook();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRemove = async () => {
    if (!book) return;
    try {
      await removeBook.mutateAsync(book.isbn);
      toast.success(`"${book.title}" removed from your library`);
      onClose();
    } catch {
      toast.error("Failed to remove book");
    }
  };

  if (!book) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        data-ocid="book.detail.sheet"
        side="bottom"
        className="h-[90dvh] rounded-t-2xl p-0 flex flex-col"
      >
        <SheetHeader className="px-6 pt-6 pb-0 shrink-0">
          <SheetTitle className="sr-only">{book.title}</SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 overflow-hidden">
          <div className="px-6 pb-6 space-y-5">
            {/* Cover + Title row */}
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

            <Separator />

            {/* Metadata */}
            <div className="space-y-3">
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

              <div className="flex items-start gap-3">
                <Hash className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground font-sans uppercase tracking-wide mb-0.5">
                    ISBN
                  </p>
                  <p className="text-sm font-mono text-foreground">
                    {book.isbn}
                  </p>
                </div>
              </div>
            </div>

            {book.description ? (
              <>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground font-sans uppercase tracking-wide mb-2">
                    About
                  </p>
                  <p className="text-sm font-sans text-foreground/80 leading-relaxed">
                    {book.description}
                  </p>
                </div>
              </>
            ) : null}

            <Separator />

            {/* Remove button */}
            <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="book.detail.delete_button"
                  variant="destructive"
                  className="w-full gap-2 font-sans"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove from Library
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="book.detail.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">
                    Remove this book?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="font-sans">
                    &ldquo;{book.title}&rdquo; will be removed from your
                    library. You can always scan it again to re-add it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    data-ocid="book.detail.cancel_button"
                    className="font-sans"
                  >
                    Keep it
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="book.detail.confirm_button"
                    onClick={handleRemove}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-sans"
                    disabled={removeBook.isPending}
                  >
                    {removeBook.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Remove"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
