# Reference material — not app code

Everything under this directory is UI/UX reference extracted from `CENTOP Academy — Implementation Pack.md` (now retired). It is not part of the pnpm workspace, is not linted/typechecked/built by `turbo`, and is not copied into any Docker image — it exists purely to be read and copied from while porting pages, per `docs/page-prompts.md`.

- **`lovable/`** — the exact Lovable-exported prototype source (TanStack Router + React + Tailwind + shadcn/ui): routes, components, CSS, and the business-logic `lib/*` files (with their existing Vitest tests) that should be *moved into the API's domain layer*, not ported into the web app. Binary assets aren't reproduced here (4 photos in `src/assets/`, `public/favicon.ico`) — pull those from `centop-ui-kit-full.zip`. `bun.lock` is also excluded; this repo uses pnpm.
- **`standalone/`** — static HTML/CSS/JS replicas of every page, used only as a pixel-diff reference (`app.js` + `pages.js` + `centop.css` + one `.html` file per route).

**Exception:** the course builder (`/teach`'s builder UI) does *not* port from `reference/lovable/src/components/course-builder.tsx` — that layout was superseded. Its approved replacement lives at `docs/reference/course-builder.css` / `course-builder.js`; only `course-builder.ts`'s and `course-access.ts`'s pure domain logic (not the `.tsx` layout) should be reused from this directory.
