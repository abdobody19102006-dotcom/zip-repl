---
name: Storage route Zod pattern
description: How to handle Zod validation in storage routes without importing from api-zod
---

Codegen adds TypeScript types to api-zod only when a schema is referenced by an OpenAPI path response/request body. Schemas only under `components/schemas` (not referenced by a path) do NOT generate Zod validators.

**Rule:** Define inline Zod schemas directly in `storage.ts` using `import { z } from "zod/v4"` rather than importing from `@workspace/api-zod`.

**Why:** Importing types-only schemas as Zod validators caused TS2693 (value used as type). Inline schemas compile cleanly.

**How to apply:** Any storage endpoint needing request validation should define Zod schemas locally in the route file.
