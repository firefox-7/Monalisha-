# Security Specification — Monalisha Portfolio Contact Inbox

## 1. Data Invariants
1. **Create-Only Public Drop-Box**: Anyone visiting the portfolio may create a single document under `/contactMessages/{messageId}`, provided all required fields pass strict type, size, key-set, email pattern, and server-timestamp invariants.
2. **Zero Public Read / List / Update / Delete**: `contactMessages` stores recruiter PII (`name`, `email`, `companyRole`, `message`). Public `get`, `list`, `update`, and `delete` operations are unconditionally denied (`if false`) so no visitor can read, scrape, alter, or erase submitted messages.
3. **Strict Path ID Hardening**: Every `messageId` must match `^[a-zA-Z0-9_-]+$` and be at most 128 characters.
4. **No Shadow Fields**: Incoming documents must have exact allowed keys `['name', 'companyRole', 'email', 'message', 'createdAt']`.
5. **Temporal Integrity**: `createdAt` must equal `request.time` (Firestore `serverTimestamp()`). Client-forged timestamps are rejected.
6. **Volumetric Bounds**:
   - `name`: string, 1..120 chars
   - `companyRole`: string, 0..160 chars
   - `email`: string, 5..180 chars, matching `^[^\s@]+@[^\s@]+\.[^\s@]+$`
   - `message`: string, 10..2000 chars

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Public Read (`get`)**: Attempt to read `/contactMessages/msg_1` as unauthenticated user -> DENIED.
2. **Public List (`list`)**: Attempt to query `/contactMessages` collection -> DENIED.
3. **Public Update (`update`)**: Attempt to modify `message` on an existing `/contactMessages/msg_1` -> DENIED.
4. **Public Delete (`delete`)**: Attempt to delete `/contactMessages/msg_1` -> DENIED.
5. **Shadow / Ghost Field**: Create payload including extra key `isAdmin: true` or `reviewed: true` -> DENIED by `hasOnly`.
6. **Missing Required Field**: Create payload omitting `email` or `message` -> DENIED by `hasAll`.
7. **Forged Timestamp**: Create payload setting `createdAt` to a client-supplied string or past timestamp instead of `request.time` -> DENIED.
8. **Invalid Email Format**: Create payload with `email: "not-an-email"` -> DENIED by regex pattern.
9. **Oversized Message (Denial of Wallet)**: Create payload with `message` of 2,500 chars (> 2,000 limit) -> DENIED.
10. **Empty / Short Message**: Create payload with `message: "hi"` (< 10 chars) -> DENIED.
11. **Wrong Field Type**: Create payload with `name: 12345` or `companyRole: ["array"]` -> DENIED.
12. **Poisoned Document ID**: Create at `/contactMessages/invalid$id!with*bad#chars` or > 128-char ID -> DENIED by `isValidId`.
