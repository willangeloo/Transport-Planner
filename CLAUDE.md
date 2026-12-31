# Transport Planner (Transport HUB): Project Guide

> Read this whole file before any task. If something here is wrong or missing, say so and propose an edit.
> Built from the handoff of the previous agent sessions (Improve 3, 2026-12-04, which builds on the earlier handoffs of 2026-11-09/12/13). Details of what was built live in `docs/CHANGELOG.md`, `docs/user-guide.md` and `docs/review-plan.md`: read them instead of re-deriving.

## 1. Overview
- **Purpose:** **Transport HUB** is a single-file HTML app for a transport department, no backend, runs in Chrome/Edge. Planners load daily planning and RESOURCES Excel files, see drops on a map by bay, move/defer/insert/split orders, produce a change report, organise JDE check-sheet PDFs (Printing), plan uplifts, follow POD and daily processes.
- **Repo:** https://github.com/willangeloo/Transport-Planner (**public**). The app is one file, `Route Planner.html`. The app is called Transport HUB, but the file name, the plan id `app:'route-planner'` and the check-sheet PDF marker `Route Planner Check Sheets` deliberately stay.
- **Status:** BETA. The version is `APP_VERSION` in the file (`main` and `Staging` = v0.13.20 = spec *13.20* with its review and the files and years fixes of 2026-12-31, v0.13.19.1 = change of year inside, approved by the user after manual tests, in use in the company folder; v0.13.19 = spec *13.19* (PR #44); v0.13.18 = spec *13.16 Review*, on top of v0.13.16 = spec *13.16*; Email (`feature/email-templates`, once v0.13.17) was only a test: it will be built, no version defined yet; v0.13.21 = the *Git ideas* of 13.20; v0.13.15 = spec *13.14 - Review* (PR #41); v0.13.14 was merged into `main` in PR #40, v0.13.13 = spec 13.13, PRs #29–#38; the README's version line can lag, the file is the truth).
- **Roles:** Dev (above Master), Master, Manager, User, Viewer, read from the **company file** `MASTER_DATA/<Company name>.json` (an old `users.json` is still read and renamed on the first Master save; `docs/users-config.md`). If the folder has none, the start window says *Company not found* (Change Repo / Check Again / Create new Company).

## 2. Repository map
| Path | Contents |
|---|---|
| `Route Planner.html` | The whole app (HTML + CSS + JS, ~630 KB) |
| `docs/` | `user-guide.md` (+ `docs/img` screenshots), `CHANGELOG.md`, `review-plan.md` (application review: status of each item, rules for planned ones, open questions), `users-config.md`, `backend-blueprint.md`, `presentation.html` |
| `demo/` | Invented demo month (Sept 2026, 1,500 customers) |
| `docs/hub-moved.html` | Page for the old company folder after a rename (link to `../HUB/<same file name>`). Not in use: the folder keeps its name until the app is hosted on a server (the user, 2026-12-31) |
| `tests/` | Playwright browser tests, demo and screenshot generators, fake data only |
| `CONTRIBUTING.md` | Branch names, PR flow, versioning (authoritative) |

## 3. Commands
Run from `tests/`:
- Test setup: `npm i --no-save leaflet xlsx pdfjs-dist pdf-lib` (the checks run offline against local packages). Delete any local `playwright` afterwards: use the one preinstalled in the container (`export NODE_PATH=/opt/node22/lib/node_modules`), and never run `playwright install`.
- All checks: `export NODE_PATH=/opt/node22/lib/node_modules && node run.js` (**about 15 min**). Or run `folder.js`, `features.js`, `weeks.js` (about 3 min), `hub1320.js` (about 3 min) and `demo/walkthrough.js` separately. Run long suites in the background.
- Last known results: v0.13.20 with the files and years fixes, 2026-12-31: folder 19, features 812, weeks 61, hub1320 110, walkthrough 132, all pass (not tried in real Chrome or the real folder). v0.13.20 with its review, 2026-12-30: folder 19, features 812, weeks 44, hub1320 110, walkthrough 132, all pass (not tried in real Chrome or the real folder; the walkthrough timed out once at the start window with three other suites running, passed alone). Before the review: v0.13.20, 2026-12-29: folder 19, features 808, weeks 44, hub1320 84, walkthrough 132, all pass (not tried in real Chrome or the real folder). v0.13.19.1, 2026-12-29: folder 19, features 801, weeks 44, walkthrough 132, all pass (the walkthrough failed in 2 of 7 runs before two races of the test itself were fixed, hurdle 15). v0.13.19 (review 3), 2026-12-22: folder 19, features 801, walkthrough 132, all pass. The *New route* flake (features, step 5 of the Undo checks) now shows up in about 1 run in 2: re-run before looking for a bug. v0.13.19 (with *13.19 Review*): features 787. v0.13.19 (first corrections), 2026-12-21: folder 19, features 779, walkthrough 132. v0.13.18 (with the corrections), 2026-12-21: folder 19, features 747, walkthrough 132, all pass. v0.13.16, 2026-12-18: folder 19 pass, walkthrough 132 pass, features 719 pass + 1 known flake (*Reset at start*, passed in the run before). (v0.13.15: 832 checks, all pass.)
- `npm run screenshots` regenerates `docs/img` (it also runs the walkthrough). `npm run demo` rebuilds the demo month.
- To try the app by hand: open `Route Planner.html` in Chrome/Edge and pick `demo/Route_planning` (see `demo/README.md`).

## 4. Branches: one feature = one branch on GitHub
- **Branch flow (the user, 2026-12-29):** work branch → **`Staging`** (capital S) → the user tests by hand on `Staging` → only after their approval `Staging` → `main`. PRs of work branches have base `Staging`. **Never delete `Staging`** and never list it as deletable. In a manual test list name `Staging` once the work is merged there.
- `main` always holds the version you would show the department. **Never commit to it directly**; it only receives `Staging`.
- **Every new feature, fix or improvement gets its own branch**, pushed to GitHub, so each can be reviewed (download the HTML from the PR), tested and merged or dropped on its own. Don't pile several features on one branch; don't reuse a branch after its PR is merged (start a new one from the latest `origin/Staging`).
- Names: `<type>/<short-description>`, lowercase, hyphens, ≤ ~40 chars, no version number. Types: `feature/`, `fix/`, `improve/`, `refactor/`, `data/`, `docs/`, `test/`, `chore/`, `claude/` (see CONTRIBUTING.md). If the user asks for `improve/test`: git can't hold `improve` and `improve/test` together, so use `improve-test` and say so.
- **Claude sessions** work on the branch they were given (usually `claude/<random-name>`; one session = one task). If a second, unrelated feature comes up, use a separate branch for it. If the user names a branch, use it, and **don't push to any other branch**.
- **Conflict to settle with the user:** the 4 Dec session was told "work on the feature branch, do not create any other branch, save it for any session of this project" (`claude/gifted-pasteur-t9zmjr`, since merged in PR #21). The later instruction is one branch per feature (above). Follow the **latest** instruction, and if a session was explicitly told to stay on one branch, stay on it and say so in the summary.
- Commits made by Claude end with the `Co-Authored-By` and `Claude-Session` lines the harness asks for.
- Push with `git push -u origin <branch>`; a push sometimes needs a retry. Update a branch with `git merge main`; never force-push. Another session may have pushed to the same branch: fetch, merge, keep both.
- **Don't open a PR unless the user asks.** "Open a PR and merge" means do both, into `Staging`. Finish a feature with "Tell me when to open the PR into Staging".
- PRs and merges use `gh api` REST only (`POST repos/willangeloo/Transport-Planner/pulls --input file.json`, then `PUT …/pulls/N/merge -f merge_method=merge`); the GitHub MCP tools and `gh pr` are not available. Sessions cannot push tags: the user tags from GitHub Releases. Say which versions are untagged.

## 5. Versions
- `APP_VERSION` in the file and the header tag must match. **Z** for small fixes, **Y** for new features; X becomes 1 when the app leaves BETA. Version names follow the user's spec title (spec 12.7.1 → `0.12.71`; "v0.13.02" as written).
- Every release gets an entry in `docs/CHANGELOG.md` (**Features**, **Bug fixes**, **Edits**; newest first) and a commit message like `Transport HUB v0.13.05: <what changed>`.

## 6. How the user works
- Specs arrive as Obsidian `.md` files, or as bullets in the message. The expected loop: build → test → regenerate screenshots → update docs and changelog → commit → push → short summary that lists your interpretations and **what was not done**.
- **New version spec (`.md` upload): question the user first**, in rounds of short numbered questions (AskUserQuestion, up to 4 per round, one topic per round, quote the spec line, recommended option first), until nothing is open; only then build (asked 2026-12-14, used for 13.14 and 13.14 - Review). If a round comes back unanswered, ask it again: don't take the defaults.
- Outside new-version specs they prefer answers in the summary over questions up front. When a small request is ambiguous, pick the safe reading, say so, and offer the alternative.
- They upload real company files (snapshots, workbooks) for diagnosis. Use them **only in the scratchpad, never commit them** (the repo is public). A real snapshot once revealed a real bug (uplifts listed twice), so read them for clues.
- "Just plan now" means a plan only; "develop what is possible" on the test branch means build it.
- Short asks are common: "merge the PR" → merge it with `gh api`; "open a PR into main" → open it and stop; "give a brief summary of what was done on v0.13.0x so I can manual test" → a short list of what to click and what to expect, not the changelog.
- At the end of a long session the user runs a handoff skill. Keep the repo docs current so the next session can read them instead of the transcript.
- **Every handoff** (the handoff skill or any handoff request): save the file as the skill says **and send it in the chat as a downloadable file** (`SendUserFile`, display `attach`; the file must be in the scratchpad or the working folder). Not pasted as text (asked 2026-12-18).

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
10. **A user name on screen is always the user tag** (`userTag(name)`), never plain text (the user, 2026-12-29).
11. **The Ship To is always below the customer name** on screens, windows and map balloons (not in printed PDFs, the Manifest or Excel exports) (the user, 2026-12-30).
12. **For every new feature, ask the user whether it goes into the snapshots** (spec 13.20).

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
- **UI rules from the user:** the **Show on map** button is always the right-most button of a customer line. The "Uplifts" (not planned) map filter starts **off** for everyone ("Planned CU" on). The ✕ clear-filters button collapses every bay, shows all bays and resets the Change report day. POD status **and comment** are **per order** (v0.13.19 review 2; the comment was per customer before).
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

- **v0.13.14** (spec 13.14, details in `docs/CHANGELOG.md`; built on one branch, not the staging flow):
  - **Colours are per role group**, company file `roleColours` (picked on `honeycombSvg` in Options › Customize, `roleColor(r)`); `users[].color` is ignored and not written back.
  - **Header:** company name (`#coName`) sits under the brand on the small line; the working-file line `#lineage` lives **inside the company balloon** (`repPanelHtml`, its Planning line). Balloon Check column = `repCheck()` → `repoNewest()` (file dates only; ✗ when a file of the type is newer than the upload + 60 s). No Open plan button: `openPlanFiles()` = Files › Saved Plans. Reports button is called **Files** (`#reportsBtn`), drop target too.
  - **Files › Printing** (`FB_GROUPS.print`): kinds `jde`, `org`, `ujde`, `uorg` from `CHECK_SHEETS` (scanned up to 3 levels). Organised uplift PDFs are saved in `CHECK_SHEETS/UPLIFTS/Organised`.
  - **Options** opens fully folded every time (`OPTOPEN`, not remembered; `PREFS.optHide` is no longer used).
  - **Day box** (`dayBarHtml(sc)`, state `DS`, `dsPick(sc,keys)`, `dsSel(sc)`): shared selection; `upl` and `rep` can be multi (`UC.days`, `R.days` — `R.days=null` = all days, use `rOk(k)` in Summary filters), `plan`/`res`/`print` show the most recent day. The old `#pDay`, `#rDay`, `#jpDay` selects stay (sr-only).
  - **Summary tables** use the Excel-like headings through `xtbl()` (values = cell text, `data-s` for dates/numbers; Day columns use the mini calendar). XF ids `rep-<table>-<new|saved>`.

- **v0.13.15** (spec *13.14 - Review*, details in `docs/CHANGELOG.md`):
  - **Start:** `validateUser` enters straight when every check is a green ✓ (no ⚠); `openStartWindow()` now opens Files › Saved Plans (`openFolderBrowser('plan',{start:true})`, `FB.start`): footer **＋ New plan** (`data-act=snew` → `newBlankPlan()`: fresh state, keeps fixed routes, clears lineage and `SAVEDKEY`, reload) and **Close** (`data-act=sskip`). `handlePlanFile` opens at once (`openNow`) unless `savedDirty()`.
  - **Day box:** `DS.multi` (one shared switch, `[data-dbmulti]`), `DS_MULTI=['upl','rep','res']`, `dsMulti(sc)`, `weekPick(wk)` (Multi off: last DIPS day, else last day with orders), `[data-dbtoday]`; `DS.top` moves only with the arrows / Today. `RS.days` = Resources' days; other sheets are read-only `resRoSheet(k)` (click = edit that one). Summary: `R.none` = a date with no plan selected (first open = today, `R.seen`); `rOk` / `rAll` honour it.
  - **Colours:** only tile colours: `snapHex(c)` (Lab distance; a colour stays a colour, a grey a grey), `snapList` for `PALETTE`; `greyColors()` row under the honeycomb; `inkOn(c)` text on a colour; `userIco(c)` (SVG: an emoji can't take a colour).
  - **Company file:** new optional key `masterFiles` (`UCFG.mfiles`, `{cust,fixed,upc}` → file name in MASTER_DATA): `fileKind` returns that type for that name and null for other files of the type (`fileKindMd` / `fileKindRep` hold the name rules). Set by `pickMasterFile(k)`.
  - **Files window:** no Repo path / File name columns (name in the row `title`); `devPath()` / `devPathHtml()` (a **📂 path** button, `data-devpath`, copies the path: `copyText()`) / `fbGroupDir()` for Dev. Dashboard ids come from `dashNewId(l)` (unique; repeated ids are fixed on read). **Days in the planner:** `DW.open` weeks, `dayLoads(date)`.
  - SOP is no longer automatic (`dashList()` = `dashOwn()` only). Screen titles are hidden by CSS on screen (kept for print). Summary cells can carry `data-f` (the funnel value; Logged = user).

- **v0.13.16** (spec 13.16, details in `docs/CHANGELOG.md`; asked in 6 rounds):
  - **POD auto status:** `podRules(u)` / `podEff(u)` (live, not saved): JDE stuck (571/574/575) > POD group name > Deferred day (`curOf` day ≠ `day0`) > Microlise ok (`S.micro[uid]`) > P&W (`dockOf`) > Empties (every line: Customer PO "empties" or item in company `emptiesCodes`) > CHECK. A user pick (`u.us`, not `''`/`'CHECK'`) wins; `__auto` = ↺ Automatic. POD lines keep the Customer PO at `l[4]`.
  - **Summary Microlise** (`microTd`, `[data-micro]`): only *Reallocations between bays* (move), *Deferred In · on a bay* (`DEFH_IN`) and *Orders inserted*. Plan key `S.micro` (optional).
  - **Company file:** new optional keys `emptiesCodes`, `extraCustomers` (`UCFG.extraCust`, from 🔎 Find missing customers: Ship To + name; merged by `mergeExtraCust()`, flagged `extra`).
  - **Customers:** `cState.flt` (`noPc|noDet|noFix`), `tw1/tw2` (minutes; `twRanges` parses the customer's window, it must cover the whole choice), `cState.fx` = fixed-route bays (`fixedBaySet()`).
  - **Planning pins:** `P.pins` (Ship To set, never saved), `pinDraw()` in `renderPlanMap`; cleared by `selectDay` / `clearPlanFilters`.
  - **Repo scan:** `scanFolder` reads only `recentWeeks()` week folders unless `SCAN.all` (Files ＋ Older weeks, or a box with no file); fingerprints cached in localStorage `routePlannerBeta.hashc` (`fileHashC`), plan meta in `META_C`.
  - **Upload Checking:** every drop/choose resets the list (`uploadFromComputer`), except `opts.add` (the window's Add files); `UP.gen` drops a read made stale by a newer upload.
  - **Resources:** `resKeepRoutes(t,date)` puts back the row of an `S.routes` route after any edit; `resLoadsFor` always keeps `custom` loads; row class `rs-plan`.
  - **Printing:** review context ±1 page, no *Join another order*, decided cards hidden (`JS.showDecided`); zoom window `jpImages` + `JZ` (`jpZoomSet`, 50–200 %, `--jzw`).
  - **Day box:** All enabled whenever `dsMultiOk`; it turns `DS.multi` on; unselecting All = today, Multi off (Summary with no plan: `R.none`).
  - **Email** (✉ .eml draft with the report attached, POD / Uplift / Summary, templates by Master and Dev) was a **test** on its own branch (`feature/email-templates`): it will be built, no version defined yet (the user, 2026-12-29).

- **v0.13.18** (spec *13.16 Review*, details in `docs/CHANGELOG.md`; asked in 6 rounds; built on the v0.13.16 branch, Email stays separate):
  - **Day box:** `dsFitTop(ref)` (today's week on top unless the week after has no open day and the week before has: then one week up), used by Today / All / Multi-days / the first Summary; `todayOn` lights `.ds-today`. The legend is `.ds-head` (title *Planning day* + legend) inside `dayBarHtml`.
  - **Customers:** `cState` is now `{days,q,area,tw1,tw2,fxHide,bx,miss}` (`bx` = perfect|missd|fixed|extra, `miss` = `CMISS` keys, any of them). `custFiltered(false)` = page filters only (base of the Missing / Not in MF counts). `custMiss(c,k)`, `custPerfect`, `fixedBayWeek`, `cFxShown()` (bays of the area / days), `cBoxesHtml` / `renderCBoxes`. No `#cBay`, `#cFlt`, `#cK2/#cK3box`; `#cShown` = master file totals (`#cMfN`, `#cMfB`, never filtered) + `#cK1` shown; `#cAllN` / `#cBayN` follow Delivery day and Area (`custDayArea`, `fixedBayWeek`). Fixed-bay chips use the Planning look (`.chip.off` = hidden). `canFindCust()` = Dev, Master, Manager (CSS class `mgr-up`).
  - **Edit customer balloon:** on the Customers screen `openCustEdit` adds `#scrim.balloon` (no backdrop, `pointer-events:none`) and puts the pin on `cMap` (no `#eMap`); elsewhere it is the usual window.
  - **Planning:** `pinMatches(q)` / `pinShow()` (button `[data-pinshow]` in `#pSearchN`, only when no drop matches on the day; up to 30); `#pPinsBox` (details, `[data-pinx="*"]` = all). `#uploadBtn` / `#newDayBtn` stay in the DOM, hidden (other windows call them; tests click them with `$eval`). `#manifestBtn` is a `.kpi`; `#pK6` = Deferrals out.
  - **Summary:** `subGrp` / `R.subShut` (`[data-rsub=din|dout]`). **Printing:** review choices `end:<key>` only; `jpViewer` has a fixed height (flex column).

- **v0.13.19** (spec 13.19, details in `docs/CHANGELOG.md`; asked in 5 rounds):
  - **POD boxes:** `POD_OUT`, `podAct()` (+ POD groups), Others = added options; `podBox(u)` (Deferred day → *Past deferrals* if `dd<=today`, else *Deferrals*), `podBoxGrp`, `podPass(u,PD.f)`; `PD.f` = '' | a box | `g:out|g:act|g:oth`; `PD.g` is no longer used (`data-podgrp` gone, boxes are `[data-podf]` inside `[data-podbx]`).
  - **POD rules:** Microlise right after JDE stuck; planning day < today → `{st:'CHECK', ml:day}`; `renderPod` adds the comment once (`u.mlate`). **Archive:** `u.closed.fin` (`podFin`, set in `podApply`; old ones = Complete/Cancelled via `podFinOf`). **Dev history:** `[data-phdel]`, `#phClr` (two clicks).
  - **POD / Uplift rows:** one `<tr>` per order (`tr[data-podo]`, first row `.pod-first` has the rowspan customer cell, so later rows have one cell less); Uplift groups: `tr.uc-grp` + `tr.uc-grp2`, `[data-ucship]`.
  - **Save:** `saveWindow(tab)` (`[data-svt=plan|snap]`), `unsavedHtml()` (re-renders the Summary with no filters, copies `.rsec[data-part=new]`, restores `R`), `saveConfirm(saveAs)` (`#svGo`, `data-act=svgo`), snapshot days `[data-svday]` → `snapCut(plan,days)` (`plan.snapDays`). **`repoFresh()`** runs `checkRepo()` on 💾 and before writing (the conflict fix). Save as: `showSaveFilePicker` first (returns `{name, file}`), folder window only when it is missing (tests mock it as missing).
  - Corrections: `cmHtml(note,h)` / `cmWhen` (comment left, log right); `podJdeSt(u)`; `unsavedHtml()` renders the Summary once per day of `S.log` (`R.day=k`, also clears `R.day` and the `rep-*` XF; customer edits last) → `.svday`; Save window `.modal.svfull`; snapshot day box `snapBoxHtml(sel)` (`[data-sdday|sdwk|sdall|sdnone]`, state `saveWindow.sel`); a Save-file-window copy (`r.file`) does **not** set `SAVED`/lineage. Conflict window: no subtitle/notes, columns A · My plan / B · Most recent plan / C · Original data, cells only for keys that differ.
  - **Review (13.19 Review, same version):** `openModal` / `closeModal` reset `#modal` to `className='modal'` (sizes: none = small 460 · `.wide` = medium 720 · `.xwide`/`.wide.xwide` = wide 1100 · `.svfull` = full; Files = `svfull fbwin`). No `saveConfirm` / `#svGo` any more. `waysWindow()` = `.ways` buttons `#waysBack` / `#waysLoad` (Compare) / `#waysChange` (two clicks → `newBlankPlan(true,true)`) / `#waysSave` (`savePlanFile(false,true,curEnv())`). `envWindow()` switches at once unless `savedDirty()`; `sessionStorage['rp.plans']` opens Saved Plans after the reload. POD history: `podHistKind` (Comment / Status / Planning shown), `podHistNote`, status lines keep `from` / `to`; `.phb` boxes, `#phNote` + `#phAdd`, `#phClr` = 🗑 All (two clicks), `[data-phdel]` at once. Uplift groups: `tr.uc-sum` summary + `tr[data-ucsub]` order lines when `UCG` open.
  - **Review 2:** POD comment **per order** (`addBox('#'+no)`, no customer-level box any more; this replaces the old "comment per customer" rule), product rows `tr.uc-lines[data-podl]` right after their order (customer cell `rowspan` = orders + open product rows), `[data-podgx]` = all lines of a customer; POD quantity also from `Quantity Shipped`. `money()` puts € first. Uplift summary `[data-ugnd]` / `[data-ugdone]` (order list in the attribute) → `uplNotDoneAskMany` / `uplDone`. After Compare: `sessionStorage['rp.unsaved']` → `unsavedBalloon()` (`#unsBal`, `.fade` at 5 s, gone at 7 s) → `showUnsaved()`. **Review 3 (approved from pictures):** Files = `wide fbwin` (medium). Save window *Not saved* (until v0.13.20) = `unsavedOrdersHtml()` (from `S.log` entries not saved and not undone, `svData()` → one row per uid, sections by `day0`; `svChange`, `svNow`; sort state `SVO` via `.svo-hd [data-svs=no|cust|t|now]`; sections `[data-svtog]`); `unsavedHtml()` (Summary copy) is no longer used by the Save window.
  - Planning: `#pBanner` moved under `#dbPlan` (`.pwarn`); JDE bay `__un` = unassigned; `mountCalendar({min:'', not:<drop day>})`.

- **v0.13.19.1** (change of year; details in `docs/CHANGELOG.md`):
  - **Week numbers:** `weekOf(date,cfg)` → `{y,w}`; `isoWeek(date)` keeps its name but follows the setting (`weekOf(d,{}).w` = always ISO), `weekYear(date)`. Company key `weekOne:{"2027":"2026-12-28"}` (`UCFG.weekOne`, checked by `weekOneParse`: only `weekOneOpts(y)`), live copy `WEEK1` set by `weekOneApply()` (redraws the screen). Options section `weeks` (`weekOneHtml`, `saveWeekOne`, `can('users')`). `writeUsersFile()` first takes the `weekOne` found in the file (someone else's change); `writeUsersFile(true)` = the setting itself. Snapshots carry `plan.weekOne` (`EMB.weekOne`); plan files do not.
  - **Folders have no year:** never sort or pick them by number: `weekSort` / `weekAge` (circular, 8 weeks ahead = to come), `planWeekDirs(dirs)` (red light), `recentWeeks()` (chosen + ISO numbers). `weekOfPath` turns a number the year does not have (53) into week 1. Limit until the year folders of 13.20: `week_01` of two years share one folder.
  - An older version of the app that saves the company file drops `weekOne`.

- **v0.13.20** (spec 13.20, details in `docs/CHANGELOG.md`; asked in 7 rounds):
  - **Parts:** `PARTS=['upl','pod','cust']`, folders `PART_DIR`; file `{app:'transport-hub-part', part, history:[names it holds], data, log}`. Working copy = `S.pod / S.upl / S.cust`; `PB[p]` (localStorage `…parts`) = the base: names seen and a hash per item (`partSig1`: user fields, report fields, history count). `leg` = came from an old plan, no file yet (light stays green). `partDirty`, `partPend`, `planDirty()` (plan only), `savedDirty()` = any.
  - **Join:** `readPart` (also joins files that do not know each other: two saves at once), `joinPart(p,mine,file,baseSig,choices,noDel)` (report fields = newest report; people's fields three-way; both changed = `conf`), `syncParts()` (every check and at start, clean parts only), `joinWindow(js,np)`. Plan conflicts still use the log rules (`findConflicts` / `mergePlan`, customers left out).
  - `savePlanFile(saveAs,confirmed,rp,ticks)`; `planObject(name,full)`: full = Save as / snapshot (everything in one file), else no `pod/upl/cust/customers`. `partsFromPlan(plan)` takes in the parts of an old plan.
  - **Save window:** `svParts`, `svRows`, `svTable`, tags `SVT`; Resources rows = diff with `RB` (base of the sheets, `resTouch` when a sheet is made or edited). `.modal.svfix` = fixed height (buttons never move).
  - **Not saved filter:** `PD.f==='ns'`, `UC.f==='ns'`, `partChgHtml`; off after a save (`nsOff`).
  - **Undo:** `UD`; `undoTrack()` runs in `save()` / `saveUploads()` and compares every key of `S`; one event = one step. Code that saves by itself (sync, automatic comments) must call `undoSeen()` or it becomes a step. `undoReset()` after a save or a sync. Options through `cfgTrack` / `cfgBack` (`CFGK`).
  - **Month:** `withMonth(dates,go)`, `uploadMonth(p)`, `goMonth(m)`; carried orders are in `S.added` with `carry:{date,bay}`; `S.monthNo` = months answered No.
  - **Snapshots:** `makeSnap`, `snapListTxt`; `plan.parts`, `EMB_TABS` (screens shown); POD rows keep their status in `u.sv`.
  - **Years:** `weekYPath`, `weekRef`, `planDir`, `ensureYears`; year = `weekYear()`.

- **v0.13.20 files and years** (2026-12-31, same version: files just saved, two years; `docs/CHANGELOG.md`):
  - `savedKeep` / `withSaved`: file handles of the plans saved here in the last 2 days (IndexedDB `saved:recent`), added to the list when the folder does not list them (`f.late`); only for the folder linked now. A save clears `FB.week`.
  - `guessYear(mm,dd,ref)`: with a year folder (`ref` 202602) that year wins. Never compare a week number alone: `ywOf(date)` = 202702. Test hook `__rpFilesOpen()`; `window.__hide(name)` in the harness hides a folder entry.

- **v0.13.20 review** (spec *13.20-review*, same version; asked in 6 rounds):
  - **Undo engine:** a step is a patch (`plan`, `unit[pod|upl|cust][id]`, `x`, `log`), not a copy of `S`. `undoDrop(parts)` after a save drops only the parts saved; `undoReset()` = all. **Line undo:** `LU` (localStorage `…lineundo`), `luHas(p,id)`, `lineUndo(p,id)`, buttons `[data-lundo]`.
  - **Save window:** `svRows()` → `{rte,plan,upl,pod,cust,cnt,rep}`, one row per order with `ch:[{k,txt,note,by,ts}]` (`svBlock`, tags `SVT`); `din` is never a block, only a count of `dout`. `svRes()` is only a count. `.svslim` = nothing to list. Hooks `__rpParts.rows()` / `.res()`.
  - **Notices of the light:** `lightNote(k,…)` (`#ln-warn`, `#ln-bad`), `yellowTick()` (`LN.since`, 5 min; hooks `__rpRepo.tick` / `.light`).
  - **Reasons:** `reasonOpts()` (first `--`), saved in the log, shown only in columns made for it. The user is reworking the list: don't show them elsewhere until then.
  - **Default sort:** `XF_DEF` (pod, upl: Schedule pick, oldest first); the user's own is kept in sessionStorage (`xfKeep`). `podPlanCrew(no)`; a snapshot keeps it in `u.sv.pc`.

## 10. Test pitfalls
- v0.13.20 review: a snapshot of Plannings needs a day too (`[data-sdall]`) after `#sdPlan`.
- v0.13.20: files are in year folders: use `window.__fl(folder, regex)` (harness; lists `{f,path,dir,node}`) and not `PLANS.week_46`. An uplift or POD change does not make the **plan** dirty: move a drop when a check needs that. A snapshot needs a tick (`#sdPlan`, `#sd_upl`, `#sd_pod`) first.
- Run a long suite on a **copy** of the HTML, so the app can be edited meanwhile (hurdle 5).
- The app is wrapped in an IIFE: nothing is global except `__rpUpl`, `__rpRepo`, `__rpPrint`, `__rpMaps`, `__rpGate`.
- `tests/lib/harness.js` `enter()` fixes the page clock to **2026-11-12 09:00** after login (the checks assume that week). A test that needs another "today" calls `page.clock.setFixedTime` itself.
- A sticky header can intercept clicks: use `$eval(..., e=>e.click())`.
- A drop's first child in `.nm` is read by the tests: don't add buttons there (the products toggle lives in `.acts`).
- v0.13.14: Options starts folded: call `optOpen(page)` (harness) after opening it (v0.13.15: it also opens the user-group sub-sections, `usersOpen`).
- v0.13.19: `[data-act=json|jsonas]` in the Save window saves at once (the check window of the first build is gone). A snapshot is under `[data-svt=snap]` and refused while the light is yellow. Red + yellow › `#waysSave` saves at once (no Save window, no Main / TESTS question).
- v0.13.15 harness: `openSelPlan(page)` clicks Open plan, confirms if asked and waits for the reload (returns the *Opened …* toast); `allDays(page, box)` turns Multi-days on and clicks All. `enter()` closes the start Files window through its `sskip` button (`{keepStart:true}` stops there). The first Summary of a session shows today (2026-11-12 in the tests: no plan). `lineTxt(page)` reads the working-file line (it is in the company balloon); `openPlans(page)` opens Files › Saved Plans.
- **Never run `features.js` alone against `demo/Route_planning`**: that is the month demo and has no `week_46`. `run.js` builds the small fixture with `tests/demo/make-demo.js`.
- v0.13.15: **Multi-days is one switch shared by Uplift, Resources and Summary.** After `allDays()` a later day click *adds or removes* that day: turn Multi-days off first (`[data-dbmulti]`) when a check needs one day.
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
| 8 | New route: *Add route* stays disabled after `fill` in a long test run | the window moves the cursor to *Name* 30 ms after it opens: a faster `fill` types in the wrong box | Wait until `#nBay` has the focus before the first fill (measured 2026-12-29: 1 in 15 without, 0 in 15 with) | 2026-12-08 |
| 9 | Inserted `// comment` broke the script | the line it was put on continued with more code | Use `/* … */` when adding a comment in the middle of a line | 2026-12-08 |
| 10 | Deleting a branch with `gh api -X DELETE …/git/refs/heads/<b>` fails (HTTP 403) | the session's GitHub proxy does not allow it | Don't work around it: the user deletes branches on GitHub (Branches page), or turns on *Automatically delete head branches* | 2026-12-09 |
| 11 | The walkthrough's *Master data & reports* check listed nothing | v0.13.16 reads only the recent week folders, and that check runs before the walkthrough fixes the clock (real date = another week) | Every window that scans the repository reads all weeks when it finds nothing of its kind (`SCAN.all` fallback) | 2026-12-18 |
| 12 | Two suites run at once: plan-open checks time out and cascade | CPU load (walkthrough + features together) | Run `features.js` on its own when a plan-open check fails | 2026-12-18 |
| 13 | *opening a MAIN plan while in TESTS* hung on `#fbOk` (disabled) twice in a row | the Saved Plans list is drawn again just after the test ticks the plan, so the tick is lost | Tick again until `#fbOk` is enabled before `openSelPlan` (done in that check); do the same in any new plan-open check | 2026-12-21 |
| 14 | A window opened wider than it should, now and then (Move, Reset, Environment) | `openModal` removed only `wide` / `xwide`: a class like `svfull` or `fbwin` from the window before stayed | `openModal` and `closeModal` set `className='modal'`; add the size class after `openModal` | 2026-12-22 |
| 15 | Walkthrough: *new customer added (59)* fails, or the reset step times out, now and then (old versions too) | the test filled the window before the app moved the cursor to Ship To (30 ms), and looked for the link window only once after the load | Wait for the state (`waitForFunction` / `waitForSelector` of either window) before acting; don't use a single `isVisible` after a load | 2026-12-29 |
| 16 | Rows of a table in the Save window were drawn as a grid, columns broken; every check passed | an old CSS rule for the same class (`.svo-row`) was still there | Look at a screenshot of each new window, not only at the checks; delete the old CSS with the old code | 2026-12-29 |
| 17 | Random failures in features.js under load (*opening a MAIN plan while in TESTS*, a saved file missing after a reload) | the harness kept its mock folder in `sessionStorage`; under load Chromium gave the next page an older copy | The harness keeps the folder in Node (`__treeKeep` / `http://tree.test`). A new check must fail on the old app: try it there first | 2026-12-29 |

## 14. Post-implementation checklist
- [ ] Own branch on GitHub, pushed, not `main`
- [ ] `APP_VERSION`, header tag and `docs/CHANGELOG.md` updated (for a release)
- [ ] Edits checked with `node --check`; test suite green, with a check for the new behaviour or fix
- [ ] User guide / users-config / review-plan / README updated where behaviour changed
- [ ] Only invented data in the diff (check the file list)
- [ ] Clear on-screen message for every new failure path
- [ ] Summary lists interpretations, what was not done, and untagged versions
