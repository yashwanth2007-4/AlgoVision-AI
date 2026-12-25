# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **PII Isolation**: User profile records containing `email` reside strictly at `/users/{userId}/private/profile`, readable only when `request.auth.uid == userId` and writable only when `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **Saved Trace Ownership**: Every document at `/users/{userId}/savedTraces/{traceId}` must have `ownerId == request.auth.uid` and `userId == request.auth.uid`.
3. **Immutable Fields**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation.
4. **Strict Timestamps**: `createdAt` and `updatedAt` must equal `request.time`.
5. **No Shadow Fields**: Create operations enforce `keys().hasAll(...)` and `keys().hasOnly(...)`; update operations enforce `affectedKeys().hasOnly(...)`.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated read of `/users/u1/private/profile` -> `PERMISSION_DENIED`
2. Cross-user read of `/users/u2/private/profile` by `u1` -> `PERMISSION_DENIED`
3. Unverified email write to `/users/u1/private/profile` (`email_verified: false`) -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on profile create -> `PERMISSION_DENIED`
5. Spoofed `uid` (`uid: "u2"`) inside `/users/u1/private/profile` -> `PERMISSION_DENIED`
6. Client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`
7. Oversized `displayName` (>100 chars) on profile create -> `PERMISSION_DENIED`
8. Invalid path ID (`userId` >128 chars or containing spaces/symbols) -> `PERMISSION_DENIED`
9. Mutating `uid` or `createdAt` during profile update -> `PERMISSION_DENIED`
10. Cross-user list query on `/users/u2/savedTraces` by `u1` -> `PERMISSION_DENIED`
11. Creating a `savedTraces` doc with `ownerId: "u2"` under `/users/u1/savedTraces` -> `PERMISSION_DENIED`
12. Creating a `savedTraces` doc with `code` >15,000 chars or invalid `language` enum -> `PERMISSION_DENIED`
