import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { BookPlus, Camera, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

interface ManualBookSheetProps {
  isOpen: boolean;
  capturedCover: string | null;
  isAdding: boolean;
  onCaptureCover: () => void;
  onAdd: (book: {
    title: string;
    author: string;
    publisher: string;
    year: string;
  }) => void;
  onClose: () => void;
}

export default function ManualBookSheet({
  isOpen,
  capturedCover,
  isAdding,
  onCaptureCover,
  onAdd,
  onClose,
}: ManualBookSheetProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("");
  const [year, setYear] = useState("");

  // Reset form when sheet opens
  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setAuthor("");
      setPublisher("");
      setYear("");
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      author: author.trim(),
      publisher: publisher.trim(),
      year: year.trim(),
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        data-ocid="manual.sheet"
        side="bottom"
        className="h-[88dvh] rounded-t-2xl p-0 flex flex-col"
      >
        <SheetHeader className="px-6 pt-6 pb-4 shrink-0 border-b border-border">
          <SheetTitle className="font-display text-lg flex items-center gap-2">
            <BookPlus className="w-5 h-5 text-accent" />
            Add Book Manually
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 overflow-hidden">
          <div className="px-6 py-5 space-y-5">
            {/* Title */}
            <div className="space-y-1.5">
              <Label
                htmlFor="manual-title"
                className="text-sm font-sans font-medium"
              >
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="manual-title"
                data-ocid="manual.input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter book title"
                className="font-sans"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
            </div>

            {/* Author */}
            <div className="space-y-1.5">
              <Label
                htmlFor="manual-author"
                className="text-sm font-sans font-medium"
              >
                Author{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="manual-author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Enter author name"
                className="font-sans"
              />
            </div>

            {/* Publisher */}
            <div className="space-y-1.5">
              <Label
                htmlFor="manual-publisher"
                className="text-sm font-sans font-medium"
              >
                Publisher{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="manual-publisher"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="Enter publisher name"
                className="font-sans"
              />
            </div>

            {/* Year */}
            <div className="space-y-1.5">
              <Label
                htmlFor="manual-year"
                className="text-sm font-sans font-medium"
              >
                Year{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="manual-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2023"
                inputMode="numeric"
                className="font-sans"
              />
            </div>

            {/* Cover Photo */}
            <div className="space-y-2">
              <Label className="text-sm font-sans font-medium">
                Book Cover
              </Label>
              <div className="flex items-start gap-4">
                {capturedCover ? (
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={capturedCover}
                      alt="Book cover"
                      className="w-24 h-36 rounded-lg object-cover shadow-sm border border-border"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="font-sans text-xs h-7 px-3"
                      onClick={onCaptureCover}
                    >
                      Retake
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-24 h-36 rounded-lg bg-secondary flex items-center justify-center border border-dashed border-border">
                      <Camera className="w-8 h-8 text-muted-foreground/40" />
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      data-ocid="manual.upload_button"
                      className="font-sans text-xs gap-1.5"
                      onClick={onCaptureCover}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Capture Cover Photo
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Sticky footer */}
        <div className="px-6 pb-6 pt-4 shrink-0 border-t border-border space-y-3">
          <Button
            data-ocid="manual.submit_button"
            className="w-full gap-2 font-sans h-12 text-base"
            onClick={handleSubmit}
            disabled={!title.trim() || isAdding}
          >
            {isAdding ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <BookPlus className="w-5 h-5" />
            )}
            {isAdding ? "Adding…" : "Add to Library"}
          </Button>
          <Button
            data-ocid="manual.cancel_button"
            variant="outline"
            className="w-full font-sans h-11"
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
