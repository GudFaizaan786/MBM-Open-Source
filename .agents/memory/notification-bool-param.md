---
name: Notification boolean query param
description: useGetNotifications accepts unreadOnly as boolean (TypeScript), but Express receives it as the string "true" in req.query — both sides must be consistent.
---

The generated hook type for `useGetNotifications` is `{ unreadOnly?: boolean }`. Orval serializes `true` → `?unreadOnly=true` (a string) in the URL. The Express handler correctly checks `req.query.unreadOnly === "true"` (string comparison).

**Why:** HTTP query strings are always strings. Passing `unreadOnly: "true"` (string) directly in the hook call causes TS2322 type error; pass `true` (boolean) and let Orval serialize it.

**How to apply:** Always pass boolean values to generated hooks; never pass `"true"` / `"false"` strings to boolean params. Server handlers should use `=== "true"` string comparison for query params.
