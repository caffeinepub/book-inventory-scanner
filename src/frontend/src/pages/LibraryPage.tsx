import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Download, Link2, ScanLine, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Book } from "../backend";
import BookCard from "../components/BookCard";
import BookDetailSheet from "../components/BookDetailSheet";
import { useGetBooks, useGetSharedLibraryInfo } from "../hooks/useQueries";
import { exportBooksToCSV } from "../utils/csvExport";

interface LibraryPageProps {
  onStartScanning: () => void;
}

export default function LibraryPage({ onStartScanning }: LibraryPageProps) {
  const { data: books = [], isLoading } = useGetBooks();
  const { data: sharingInfo } = useGetSharedLibraryInfo();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const linkedOwner = sharingInfo?.linkedOwner;

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.includes(searchQuery),
  );

  const handleExport = () => {
    if (books.length === 0) {
      toast.info("No books to export yet.");
      return;
    }
    exportBooksToCSV(books);
    toast.success(`Exported ${books.length} books to CSV`);
  };

  const handleBookClick = (book: Book) => {
    setSelectedBook(book);
    setShowDetail(true);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Shared library banner */}
      {linkedOwner && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="shrink-0 flex items-center gap-2 px-4 py-2 bg-accent/15 border-b border-accent/30"
        >
          <Link2 className="w-3.5 h-3.5 text-accent-foreground shrink-0" />
          <p className="text-xs font-sans text-accent-foreground">
            Viewing shared library ·{" "}
            <span className="font-mono">
              {linkedOwner.toString().slice(0, 8)}…
            </span>
          </p>
        </motion.div>
      )}

      {/* Search + Export bar */}
      <div className="shrink-0 px-4 pt-4 pb-3 bg-background">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              data-ocid="library.search_input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or author…"
              className="pl-9 h-10 font-sans bg-card"
            />
          </div>
          <Button
            data-ocid="library.export_button"
            variant="outline"
            size="icon"
            onClick={handleExport}
            className="shrink-0 h-10 w-10"
            title="Export to CSV"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {isLoading ? (
          <div
            data-ocid="library.loading_state"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-1"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
              <div key={i} className="rounded-xl overflow-hidden">
                <Skeleton className="aspect-[2/3] w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <motion.div
            data-ocid="library.empty_state"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full min-h-[60dvh] text-center px-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-secondary flex items-center justify-center mb-5 shadow-xs">
              <BookOpen className="w-10 h-10 text-muted-foreground/50" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
              Your library awaits
            </h2>
            <p className="text-sm text-muted-foreground font-sans mb-6 max-w-xs leading-relaxed">
              Start building your personal book collection by scanning ISBN
              barcodes.
            </p>
            <Button
              data-ocid="library.scan_button"
              onClick={onStartScanning}
              className="gap-2 font-sans px-6"
            >
              <ScanLine className="w-4 h-4" />
              Scan Your First Book
            </Button>
          </motion.div>
        ) : filteredBooks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center min-h-[40dvh] text-center px-8"
          >
            <Search className="w-10 h-10 text-muted-foreground/30 mb-4" />
            <p className="text-base font-display font-medium text-foreground mb-1">
              No results found
            </p>
            <p className="text-sm text-muted-foreground font-sans">
              No books match &ldquo;{searchQuery}&rdquo;
            </p>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-1"
            >
              {filteredBooks.map((book, idx) => (
                <motion.div
                  key={book.isbn}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: idx * 0.04 }}
                >
                  <BookCard
                    book={book}
                    onClick={handleBookClick}
                    index={idx + 1}
                  />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <BookDetailSheet
        book={selectedBook}
        isOpen={showDetail}
        onClose={() => {
          setShowDetail(false);
          setSelectedBook(null);
        }}
      />
    </div>
  );
}
