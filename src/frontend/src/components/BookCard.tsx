import { Badge } from "@/components/ui/badge";
import { BookOpen } from "lucide-react";
import type { Book } from "../backend";

interface BookCardProps {
  book: Book;
  onClick: (book: Book) => void;
  index: number;
}

export default function BookCard({ book, onClick, index }: BookCardProps) {
  return (
    <button
      type="button"
      data-ocid={`library.item.${index}`}
      className="book-card text-left w-full group rounded-xl overflow-hidden bg-card border border-border shadow-xs hover:shadow-book focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => onClick(book)}
    >
      {/* Cover */}
      <div className="relative aspect-[2/3] bg-secondary overflow-hidden">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt={`Cover of ${book.title}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = "none";
              const fallback = target.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = "flex";
            }}
          />
        ) : null}
        <div
          className="w-full h-full items-center justify-center"
          style={{ display: book.coverUrl ? "none" : "flex" }}
        >
          <BookOpen className="w-12 h-12 text-muted-foreground/40" />
        </div>
        {book.year ? (
          <div className="absolute top-2 right-2">
            <Badge
              variant="secondary"
              className="text-xs font-sans bg-black/60 text-white border-0 backdrop-blur-sm"
            >
              {book.year}
            </Badge>
          </div>
        ) : null}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-display text-sm font-semibold leading-tight line-clamp-2 text-foreground mb-1">
          {book.title}
        </h3>
        <p className="text-xs text-muted-foreground font-sans truncate">
          {book.author}
        </p>
      </div>
    </button>
  );
}
