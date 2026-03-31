# Book Inventory Scanner

## Current State
New project — no existing code.

## Requested Changes (Diff)

### Add
- ISBN barcode scanning via device camera (EAN-13/Code-128)
- Book lookup by ISBN using Open Library API (via backend HTTP outcalls)
- Personal book library stored per user on the backend
- Add/remove books from the library
- Display book list with cover, title, author, publisher, year, ISBN
- Export library to CSV/Excel (downloadable file, generated in frontend)
- User authentication so each person has their own library

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan

### Backend (Motoko)
- User-authenticated book library storage
- Each book entry: isbn, title, author, publisher, year, coverUrl, description, addedAt
- CRUD operations: addBook, removeBook, getBooks, getBook
- HTTP outcall to Open Library API (`https://openlibrary.org/api/books?bibkeys=ISBN:{isbn}&format=json&jscmd=data`) to fetch book metadata by ISBN

### Frontend
- Scanner view: activates camera, uses ZXing JS library to decode EAN-13 barcodes from camera feed
- On successful scan, calls backend HTTP outcall to look up book data
- Confirm/edit dialog before adding book to library
- Book list view: card grid showing cover image, title, author, year
- Search/filter books by title or author
- Export button: generates and downloads a CSV file of all books
- Auth flow: login required to use the app
