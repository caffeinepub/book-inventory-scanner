import type { Book } from "../backend";

interface OpenLibraryAuthor {
  name: string;
}

interface OpenLibraryCover {
  medium?: string;
  small?: string;
  large?: string;
}

interface OpenLibraryBook {
  title?: string;
  authors?: OpenLibraryAuthor[];
  publishers?: { name: string }[];
  publish_date?: string;
  cover?: OpenLibraryCover;
  notes?: string | { value: string };
  identifiers?: {
    isbn_13?: string[];
    isbn_10?: string[];
  };
  description?: string | { value: string };
}

interface OpenLibraryResponse {
  [key: string]: OpenLibraryBook;
}

export function parseOpenLibraryResponse(
  json: string,
  isbn: string,
): Book | null {
  try {
    const data: OpenLibraryResponse = JSON.parse(json);

    let bookData: OpenLibraryBook | undefined;
    const isbnKey = `ISBN:${isbn}`;

    if (data[isbnKey]) {
      bookData = data[isbnKey];
    } else {
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        bookData = data[firstKey];
      }
    }

    if (!bookData) return null;

    const title = bookData.title || "Unknown Title";
    const author = bookData.authors?.[0]?.name || "Unknown Author";
    const publisher = bookData.publishers?.[0]?.name || "";

    const publishDateStr = bookData.publish_date || "";
    const yearMatch = publishDateStr.match(/\d{4}/);
    const year = yearMatch ? yearMatch[0] : "";

    const coverUrl =
      bookData.cover?.medium ||
      bookData.cover?.large ||
      bookData.cover?.small ||
      "";

    let description = "";
    if (bookData.notes) {
      if (typeof bookData.notes === "string") {
        description = bookData.notes;
      } else if (
        typeof bookData.notes === "object" &&
        "value" in bookData.notes
      ) {
        description = bookData.notes.value;
      }
    } else if (bookData.description) {
      if (typeof bookData.description === "string") {
        description = bookData.description;
      } else if (
        typeof bookData.description === "object" &&
        "value" in bookData.description
      ) {
        description = bookData.description.value;
      }
    }

    return {
      isbn,
      title,
      author,
      publisher,
      year,
      coverUrl,
      description,
    };
  } catch (err) {
    console.error("Failed to parse Open Library response:", err);
    return null;
  }
}
