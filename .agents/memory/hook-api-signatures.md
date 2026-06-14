---
name: Generated hook API signatures
description: How to call orval-generated React Query hooks correctly
---

Generated hooks in `@workspace/api-client-react` have different signatures depending on whether the endpoint has parameters:

- Hooks WITHOUT params: `useGetUniverseStats(options?)` where options = `{ query?, request? }`
- Hooks WITH params: `useListGuestbookEntries(params?, options?)` where params is the query/path params object

**Why:** Orval puts params first when the OpenAPI path has parameters defined. Passing `{ query: ... }` as first arg to a parameterized hook fails with TS2353.

**How to apply:** Always check the generated function signature in `lib/api-client-react/src/generated/api.ts`. Use `query` (not `reactQuery`) for React Query options. Pass `undefined` as first arg if you don't need params but do need options.
