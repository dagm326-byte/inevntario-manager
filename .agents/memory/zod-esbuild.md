---
name: zod/v4 esbuild resolution failure
description: api-server esbuild can't resolve zod/v4 subpath — use generated schemas from @workspace/api-zod instead
---

Never import `from "zod/v4"` or `from "zod"` directly in `artifacts/api-server/src/routes/`. esbuild bundles the api-server and cannot resolve the `zod/v4` subpath export, and `zod` is not in the api-server's direct dependencies.

**Why:** The api-server's `package.json` does not list `zod` as a dependency, and esbuild's bundler hits a resolution failure for both `zod` and `zod/v4` at build time.

**How to apply:** In api-server route files, import input validation schemas from `@workspace/api-zod` (e.g. `import { CreateSaleBody, ListSalesQueryParams } from "@workspace/api-zod"`). If a schema you need isn't generated, define it in the OpenAPI spec first and re-run codegen.
