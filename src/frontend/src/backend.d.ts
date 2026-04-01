import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface AddBookInput {
    title: string;
    isbn: string;
    publisher: string;
    year: string;
    description: string;
    author: string;
    coverUrl: string;
}
export type BookUpdates = {
    __kind__: "title";
    title: string;
} | {
    __kind__: "publisher";
    publisher: string;
} | {
    __kind__: "year";
    year: string;
} | {
    __kind__: "description";
    description: string;
} | {
    __kind__: "author";
    author: string;
} | {
    __kind__: "coverUrl";
    coverUrl: string;
};
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface BookUpdate {
    isbn: string;
    updates: BookUpdates;
}
export interface Book {
    title: string;
    isbn: string;
    publisher: string;
    year: string;
    description: string;
    author: string;
    coverUrl: string;
}
export interface UserProfile {
    name: string;
}
export interface http_header {
    value: string;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCallerUserBook(input: AddBookInput): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserBooks(): Promise<Array<Book>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSharedLibraryInfo(): Promise<{
        authorizedGuests: Array<Principal>;
        linkedOwner?: Principal;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    linkToLibrary(owner: Principal): Promise<void>;
    lookupBookByIsbn(isbn: string): Promise<string>;
    removeAuthorizedAddress(guest: Principal): Promise<void>;
    removeCallerUserBook(isbn: string): Promise<void>;
    revokeSharedAccess(guest: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    shareLibraryWith(guest: Principal): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    unlinkLibrary(): Promise<void>;
    updateCallerUserBook(update: BookUpdate): Promise<void>;
}
