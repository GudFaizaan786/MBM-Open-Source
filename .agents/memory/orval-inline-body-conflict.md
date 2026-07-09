---
name: Orval inline-body conflict
description: Orval v8 generates duplicate TypeScript type names when request bodies are defined as inline anonymous schemas in OpenAPI — convert to named $ref schemas to fix.
---

When two paths both use inline anonymous body schemas (e.g. `requestBody: content: application/json: schema: type: object`), Orval generates the same TypeScript type name for both (e.g. `AddReactionBody` collides with itself). This causes TS2300 duplicate identifier errors.

**Fix:** Convert every inline anonymous request body to a named schema in the `components/schemas` section of `openapi.yaml`, then reference it with `$ref`. Do this for all new endpoints upfront to avoid the issue.

**Why:** Orval derives type names from the operation ID + "Body" suffix, so two operations in the same tag with similar names can collide if the schema is anonymous.

**How to apply:** When writing new OpenAPI paths, always define request body shapes as named `$ref` schemas. Never use inline anonymous objects for request bodies.
