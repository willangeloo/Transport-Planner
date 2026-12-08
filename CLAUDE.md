# Transport Planner: Project Guide

> Read this whole file before any task. If something here is wrong or missing, say so and propose an edit.

## 1. Overview
- **Purpose:** **Transport HUB** is a single-file HTML app (`Route Planner.html`, no backend, runs in Chrome/Edge) for a transport department. Planners load daily planning and RESOURCES Excel files, see drops on a map by bay, move/defer/insert/split orders, produce a change report, organise the JDE check-sheet PDFs, plan uplifts, and follow POD and daily processes.
- **Status:** BETA. Current version is `APP_VERSION` in `Route Planner.html` (v0.13.05 at the time of writing). The README's version line can lag; the file is the truth.
- **Users:** planners with roles Dev, Master, Manager, User, Viewer, read from `MASTER_DATA/users.json`. See `docs/users-config.md`.
- **Constraint:** everything runs in the browser; the app reads company files at runtime from a shared folder the user links (File System Access API). A future backend is sketched in `docs/backend-blueprint.md`.

## 2. Repository map
| Path | Contents |
|---|---|
| `Route Planner.html` | The whole app (HTML + CSS + JS, ~630 KB). One file name for every version |
| `docs/` | `user-guide.md` (with `docs/img` screenshots), `CHANGELOG.md`, `users-config.md`, `backend-blueprint.md`, `review-plan.md`, `presentation.html` |
| `demo/` | Invented demo month (Sept 2026, 1,500 customers). Safe to share |
| `tests/` | Playwright browser tests + demo/screenshot generators, fake data only |
| `CONTRIBUTING.md` | Branch names, PR flow, versioning. Authoritative; this file summarises it |

## 3. Commands
Run from `tests/`:
- First time: `npm install`; `npx playwright install chromium` (not needed in the cloud container: Chromium is preinstalled, so don't reinstall Playwright there).
- All browser checks: `npm test` (runs `run.js`; `folder.js` and `features.js`). Offline: CDNs are replaced by local packages and map tiles are blocked.
- Rebuild the demo month: `npm run demo`. Regenerate user-guide screenshots: `npm run screenshots`.
- To try the app by hand, open `Route Planner.html` in Chrome/Edge and pick the `demo/Route_planning` folder (see `demo/README.md`).

## 4. Branches: one feature = one branch on GitHub
- `main` always holds the version you would show the department. **Never commit to it directly**; every change comes in through a Pull Request.
- **Every new feature, fix or improvement gets its own branch**, pushed to GitHub, so each can be reviewed, tested (download the HTML from the PR) and merged or dropped on its own. Don't pile several features on one branch and don't reuse a branch after its PR is merged.
- Names: `<type>/<short-description>`, lowercase, hyphens, ≤ ~40 chars, no version number (it is decided at merge). Types: `feature/`, `fix/`, `improve/`, `refactor/`, `data/`, `docs/`, `test/`, `chore/`, `claude/` (see CONTRIBUTING.md for what each is for).
- **Claude sessions:** work on the branch the session was given (usually `claude/<random-name>`; one session = one task). If a session ends up doing a second, unrelated feature, ask for (or create, if allowed) a separate branch for it instead of mixing the work. If the user names a branch ("work on `feature/products-manifest`"), use that.
- Push with `git push -u origin <branch>`. Update a branch with `git merge main`; don't rebase pushed branches or force-push.
- **Don't open a PR unless the user asks.** When they do, title it like `v0.13.06 – Short description` or `Fix: Save as dialog`, and mirror any PR template.
- After merge: delete the branch; if it is a release, tag `main` as `vX.Y.Z`.

## 5. Versions
- `APP_VERSION` in `Route Planner.html` and the version tag in the header must match. **Z** for small fixes, **Y** for new features; **X** becomes 1 when the app leaves BETA.
- Every release gets an entry in `docs/CHANGELOG.md` (grouped **Features**, **Bug fixes**, **Edits**, newest first) and a commit message like `Transport HUB v0.13.05: <what changed>`.

## 6. Rules for the agent
1. **Plan first** for anything larger than a small fix: say what you will change and in which part of the file.
2. **One concern per commit**, clear messages; never `git add .` over unrelated work.
3. **Test:** run `npm test` in `tests/` for non-trivial changes; add or extend a check in `features.js` / `folder.js` for new behaviour, and a regression check for every bug fix.
4. **Keep it a single file.** Don't split `Route Planner.html` or add a build step or backend without being asked. Prefer small, local edits to the existing code; the file is large, so search (`Grep`) for the function you need and read only that part.
5. **Never fail silently:** show the user a message when a file can't be read or saved.
6. **Ask before** adding dependencies, deleting files, or changing how saved plan files (`.json`) are structured: old plans must still open.
7. **When corrected, add the lesson to "Common hurdles"** below.
8. Keep English wording simple and consistent with the existing UI text.

## 7. Data safety (this repository is PUBLIC)
- **Never commit real customer, order, driver, route or plan data**, or company names, logos and brands. The `.gitignore` blocks spreadsheets and the data folders (`MASTER_DATA/`, `REPORTS/`, `PLANS/`, `CHECK_SHEETS/`, `PROMPTS/`, `_ARCHIVE/`), but check the file list of every commit and PR anyway.
- Don't read or open real company files if the user has them locally; tests and examples use only invented data (`tests/demo/`, `demo/`).
- Old app builds contain the built-in customer list: they stay out of git.
- `CLAUDE.local.md` and `.claude/` are git-ignored (personal settings). This `CLAUDE.md` is committed on purpose.

## 8. Docs to update with a change
- User-facing behaviour changed → `docs/user-guide.md` (and screenshots via `npm run screenshots` if a screen changed).
- Users file or roles changed → `docs/users-config.md`.
- New demo data needs → `tests/demo/make-*.js`, then `demo/README.md` if the content changes.
- Always → `docs/CHANGELOG.md`; README's current-version line and feature list when they go stale.

## 9. Common hurdles (living list)
| # | Symptom | Cause | Solution | Date |
|---|---|---|---|---|
| 1 | `npx playwright install` fails or a second Playwright can't find the browser | Cloud container already has Chromium and Playwright | Don't install; use `require('playwright')` as is | 2026-12-08 |

## 10. Post-implementation checklist
- [ ] Own branch on GitHub, pushed, not `main`
- [ ] `APP_VERSION`, header tag and `docs/CHANGELOG.md` updated (if it's a release)
- [ ] `npm test` green, with a test for the new behaviour or fix
- [ ] User guide / users-config / README updated where behaviour changed
- [ ] Only invented data in the diff (check the file list)
- [ ] Clear message on screen for every new failure path
