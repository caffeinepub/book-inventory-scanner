import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import OutCall "http-outcalls/outcall";
import Iter "mo:core/Iter";
import List "mo:core/List";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Book type definition
  type Book = {
    isbn : Text;
    title : Text;
    author : Text;
    publisher : Text;
    year : Text;
    coverUrl : Text;
    description : Text;
  };

  // User profile type definition
  public type UserProfile = {
    name : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userBooks = Map.empty<Principal, Set.Set<Book>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Shared library state:
  // libraryAuthorized: owner -> set of authorized guests
  let libraryAuthorized = Map.empty<Principal, Set.Set<Principal>>();
  // libraryLinks: guest -> owner (the library they are linked to)
  let libraryLinks = Map.empty<Principal, Principal>();

  // Book comparison function for Set operations
  module Book {
    public func compare(book1 : Book, book2 : Book) : { #less; #equal; #greater } {
      Text.compare(book1.isbn, book2.isbn);
    };
  };

  // ---- Utility functions ----

  // Helper function to resolve the caller's effective owner based on shared library links
  func resolveEffectiveOwner(caller : Principal) : Principal {
    switch (libraryLinks.get(caller)) {
      case (null) { caller };
      case (?owner) { owner };
    };
  };

  // Return true if guest is authorized by owner
  func isAuthorizedGuest(owner : Principal, guest : Principal) : Bool {
    switch (libraryAuthorized.get(owner)) {
      case (null) { false };
      case (?guests) { guests.contains(guest) };
    };
  };

  // Verify that caller has access to the effective owner's library
  // Returns the effective owner if authorized, traps otherwise
  func verifyLibraryAccess(caller : Principal) : Principal {
    let owner = resolveEffectiveOwner(caller);
    // If caller is the owner, they have access
    if (Principal.equal(caller, owner)) {
      return owner;
    };
    // If caller is linked to owner, verify they are still authorized
    if (not isAuthorizedGuest(owner, caller)) {
      Runtime.trap("Unauthorized: You no longer have access to this library");
    };
    owner
  };

  // Find function for Sets
  func findBook(books : Set.Set<Book>, isbn : Text) : ?Book {
    var result : ?Book = null;
    for (book in books.values()) {
      if (Text.equal(book.isbn, isbn)) {
        result := ?book;
      };
    };
    result;
  };

  // ---- Library sharing API ----

  // Owner authorizes a guest to access their library
  public shared ({ caller }) func shareLibraryWith(guest : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can share libraries");
    };
    if (Principal.equal(caller, guest)) {
      Runtime.trap("Cannot share with yourself");
    };
    let guestSet = switch (libraryAuthorized.get(caller)) {
      case (null) { Set.empty<Principal>() };
      case (?s) { s };
    };
    guestSet.add(guest);
    libraryAuthorized.add(caller, guestSet);
  };

  // Owner revokes a guest's authorization
  public shared ({ caller }) func revokeSharedAccess(guest : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can revoke access");
    };
    switch (libraryAuthorized.get(caller)) {
      case (null) {};
      case (?guestSet) {
        let updated = guestSet.filter(func(p) { not Principal.equal(p, guest) });
        if (updated.isEmpty()) {
          libraryAuthorized.remove(caller);
        } else {
          libraryAuthorized.add(caller, updated);
        };
      };
    };
    // Also unlink the guest if they are currently linked to this owner
    switch (libraryLinks.get(guest)) {
      case (?owner) {
        if (Principal.equal(owner, caller)) {
          libraryLinks.remove(guest);
        };
      };
      case (null) {};
    };
  };

  // Guest links themselves to an owner's library (only if owner has authorized them)
  public shared ({ caller }) func linkToLibrary(owner : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can link to libraries");
    };
    if (Principal.equal(caller, owner)) {
      Runtime.trap("Cannot link to yourself");
    };

    // Check if already linked
    switch (libraryLinks.get(caller)) {
      case (?currentOwner) {
        if (Principal.equal(currentOwner, owner)) {
          Runtime.trap("Already linked to this library");
        } else {
          Runtime.trap("You are currently linked to another library. Please unlink first if you want to change.");
        };
      };
      case (null) {
        // Not currently linked - verify authorization before linking
        if (not isAuthorizedGuest(owner, caller)) {
          Runtime.trap("Unauthorized: You have not been authorized by this library owner");
        };
        libraryLinks.add(caller, owner);
      };
    };
  };

  // Remove authorization for a previously shared address
  public shared ({ caller }) func removeAuthorizedAddress(guest : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove authorized addresses");
    };
    switch (libraryAuthorized.get(caller)) {
      case (null) {
        Runtime.trap("No authorized addresses found");
      };
      case (?guestSet) {
        if (not guestSet.contains(guest)) {
          Runtime.trap("Address not found in authorized list");
        };
        let updated = guestSet.filter(func(p) { not Principal.equal(p, guest) });
        if (updated.isEmpty()) {
          libraryAuthorized.remove(caller);
        } else {
          libraryAuthorized.add(caller, updated);
        };
      };
    };
    // Remove active link if present
    switch (libraryLinks.get(guest)) {
      case (?owner) {
        if (Principal.equal(owner, caller)) {
          libraryLinks.remove(guest);
        };
      };
      case (null) {};
    };
  };

  // Guest unlinks from shared library
  public shared ({ caller }) func unlinkLibrary() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlink from libraries");
    };
    libraryLinks.remove(caller);
  };

  // Returns information about the library's shared state for the current user
  public query ({ caller }) func getSharedLibraryInfo() : async {
    linkedOwner : ?Principal;
    authorizedGuests : [Principal];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view library info");
    };
    let linkedOwner = libraryLinks.get(caller);
    let authorizedGuests = switch (libraryAuthorized.get(caller)) {
      case (null) { [] };
      case (?s) { s.toArray() };
    };
    { linkedOwner; authorizedGuests };
  };

  // --- User profile management ---

  // Available shared methods for managing user profiles
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // --- Book operations using effective owner (with shared library support) ---

  public type AddBookInput = {
    isbn : Text;
    title : Text;
    author : Text;
    publisher : Text;
    year : Text;
    coverUrl : Text;
    description : Text;
  };

  public type BookUpdate = {
    isbn : Text;
    updates : BookUpdates;
  };

  public type BookUpdates = {
    #title : Text;
    #author : Text;
    #publisher : Text;
    #year : Text;
    #coverUrl : Text;
    #description : Text;
  };

  // Get books for the current user, or the linked owner's books
  public query ({ caller }) func getCallerUserBooks() : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    let owner = verifyLibraryAccess(caller);
    switch (userBooks.get(owner)) {
      case (null) { [] };
      case (?bookSet) { bookSet.toArray() };
    };
  };

  // Add a new book for the current user (or linked owner)
  public shared ({ caller }) func addCallerUserBook(input : AddBookInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add books");
    };
    let owner = verifyLibraryAccess(caller);
    let currentBooksSet : Set.Set<Book> = switch (userBooks.get(owner)) {
      case (null) { Set.empty<Book>() };
      case (?existingBooks) { existingBooks };
    };
    let book : Book = {
      isbn = input.isbn;
      title = input.title;
      author = input.author;
      publisher = input.publisher;
      year = input.year;
      coverUrl = input.coverUrl;
      description = input.description;
    };
    currentBooksSet.add(book);
    userBooks.add(owner, currentBooksSet);
  };

  // Remove a book by ISBN for the current user (or linked owner)
  public shared ({ caller }) func removeCallerUserBook(isbn : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove books");
    };
    let owner = verifyLibraryAccess(caller);
    switch (userBooks.get(owner)) {
      case (null) {
        Runtime.trap("Book not found");
      };
      case (?bookSet) {
        let filteredBooks = bookSet.filter(func(book) { not Text.equal(book.isbn, isbn) });
        if (filteredBooks.isEmpty()) {
          userBooks.remove(owner);
        } else {
          userBooks.add(owner, filteredBooks);
        };
      };
    };
  };

  // Helper function to replace a specific book in a set by ISBN
  func replaceBookByIsbn(bookSet : Set.Set<Book>, isbn : Text, newBook : Book) : Set.Set<Book> {
    let newBookList = List.empty<Book>();
    for (book in bookSet.values()) {
      if (Text.equal(book.isbn, isbn)) {
        newBookList.add(newBook);
      } else {
        newBookList.add(book);
      };
    };
    Set.fromArray<Book>(newBookList.toArray());
  };

  // Update set fields of a book
  public shared ({ caller }) func updateCallerUserBook(update : BookUpdate) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update books");
    };
    let owner = verifyLibraryAccess(caller);
    // Get the current set and look for the book
    let currentBooksSet = switch (userBooks.get(owner)) {
      case (null) { Runtime.trap("No books found for user") };
      case (?books) {
        if (books.isEmpty()) {
          Runtime.trap("No books found for user");
        } else {
          books;
        };
      };
    };
    // Find the book by ISBN
    let originalBook = findBook(currentBooksSet, update.isbn);
    switch (originalBook) {
      case (null) { Runtime.trap("Book not found for update") };
      case (?book) {
        let updatedBook = switch (update.updates) {
          case (#title newTitle) {
            { book with title = newTitle };
          };
          case (#author newAuthor) {
            { book with author = newAuthor };
          };
          case (#publisher newPublisher) {
            { book with publisher = newPublisher };
          };
          case (#year newYear) {
            { book with year = newYear };
          };
          case (#coverUrl newCoverUrl) {
            { book with coverUrl = newCoverUrl };
          };
          case (#description newDescription) {
            { book with description = newDescription };
          };
        };
        // Replace the book in the set
        let updatedSet = replaceBookByIsbn(currentBooksSet, update.isbn, updatedBook);
        userBooks.add(owner, updatedSet);
      };
    };
  };

  // Fetch book data from Open Library by ISBN
  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func lookupBookByIsbn(isbn : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can lookup books");
    };
    let url = "https://openlibrary.org/api/books?bibkeys=ISBN:".concat(isbn);
    let callUrl = url.concat("&format=json&jscmd=data");
    await OutCall.httpGetRequest(callUrl, [], transform);
  };
};
