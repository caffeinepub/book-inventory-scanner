import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import OutCall "http-outcalls/outcall";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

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

  // State initialization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userBooks = Map.empty<Principal, Set.Set<Book>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Book comparison function for Set operations
  module Book {
    public func compare(book1 : Book, book2 : Book) : { #less; #equal; #greater } {
      Text.compare(book1.isbn, book2.isbn);
    };
  };

  // User profile management functions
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

  // Get current user's books
  public query ({ caller }) func getCallerUserBooks() : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    switch (userBooks.get(caller)) {
      case (null) { [] };
      case (?bookSet) { bookSet.toArray() };
    };
  };

  // Add a book to current user's collection
  public shared ({ caller }) func addCallerUserBook(book : Book) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add books");
    };
    let bookSet = switch (userBooks.get(caller)) {
      case (null) { Set.empty<Book>() };
      case (?existingBooks) { existingBooks };
    };
    bookSet.add(book);
    userBooks.add(caller, bookSet);
  };

  // Remove a book by ISBN from current user's collection
  public shared ({ caller }) func removeCallerUserBook(isbn : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove books");
    };
    switch (userBooks.get(caller)) {
      case (null) {
        Runtime.trap("Book not found");
      };
      case (?bookSet) {
        let filteredBooks = bookSet.filter(func(book) { not Text.equal(book.isbn, isbn) });
        if (filteredBooks.isEmpty()) {
          userBooks.remove(caller);
        } else {
          userBooks.add(caller, filteredBooks);
        };
      };
    };
  };

  // Look up book by ISBN from Open Library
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
