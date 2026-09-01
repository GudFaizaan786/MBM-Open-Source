---
name: GitHub push through connector
description: Authenticated GitHub API writes can be throttled by the Replit proxy during high-volume repository synchronization.
---

Prefer a normal authenticated Git push when available. If repository writes must use the GitHub connector, avoid hundreds of blob requests; the Replit proxy may return a Cloudflare 403 before GitHub receives the request. A clean local commit does not mean the remote ref advanced.

**Why:** High-volume Git object uploads triggered a proxy security throttle while ordinary GitHub reads and some earlier writes still worked.

**How to apply:** Verify the remote branch SHA after every push attempt, use the smallest atomic Git Data API sequence practical, and never report success until the remote ref points at the new commit.