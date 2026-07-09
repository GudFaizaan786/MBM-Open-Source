---
name: Reaction summary endpoint
description: GET /repos/:id/reactions/summary is a custom server endpoint NOT in the OpenAPI spec; used by repo-detail.tsx via raw useQuery rather than a generated hook.
---

The OpenAPI spec defines POST and DELETE for reactions, but no GET. The `repo-detail` page needs to display the current reaction state, so a GET summary endpoint was added directly to `reactions.ts` without going through the spec/codegen cycle.

**Pattern used:** `useQuery({ queryKey: ["reactions", repoId], queryFn: () => fetch(...) })` — direct fetch, not an Orval-generated hook.

**Why:** Adding a GET endpoint to the spec would require running codegen and risked introducing another Orval naming collision. The custom fetch is simpler and type-safe enough with local typing.

**How to apply:** If the generated hooks don't cover a needed read endpoint, use `useQuery` with a direct `fetch()` call. Key by `["reactions", repoId]` so invalidations can target it precisely.
