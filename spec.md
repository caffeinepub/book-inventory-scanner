# Book Inventory Scanner

## Current State
The app stores books per authenticated user (Internet Identity). Each Principal has their own isolated library. There is no way for two users to share or co-edit the same library.

## Requested Changes (Diff)

### Add
- Shared library linking: a user (the owner) can share their library with another user (the guest)
- `shareLibraryWith(guest: Principal)`: owner authorizes a specific principal to access their library
- `linkToLibrary(ownerPrincipal: Principal)`: guest links themselves to an owner's library (only works if owner has pre-authorized them)
- `unlinkLibrary()`: guest can unlink from shared library, reverting to their own
- `revokeSharedAccess(guest: Principal)`: owner can revoke a guest's access
- `getSharedLibraryInfo()`: returns whether caller is linked to another owner, and who that owner is
- `getAuthorizedGuests()`: owner can see who they've authorized
- All book operations (get, add, remove) resolve the "effective owner" — if the caller is linked to another principal, that principal's book set is used
- Settings page in frontend with:
  - Owner's own Principal ID (copyable)
  - "Share with someone" section: enter a guest's Principal ID to authorize them
  - "Join a shared library" section: enter an owner's Principal ID to link to their library
  - Status showing current link state
  - Unlink / revoke buttons

### Modify
- `getCallerUserBooks`, `addCallerUserBook`, `removeCallerUserBook` — resolve effective owner before operating on bookstore

### Remove
- Nothing removed

## Implementation Plan
1. Add `libraryAuthorized`: Map<Principal, Set<Principal>> — owner → set of authorized guests
2. Add `libraryLinks`: Map<Principal, Principal> — guest → owner
3. Add `resolveEffectiveOwner(caller)` helper
4. Update all book operations to use effective owner
5. Add sharing/linking/unlinking API methods
6. Frontend: add a Settings tab/page with sharing controls
7. Frontend: show a banner when viewing a shared library indicating whose library is being viewed
