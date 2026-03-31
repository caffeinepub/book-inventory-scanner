import type { Book } from "../backend";

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportBooksToCSV(books: Book[]): void {
  const headers = [
    "ISBN",
    "Title",
    "Author",
    "Publisher",
    "Year",
    "Description",
  ];

  const rows = books.map((book) =>
    [
      book.isbn,
      book.title,
      book.author,
      book.publisher,
      book.year,
      book.description,
    ]
      .map(escapeCSV)
      .join(","),
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "my-library.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
