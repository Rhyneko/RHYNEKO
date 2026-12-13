# RHYNEKO Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Zero Identity Exposure**: Neither `/drops/{dropId}` nor `/exchanges/{exchangeId}` may contain PII fields (`email`, `displayName`, `phone`, `photoURL`).
2. **Ownership Integrity**: Every created `Drop` must bind `senderUid == request.auth.uid` with verified email (`request.auth.token.email_verified == true`), `status == 'available'`, `timesExchanged == 0`, `resonances == 0`, and server timestamps (`request.time`).
3. **Private Exchange Shelf**: `/exchanges/{exchangeId}` documents are strictly readable, listable, updatable, and deletable only by `ownerUid == request.auth.uid`.
4. **Atomic Trade Guarantee**: Creating an `Exchange` requires both `sentDropId` (via `existsAfter`) and `receivedDropId` (via `exists`) to exist in `/drops`.
5. **Terminal State & Action Isolation**: Archived drops (`status == 'archived'`) cannot be reactivated or updated. Non-owners can only increment `timesExchanged` or `resonances` by exact `+1` via strict `affectedKeys().hasOnly(...)` action branches.
6. **Path & Size Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars) and every string field enforces explicit `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Drop Create**: Unauthenticated user tries to create `/drops/drop_1`.
2. **Identity Spoofing on Drop**: Signed-in user A creates `/drops/drop_2` with `senderUid: "user_B"`.
3. **Unverified Email Write**: Signed-in user with `email_verified: false` attempts to create a drop.
4. **Shadow Field Injection**: User injects `isAdmin: true` or `verified: true` on `/drops/drop_3`.
5. **Counter Tampering on Create**: User creates a drop with `timesExchanged: 999` or `resonances: 500`.
6. **Timestamp Spoofing**: User sets `createdAt` to a past/future client timestamp instead of `request.time`.
7. **ID Poisoning**: User creates `/drops/invalid$id*with*bad*chars` or >128 char ID.
8. **Resource Exhaustion (1MB String)**: User submits `moodNote` with 10,000 characters (> 200 max).
9. **Blanket Pool Scraping**: User queries `/drops` without `where('status', '==', 'available')`.
10. **Self-Resonance / Title Tampering**: Recipient tries to update `title` or `senderUid` when claiming/resonating on someone else's drop.
11. **Exchange Shelf Snooping**: User B tries to `get` or `list` User A's `/exchanges` documents.
12. **Orphaned Exchange Fraud**: User creates `/exchanges/ex_1` referencing a non-existent `sentDropId` or `receivedDropId`.
