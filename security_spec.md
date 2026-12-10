# Security Specification (Phase 0)

## Data Invariants
1. Every user profile in `/users/{userId}` has `uid == request.auth.uid`, contains no email/phone PII, and matches a reserved lowercase entry in `/usernames/{usernameLower}`.
2. Every `/globalMessages/{messageId}` write requires an authenticated user whose `authorId == request.auth.uid`, `authorName` matches their registered profile username, and `createdAt == request.time`.
3. Every `/parties/{partyId}` creation atomically creates an owner membership document at `/parties/{partyId}/members/{request.auth.uid}` (`existsAfter`).
4. Reading or writing `/parties/{partyId}/messages/{messageId}` requires membership in `/parties/{partyId}/members/{request.auth.uid}`.
5. Listing `/parties`, `/partyCodes`, `/users`, or `/usernames` globally is denied; users only list `/userParties/{request.auth.uid}/rooms` for their own rooms, `/globalMessages` for public chat, and `/parties/{partyId}/messages` for parties they belong to.

## Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/globalMessages/msg1`
2. Unauthenticated create on `/users/u1`
3. Spoofed `authorId` on `/globalMessages/msg1` (`authorId != request.auth.uid`)
4. Spoofed `authorName` on `/globalMessages/msg1` (`authorName != users[uid].username`)
5. Backdated `createdAt` timestamp on `/globalMessages/msg1` (`createdAt != request.time`)
6. Oversized message text (`> 500` chars) on `/globalMessages/msg1`
7. Shadow ghost field (`isAdmin: true`) on `/users/{uid}` or `/parties/{partyId}`
8. Non-member `get` or `list` on `/parties/{partyId}/messages`
9. Non-member `create` on `/parties/{partyId}/messages/{msgId}`
10. Creating `/parties/{partyId}` without atomic owner membership doc in `/parties/{partyId}/members/{uid}`
11. Listing `/parties` or `/partyCodes` to scrape private rooms or join codes
12. Deleting another user's `/globalMessages/{msgId}` or reading another user's `/userParties/{otherUid}/rooms`
