import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Book } from "../backend";
import { useActor } from "./useActor";

export function useGetBooks() {
  const { actor, isFetching } = useActor();
  return useQuery<Book[]>({
    queryKey: ["books"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerUserBooks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddBook() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (book: Book) => {
      if (!actor) throw new Error("Not connected");
      return actor.addCallerUserBook(book);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useRemoveBook() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (isbn: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.removeCallerUserBook(isbn);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useGetSharedLibraryInfo() {
  const { actor, isFetching } = useActor();
  return useQuery<{
    authorizedGuests: Array<Principal>;
    linkedOwner?: Principal;
  }>({
    queryKey: ["sharedLibraryInfo"],
    queryFn: async () => {
      if (!actor) return { authorizedGuests: [] };
      return actor.getSharedLibraryInfo();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useShareLibraryWith() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (guest: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.shareLibraryWith(guest);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedLibraryInfo"] });
    },
  });
}

export function useRevokeSharedAccess() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (guest: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.revokeSharedAccess(guest);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedLibraryInfo"] });
    },
  });
}

export function useLinkToLibrary() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (owner: Principal) => {
      if (!actor) throw new Error("Not connected");
      return actor.linkToLibrary(owner);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedLibraryInfo"] });
      queryClient.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useUnlinkLibrary() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.unlinkLibrary();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedLibraryInfo"] });
      queryClient.invalidateQueries({ queryKey: ["books"] });
    },
  });
}
