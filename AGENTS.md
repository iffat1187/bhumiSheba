<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Calling-agent marketing development workflow

This repository is intended for the independent calling-agent marketing site. The homepage introduces the calling agent and the other confirmed features of the product.

### Before editing

- Read `README.md` and verify it matches the selected app and branch. Use the installed Next.js documentation for framework conventions.
- Inspect `git status` and the affected code. Summarize the plan before a user-facing or multi-file change. Start from `main` on a feature branch and preserve existing workspace edits.

### Code and content

- Apply Ponytail to keep the implementation focused. Follow Vercel React Best Practices for Next.js and the shadcn/ui skill for component choices and composition.
- Keep public App Router pages as Server Components. Put search state, browser APIs, and event handlers in client components where they are needed.
- Reuse shared shadcn/ui components and Tailwind design tokens. Give controls accessible names, visible keyboard focus, and enough space at phone widths.
- Base copy, calls to action, and demos on confirmed product capabilities and destinations. Label illustrative content clearly. Keep credentials server-side and local environment files out of Git.
- Keep changes focused. Add or update regression tests when behavior changes and update the README when setup or usage changes.

### Verify before pushing

Use Node.js 24 or newer and install the locked dependencies with `npm ci`. Follow the README for local environment values. Use `npm.cmd` in Windows PowerShell if script execution blocks `npm`.

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd exec -- tsc --noEmit --incremental false
git diff --check
git diff --cached --check
git diff --check main...HEAD
```

- Run the build before the standalone type check so Next.js can generate its route types. Fix failing checks and rerun them before publishing the branch.
- Verify the homepage at phone and desktop widths. Test keyboard navigation, section links, and the main call to action. For interactive demos or forms, test the affected behavior and report any dependency that prevented an end-to-end check.
- Review the diff and `git status` before pushing. Write imperative commit messages that name the change. For work awaiting local review, keep the branch local until the owner approves. Open a draft PR against `main` after approval with a summary, check results, and screenshots for visible changes.
