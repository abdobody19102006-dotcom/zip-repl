---
name: object-storage-web tsconfig composite requirement
description: lib/object-storage-web must have composite:true to be a project reference
---

`lib/object-storage-web` requires `composite: true`, `declarationMap: true`, and `emitDeclarationOnly: true` in its `tsconfig.json` to be usable as a TypeScript project reference from artifact packages (TS6306 otherwise).

**Why:** TS6306 "Referenced project must have setting composite: true" fires when an artifact's tsconfig.json lists a lib in `references` that lacks `composite: true`.

**How to apply:** Any new lib in `lib/` that will be referenced from artifacts must include composite settings. The lib must also appear in root `tsconfig.json` references.
