---
name: Session cast TypeScript pattern
description: How to access custom session properties without TS2352
---

Express sessions (`req.session` typed as `Session & Partial<SessionData>`) cannot be directly cast to `Record<string, unknown>` — TS2352 fires because neither type overlaps sufficiently.

**Fix:** Use double cast: `(req.session as unknown as Record<string, unknown>)`.

**Why:** Direct cast fails because `Session` lacks an index signature. The `unknown` intermediate bypasses the overlap check.

**How to apply:** Any route reading custom session properties (like `isAdmin`) should use the double cast pattern.
