# Security Specification: Dār al-Waḥī Private TikTok Creator Studio

## 1. Data Invariants

1. **Single-Owner Exclusive Access**: Only an authenticated user whose verified Google email is `kulfiboi99@gmail.com` (`request.auth.token.email == 'kulfiboi99@gmail.com' && request.auth.token.email_verified == true`) may read, list, create, update, or delete any document in `/creator_statuses` or `/creator_drafts`.
2. **Ownership Binding**: Every document stores `ownerId == request.auth.uid`. `ownerId` is immutable after creation and enforced on all reads, list queries (`resource.data.ownerId == request.auth.uid`), updates, and deletes.
3. **Path ID Hardening**: All document IDs (`itemKey`, `draftId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters. For `/creator_statuses/{itemKey}`, `incoming().itemKey == itemKey`.
4. **Strict Schema & No Shadow Fields**: Only keys declared in `firebase-blueprint.json` are permitted (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` + `isValid[Entity](incoming())` on update).
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain unchanged on update. `updatedAt` must equal `request.time` on both create and update.
6. **Volumetric Bounds**: Every string field enforces strict `.size()` limits matching `firebase-blueprint.json` to prevent Denial-of-Wallet payload bloat.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)

1. **Unauthenticated Read/List**: Anonymous visitor attempts `getDoc` or `getDocs` on `/creator_statuses` or `/creator_drafts`.
2. **Non-Owner Authenticated Read**: Signed-in Google user (`other@example.com`, verified) attempts to read or list `/creator_drafts`.
3. **Email Spoofing (Unverified Owner Email)**: Token has `email: "kulfiboi99@gmail.com"` with `email_verified: false`.
4. **Shadow Field Injection on Create**: Owner creates a `creator_drafts` document containing an extra ghost key `{ "isAdmin": true }`.
5. **Shadow Field Injection on Update**: Owner updates a `creator_statuses` document adding `{ "publishedPublicly": true }`.
6. **Identity Spoofing (`ownerId` Mismatch)**: Owner attempts to create a draft with `ownerId: "another-uid-123"`.
7. **Immutable Field Tampering (`createdAt` / `ownerId`)**: Owner updates an existing draft attempting to backdate `createdAt` or reassign `ownerId`.
8. **Client-Forged Timestamp**: Owner creates or updates a document passing a hardcoded client `Timestamp` instead of `serverTimestamp()` (`request.time`).
9. **Path Variable Poisoning**: Owner attempts to write `/creator_statuses/../../admin$bad_id` or an ID exceeding 128 chars.
10. **Enum Violation (`status` Poisoning)**: Owner writes `/creator_statuses/athar-01` with `status: "published_viral"`.
11. **Volumetric Overflow (Denial of Wallet)**: Owner writes `englishText` exceeding `6000` characters or `source` exceeding `400` characters.
12. **Unscoped List Query**: Authenticated user executes a collection list query without `where('ownerId', '==', auth.uid)` against a document with a different `ownerId` (or non-owner queries the collection).
