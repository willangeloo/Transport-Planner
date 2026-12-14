# Transport Planner (Transport HUB): Project Guide

> Read this whole file before any task. If something here is wrong or missing, say so and propose an edit.
> Built from the handoff of the previous agent sessions (Improve 3, 2026-12-04, which builds on the earlier handoffs of 2026-11-09/12/13). Details of what was built live in `docs/CHANGELOG.md`, `docs/user-guide.md` and `docs/review-plan.md`: read them instead of re-deriving.

## 1. Overview
- **Purpose:** **Transport HUB** is a single-file HTML app for a transport department, no backend, runs in Chrome/Edge. Planners load daily planning and RESOURCES Excel files, see drops on a map by bay, move/defer/insert/split orders, produce a change report, organise JDE check-sheet PDFs (Printing), plan uplifts, follow POD and daily processes.
- **Repo:** https://github.com/willangeloo/Transport-Planner (**public**). The app is one file, `Route Planner.html`. The app is called Transport HUB, but the file name, the plan id `app:'route-planner'` and the check-sheet PDF marker `Route Planner Check Sheets` deliberately stay.
- **Status:** BETA. The version is `APP_VERSION` in the file (v0.13.12 on `main` when this was written, merged in PR #27 on 2026-12-09; the README's version line can lag, the file is the truth). After that merge every other branch was deleted; since 2026-12-10 GitHub also holds `staging` and the spec 13.13 feature/fix branches.
- **Roles:** Dev (above Master), Master, Manager, User, Viewer, read from the **company file** `MASTER_DATA/<Company name>.json` (an old `users.json` is still read and renamed on the first Master save; `docs/users-config.md`). If the folder has none, the start window says *Company not found* (Change Repo / Check Again / Create new Company).

## 2. Repository map
| Path | Contents |
|---|---|
| `Route Planner.html` | The whole app (HTML + CSS + JS, ~630 KB) |
| `docs/` | `user-guide.md` (+ `docs/img` screenshots), `CHANGELOG.md`, `review-plan.md` (application review: status of each item, rules for planned ones, open questions), `users-config.md`, `backend-blueprint.md`, `presentation.html` |
| `demo/` | Invented demo month (Sept 2026, 1,500 customers) |
| `tests/` | Playwright browser tests, demo and screenshot generators, fake data only |
| `CONTRIBUTING.md` | Branch names, PR flow, versioning (authoritative) |

## 3. Commands
Run from `tests/`:
- Test setup: `npm i --no-save leaflet xlsx pdfjs-dist pdf-lib` (the checks run offline against local packages). Delete any local `playwright` afterwards: use the one preinstalled in the container (`export NODE_PATH=/opt/node22/lib/node_modules`), and never run `playwright install`.
- All checks: `export NODE_PATH=/opt/node22/lib/node_modules && node run.js` (**about 15 min**). Or run `folder.js`, `features.js` and `demo/walkthrough.js` separately. Run long suites in the background.
- Last known results: all pass (524 checks at v0.13.12, 2026-12-08).
- `npm run screenshots` regenerates `docs/img` (it also runs the walkthrough). `npm run demo` rebuilds the demo month.
- To try the app by hand: open `Route Planner.html` in Chrome/Edge and pick `demo/Route_planning` (see `demo/README.md`).

## 4. Branches: one feature = one branch on GitHub
- `main` always holds the version you would show the department. **Never commit to it directly**; everything comes in through a Pull Request.
- **Every new feature, fix or improvement gets its own branch**, pushed to GitHub, so each can be reviewed (download the HTML from the PR), tested and merged or dropped on its own. Don't pile several features on one branch; don't reuse a branch after its PR is merged (start a new one from the latest `origin/main`).
- Names: `<type>/<short-description>`, lowercase, hyphens, ≤ ~40 chars, no version number. Types: `feature/`, `fix/`, `improve/`, `refactor/`, `data/`, `docs/`, `test/`, `chore/`, `claude/` (see CONTRIBUTING.md). If the user asks for `improve/test`: git can't hold `improve` and `improve/test` together, so use `improve-test` and say so.
- **Claude sessions** work on the branch they were given (usually `claude/<random-name>`; one session = one task). If a second, unrelated feature comes up, use a separate branch for it. If the user names a branch, use it, and **don't push to any other branch**.
- **Conflict to settle with the user:** the 4 Dec session was told "work on the feature branch, do not create any other branch, save it for any session of this project" (`claude/gifted-pasteur-t9zmjr`, since merged in PR #21). The later instruction is one branch per feature (above). Follow the **latest** instruction, and if a session was explicitly told to stay on one branch, stay on it and say so in the summary.
- Commits made by Claude end with the `Co-Authored-By` and `Claude-Session` lines the harness asks for.
- Push with `git push -u origin <branch>`; a push sometimes needs a retry. Update a branch with `git merge main`; never force-push. Another session may have pushed to the same branch: fetch, merge, keep both.
- **`staging`** (agreed 2026-12-10, spec 13.13): a throw-away branch to test chosen features together, rebuilt from `main` + those feature branches. Never merge `staging` into `main`; each approved feature gets **its own PR** into `main`. The user allowed sessions to create and push `fix/…`, `feature/…`, `improve/…`, `docs/…` and `staging`.
- The whole app is one file: build features **one after another** (two at once only if they touch clearly separate screens), or the merges conflict.
- **Don't open a PR unless the user asks.** "Open a PR into main and merge" means do both. Finish a feature with "Tell me when to open the PR into main".
- PRs and merges use `gh api` REST only (`POST repos/willangeloo/Transport-Planner/pulls --input file.json`, then `PUT …/pulls/N/merge -f merge_method=merge`); the GitHub MCP tools and `gh pr` are not available. Sessions cannot push tags: the user tags from GitHub Releases. Say which versions are untagged.

## 5. Versions
- Feature/fix branches **don't bump `APP_VERSION`**; they add to `## Unreleased` in `docs/CHANGELOG.md`. The version is set when approved features go into `main` (spec 13.13 → `0.13.13`).
- `APP_VERSION` in the file and the header tag must match. **Z** for small fixes, **Y** for new features; X becomes 1 when the app leaves BETA. Version names follow the user's spec title (spec 12.7.1 → `0.12.71`; "v0.13.02" as written).
- Every release gets an entry in `docs/CHANGELOG.md` (**Features**, **Bug fixes**, **Edits**; newest first) and a commit message like `Transport HUB v0.13.05: <what changed>`.

## 6. How the user works
- Specs arrive as Obsidian `.md` files, or as bullets in the message. The expected loop: build → test → regenerate screenshots → update docs and changelog → commit → push → short summary that lists your interpretations and **what was not done**.
- **New version spec (`.md` upload): grill the user first** (asked 2026-12-14). Every time the user uploads a `.md` file with instructions for a new version, question them **before any planning or coding** until every edit is clear: which functions change, which screens (and where on them), and how each feature should behave, including edge cases and what stays as it is. Ask in rounds of short, numbered questions, one topic at a time; quote the spec line each question is about. Start building only when the answers leave nothing open.
- Outside new-version specs, they prefer answers in the summary over questions up front. When a small request is ambiguous, pick the safe reading, say so, and offer the alternative.
- They upload real company files (snapshots, workbooks) for diagnosis. Use them **only in the scratchpad, never commit them** (the repo is public). A real snapshot once revealed a real bug (uplifts listed twice), so read them for clues.
- "Just plan now" means a plan only; "develop what is possible" on the test branch means build it.
- Short asks are common: "merge the PR" → merge it with `gh api`; "open a PR into main" → open it and stop; "give a brief summary of what was done on v0.13.0x so I can manual test" → a short list of what to click and what to expect, not the changelog.
- At the end of a long session the user runs a handoff skill. Keep the repo docs current so the next session can read them instead of the transcript.

## 7. Rules for the agent
1. **Plan first** for anything larger than a small fix; say which part of the file you will change.
2. **Edit the big file safely:** use Python `str.replace` with a count assert (`assert s.count(old)==1`), then run `node --check` on each extracted `<script>`. **Never** write `open(p,'w').write(open(p).read().replace(...))`: it truncates the file first (it once emptied `README.md`). Read, then write.
3. **Keep it a single file** with no build step or backend. Search for the function you need and read only that part.
4. **Test:** extend `features.js` / `folder.js` for new behaviour and add a regression check for every bug fix. Run the suite before pushing a release.
5. **One concern per commit**, clear messages; never `git add .` over unrelated work.
6. **Never fail silently:** show the user a message when a file can't be read or saved.
7. **Ask before** adding dependencies, deleting files, or changing the saved plan `.json` structure: old plans must still open.
8. **When corrected, add the lesson to "Common hurdles".**
9. Keep wording simple and consistent with the existing UI text.

## 7b. Agents (agreed 2026-12-10, spec 13.13)
- The main session (Opus) plans, splits the spec into branches, builds the mid and big items itself, and merges.
- Size → model: **small → Sonnet sub-agent, medium effort** (in its own git worktree, one branch); **mid → Opus, medium**; **big → Opus, high**.
- One **Opus reviewer** reads each feature before its PR. No separate docs or demo-data agents: docs go with each feature.
- Brief a builder fully (CLAUDE.md sections to read, branch name, diagnosis, test to add, log file in the scratchpad, no version bump, no PR). Two suites can run at once in separate worktrees; expect more timing flakes.
- Honest assessment given to the user: the setup saves cost and adds a second check; it does not make the work faster, because one file means features go one after another and the user's hand testing is the bottleneck.

## 8. Data safety (this repository is PUBLIC)
- **Never commit real customer, order, driver, route or plan data**, or company names, logos and brands. `.gitignore` blocks spreadsheets and the data folders (`MASTER_DATA/`, `REPORTS/`, `PLANS/`, `CHECK_SHEETS/`, `PROMPTS/`, `_ARCHIVE/`), but check the file list of every commit and PR anyway.
- Tests and examples use only invented data (`tests/demo/`, `demo/`). Old app builds contain the built-in customer list and stay out of git.
- `CLAUDE.local.md` and `.claude/` are git-ignored. This `CLAUDE.md` is committed on purpose.

## 9. Decisions not obvious from the code
- **Uplifts:** a report never marks a planned uplift *not done*; the planner ticks **Not done** or **Done** (collected but not credited, stays in the report). **Complete** = gone from the report (archive). `↶ Undo` pops a per-uplift snapshot stack (`u.stk`). 1st and 2nd attempt never fall on the same day (`uplRepair`). Matching is by **Ship To only**. Report time/day = moment of upload.
- **Save circle** (beside 💾): green = last plan, no changes; yellow = unsaved changes; red = a more recent plan exists in the repository (checked every 5 min from file dates only; `__rpRepo.check()` is the test hook). Clicking it refreshes the repository first (green: message only; yellow: Save window). Baseline lives in `routePlannerBeta.v082.saved`.
- **Roles / TESTS:** DEV can use `./TESTS/` (same layout as the main folder); every save or upload by a DEV asks "Main or TESTS" (`chooseRepo`, 20 s memory for batches). A Master assigns DEV; only a DEV changes a DEV user.
- **Products** are stored per order (`S.prod.*`). **JDE orders** = product orders of the day that are not in the plan (added as `jde:true`, P&W by default). **EMO** = an order on a day outside the customer's delivery days (never for moved/inserted orders).
- **POD** (`S.pod`): same list rule as uplifts, grouped by customer; a status or comment on a customer line is written to every order's history; planning changes (`logPush` → `podPlanNote`) are copied to the order's POD history.
- **Report identification:** by content first (quantity + unit, no Next Status / Extended Amount = Products), name only as a hint; the user can change it in the upload preview (`kindFit`).
- **Traffic light** beside Save (`#saveSt`, 3 lamps, classes `ok|warn|bad|both`). Clicking it refreshes the repository first. `waysWindow()` offers keep working / load newest / save as *needs review*; `conflictWindow()` + `mergePlan()` + `commitMerged()` resolve each conflict as most recent / mine / original. The file-name tag is `_NEEDS-REVIEW` and the plan JSON holds `needsReview`; the tag shows in the plan lists and the Open plan window. After a merge `SAVED` is written with `dirty:true`, so the light stays yellow until saved.
- **Conflict detection has no base file.** "Original" = the state as imported (the keyed maps `S.cur / dock / grp / cust` hold only keys that differ from the import). A conflict = the same key on both sides with different values; a key changed on one side only is kept. Known limit: if the newer plan *reverted* a change, mine wins silently. Uplifts, POD, resources, look and proc of the merged result come from the most recent plan; `routes`, `added`, `days` and uploads are unioned.
- **Summary (was "Change report") shows only net differences** from the import (`isNet()`; the log keeps the history): a `dock` entry shows only if it is the latest for those orders and the docket differs from base; move/defer entries show if any order is not at `day0/load0`; `cust` shows if `S.cust[ship]` still exists. The Merge button merges the ticked bays (`selBays()`, `openMergeBays(ids,true)`).
- **UI rules from the user:** the **Show on map** button is always the right-most button of a customer line. The "Uplifts" (not planned) map filter starts **off** for everyone ("Planned CU" on). The ✕ clear-filters button collapses every bay, shows all bays and resets the Change report day. POD status is **per order**, the comment per customer.
- **Products report:** the real header is `Quantity Ordered` / `UOM`, and `Sls Cd2` is the product type. The user's real POD column names are fine.
- Per-line Move/Defer buttons were removed from drops; select the drop and use `#hMove` / `#hDefer`. The floating selection bar (`#selMove`, `#selDefer`) remains.

- **v0.13.10 rework** (details in `docs/CHANGELOG.md`):
  - **Upload Checking** replaced the Load day window. Every upload (drop or choose, any screen) opens it; each file has an editable type and date; **nothing is saved to the repository until the user confirms**, and a file is saved as the type confirmed. Any file can be dropped (a check-sheet PDF or plan file is "other file"). There is one upload button everywhere; "Upload from this computer" is gone.
  - **Navigation:** Overview (Home, POD, Dashboards) · Planning (Planning, Uplift, Resources, Printing) · Ops Data (Customers; Crew and Vehicle greyed) · **Summary** · Options. Headings open their sub-headings without changing the screen. Use these names in docs and UI text.
  - **Company file** also keeps `dashboards` and `bayColours`. Plan files are named `yyyy-mm-dd_HH.MM.json` (user, app version and tags inside) and saved in the week of the **last day open**. Uplift and POD reports are dated by upload day. Uplift *not done* asks Try again / Cancel (Restore in Uplift Control).
  - The version button (top left, `BETA v<version> ▾`) opens a panel with the latest file of each type.
  - **Not done yet (then):** Products math rules — done in v0.13.11/v0.13.12.
- **v0.13.11** (spec 13.11, details in `docs/CHANGELOG.md`):
  - **Excel-like headings** (`xfHead` / `xfApply` / `XF[id]`, ids `pod`, `upl`, `upld`): sort (▲/▼/off) and multi-select column filters; the page ✕ deletes `XF[id]`.
  - **POD customer groups** live in the **company file** (`podGroups:[{name, ships:[…]}]`, Options › POD customer groups). Ship To numbers are company data: never put them in code or tests.
  - **Products:** `prodOrderTot(o)` / `prodTot(uids)` give CS/EA/KEG per order/line/bay (see v0.13.12 for the units per case and KEG rules).
  - **Plan JSON:** new optional keys `S.mergeNo` (dismissed merge suggestions) and `S.prod.upc`; old plans still open.
  - Deferring to a day not open now **opens it** (`S.days`), so the orders show at once; a fixed route (`FX-<bay>`) with no Resources bay is a pseudo route (`load.fx`) in `dayView`.
  - Planning balloons `#pKemo` / `#pKdin` set `P.flt` (`'emo'|'din'`), cleared by ✕ and by changing day. No warning banners except JDE orders.
- **v0.13.12** (follow-up of 13.11):
  - **Units per case** = master data kind `upc` (`MASTER_DATA/UNITS_PER_CASE.xlsx`, columns Item / Units per case; `parseUpc`, `UPC` in localStorage `UPCKEY`, not in the plan). EA → CS only **inside** the app (`prodOrderTot(o)`); printing (Manifest) uses `prodOrderTot(o,true)` = original amounts, KEG rule only. The user's real sheet (396 items) is company data: scratchpad only.
  - **KEG** = `Sls Cd5` LP, header matched without spaces/punctuation; `S.prod.keg[code]` remembers KEG products (`prodUom`). Plans loaded before v0.13.12 need the Products report again.
  - **Dashboards:** `DASH_DEFAULT=[]`, `dashOwn()`; an old `deliveryShortagesUrl` shows as one dashboard until the list is saved.
  - Manual routes (`S.routes`) stay out of `allBays()` (Customize). Uplift *Try again* = `uplNotDone` + history line, no Allocate window.

- **Spec 13.13 decisions** (discussion of 2026-12-10, before coding):
  - **Conflicts:** a conflict only if both plans changed the same thing from the shared starting point and ended on different values (A→B vs A→C). Same end value = no conflict; A→B vs B→C (plan 2 loaded from plan 1) = keep C. Solve it with the **log**, not a new parent-plan key: a plan loaded from another copies its log entries (same `id`/`ts`/`by`), so if plan 2's log holds plan 1's last entry for an order, plan 2 descends from it. Undo must leave an "undone" record instead of deleting the entry, so reverts are seen (build with the Undo rules). Plans in MAIN and TESTS never conflict.
  - **Upload Checking:** a day opened only by deferrals (manual `D<date>` day) shows *New · keeps N deferred-in orders*, not *Replaces loaded day*.
  - **Printing warnings:** "Shipment differs" is not a warning when the order prints in its planned route; uplifts aren't checked against the PDF shipment. Extra tags: Deferred Out, Inserted, Split, JDE, Uplift.
  - **Dates:** DD.MM – Week Day everywhere; date filters open a mini calendar, except the day selectors of Planning, Uplift, Resources, Printing and Summary.
  - **SOP** already loads from the company folder; Options › Dashboards will show its path and accept HTML file paths or embed links.
  - **Traffic light** lamps call the existing Save / Load plan / refresh code; loading a newer plan runs the same conflict check.
  - Open: EA → CS totals differ on the real Products report (KEG now OK); needs the report + an example order (scratchpad only).

## 10. Test pitfalls
- The app is wrapped in an IIFE: nothing is global except `__rpUpl`, `__rpRepo`, `__rpPrint`, `__rpMaps`, `__rpGate`.
- `tests/lib/harness.js` `enter()` fixes the page clock to **2026-11-12 09:00** after login (the checks assume that week). A test that needs another "today" calls `page.clock.setFixedTime` itself.
- A sticky header can intercept clicks: use `$eval(..., e=>e.click())`.
- A drop's first child in `.nm` is read by the tests: don't add buttons there (the products toggle lives in `.acts`).
- **Never run `features.js` alone against `demo/Route_planning`**: that is the month demo and has no `week_46`. `run.js` builds the small fixture with `tests/demo/make-demo.js`.
- **A timed-out step leaves the browser open, so `run.js` hangs forever.** Watch the log for `TimeoutError`, then `pkill -f tests/features.js; pkill -f chrom`. Lists re-render after each tick, so re-query between clicks.
- A "completed" notice for a `nohup … &` command only means the launcher exited, not that the tests finished.
- Occasional timing flakes ("Reset at start", "New route"): re-run before assuming a bug. A failing step hangs until the 30 s timeout.

## 11. Docs to update with a change
- Behaviour change → `docs/user-guide.md` (+ screenshots via `npm run screenshots`; those from before v0.13.10 show the old screens). Roles/users file → `docs/users-config.md`. Review items → `docs/review-plan.md`.
- Always → `docs/CHANGELOG.md`; fix the README's current-version line when it goes stale.
- The demo month (`demo/Route_planning`) and `docs/presentation.html` are older than the app (v0.11.7 plans, v0.12.6); regenerate only when asked.

## 12. Open items (as of the last handoff, 2026-12-04)
- **Not tested:** loading a newer plan with conflicts (`conflictWindow` → `commitMerged`) and saving as *needs review*; it needs a real plan JSON in the mock repo `PLANS` (the red-light test uses a `{}` placeholder).
- Screenshots in `docs/img` and `docs/presentation.html` predate the traffic light and the new screens.
- `Manifest_v2.xlsm` was only inspected (sheets: Sources, Template_Plan, Template_Ord, Planning, Orders, Daily_Control); macros and formulas not checked; manifest output unchanged.
- Answers still needed from the user (`docs/review-plan.md` §3): whether filters clear when a tab opens; main search box; `Transport-SOP.html` must be placed in the company folder.
- Planned, not built (rules in `docs/review-plan.md` §2): truck and crew profiles, agency time sheet, reminders/alerts engine, Home dashboards and charts, trimming unnecessary messages.
- Not tried on real hardware: the 5-minute check on a real network drive, the DEV/TESTS flow with real folders, real POD/Products/Uplift exports.

## 13. Common hurdles (living list)
| # | Symptom | Cause | Solution | Date |
|---|---|---|---|---|
| 1 | `README.md` came out empty | `open(p,'w').write(open(p).read().replace(...))` truncates before reading | Read the file into a variable first, then write | 2026-12-04 |
| 2 | `npx playwright install` fails, or a second Playwright can't find the browser | Container already has Chromium + Playwright | Don't install; use `NODE_PATH=/opt/node22/lib/node_modules` | 2026-12-08 |
| 3 | A calendar check fails on a different day | The tests assume the week of 2026-11-12 | The harness fixes the clock after login; use `page.clock.setFixedTime` for other dates | 2026-12-04 |
| 4 | `gh pr` / MCP GitHub tools refuse | Only REST via `gh api` works here | Use `gh api` (see section 4) | 2026-12-04 |
| 5 | Test results mixed old and new code | The suite was running while `Route Planner.html` was being edited (each context reloads the file) | Don't edit the HTML while a suite runs; wait or work on docs | 2026-12-08 |
| 6 | `pgrep -f tests/features.js` finds nothing | run from `tests/`, the command line is `node features.js …` | Match `node features.js` | 2026-12-08 |
| 7 | A test that opens Options breaks a later `waitForSelector('[data-act=add]')` | Options stays in the DOM (hidden) with its “+ Add user” button | Visit Options at the end of a test block, or use a more specific selector | 2026-12-08 |
| 8 | New route: *Add route* stays disabled after `fill` in a long test run | the window's check listens to `input`; a fill can be missed | Dispatch an `input` event after each fill (see the v0.13.12 check) | 2026-12-08 |
| 9 | Inserted `// comment` broke the script | the line it was put on continued with more code | Use `/* … */` when adding a comment in the middle of a line | 2026-12-08 |
| 10 | Deleting a branch with `gh api -X DELETE …/git/refs/heads/<b>` fails (HTTP 403) | the session's GitHub proxy does not allow it | Don't work around it: the user deletes branches on GitHub (Branches page), or turns on *Automatically delete head branches* | 2026-12-09 |

## 14. Post-implementation checklist
- [ ] Own branch on GitHub, pushed, not `main`
- [ ] `APP_VERSION`, header tag and `docs/CHANGELOG.md` updated (for a release)
- [ ] Edits checked with `node --check`; test suite green, with a check for the new behaviour or fix
- [ ] User guide / users-config / review-plan / README updated where behaviour changed
- [ ] Only invented data in the diff (check the file list)
- [ ] Clear on-screen message for every new failure path
- [ ] Summary lists interpretations, what was not done, and untagged versions
