# Changelog

What changed in each version, grouped as **Features**, **Bug fixes** and **Edits** (changes to how existing things work). Each release is a git tag (`vX.Y.Z`). See [CONTRIBUTING.md](../CONTRIBUTING.md) for how versions are numbered.

> Versions before 0.9.1 were built before this repository existed. They contained company data, so they aren't published or documented here.

## Unreleased

## v0.13.20 — 2026-12-29

Spec *13.20*: years, POD / Uplift / Customers in their own files, Save window, snapshots by part, undo. **Everybody must change to this version on the same day:** an older version does not look inside the year folders and does not see POD, uplifts and customer edits saved by this one.

### Features
- **Year folders:** `PLANS/2027/week_01`, `REPORTS/2027/week_01`, `CHECK_SHEETS/JDE/2027/week_01` (also UPLIFTS and Organised). The HUB creates them. Folders without a year are still read, so old files can be moved into `2026` by hand at any time.
- **POD, Uplift and Customers have their own files** (`POD/`, `UPLIFTS/`, `CUSTOMERS/`), one history whatever the month or the year. Every save is a new dated file, nothing is written over. The newest one is opened by itself, also while you work when you have nothing waiting in that part. Plan files hold the planning only.
- **Someone saved before you:** pressing Save first shows what they changed, then **Join and save** keeps both. An order changed by both is always asked.
- **Save window:** one section for each part with changes, all ticked; untick one and it stays not saved. Tables with Type, Day, Order, Customer / bay, Change, By and Time, sorted by type, day and time; *Show only* filters by type. The buttons are at the top right, always in the same place. Uplift and POD show counts (people apart from the report) and a link to their screen.
- **Not saved** box in POD and Uplift, with a **Changes** column: what changed, who, when.
- **Undo and redo:** ↶ ↷ beside 💾, or Ctrl+Z / Ctrl+Y. The last 15 actions, whatever they are (loading a report and Options too), never before the last save.
- **A plan for each month:** when the first day of a new month is opened or uploaded, the HUB asks *Start the January plan?*. Orders deferred into the month come along.
- **Snapshots by part:** tick Plannings (days, with Summary and Resources), Uplift, POD Report. Uplift and POD go as they are on the screen, with its filters. The snapshot shows only those parts and the data of the others is not in the file.
- **`docs/hub-moved.html`:** page to leave in the old folder when the company folder gets a new name (user guide, section 30).

### Bug fixes
- **Files (Dev):** changing quickly between Main and TESTS could list the TESTS files while **Main** was selected. Only the last repository chosen fills the list now.

### Edits
- **TESTS heading:** grey, with a yellow and black tape line. MAIN is the same as before.
- **User tag** wherever a user name is shown.
- Deferring shows as two lines in the Save window, *Deferred Out* and *Deferred In*. Docket changes are only counted there (they are in the Summary).
- 💾 with a more recent plan in the repository opens the Save window. The traffic light still offers Go back / Compare / Change plan / Save.
- Opening another plan, or **＋ New plan**, keeps POD, Uplift and customer edits.
- Plans saved by older versions still open. Their POD, uplifts and customer edits are taken in and get their own files at the next save.

### 13.20 Review — 2026-12-30 (same version)
- **Undo by part:** saving only some parts keeps the undo of the others. Before, any save cleared the whole list, so a POD change left unticked could not be undone any more.
- **Save window:** one line per order: Order, Day, Customer, Loading + Bay (where it was before these changes), then a block for each change, all the same size. The last block has a stronger border: where the order is now. A deferral is one block. The tags on top filter by kind of change, in any position. First order: day, bay, order number.
  - Inserted routes come first in Planning, Customers is the last section. Reports loaded and Resources are only a tag with a count.
  - POD and Uplift orders changed by a person have their line too; what a report changed is one line, first in its section (Customers too).
  - Nothing to list: the window is narrower. The buttons stay at the top right.
- **Yellow light for 5 minutes:** a notice asks to save. It stays until ✕ or saved, and comes back 5 minutes after ✕ if the light is still yellow. The red light notice looks the same and has a ✕ too.
- **Not saved (POD and Uplift):** ↶ Undo on each line takes back the last change of that order, one per click, down to the last save. Also after opening the HUB again.
- **Reasons** (Move, Defer, Allocate): the box starts with `--` and is not mandatory. The choice is saved, and shown only where a list has a Reason column.
- **POD, Planning column:** the bay, the driver and the helper are below the date. They go in POD snapshots too.
- **Schedule pick:** POD and Uplift open with the oldest first (Uplift has this column now). A sorting you choose stays for the session.
- **Snapshots:** no planning day is selected at first.
- **Ship To** is below the customer name on the screens, windows and map balloons that did not have it there.

### Files and years — 2026-12-31 (same version)
Fixes only. For some hours this was called v0.13.20.1 on `Staging`.
- **A plan just saved shows at once in Files › Saved Plans.** The window stayed on the week chosen before (week 53), so a plan saved in a new week (week 1) was not on the screen. It now opens on the newest week after a save.
- **Dev:** the **Files** button opens on the environment being worked in. It always opened on Main, so a plan saved in TESTS was not in the list.
- **A company folder that is slow to list a new file:** plans saved by this browser in the last 2 days are listed anyway, with the tag *not in the folder list yet*, and can be opened.
- **The date of a report comes from the year of its folder.** The year was guessed from today: `REPORTS/2026/week_02/01.07 - Wed …` opened a year later was read as 1 July, or as 2027.
- **Check sheets** (CHECK_SHEETS window) and **Days in the planner:** week 2 of 2026 and week 2 of 2027 are apart. They were one week.

## v0.13.19.1 — 2026-12-29

Small fix before spec *13.20*, for the change of year.

### Features
- **Options › 📅 Week numbers** (Dev and Master): choose, for each year, the Monday **week 1** starts on: the week with 1 January or the week after it, shown as dates (2027: Mon 28/12/2026 or Mon 04/01/2027). Saved in the company file (`weekOne`), for everyone. Every week number follows it: day box, Home, Summary, Files and the `week_XX` folders new files are saved in. Nothing chosen = the same (ISO) numbers as before. A snapshot keeps the numbers of the company.

### Bug fixes
- **The red light missed new plans in January:** the check for a more recent plan read only the 3 highest week folders (53, 52, 51), so a plan saved in `week_01` was never seen and two planners could save over each other with no warning. It now reads the weeks around today and around the plan being worked on (2 weeks back to 4 weeks ahead), across the change of year.
- **Files:** in January the weeks were listed 53, 52, … 1 and the window opened on week 53. The newest week now comes first (2, 1, 53, 52…). The same in the check-sheet window, *Days in the planner* and Options › Files uploaded.
- **Day list:** the week of the change of year showed as two groups (*Week 53 · 2026* and *Week 53 · 2027*); it is one now.

### Edits
- Files already saved in `week_53` stay there. When 28/12/2026 is week 1 of 2027 they are still found, listed under **Week 1**, and still turn the light red.

## v0.13.19 — 2026-12-21

Spec *13.19*, settled in 5 rounds of questions before building. Built on `main` (v0.13.18). v0.13.17 (✉ Email) stays on its own branch and takes the next free number when it is brought up to date.

### Features
- **POD filter boxes:** **All** · **Outstanding** (CHECK, Past deferrals, Deferrals, P&W, JDE stuck) · **Actions** (Charged, Cancel, Collection, Empties, Microlise ok, and every POD customer group, e.g. Staff Cash) · **Others** (options added with ＋ Add option…, only when there are some) · **Archive**. The *Outstanding* and *Actions* headings are boxes too: a click lists every order of their boxes. *Past deferrals* = deferred to today or a day before; *Deferrals* = a day to come (the planning day for an auto status, the day typed for a user's pick).
- **POD archive status:** an order that leaves the report keeps its last status as **Complete** (Charged, Microlise ok, Collection, JDE stuck), **Cancelled** (Cancel) or **Complete/Cancelled** (any other). Orders archived before v0.13.19 show Complete/Cancelled.
- **POD history (Dev):** 🗑 on each line (click twice) and **Clear history** (click twice). Deleting the comment shown brings back the comment before it.
- **POD Microlise rule:** Microlise ticked = **Microlise ok** (right after JDE stuck). From the day after the order's planning day, if it is still in the report, the auto status is **CHECK** and the comment *Check Microlise date – <day>* is added once.
- **Save window:** two buttons on top, **📄 Planning file** and **📸 Snapshots**. *Planning file* shows the Summary's **Not saved** section; 💾 Save / Save as… first open a wide window with a static copy of that list (‹ Back / Cancel / Save). *Snapshots*: tick the **days** to put in the snapshot (all at first); not possible while the light is yellow (save the planning file first).

### Bug fixes
- **Conflicts not caught:** two plans saved 29 s apart from the same plan, each moving the same orders to a different bay, were both saved with no warning. Save trusted the last 5-minute check of the repository. The repository is now looked at again when 💾 is pressed and right before any plan or snapshot is written, so a plan saved by someone a few seconds before is a conflict (Continue / Load it / Save, needs review).
- **Save as to the Desktop failed** ("not allowed"): Chrome refuses the Desktop, Documents or Downloads folder itself in a folder window. Save as now opens the browser's **Save file** window, which saves anywhere, the Desktop included. The name can be changed for the copy; the plan inside keeps its name. (A browser without that window still uses the folder window, then Downloads.)

### Edits
- **JDE orders:** the first option of the bay list is **Unassigned** (— choose — stays selected); Add with Unassigned puts the order in the plan with no bay.
- **Planning warnings:** the JDE orders warning is a compact box right under the day box, beside Show on map (was a strip above the route list).
- **Deferrals:** past days are not blocked (to correct orders): any day but the drop's own day can be picked; allocating deferred orders lists every day loaded.
- **POD screen:** no report summary on top; columns sized to their content (from the real report's widths) with **Comments** the widest, comments shown whole; search box twice as wide; **one row per order** (the customer and its comment span its orders), so status, comment and history stay on the line of their order. Status list in **alphabetical order**; an auto status is **bold** in the box (was italic), the list stays regular; no tags and no deferral day under the box (the Planning column shows the day).
- **Uplift summary:** orders of the same customer are also one row each (customer, first and last seen span them).

### Corrections (after the first test)
- **Comments (POD and Uplift):** the comment on the left and its log on the right, on the same line: date, time and user (no weekday).
- **POD filter boxes:** the text is centred in each box.
- **POD Status (JDE):** shows every status of the order and its lines, each once (e.g. `571 · 573`). Any line on 571, 574 or 575 makes the order JDE stuck (auto).
- **Conflict window, cleaner:** no file line, no conflicts note, no closing text. Columns: **Customer** (Ship To) · **Order** · **What differs** · **A · My plan** · **B · Most recent plan** · **C · Original data**; each option shows only what differs. *Choose for all: A / B / C.*
- **Save window:** almost full screen. **Bug fix:** the *Not saved* list showed only the day selected in the Summary; it now lists the changes of **every day, grouped by day** (customer edits last), whatever day is selected.
- **Save as (Save file window) saves a copy only:** the plan is not marked as saved (the light stays yellow, the file chain is unchanged), so a copy on the Desktop can't hide changes that were never saved in the repository.
- **Snapshots:** the days are picked in a **day box** (weeks and days; All / None; always Multi-days).

### Review (spec *13.19 Review*, 3 rounds of questions; same version)
- **Uplift summary:** a customer with several orders is **one summary line**: *N uplifts*, the statuses once each, the total value, the bay(s) (or *Not Planned (n)*), the day(s), the highest attempt, first / last seen and the latest comment. **› details** keeps the summary on top and adds the full line of each order under it.
- **Window sizes (bug fix):** a window kept the size of the one before it (e.g. Move or Reset full width after the Save window). Every window now opens at one of 4 sizes: **small** (questions: Reset, environment, red + yellow), **medium** (forms: Move, Defer…), **wide** (tables: JDE orders, history, conflicts), **full** (Save, Files). The height follows what is inside.
- **Save:** the check window is gone: 💾 Save / Save as… in the Save window save at once (the list of changes is already there).
- **Environment MAIN ↔ TESTS:** a click on the tag switches at once (a reset) and opens Saved Plans of the other environment; only with changes not saved a small window asks (Save first / Switch anyway / Cancel).
- **Red + yellow window:** the traffic light title and 4 buttons, no descriptions: **Go back** · **Compare** (load the most recent plan and decide the conflicts) · **Change plan** (second click *Lose my changes?*: reset, then Saved Plans) · **Save** (at once, in the environment in use, tagged needs review).
- **POD history window:** title *Order · Customer* (Ship To below); the details in small boxes (Schedule pick, Status (JDE), Value, Planning, Status, 1st seen, Archived for archived orders); the comment box with **＋** on its right (Enter works too); the list **When · What · Note · By**: only comments, status changes (*From → To* as tags) and planning lines (the report lines stay saved, not shown). Dev: 🗑 on a line deletes it at once; **🗑 All** on the heading (second click) deletes the list. No *Last comment* line, no *Add comment* / *Clear history* buttons at the bottom.

### Review 2 (corrections after testing 13.19 Review)
- **Uplift summary line:** **not done** and **done** boxes act on every planned order of the customer (not done asks once: Try again / Cancel the uplifts).
- **Values:** every value shows with **€** before it (e.g. €1,234.50, -€99.46).
- **POD:** each order has its own comment box (also for customers with several orders); the products of an order open **right under it**; **› all lines** under the customer name opens the products of every order of that customer; the **Quantity** of the products is read from the report's *Quantity Shipped* (load the POD report again to fill it).
- **Red + yellow › Compare:** once the most recent plan is loaded with your changes on top, a balloon top right says **Changes not saved** for 5 s, then fades in 2 s; a click on it (even while fading) opens the Summary with the *Not saved* part open.
- **Save window › Not saved** (approved from a picture): sections by day that open and close, with a balloon per kind of change (moved, deferred, docket, split, inserted); **one line per order** with its changes in the order they were made (what, when, who, reason) and where it is **now** (an order changed back shows *back as it was — nothing to save*); routes added and customer edits in their own sections. The headings (**Order, Customer, Changes, Now**) sort every section (click again for ▼).
- **Files window:** medium size (approved with the 4 window sizes).

### Not done
- Screenshots (`docs/img`) are not regenerated.
- Conflicts: only the fix above. The options for the rules are in `docs/review-plan.md` §2.6, for you to choose.

## v0.13.18 — 2026-12-21

Spec *13.16 Review*, settled in 6 rounds of questions before building. Built on the v0.13.16 branch; v0.13.17 (✉ Email) stays on its own branch.

### Features
- **Customers screen in modules** (the map is unchanged): top left = Delivery day, Area and the **filter boxes**; top right = **Bays (fixed routes)**; bottom = search, + New customer, 🔎 Find missing customers and the list.
  - **All Customers** (with **Perfect details** / **Missing details**; follows the Delivery day and Area), **Bays** (fixed bays per week, for the Delivery day and Area), **Time Window** (from / to), **Missing** (Address, Eircode, Location, Fixed Bay, Time Window, Delivery Days; several = missing any; the big box = any; follows the filters) and **Not in Master File**. A box filters the list and is highlighted.
  - Bays (fixed routes): only the bays of the Area / Delivery days chosen; a click hides / shows a bay; **All** / **None** as in Planning.
  - **Edit customer is a balloon** on the left: the Customers map stays usable and holds the pin. A click on a customer in the list opens it.
- **Planning › Show customer from the search box:** when the search matches nothing on the day, **📍 Show customer(s)** shows every matching customer of the master file on the map (centred; filters kept; search cleared). They are listed in **📍 Customers shown** under the day box (closed by default, ✕ each, ✕ all).
- **Planning boxes:** Routes · Drops · Kg · **Manifest** (the button is now a box), then EMO · **Deferrals** (In, clickable; **Out**, count only).
- **Summary:** Deferred In and Deferred Out are sub-sections that open and close on their own.

### Edits
- **Printing zoom window** keeps the same size whatever the zoom.
- **Printing › Review pages not matched:** the choices are **Place after order A** / **Place after order B** (the orders before and after the page), Review section, Discard. "At the start of order B" is gone (it printed where "at the end of A" did); a choice kept in an older plan still shows.
- **Day box:** **Today** is lit when today is the only day selected; on Today, All and Multi-days the two weeks shown hold the most days open (today's week goes to the bottom when the week after has nothing open and the week before has); a planning day picked from the search note moves the box to show it. The legend is on the title line, right of **Planning day**, on every screen.
- **Planning:** no ⤒ Load day and ＋ Day buttons (Files and the day box do it); no 📍 Show customer window.
- **Customers:** no Bay drop-down list, no No Eircode / No customer details / No fixed routes chips and no counters at the bottom (the boxes do it; a line above the list says how many are shown). 🔎 Find missing customers and Not in Master File: Dev, Master and Manager only (was any role that can edit).
- The ✕ of every search box has the height of the box.

### Corrections (after the first test)
- **Customers › Bays (fixed routes)** buttons look like the Planning bay buttons (a hidden bay is faded; no green buttons).
- **All Customers** (with Perfect / Missing details) and **Bays** now follow the **Delivery day** and **Area** chosen. The line under the search shows the master file totals (customers and bays), which never change, and how many are shown.

### Not done
- Screenshots (`docs/img`) are not regenerated.

## v0.13.16 — 2026-12-18

Spec *13.16*, settled in 6 rounds of questions before building. The ✉ Email feature of the spec is built on its own branch, after this one.

### Features
- **POD status follows the planning (auto):** until a user picks a status, each order shows the first rule that is true: **JDE stuck** (Next Status 571, 574 or 575, on the order or a line) · the name of its **POD customer group** (Options › POD customer groups) · **Deferred day** (deferred in the planning; red when that day has passed) · **Microlise ok** (ticked in the Summary) · **P&W** (docket in the planning) · **Empties** (every line is an empties line) · else **CHECK** (red). The status box says *· auto*; other true rules show as small tags under it. A status picked by a user always wins; **↺ Automatic** gives it back to the HUB. New options **Charged**, **Collection**, **Empties**.
- **Options › POD customer groups › Empties item codes** (Master and Dev, company file `emptiesCodes`): an order is *Empties* when every line's Customer PO says "empties" or its item is one of these codes.
- **Summary › Microlise:** a tick box left of *Logged* on each line of *Reallocations between bays*, *Deferred In · on a bay* and *Orders inserted* (never Deferred Out). Ticking it makes the orders of the line **Microlise ok** in POD. Saved in the plan (new optional key `micro`); also in the Excel export.
- **Ops Data › Customers:** filter buttons **No Eircode**, **No customer details**, **No fixed routes**; a **Time window** filter (from / to, 30-minute steps: the customer's window must cover the whole window chosen); **Bays (fixed routes)** buttons in each bay's colour to show only those bays.
- **Customers › 🔎 Find missing customers:** lists the customers of the loaded planning and Products reports that are not in the customer master file; the ones you tick are saved (name and Ship To only) in the company file (`extraCustomers`) for everybody, and *No customer details* lists them so their details can be filled in with ✎ Edit.
- **Planning › 📍 Show customer:** shows a customer (name or Ship To) on the planning map without adding it to the plan: a bigger circle when it is not on the day's planning. Each has a ✕; they clear when the day changes or with ✕ clear filters. Nothing is saved.
- **Printing zoom window:** one window for every page of Printing (Review pages not matched, Routes and Organised PDF): 3 pages side by side (the page clicked in the middle), scroll left / right for the others, and a zoom bar from 50% to 200% in 10% steps (also − / ＋ and Ctrl + mouse wheel). It opens at 100% each time.

### Bug fixes
- **Upload Checking** sometimes listed an older file next to the one you dropped (a file left unconfirmed by an earlier upload, or a read still running). Each drop or choose now shows only its own files; several files dropped or chosen together still come together, and **Add files** in the window still adds.
- **Resources:** pasting (or clearing, or deleting rows) over the row of a route added in Planning took that route out of the plan. A route added in Planning now always stays: its row comes back at the end (marked by a coloured edge) and only Planning removes it.
- **Tags cut off:** the tags of a drop (e.g. *Check Sheet*, *P&W*) were cut to "…" when the line was short; the name now shortens and the tags wrap. The same for the tags of file rows.
- **Faster repository refresh:** the fingerprint of every report was read in full at each refresh. It is now remembered by name, size and date, so only new or changed files are read, and only the recent week folders (last, this and next week) of REPORTS, PLANS and CHECK_SHEETS are read. Files has a **＋ Older weeks** button; a box with nothing in the recent weeks reads the older weeks by itself.

### Edits
- **Printing › Review pages not matched:** shows the page before and after (3 pages, was 5); no *Join another order* choice (a page goes with the order before or after it); a page decided (printed with an order) leaves the list, and **Show decided (n)** brings them back. Discarded pages stay in the Discarded box as before.
- **Day box:** **All** is available whenever the screen can show several days: it turns Multi-days on and selects every day; clicking All again (unselect) goes back to today, one day, Multi-days off. The Multi-days switch stays.
- Not done (asked to skip): the Resources "cells name" bug of the spec.

## v0.13.15 — 2026-12-15

Spec *13.14 - Review* (the user's review of v0.13.14), settled in 5 rounds of questions before building.

### Features
- **Start with fewer windows:** after you choose your name the checks run in the background. The check window shows only when a line is not a green ✓ (a ⚠ warning or a ✗ failure). Then the **Files** window opens on **Saved Plans**: click a plan and **Open plan**, or **＋ New plan** for a blank plan (no day open, no changes; it asks *Save first* if you have unsaved changes). **Close** keeps what is in the planner. The *What are you planning?* and *Master data & reports* windows are gone from the start.
- **Opening a plan** no longer shows a summary window: it opens straight away. Only when your planner has unsaved changes it asks *Save first / Open without saving / Cancel*. The conflict window for a more recent plan stays as it was.
- **Day box:** the same size on every screen (the Planning size); **All Days** is now **All**; a **Today** button (same size as All) selects today, one day (Multi-days off), and shows today's week; if today has no plan it asks to open one. **Multi-days** is one switch, turned on and off only by clicking it, shared by Uplift, Resources and Summary. With Multi-days on, a day or a week number adds or takes out its days (one day always stays) and All selects every day. With Multi-days off, a **week number** selects the last day of that week with a DIPS plan (else with orders) on every screen, and All is greyed. Turning Multi-days off keeps the most recent day. The two weeks shown move only with ↑ / ↓ (and Today).
- **Resources with several days:** with Multi-days on, every day selected has its sheet, one below the other (oldest first). The sheet being edited is the full one (*editing*); click a cell of another sheet to edit that one.
- **Options › Customize:** a **grey scale** row (white to black, as in Excel) under the honeycomb. The colour of the group or bay chosen is ringed on the honeycomb; only tile colours are used (the default colours of bays and groups are shown as the nearest tile).
- **Options › Users configuration:** one sub-section per group (Dev, Master, Manager, User, Viewer) with its colour and number of users; click it to open or close (all closed when Options opens).
- **Options › Files uploaded › Master files:** **📂 Change file…** (Master and Dev) opens the file explorer in `MASTER_DATA`: the file chosen is used as that type (Customer master, Fixed routes, Units per case) for everyone, whatever its name (company file key `masterFiles`). A file from another folder is copied into `MASTER_DATA` first. The lists are sorted by week, then file name, with a **Week** column.
- **Dev users** have a small **📂 path** button on each Files box and each section of the company balloon: a click copies the full folder path to the clipboard (paste it in the Explorer address bar; a browser can not open Explorer itself).
- **Days in the planner** (Files): one section per week (click to open / close, the newest open); each day shows the last DIPS Plan, Products, Resources, Uplifts and PODs loaded for it (date, user, uploaded, file).

### Bug fixes
- **Files › Printing:** the User column was empty for PDFs uploaded through Upload Checking; it now shows who uploaded them. The Printing screen also shows who loaded each PDF.
- **Dashboards:** two dashboards added one after the other could get the same id, so clicking the second tab opened the first one (the SOP tab showed another board). Each dashboard now gets its own id, and repeated ids in a company file are made unique when it is read.
- **Master files › Change file…:** a file that does not fit the type (e.g. a DIPS Plan chosen as Units per case, or a sheet with no rows) is refused with a warning that says what it looks like; nothing is changed.
- **Dashboards:** a dashboard added or edited in Options shows **⚠ not saved yet** until *Save dashboards* writes it to the company file, so it is clear it does not reach the other users before that.

### Edits
- **Screen titles** and the comments above them are gone (the name is on the tab); printing keeps them.
- **Planning:** the totals and the *Show on map* bay filters use the space beside the smaller day box; the line under the day box that named the file loaded (week, upload time, day, type, user, file) is gone (the file is in the company balloon).
- **Day box, Multi-days on:** unselecting the only week selected goes back to **today** (on the Summary with no plan today it is empty); if other days stay selected they are kept.
- **Day box and filters on one line:** Resources shows its totals beside the day box (on a narrow window they drop below).
- **Planning › Routes & orders heading:** New route and New order on the left, the **search box** in the middle (instead of *tick drops to act on them*), Move, Defer, Split, Merge, Expand all and Collapse all on the right.
- **Summary:** the first time it is opened after the HUB starts it shows **today** (empty if today has no plan); after that it keeps your selection. The **Logged** filter lists users only (no times).
- **SOP** is no longer an automatic tab: add *Transport-SOP.html* in **Options › Dashboards** as an HTML file to show it.
- **Files window:** the title is just **Files**; under it only the tags a file of that box can have; the **Repo path** and **File name** columns are gone (hover a row to see the file name).
- **Company balloon** is wider, so the master files fit on one line.
- **Colours:** on the user list (Who is planning?) the group colour is the border and the text, not the background; **tags** have the colour as background with black or white text, whichever reads best; the **user button** shows the colour on its icon, not the border.
- **Dark theme:** grey tags written for the light theme use the dark colours.

## v0.13.14 — 2026-12-14

Spec 13.14, built on one branch (not the staging flow of 13.13).

### Features
- **Day box** (Planning, Uplift › Planned days, Resources, Printing, Summary): two weeks at a time, the week number on the left, Mon–Sun across, **↑ / ↓** to move a week (back only to the first week open, forward freely), **All Days**, **One day** / **Multi-days**. The three looks stay (DIPS plan loaded / orders, no DIPS plan / no plan yet). The selection is **shared by the screens**; Planning, Resources and Printing show one day (the most recent selected) and grey out Multi-days, the week numbers and All Days. A week number or All Days selects those days and turns Multi-days on; in Multi-days the last day can't be taken out; back to One day keeps the most recent day.
- **Uplift › Planned days** and **Summary** show several days at once (with a **Day** column in Uplift; confirm / cancel / restore act on the row's own day).
- **Summary: Excel-like headings** on every table (sort ▲ / ▼, funnel with the values to tick), as in POD and Uplift; the **Day** columns open the small calendar. The page ✕ clears them.
- **Files window** (was *Reports*): a fifth box, **Printing**, with **Delivery** and **Uplift**, each split **before organise** (`CHECK_SHEETS/JDE`, `CHECK_SHEETS/UPLIFTS`) and **after organise** (`CHECK_SHEETS/Organised`, `CHECK_SHEETS/UPLIFTS/Organised`). Click a PDF to open it. The window keeps its size when another box is chosen. Files can be dropped on the **📁 Files** button.
- **Company balloon:** **Planning** line = the working file (click it for the file history); **Master files** opens on click (type, items, last time edited); **Other reports** is a table with **Date · User (tag) · Uploaded · Check** (✓ the most recent of its type in the repository, ✗ a more recent one is there). The details are of the last file uploaded of each type.
- **User group colours:** the five groups (Dev, Master, Manager, User, Viewer) get their colour on the 127-tile honeycomb in **Options › Customize** (Master and Dev), saved in the company file as `roleColours`. The user button has a border in the group colour.

### Bug fixes
- **Saving the users list** (Options › Users configuration) no longer drops the bay colours, dashboards and POD customer groups of the company file.

### Edits
- The **company name** moved under *Transport HUB* and the version, in the small font of the working-file line (the header is no taller); the working-file line moved into the company balloon.
- The **version balloon** shows version, user and company (no company file).
- **Open plan** left the header: open a plan from **Files › Saved Plans**. **Reports** is called **Files**.
- Colours are **per group, not per user**: the per-user colour (`users[].color`, Dev only) is no longer used or saved.
- **Organised uplift PDFs** are saved in `CHECK_SHEETS/UPLIFTS/Organised` (deliveries stay in `CHECK_SHEETS/Organised`).
- **Options:** every section and sub-section is folded each time Options is opened; **Files uploaded** is grouped as **Master files** (Customers, Fixed routes, Units per case), **Planning** (DIPS, Products, Resources) and **Delivery Control** (POD outstanding, Uplift).

## v0.13.13 — 2026-12-14

Spec 13.13. Each feature was built on its own branch, tested together on `staging` and merged into `main` with its own pull request (#29–#38).

### Features
- **Reports balloon:** click the **company name** in the header to see the last reports uploaded (master files first, then the plan, DIPS Plan, Products, Uplifts, Resources, PODs). It is shorter and fits without scrolling; the tag option is gone.
- **Dashboards as HTML files:** in **Options › Dashboards** a Master can add a dashboard as an **HTML file** of the company folder (or MASTER_DATA), opened inside the HUB, or as an **embed link**. Options also shows where the SOP page is loaded from (or that it is missing). Saved in the company file (`dashboards` entries get an optional `type: "file"` and `path`); old entries are links and still work. The HTML pages themselves are never stored in the repository. An HTML file dashboard runs sandboxed: it must be self-contained (no localStorage, no sign-in); Power BI reports go in as embed links.

### Bug fixes
- **Resources:** clicking a cell no longer scrolls the page down or selects several cells. Only the clicked cell is selected; scroll yourself if you want to see more. Arrow keys still keep the cell in view inside the sheet.
- **Upload Checking:** a day that only exists because orders were deferred into it (no planning loaded yet) no longer says *Replaces loaded day*. It shows **New · keeps N deferred-in orders**; the deferred orders stay on that day after the planning is loaded. A day with a real planning upload still says *Replaces loaded day*.
- **Dates in file names:** only a file saved by the HUB (`MM.DD - Ddd - type - user - HH.MM`) is read month first; any other name with a date (e.g. `12.03 - Thu RES.xlsx`) is read as day.month (12 March). A date cell with an impossible month (e.g. `11/30/2026`) is read month first when that is the only valid reading, otherwise ignored, so no date shows as “undefined”.
- **Plan merge:** entries made at the same moment (e.g. several moves at once) were dropped when the most recent plan was loaded with your changes on top; an Undo made in only one of the plans was lost; inserted orders, split lines and new routes that got the same internal number in both plans were mixed up. Each is now kept apart.

### Edits
- The version button now shows only version things (version, user, company file); the reports list moved to the company name.
- **Mini calendar for date filters:** every date filter opens a small calendar to pick the day: the funnel of a date column in POD (*Schedule pick*, *Planning*) and Uplift Control (*Day Planned*, *First seen*, *Last seen*), and the **day planned** filter of the uplift summary. Days with rows are in bold; ‹ › change the month; in the column filters you can pick several days (also in different months). The day buttons of Planning, Uplift, Resources, Printing and Summary stay as they are.
- **Dates:** every date in the HUB is shown as **DD.MM - Ddd** (e.g. `12.11 - Thu`), with the time after it where there is one (`12.11 - Thu 16:35`): day buttons, lists, histories, reports, the version panel, Upload Checking, the check-sheet PDF stamp. File names on disk keep their format (`RES_Thu 12.11.xlsx`, plan files `yyyy-mm-dd_HH.MM.json`); the text Day columns in exports (Summary, uplifts planned) show the new format; date cells stay real dates.
- **Dates in POD “Deferred to which day?”** show the day as DD.MM - Ddd beside the date box, like Upload Checking.
- **Sorting by date** follows the day order everywhere (POD and Uplift Control headings, Summary tables, including *Due on* and *Deferred from* of the orders waiting for a bay), never the alphabetical order of the text: `30.11` comes before `01.12`.
- **Summary: Not saved / Saved.** The changes not saved yet (yellow light) are listed in a **Not saved** part at the top; below a line, the **Saved** part holds the changes already in the saved plan.
- **Summary: filter boxes** beside the day buttons, with sub-boxes: Deferrals (In, Out), Allocations (Not allocated – awaiting a bay, Reallocated), Routes added, Orders inserted, Docket changes, P&W orders, Orders (the orders of the day, never changed by a filter) and Uplifts planned. A filter opens the sections with rows to show; clearing it closes them all.
- **Summary › Docket type:** find any order of the day selected (by order number, customer or Ship To, with a list of the day's orders) and change its docket type.
- **Summary › Uplifts planned:** Crew (driver + helper, truck), Planned **Auto / Manual** and a Products button that opens and closes each uplift's products.
- **Summary sections** are always in this order and start collapsed: New routes · Reallocations between bays · Deferrals (Deferred In on a bay / awaiting a bay, Deferred Out) · Inserted orders · Uplifts planned · Docket type · Customer details changed. The order tables show a **Details** column (CS / EA / KEG and KGS); From / To show the bay and loading.
- **Customer details changed** is shown to **Dev** users only, grouped by customer, with **Before** and **After** columns.
- **Summary exports** follow the filters (Deferred In / Out too) and add a **Saved** yes / no column; orders awaiting a bay are exported too.
- The **Summary** counter in the menu counts customer edits only for **Dev** users (the only ones who see them).
- "Deferred — not on a bay yet" is now the *awaiting a bay* part of **Deferrals**; the docket finder moved from the top of the Summary into the **Docket type** section.
- **Environment tag (Dev group):** below the version tag a Dev user sees where they are working: **📁 MAIN** or **🧪 TESTS**. The environment is the repository of the plan loaded or last saved (before any plan, the one chosen last). Click the tag to switch: like a reset, the plan in the planner is cleared and a new plan starts in the other environment (not a conflict).
- **First screen after loading a plan:** the first time Planning, Resources, Printing, Uplift or Summary is opened after loading a plan (or starting the app with a plan in the browser), it shows the last open day that has a DIPS planning uploaded.
- **Open plan runs the conflict check:** opening a plan more recent than the one being worked on (same environment, changes not saved; *more recent* = the time saved inside the plan) opens the conflict window, as from the red light. The window also offers **Open it without my changes** (the usual Open plan window, with *Save my current plan first*).
- **Traffic light:** each lamp now uses the features of the heading: green = refresh the repository (the other lamps turn on if needed), yellow = **💾 Save**, red = **⤒ Open plan**, red + yellow = the three ways (keep working, load the most recent plan, save as needs review), which now also offers **Open another plan…**.
- **Red light per environment:** only plans of the same environment (MAIN or TESTS) turn the light red. Saving the plan in the other environment is a new plan there, never tagged *needs review*; in the Dev save window the current environment is the main button and the other says it switches you. **Save as** (another folder) keeps the environment.
- **Reset:** the Reset of the Allow access window resets straight away (no second click); the Reset of the heading still asks first.
- **User tag:** the tag with a user's name (Summary, history lists, Saved by) no longer shows the 👤 icon. It has the colour of the user's icon. The start window (Who is planning?) keeps the icon and each group (Dev, Master, Manager, User, Viewer) has its own colour.
- **User colours:** a Dev user can choose the colour of each user in Options › Users (new *Colour* column). It is saved in the company file (optional `color` key; old company files still open).
- **Docket type tag:** one page-wide handler now covers every docket tag (any screen that shows one), so clicking it changes the docket type (same rules as before: Viewers can't, and the change is logged).
- **User colours:** a colour equal to the group colour is not stored, so it follows role changes; Dev has a *Reset* button per user to go back to the group colour. Renaming a user keeps the colour.
- **Undo asks where to go back to:** every Undo offers **Go back to the previous status** (just before the change) or **Go back to the original status** (as imported). When both are the same, nothing is asked. Both choices are in one window, and each one lists the other changes it also undoes.
- **Undoing a change in the middle:** when later changes depend on the one being undone (a later move, split or docket change of the same orders, a deferral allocated on its new day, orders put on a new route, a later edit of the same customer), they are listed before anything is done and undone with it. Undo is no longer blocked by later changes.
- **Uplift ↶ Undo** keeps every status change of an uplift (done / not done, confirm / unconfirm, allocated by hand / back to automatic, cancel / restore) and asks **previous status** (the last change) or **original status** (as it came from the report), unless both are the same. Unticking *Not done* still simply goes back one step.
- **Summary › Split lines:** a split is a change of its own, listed with an Undo button (even when no docket changed).
- **Conflicts between two plans are found with their history (log):** a conflict is only a thing (an order's day / bay, its line, its docket, an inserted order, a customer, a new route) changed in **both** plans after what they had in common, ending differently. A plan that continues the other (opened from it) wins without asking; a change and its Undo, or a change moved back by hand, count as no change; an Undo of a shared change is seen and is no longer lost. The rules are listed in the user guide (section 13).
- **Conflict table:** *Load it* shows one line per order, customer or new route, in the Summary style, with the order details and the differing parts highlighted; choose **A · Mine**, **B · Most recent** or **Original** (as uploaded) for each line, then **Apply and open**.
- **Undone changes stay in the plan's history:** they are marked as undone instead of being deleted, so a later plan merge can see the change was reverted. The Summary and its counters do not list them, and a docket change that was undone no longer hides the earlier one. Plans saved before open as before.
- **Split:** Undo on a split's docket line undoes the whole split. **Merge** of a split line in Planning undoes that split (its docket lines go back too). A split from a plan saved before this version merges as before.
- **Uplift history:** ↶ Undo removes only the history lines written by the changes it undoes; comments and report lines stay.
- **POD:** an undone planning change is written to the order's POD history (*Planning: undone …*).
- **A more recent plan (red + yellow):** the three choices are now **Continue**, **Load it** (highlighted, the default) and **Save** (tagged needs review). Only plans of the same repository are compared: MAIN and TESTS plans never conflict.
- **Deferral to a day that was not open:** undoing it closes that day again when nothing is left on it (no file, no route).
- **Printing › Delivery: summary balloons at the top**, to the right of the day buttons: Source Pages, Orders, Shipments, Routes, Reallocations (applied / total, with Moved, Deferred In and Deferred Out), To Check and **Warnings**. Warnings opens a list on top of the page: Order, Customer (+ Ship To), Tag (Moved, Deferred In, Deferred Out, Inserted, Split, JDE, Uplift) and Error (Not in PDF, Customer differs, Duplicate page, Page count, No route, To review…). Click a line to open the order.
- **Printing: Check Resources** button in Import PDF: a balloon with the routes of the day (Route / Bay + shipment, Driver + helper, Truck). Resources is no longer a step.
- **Printing: Review pages not matched** shows the 2 pages before and after the page from the original file (click to zoom in) and offers Print in the Review section, Discard page, **at the end of the order before** or **at the start of the order after**. The pages around it are drawn as they come into view.
- **Printing: route front page** with the totals of the route (Drops, Orders, TOTAL CS / EA / KEG as in the orders — no conversion — and TOTAL KG), the shipment numbers, and per order: Order Number, Customer Name, CS, EA, KEG, Weight and Notes (From + UPLIFT). When only some orders have products, it says *Products missing for N orders*.
- **Printing: orders deferred in from another day** — Organise PDFs loads the check sheets of their original day from CHECK_SHEETS › JDE by itself when no imported PDF has them (tagged *auto-loaded*): newest first, one PDF at a time, stopping once the orders are found; the day and the page decisions are kept. Organise can be pressed even when no PDF of the day is imported, if orders were deferred in. When an order is still missing, the warning says why (no repository, no check sheets of that day, or not in the check sheets of that day).
- **Printing: Reallocations** — after organising, click an order to open it in Routes & Organised PDF.
- **Printing layout:** Import PDF is back on the left (button **Select Dockets**; the message about the browser is gone); the steps are 1 Import PDF, 2 Reallocations, 3 Organise (just the button). Reallocations list only the orders printed on the selected day: Order, Customer (+ Ship To), From (+ day), To (+ loading).
- **Routes & Organised PDF:** at the top the title, a **Saved / Cancelled** tag (organised PDF saved in the repository or not), search, Print Selected, Print All, Print / Download this route. The list shows per Route / Bay its loadings (bold when a loading is in more than one route), Drops and Orders; per order: Order, Customer (+ Ship To), From (bay, day) and Notes (uplift). Orders of the same Ship To are listed and printed one after another.
- **Printing sections:** orders deferred in and not on a route print in their own section (*DEFERRED IN - Not allocated*); orders deferred out still print on their original day under *DEFERRED OUT - Do not load*, which now says the day each goes to. Both are keyed with a reserved marker, so a route the user calls "Deferred", "Deferred out" or "Deferred in" is never mixed with them.
- **Printing warnings:** a different shipment is no longer a warning when the PDF already puts the order on its planned route.
- **Printing › Uplift:** the Load No of an uplift docket is no longer checked against the shipment of the uplifts report.
- **Routes & Organised PDF:** the tag is grey **Not saved (no repository)** / **Not saved (view only)** when the PDF could not be saved because there is no company folder or the user is a Viewer.

## v0.13.12 — 2026-12-08

Follow-up of task 13.11.

### Features
- **Units per case** (new master data): a list *Item · Description · Units per case* (e.g. `MASTER_DATA/UNITS_PER_CASE.xlsx`) is read from MASTER_DATA automatically, or uploaded (Upload Checking recognises it as **📏 Units per case** and saves it in MASTER_DATA for everyone). **Inside the HUB only**, singles (EA) of a product are shown as cases + singles (10 EA of a 6-bottle case = 1 CS 4 EA). **Printing** (Manifest print and Excel) keeps the **original** CS / EA amounts; only the KEG rule applies there.

### Bug fixes
- **KEG:** every product with **LP** in **Sls Cd5** is a KEG (never CS or EA), whatever its UOM. The column is found even when it is written differently (*Sls Cd 5*, *Sales Code 5*…); the product is remembered as a KEG. Upload Checking now says how many KEG lines a Products report has, or warns when it has **no Sls Cd5 column**. Products loaded before this version must be loaded again.
- **New route:** a route made by hand belongs to that day only; its bay is no longer listed in Options › Customize.

### Edits
- **Products in Planning:** no purple. Each customer line has a **Products** column in the same format as Kg; the bay line shows its CS / EA / KEG like drops, orders, kg.
- **Dashboards:** no predefined dashboards (no Delivery Shortages, no standard list): the list starts blank and the company adds its own in Options › Dashboards. A Delivery Shortages link saved before is kept as one dashboard of the list.
- **Uplift Not done → Try again** no longer opens the Allocate window: the status and the history change, and the uplift can be matched with a new planning day.

## v0.13.11 — 2026-12-08

Task 13.11: rules, the Products report and Planning.

### Features
- **Excel-like headings in POD and Uplift Control** (Uplift summary and Planned days): click a heading to sort by that column (▲ ascending, ▼ descending, a third click takes the sort off — the arrow shows on that column only). The funnel beside each heading opens the values of that column: tick the ones to keep (search, Select all, Sort ascending / descending, Clear filter). Several columns can be filtered at once. The ✕ of the page clears them.
- **POD customer groups** (Options › POD customer groups, Master; kept in the company file): a name and its Ship To numbers (e.g. *Staff Cash*, *Sponsorship*). Their orders stay grouped on one line, but **each order has its own comment box** (and its own history); each group has **its own filter box** on top of POD.
- **Products per customer: CS / EA / KEG.** Each customer line of Planning shows its products (a split line has its own; the totals follow the orders). **KEG** = a line with **Sls Cd5 = LP**. Singles (**EA**) become cases when the report gives the units per case of the product (10 EA of a 6-bottle case = **1 CS 4 EA**). Home and the Manifest use the same totals.
- **EMO balloon** (Planning, beside routes / drops / kg): the EMO orders of the day; press it to list (and map) only them.
- **Deferred in balloon** (Planning): the orders deferred in, with routes, drops, kg and EMO; press it to list only them.
- **Merge suggestion on the bay lines:** two bays with the same driver get a green **⇄ Merge with …** button on both lines; **✕** dismisses that suggestion only (kept in the plan).
- **Planning day buttons, three looks:** DIPS plan loaded (as before) · no DIPS plan but orders deferred / added to the day (the same button without the green background) · nothing yet (grey).

### Edits
- **Summary** uses the whole width of the window and adapts to it (wide tables scroll inside their card).
- **Uplifts:** an uplift still outstanding but marked **Done** is not matched with other orders any more. *Not done* → **Try again** can be matched on the planned days again; → **Cancel** is not matched any more (as before).
- **POD:** an order **deferred to yesterday or before** is red (like CHECK), to be checked again; deferred to today or later stays as it is.
- **Deferring** to a day that is not open, or has no DIPS plan: the day is opened and the orders show there at once — **unassigned**, or on the **fixed route** chosen (marked *fixed route* until the day's Resources give that bay a load).
- **No warning sections** in Planning for the unassigned orders (the Unassigned line is enough) or for the same driver on two bays (the green button on the lines).
- **Products toggle:** a click anywhere on a customer line opens / closes its products; the › at the right of the line is only a signal (like the bays), and **Show on map** is the right-most button, left of it.
- **Bay line:** bay, loading, driver, helper and truck as before; drops, orders, kg, pallets, km, time and the **CS / EA / KEG** totals of the bay beside them.
- **JDE orders window:** wider; sub-title *Orders in Products report but not on DIPS Planning*; no shipment is shown blank (no tag); Ship To and name can't be changed; the products of each order open under it (toggle); the docket is a tag that swaps on click; the bay as before.

### Not done yet
- **Products conversion sheet:** the spec mentions a sheet with the conversion rule, but it was not attached. Today the units per case are read from the Products report when it has a column such as *Units Per Case* / *Pack Size* / *Conversion*; without it, singles stay singles.

## v0.13.10 — 2026-12-07

Task 13.10: bugs, rules and the visual / structure rework.

### Features
- **Upload Checking** (replaces the Load day window): every way of uploading — drop or choose, in any screen — opens it. Each file is listed with its **type** and **date**, both editable; an icon says if the file fits the type (changing the type only changes the icon, no warning window). More files can be added in the window (several at once). **Any file** can be dropped: a check-sheet PDF or a plan file is listed as *other file* and goes to Printing / opens as a plan after you confirm. **Nothing is saved in the repository before you confirm**: then each file is saved with the type and date you confirmed.
- **Company file named after the company** (e.g. `MASTER_DATA/Demo Transport Ltd.json`; an old `users.json` is still read and is replaced by the new name when the file is saved).
- **New company:** when the repository has no company file, the *Company not found* window offers **Change Repo**, **Check Again** and **Create new Company** (company name + first Master user; creates `MASTER_DATA`, `REPORTS`, `PLANS`, `CHECK_SHEETS`; customers and fixed routes are not needed to start).
- **Uplift not done** asks what next: **Try again** (opens Allocate for the next attempt) or **Cancel the uplift** (not proposed or planned any more; Restore in Uplift Control).
- **Version button** (top left, `BETA v0.13.10 ▾`): the latest files of each type — company (click it: master data and fixed routes), Planning, DIPS Plan, Products, Uplifts, Resources, PODs (date, user, tag, uploaded); Vehicle Walkaround greyed (not implemented yet).
- **Dashboards** (Overview › Dashboards): SOP, Delivery Shortages and **National Transport Performance**, **Dublin Delivery Shortages**, **National Warehouse Performance**. A Master adds, renames and links them (embed code) in **Options › Dashboards**; they are saved in the company file.
- **Options › Customize:** a 127-tile honeycomb colour picker; choose a bay, then its colour, then **Save colours** — saved in the company file for everyone.

### Bug fixes
- A window no longer closes when you select text inside it and release the mouse outside: only a full click outside (or a button) closes it.
- A report identified as one type and changed to another before importing is now **saved as the type you chose** (a POD report taken for uplifts stayed saved as uplifts, so it was missing from Delivery Control › POD).
- **Uplifts / POD** reports are dated by the day they are uploaded (not by a date in the file name).
- The header showed v0.13.02.
- On narrow screens the sub-headings (and the dashboards row) wrap instead of running off the screen; the buttons of Uplift Control stay on one line, the size of the upload button.

### Edits
- **Headings:** Overview (Home, POD, Dashboards) · Planning (Planning, Uplift, Resources, Printing) · Ops Data (Customers, Crew and Vehicle greyed) · **Summary** (was Change report) · Options. Clicking a heading opens its sub-headings without changing the screen (Overview opens Home). The SOP and Delivery Shortages buttons left the header. The company name left the header (it is in the version panel).
- **One upload button everywhere**, the size of Resources' *Upload sheet*: click to choose or drop on it. *Upload from this computer* removed (the drop button does the same).
- **Upload Checking** does not show the totals line note, the uplift rules text, the days in the planner, fixed routes, customers, nor the “read in your browser” note. A planning file only warns about Resources (no Resources file is fine; a file without a date is an issue to fix). *Days in the planner…* is a window of its own.
- **Reports window:** Planning Data in the order DIPS Plan, Products, Resources; columns Date, User, Repo path, Tag, File name, Saved, Size. **Saved plans:** Saved, User, App version, Repo path, Tag, Size.
- **Plan files** are named `yyyy-mm-dd_HH.MM.json`; who saved it, the app version and the tags are inside the file. They go to the week of the **last day open** in the planning (days 04.12 and 07.12 → week 50).
- **Printing:** on top, the features (Delivery, Uplift, Reprint a Docket) on the left, the day in the middle, **1 Import PDF** on the right; the steps and the organised PDF below. Uplift and Reprint have the same layout.
- **Options:** sections fold; order Users configuration (managed on the page, no window), Dashboards, Files uploaded (one sub-section per file type, no user icon), Customize, Themes (no pictures).

### Not done yet
- **Products math rules** (kegs, singles summed as cases): waiting for the sheet that describes the products.

## v0.13.05 — 2026-12-04

### Features
- **Clicking the traffic light refreshes the repository** (looks for a more recent plan) and then acts on the colour it shows: **green** → a message only, no window · **yellow** → the Save window · **red** → offers to open the most recent plan · **red + yellow** → the three ways (keep working, load the most recent plan, save as needs review).

## v0.13.04 — 2026-12-04

### Features
- **Traffic light** beside Save (replaces the coloured dot): **green** = last plan, nothing to save · **yellow** = last plan, changes to save · **red** = a more recent plan is in the repository · **yellow + red** = a more recent plan AND changes not saved. Click it for details.
- **Yellow + red — three ways** (click the light or Save): **1** keep doing changes · **2** load the most recent plan — your changes are compared with it; if the same order or customer was changed in both, you choose per conflict (or for all): **most recent plan**, **mine**, or the **original status**; the result opens with your other changes on top, still to be saved (yellow) · **3** save as usual, after a conflict warning, and the file is tagged **⚠ needs review** (file name ends `_NEEDS-REVIEW`, same kind of tag as “loaded” / “not loaded”; also shown when the plan is opened).

### Notes
- Conflicts are found on moves / deferrals, docket types, split lines and customer edits. Uplifts, POD and resources of the merged plan come from the most recent plan.

## v0.13.03 — 2026-12-04

### Bug fixes
- **Products report** (real `PRODUCTS.xlsx`): the report says **Quantity Ordered** / **UOM**, which the planner did not recognise, so it never matched; it is now identified and read (type WIN / SPR / BER… taken from **Sls Cd2**).
- **Docket tags:** pressing a tag twice no longer adds a second line to the Change report.
- **Merge** (Routes & orders line): joins the **ticked bays** into one (choose the bay that stays; only the ticked drops move). It no longer works only for split orders.
- **POD** upload: the screen shows the new report at once (it needed a filter press).
- **Clear filters** (✕ next to the search): Planning goes back to how it opens — every bay collapsed and on the map, selection cleared; the Change report also clears the day.

### Edits
- **Change report** (all sections, not only tags): shows only what **differs from the original as imported**. A docket swapped back, an order moved back to its own bay / day, a customer edit reverted disappear from the report and the counters; the log keeps every step as history.
- **POD:** one **status per order** (the comment stays one per customer). Uplift Control already has the status per uplift order.
- **Planning:** the **Show on map** button is always the last (right-most) button of a customer line (rule).
- **Planning:** the map filter **Uplifts** (not planned) starts **off** for everybody.

## v0.13.02 — 2026-12-04

### Features
- **Report identification:** a Products report is no longer taken for an uplift report; the file name helps; **the user can change what a report is** in the preview, and the planner checks it would fit (Yes / No).
- **POD:** wide list grouped by customer; Schedule pick and Planning (date) columns; products of each order with their status; inline comment box with **add**; red only on the CHECK area, Microlise ok in green; square drop box.
- **Uplift Control:** orders of the same customer are one line (details toggle).
- **Planning:** select all orders of a bay with one checkbox; **docket tags swap on click** (also in the Change report); **Merge bays…** (choose the bay that stays).
- **Drop areas:** the Resources Upload sheet button takes dropped files.

### Edits
- **JDE orders** are P&W by default.
- **Planning:** the Move / Defer buttons of each customer line are removed (the main buttons act on the ticked drops).

## v0.13.0 — 2026-12-04

First version after the application review. **The application is now called Transport HUB.** See [review-plan.md](review-plan.md) for what is done and what is planned.

### Features
- **Planning:** Move / Defer / Split / Merge on the Routes & orders line; **products of each order** (› toggle: 2nd item number, description, quantity, UOM); **JDE orders** (Products report orders not in the DIPS plan: confirm docket and bay, or ignore; no shipment flagged); **EMO** flag; **Google Maps** button; warning for different bays with the same driver.
- **Manifest** (print and Excel, no PDF needed): front page and products per bay.
- **POD outstanding** (Planning › POD): import, JDE status, user status list (CHECK, Microlise ok, Deferred day, Cancel, P&W, JDE stuck + own options), comments and a history that also keeps the planning changes of the order.
- **Processes status** on Home: daily and route checklists, who and when kept in the plan.
- **Printing:** summary page in the uplift PDF.

### Edits
- Application name: **Transport HUB**.
- **New route:** only name, driver and truck are mandatory. **New order:** the customer name is required when the customer is not in the master.
- **Printing:** more than one PDF per day is accepted; the Customer PO is no longer matched.
- Tests no longer depend on the real date (fixed after login).

## v0.12.91 — 2026-12-03

### Features
- **The repository is refreshed every 5 minutes** (tab open and visible). If a plan **more recent** than the one being worked on is there, the circle beside Save turns **red**; while refreshing, a small window at the bottom right says so. A light check (file dates of the latest PLANS weeks only, nothing is read).

### Edits
- **Colours of the circle beside Save:** **green** = last plan, no changes · **yellow** = last plan, changes to save (was red) · **red** = a more recent plan exists.

## v0.12.9 — 2026-12-02

### Features
- **New user group DEV**, above Master (everything a Master can do). A **Master assigns** users to it in Manage users; only a Dev user can change or remove a Dev user.
- **TESTS repository** (`TESTS/` in the company folder, same layout as the main one). **Only the Dev group** can browse, save or upload there. Every time a Dev user saves a plan or snapshot, uploads files or saves an organised PDF, a window asks: **Main repository** or **TESTS repository**. In 📁 Reports a Dev user has a **Main | TESTS** switch.

## v0.12.84 — 2026-12-02

### Features
- **Uplift › Planned days:** filter by the report **status** too (drop-down above the table), together with the box filters.

## v0.12.83 — 2026-12-02

### Features
- **Uplift summary:** filters by **day planned** and by **status** (the report's Next Status), beside the search box; the ✕ clears them.
- **Planned days:** new **Report status** column (the report's Next Status).

## v0.12.82 — 2026-12-02

### Features
- **Uplift Control:** **Not done** is a checkbox like **Done** (Planned days: columns Done / Not done; summary: both under Day Planned). The state is saved with the plan.
- **↶ Undo** button: reverts the uplift to its previous status (done / not done); nothing is added to the historic (the line of the undone change is removed).

## v0.12.81 — 2026-12-02

### Features
- **📘 SOP tab** beside Delivery Shortages (same style): shows `Transport-SOP.html` from the company folder (or `MASTER_DATA`), with Reload and Open in a new window.
- **Saved / unsaved icon** beside 💾 Save: red = changes not saved, green = nothing to save. A change that is undone later is green again (the work is compared with the plan that was loaded or last saved). The window of saved plans shows the status too.
- **✕ Clear filters** beside every search box: clears the search and every filter of that page (customers, planning, change report and its sections, uplift summary, printing, reprint).
- **Uplift › Not done button** (Planned days and summary): the planner marks a plan as not done; it can be planned again right away.

### Edits
- **Responsive heading:** it wraps onto more lines instead of hiding options, on any screen size.
- **A newer uplift report no longer marks planned uplifts as "not done"** by itself (an uplift still in the report may be waiting for the warehouse). Only the Not done button does.

## v0.12.8 — 2026-12-01

### Features
- **Uplift Control › Done checkbox:** a confirmed or manually planned uplift can be ticked as **done** (collected, not credited yet). **Done is not Complete:** the uplift stays outstanding and in the report until the warehouse confirms it; when a report no longer lists it, it is **complete** (archive). A done uplift is not marked *not done* by a later report, and is not printed again in Printing › Uplift. Box filter and **Done** line on Home. Kept in the historic.

### Edits
- **Matching planning ↔ uplift only by the same Ship To** (address number). The customer's address / Eircode is no longer used (some addresses are not accurate).
- **Wording:** an uplift gone from the report is **complete** (was "completed").

## v0.12.71 — 2026-11-30

### Features
- **Reports window:** a **drop area** at the top (Master Data, Planning Data and Delivery Control) to drop reports from your computer, or click it to choose them. They are recognised, saved in their folder and imported, like **⤒ Upload from this computer**.

## v0.12.7 — 2026-11-30

### Features
- **Reports window:** wider, one line per file with **File name, Date modified, Tag, Uploaded** (when the planner loaded it) and **Size**. Four groups: **Master Data** (Customer Master, Fixed Routes), **Planning Data** (DIPS Plan, Resources, Products), **Delivery Control** (Uplifts, POD) and **Saved Plans** (Saved Plans, Snapshots). The week buttons run from the highest week to the lowest.
- **Uplift Control › Cancel:** a match found when a report is loaded can be **confirmed or cancelled**. A cancelled allocation is not proposed again for that day, is skipped by *Confirm all*, can be **restored**, and is kept in the historic.

### Edits
- **The day of an uplift report is always the day it was uploaded** (the old "afternoon report = next day" rule is gone).
- **Drop box:** now a small square at the top right of Uplift Control.
- **Summary:** one row per order, always.
- **Tests:** "today" is fixed after login (12 Nov 2026), so the checks no longer depend on the real date (the *New day* check broke once the real date passed 16 Nov).

## v0.12.6 — 2026-11-13

### Bug fixes
- **Uplifts planned for a day were listed twice** (Planned days; seen in a snapshot: 29 uplifts, 58 lines on Friday). A report loaded on Friday afternoon marked Friday's plan as *not done*; the planner then confirmed Friday again, so the day held a 1st and a 2nd attempt. Now:
  - an uplift is only *not done* when the report is from a **later day** than the one it was planned for (a report of the same afternoon still lists what is being collected today);
  - the **1st and 2nd attempt can never be on the same day**: a day that was *not done* is not offered again (no match to confirm, Allocate refuses it);
  - plans saved with the old mistake are **repaired** when opened: the wrong *not done* mark is removed and the history says so (both lines stay in the history).

## v0.12.5 — 2026-11-13

### Features
- **Home:** the days are one above the other, each as wide as the page. New summary boxes: under **Orders** — Deferred out, Deferred in, Reallocated and P&W; **Km** and **Pallets** in light grey (fed from Resources, not changed by the planner); **Uplifts** — Planned and Complete.
- **Uplift Control:** duplicate check. An order already in Uplift Control is updated, not duplicated; the import preview and the log say how many were updated / new and warn about lines repeated exactly in the file.

### Edits
- **Start workflow:** after choosing the user the first window is **What are you planning?** (it was after the reports window). It has a **← Go back** button (to the choice of user). **New week** is now **New Plan**: it opens the master data & reports window (with **← Go back**) and then the planner opens on Home with **no planning day open**; the user picks the day. (The old week-creating window is gone.)

## v0.12.4 — 2026-11-13

### Features
- **Uplift Control › drop box:** a box on top of the page to drop (or click to choose) the uplifts report. The file is saved in `REPORTS/week_XX` and imported.
- **Attempts:** an uplift that was planned but not carried out is flagged **not done** in its history (and on that day in Planned days) when it is still in a newer report after its day, or when the planner allocates / confirms it on another day. The next plan is the **2nd** attempt, then 3rd… New **Attempt** column (after Day Planned) in the summary and Planned days, in the Change report, and **2nd attempt** tags in Printing › Uplift (list and cover).
- **Planned days keep their uplifts:** an uplift does not leave the day it was planned for: when it is charged the line shows **completed**, when it was not done it shows **not done** — only the status changes. The boxes on top (to confirm, confirmed · auto, manual, completed, not done, all) filter the list.
- **Historic (i) button** on every Planned days line.

### Edits
- **Time of a report = the time of the upload** (not the file name, not the file's own date). Reports loaded together are still read in the order their names suggest (`_AM` before `_PM`).
- **Day Planned tag:** **Auto** no longer shows the user name (Manual still does).
- **No customer address** in the uplift lists.
- **Wider lists:** Uplift Control uses the full width of the screen and scrolls sideways only when it must. The folder button is now **📁 From the company folder**.

## v0.12.3 — 2026-11-12

### Features
- **Upload from this computer** (Reports window › Planning Data): reports are recognised (DIPS Plan, Resources, Uplifts, Products, POD), **saved in their folder** and imported from there. Check-sheet PDFs dropped in Printing › Delivery, uplift docket PDFs dropped in Printing › Uplift and Resources sheets uploaded in Resources are saved the same way. Folders: `REPORTS/week_XX`, `CHECK_SHEETS/JDE/week_XX`, `CHECK_SHEETS/UPLIFTS/week_XX`. Name: **`MM.DD - weekday - type - user - time`** (e.g. `11.13 - Fri - DIPS Plan - Alex - 16.35.xlsx`; the day is the report's day). The app reads these names back (month first; the weekday confirms it).
- **Uplift Control:** a **›** button under each order number opens its product lines (press again to close), in the summary and in Planned days.

### Edits
- **Planning:** Show on map moved under the routes / drops / kg boxes, the search box under the day buttons (same width); the whole left side scrolls as one page, giving more room to Routes & orders.
- **Uplift summary:** an uplift not planned just shows **Not Planned** (no match message, no "no delivery on the loaded days").
- **To confirm only today or later:** a match with a delivery on a day that has passed is not flagged.

## v0.12.2 — 2026-11-12

### Features
- **Planning › Show on map:** two uplift buttons — **Uplifts (x)**, x = all uplifts outstanding (the same on every day), and **Planned CU (x)**, x = the uplifts planned on the day shown.
- **Uplift Control:** new **Comments** column with the last comment of the order's history (who and when); comments are added in the history window.
- **Matching by address:** an uplift also matches a delivery to the same customer address (same Eircode / postal code, or the same address) under another Ship To, shown as *same address*.

### Bug fixes
- **The Uplifts count on the map changed with the day selected** (it counted only what that day could show). It is now the total outstanding.

### Edits
- **Matches on any loaded planning day:** the planner approves each match, so the loaded day no longer has to come after the report. Planned days lists every match of the day.
- **Map:** the uplift triangles are smaller and drawn under the delivery dots (the dots are SVG now, so a triangle can still be clicked where no dot covers it).
- **(i) icon** for the history button (an italic *i* in a circle, drawn in the app; it follows the theme).

## v0.12.1 — 2026-11-12

### Features
- **Uplift Control › Planned days:** the same week and day buttons as the other tabs. A day lists its deliveries that match an outstanding uplift (customer, route, driver, the delivery's orders); the planner confirms them (**Confirm**, **Confirm selected**, **Confirm all**; **Unconfirm**). Only a confirmed match is planned (tag **Auto**) and shown in Planning, Printing › Uplift, the Change report and Home; it follows the delivery if it is moved on that day.
- **Uplift summary** (the first view of Uplift Control): Uplift Order, Customer Name (Ship To · address), Status (Next Status), Value, Route (bay and driver, or **Not Planned** with the match to confirm), Day Planned (tag **Auto** or **Manual · user**), First seen, Last seen, **ⓘ** and **Allocate**.
- **ⓘ History** of an order: report snapshots (new / changed / archived / back), allocations and confirmations with who and when, and the note.
- On the map, a match to confirm is a grey triangle whose popup has **Confirm with this delivery**.

### Edits
- **Uplift Control** moved from Resources to a sub heading of **Planning** (Planning | Uplift Control).
- **Automatic matches are proposals** until confirmed (v0.12.0 planned them straight away).
- **Planning:** order and uplift numbers of one customer are separated by commas, at most 3 per line.

## v0.12.0 — 2026-11-12

### Features
- **Uplifts.** The JDE **CU report** (the `CU_Rep` layout of the Uplift control workbook, file name with *UPLIFT* or *CU_Rep* in `REPORTS/week_XX`, at least twice a day) can be imported. It replaces the two scripts of the workbook:
  - **Script 1 — summary:** one uplift per Order Number (first line's details, lowest Next Status, Extended Amount added up; the totals row and lines with no order number are left out). The newest report says what is outstanding; an order it no longer lists is **archived** with its notes and the day and route it was planned on, and is restored (notes and First seen) if it comes back. The time of a report is read from its name (`…_AM` = 08:00, `…_PM` = 15:00, or a time such as `0800`), else from the file.
  - **The Uplift control workbook** can be imported once: its `CU_Rep` is the report and its **Summary** / **Archive** notes (Bay, Reschedule, Status, First seen) are kept. Checked against a real workbook: the 90 Summary rows came out identical (value, next status, ship to, shipment, note).
  - **Script 2 — planned automatically** by Ship To with the customer's next delivery on the loaded planning (a morning report = that day's planning onwards, an afternoon report = the next day). Checked against the same workbook's Planning and Resources: the same 8 orders on the same bays and crews.
  - **Allocated by hand** to any route of any loaded day (Uplift Control, the map or the route list); **Back to automatic** undoes it.
  - **Planning:** new **UPLIFT** column between Orders and Kg, with the uplift numbers in red; an uplift put on a route with no delivery for that customer is an *uplift only* stop; each route counts its uplifts.
  - **Map:** outstanding uplifts are **triangles** next to the customer (route colour = planned that day, grey = not planned). A new **▲ Uplifts** button under the bay buttons in *Show on map* hides or shows them (dark grey in the light theme, light grey in the dark theme).
- **Uplift Control** (new sub heading of Resources): every uplift outstanding and the records of completed ones, with the day and route planned (driver, helper, truck, load), **your note** (the workbook's Status column), filters (outstanding, not planned, by hand, completed, all), search and the reports loaded. **Export Excel** writes **Summary** and **Archive** sheets in the layout of the Uplift control workbook (Bay = `route - driver + helper`, Reschedule = day planned).
- **Printing › Uplift** (new section, only on the Uplift screen): import the JDE **uplift docket PDF** (*DELIVERY DOCKET REPRINT \*\*\*UPLIFT\*\*\**, from `CHECK_SHEETS/UPLIFTS` or dropped). Each page is matched with the report by **Order No** and checked (Load No = shipment, Customer Number = Ship To, PO, product codes), showing **where to collect** it. Organising gives a cover per route in the order of the plan, then each uplift's original JDE page (a docket made by the planner when there is none). Its own PDF, never mixed with the delivery check sheets (an uplift PDF dropped in Delivery goes to Uplift), saved as `CHECK_SHEETS/Organised/date_time_user_UPLIFTS.pdf`. Checked with a real uplift docket PDF: both pages matched their orders and route.
- **Reprint a Docket** also finds the uplift dockets (order number, customer number or name). In **Delivery**, the orders of a customer with an uplift that day are tagged **UPLIFT &lt;number&gt;** (route list and cover).
- **Change report › Uplifts planned:** the uplifts planned for the day (or all days), with route, driver and truck, and an export.
- **Home page** (new first tab, where the planner opens): the days of a week as balloons. A planned day shows Bays, Drops, Orders, Kgs, Km, Pallets, Products (CS / EA / KEG) and Uplifts, and opens in Planning; a day with no plan is greyed out and opens the window to create it.
- **Products** (`PROD_<wd>`) can be imported: the quantities per order and unit (CS, EA, KEG) feed the Home page totals.

### Edits
- **Printing** sections renamed: **Organise → Delivery**, **Reprint an order → Reprint a Docket**.
- **Reports window:** Products and Uplifts are no longer blocked (only POD is).
- **Demo:** the uplifts are now CU reports (CU_Rep layout, one row per order line, a totals row), two per day (`UPLIFTS_<wd>_AM` / `_PM`); three are raised after the customer's last delivery of the week, so a planner allocates them by hand.

## v0.11.7 — 2026-11-12

### Features
- **📁 Reports button.** The old "Open shared folder" window, with three main groups on top: **Master Data** (Customer Master, Fixed Routes), **Planning Data** by week (DIPS Plan, Resources, Products, Uplifts, POD; Uplifts, POD and Products are blocked, not used yet) and **Saved Plans** by week (Saved plans, Snapshots).
- **Sub heading.** A second heading row under the header; **Customers** moved there, under its parent **Resources** (next to **Resources sheet**).

### Edits
- **One Save button** (💾 Save) replaces Save and Save as / share; it opens the save window (Save, Save as…, snapshot).
- **The user button** shows just the name; its menu keeps only **Switch user** and **My folder…** (the role and folder are in its tooltip).

## v0.11.6 — 2026-11-12

### Bug fixes
- **A RESOURCES sheet of another day was loaded into the planning day.** A planning sheet for Fri 06.11 uploaded with a resources sheet for Wed 04.11 put both into Friday. Now the resources sheet only feeds the Resources of its own day (Wed); Friday keeps the planning sheet's data and shows route codes until its own resources arrive.
- **Printing: orders deferred from another day** are found in the PDF of their original day when you organise the new day. They are flagged only (as a warning) when no imported PDF has them.

### Edits
- **Day selector:** Planning, Change report and Printing use the same weeks + week days buttons as Resources (filled = plan open, dashed = none, confirm before opening one). The Change report also has **All days**.
- **Printing › Reallocations:** Order, From and To never wrap; only the customer does. The left bar is wider (430px).

## v0.11.5 — 2026-11-11

### Features
- **Start window after the master data window:** **Load a saved plan** (the saved plans window) or **New week** (pick the week, its five days are added, then the reports window opens on that week for you to check and select reports). **Skip — start empty** goes straight to Planning.
- **Printing, several PDFs:** a day uses only its own PDF, so the shipments of another day's PDF are no longer shown as unassigned or as warnings. The same PDF, or a second PDF of an already imported day, is blocked.
- **Reprint an order** lists the **loadings grouped by the day they were loaded** (click one to list its orders) and searches the orders of every imported PDF.

### Edits
- **Reallocations** (Printing, step 3) show only Order, Customer · Ship To, From, To.
- The Printing left side bar is 10% wider, so no list needs a sideways scroll.
- **Options:** Theme is now its own section and always the last one; new sections go above it.

## v0.11.4 — 2026-11-11

### Features
- **Delivery Shortages tab.** The Power BI report is embedded, in a tab of its own colour at the top right; it opens with the account signed in to the browser. A Master pastes the report link (or the embed code) once, in the tab or in **Options › Users**; it is kept in `users.json` (`deliveryShortagesUrl`), not in the repository. Only powerbi.com is accepted.
- **Resources: weeks and days as buttons** instead of a drop-down list. Days with a plan open are filled, days without are dashed; pressing a day with no plan asks you to confirm before it is opened.
- **Printing balloons filter the orders.** **Reallocations** and **To check** show only those orders in the routes list (click again to show all).

### Edits
- **Printing › Import PDF reads the delivery date**, never the order date, from the first pages of the check sheet.

## v0.11.3 — 2026-11-10

### Features
- **Printing › Import PDF from the company folder.** **📁 Choose from CHECK_SHEETS › JDE** lists the PDFs like Load day does (week chips, newest first, ✓ loaded / ⚠ changed / not loaded). The **day of a PDF is read from its first 3 pages**, not from its file name; only those pages are parsed and the result is remembered per file. Importing a PDF sets the Printing day from it (also for dropped files).
- **Organised PDFs are saved** in `CHECK_SHEETS/Organised` as `date_time_user.pdf` (for example `2026-11-10_14.35_Alex.pdf`); Download all uses the same name.
- **Start window.** The first window always asks for access to the company folder (the remembered one, or "Choose folder…") and has a **↺ Reset** button that clears **everything** the browser saved for the planner: plan, days, customer master, fixed routes, the cached users list and preferences. Only the theme, the computer's registration and the folder link are kept.

### Edits
- **Check Sheet Print is now called Printing.**
- **Planning map:** opening or closing a route in Routes & orders refits the map to the open routes and replaces earlier "show on map" choices (for example after **All**, opening one bay shows only that bay). "Show on map" alone never changes the fit.
- **Theme:** the default is **Same as the browser**, and Reset no longer resets the theme.
- The demo's check-sheet PDFs moved to `CHECK_SHEETS/JDE/week_46` with names that don't say the day.

## v0.11.2 — 2026-11-10

### Bug fixes
- **Inserted orders are reallocations.** An order inserted in Planning (late call) and then moved to another bay was missing from Check Sheet Print › Reallocations, so the print wasn't updated. Inserted orders now appear there (with "Inserted, then moved in Planning" when moved) and are printed under their current route.
- **Customers map** was blank until a customer was clicked. It now fits all the customers when the tab opens.

### Edits
- **Tab names and header:** Plan the day is now **Planning**. Change report and Check Sheet Print are highlighted in the header.
- **Check Sheet Print:** steps 1–4 are back on the left (in the current order). **Routes** and **Organised PDF** are merged into one section on the right: search and expand / collapse, then a list with Bay, Driver, Helper, Drops, Orders and Shipments attached; selecting a bay opens its orders (tick box, order number, customer, ship to, shipment, note, view) and previews the organised pages on the right. Click to enlarge now shows **every** page of the route, in order (it was limited to 6).
- **New day / fixed routes:** fixed routes are only a reference when deferring orders. No routes are created from them: bays come only from the Resources details, and a day with nothing in Resources has no routes planned yet. An order deferred to a bay that the day doesn't have stays **not assigned**, with a warning in Planning.
- **Planning map:** all routes collapsed or all expanded show every route; some expanded show only those; **Show on map** adds or removes single routes on top of that.

## v0.11.1 — 2026-11-09

### Features
- **Options tab.** Replaces Customize. **Customize** is a section of it, with a new theme choice **Same as the browser**. **Users** (Master only) moved here from the user menu. **Files loaded** moved here from the change report.
- **Check Sheet Print layout.** Top to bottom: the four steps side by side (Import PDF, Resources, Reallocations, Organise), the summary, Checks (if any), then Routes and Organised PDF side by side.
  - Tick the routes and orders to print and click **Print Selected**; **Select all** ticks everything.
  - A search box on the routes (order, customer name, ship to, loading, bay).
  - The ship to code of each customer is listed with the orders and reallocations.
- **P&W balloon** on the change report filters every section to Pink & White orders.
- **Resources:** drag a column edge to resize it; press a column or row heading and drag to move it; **＋ Row** is below the table and **＋ Column** on its right; **＋ Day** button.

### Edits
- **Tab order:** Plan the day (home), Resources, Change report, Check Sheet Print, Options, Customers.
- **Donegal** bays and customers show only on the Customers tab. They are left out of Plan the day, Resources, the change report and Check Sheet Print.
- **Resources:** the ID column is gone. **Drops** and **Kgs** are read-only and follow the plan, so moves and deferrals in Plan the day change them. Resources edits are no longer logged in the change report.
- **Change report** shows only deferred, reallocated, inserted orders, new routes, docket type changes and customer details changes.
- **Managers** no longer manage users (Master only).

### Bug fixes
- A click anywhere in the Options tab acted as a theme click, because the page's own theme attribute matched.

## v0.11.0 — 2026-11-09

### Features
- **Check Sheet Print tab.** The JDE Print Organiser is now part of the planner. Import the check-sheet PDF and it is organised by the day's plan: a cover per route, routes in plan order, pages checked before printing, blank signature pages left out, **Reprint an order**.
  - **Resources** come from the Resources tab; **Reallocations** (the old "Exceptions") are made automatically from the moves and deferrals in Plan the day. Deferred orders print in a **DEFERRED** section.
  - **Organise PDFs** is at the top, above Import PDF.
  - pdf.js and pdf-lib are loaded from the CDN on first use, so the page itself stays small.
- **Resources tab.** The day's routes as an editable sheet (ID, Shipment Number, Route / Bay, Driver, Helper, Truck, Drops, Kgs, Pallets, DIPS Total KM \*, Estimated Time \*, Comments) used by planning and printing.
  - Excel-like: select several cells, copy and paste blocks (also from / to Excel), add and delete rows, add your own columns, hide and show columns.
  - **Upload sheet** into the open day; **Export Excel** in the RESOURCES file layout.
  - Edits are saved with the plan and listed in the change report.
- **Light and dark theme** in Customize, for every user (kept in the browser).

### Edits
- **Customize** is visible to everyone (theme). Bay colours are still Master only.
- **Route names for one day** removed from Customize: rename a route in the Resources tab (Route / Bay column).
- The demo week has fake check-sheet PDFs (`REPORTS/week_46/CheckSheets_*.pdf`). PDFs are git-ignored everywhere else.

## v0.10.6 — 2026-11-09

### Features
- **Company name.** Taken from `users.json` (`company`), or from the users file's name when it has none (`users_Acme.json` → Acme). It's shown top left next to the version, as a heading on the start windows and in the user menu. A Master can change it in **Manage users**; it's saved into `users.json`.
- **Master data & reports window.** After choosing a user it always opens, split in two: the customer master and fixed routes (`MASTER_DATA`) on the left, the newest week's DIPS Plan and RES reports on the right. Each file shows whether the version loaded in the planner matches the one in the folder (**✓ loaded**, **⚠ the folder has a different version**, **not loaded**), the same rule as the reports. **Load master data** loads what is new or changed. It can be reopened from 👤 → **Master data & reports…**.

### Edits
- **Demo rebuilt** and its screenshots regenerated for the new windows; the walkthrough covers the company name, the data window (including a master data file changed in the folder) and the company edit.

## v0.10.5 — 2026-11-06

### Features
- **Who made each change.** Every change in the change report records the user who made it. The **Logged** column of every section shows the time plus a 👤 user tag, in the same style as the Check Sheet tag. The Excel export has a **By** column.

### Edits
- **Fixed plan and snapshot names.** They're always `version_date_time_user`.
  - **Save as** asks only for the **folder**, so the name can't be changed.
  - **"Saved by"** is the user who is in, shown read-only in Save as / share.

## v0.10.4 — 2026-11-06

### Edits
- **"Files loaded" is information, not a planning change.** It no longer counts in the Change report tab's number, the boxes at the top of the report, the Reset window or the plan summary. Its count is shown as a flag in the section heading ("N files · info").

## v0.10.3 — 2026-11-06

### Edits
- **Reset keeps the users.** It clears the plan, days, customer edits, customer master and fixed routes (the last two are read again from `MASTER_DATA`). The company folder link, the users file and the laptop's registration are kept, and the app goes straight back to **Who is planning?**.
- **Who is planning?** lists every user again. On a registered laptop only the owner can be chosen, and the others are greyed out.
- **Who is planning?** has **🔄 Reload users file** (read `users.json` again from `MASTER_DATA`) and **Change users file…**.

## v0.10.2 — 2026-11-06

### Bug fixes
- **Another user's name could be used on your laptop.** The folder check only compared the folder's name, which is the same (`Route_planning`) for everyone, so it passed for any user. Now:
  - **One laptop per person:** each laptop is registered to its owner the first time they get in (stored in `users.json`). After that only the owner is listed on it, and their name fails on any other laptop.
  - **Order of the checks:** computer, then path, then files.
- **A folder could be set for a user before getting in.** The start window no longer lets anyone set a path. A user without one stays blocked until a Master or Manager sets it from inside the planner.
- **Manage users:** what a Manager may change (Users and Viewers only) is now also checked when saving.

### Features
- **Unregister a laptop** in Manage users (Master: anyone else; Manager: Users and Viewers), e.g. for a replacement laptop.
- **`shareComputers: true`** in `users.json`: lets anyone use any computer. For demos only (the demo week uses it).

### Edits
- Wider **Manage users** window.

## v0.10.1 — 2026-11-06

### Bug fixes
- **No way into the tool without a valid user.** The planner opens locked until a user from `MASTER_DATA/users.json` is chosen and passes the folder check.
  - Clicking outside the window, Escape and keyboard navigation are blocked.
  - "Continue without a user" and open mode are gone.
  - A user without a valid folder can't get in until it's fixed.
  - Snapshots are strictly view-only.

### Features
- **Start window:** link the company folder (once per computer), then the users file is read from `MASTER_DATA` (several files are listed like plans), then pick your name, then the **folder check** (OK or failed, with **Go back** / **Continue**).
- **Folder paths by role:** Masters set anyone's, Managers their own plus Users' and Viewers', everyone else their own. Paths are pasted or picked with **Browse…** and saved straight into `MASTER_DATA/users.json`.
- **Each file type has its own folder:** `MASTER_DATA` (master, fixed routes, users), `REPORTS/week_XX` (DIPS Plan, RES, PROD, UPLIFTS, POD) and `PLANS/week_XX`. Only files there, with known names, are listed. Manual drop or choose has been removed.
- **File fingerprints:** files show **✓ loaded**, **⚠ changed since loaded** or **not loaded**, compared by content, so changes made in the folder outside the app are visible.
- **Replacing what's loaded** (a day, the customer master, the fixed routes) first shows the differences (orders added or removed, other load, weight, routes, customers, bays) and how many of your changes would be lost.
- **"Files loaded"** section in the change report: every file loaded, with what changed, who and when.
- **Customer master and fixed routes updated in `MASTER_DATA`:** the app shows the differences and asks before loading the new version.

### Edits
- **Docket names:** **P&W** and **Check Sheet** everywhere. The buttons: P&W has a pink outline and is solid pink when chosen; Check Sheet has a grey outline and is solid grey when chosen.
- **Tests:** the old manual-upload test was removed. The walkthrough now covers the start window, file fingerprints and snapshots (68 checks in total).

## v0.10.0 — 2026-11-06

### Features
- **Users file and roles.** The home page loads the company's `users.json` (names, roles and each person's folder). There are four roles: **Master**, **Manager**, **User** and **Viewer**; see the [user guide](user-guide.md#15-roles-who-can-do-what). Master and Manager can manage users and export the file. No names are built into the app any more. Without a users file the app runs in open mode.
- **Docket type** on every order: **Pink & White** or **Offloading** (renamed P&W / Check Sheet in v0.10.1).
  - Orders from the planning file are Offloading.
  - Inserted orders must choose one, and split lines choose one per line.
  - It can be changed from the change report, by order number or by clicking an order's tag. Changes get their own report section, are exported, and can be undone.
- **Customize tab (Master only).** Bay colours, and route names for one day.
- **Save** button: saves the plan straight into `PLANS/week_XX`. **Save as** opens the Save window to choose another place (for both plans and snapshots).
- **Sorting** in the change report: click a column heading to sort that section, and click again to reverse.
- **Demo week** (`demo/`): an invented company with a full week of reports, the customer master, fixed routes, a users file and five plan files. It's for training and for presenting the app without company data.
- Full-feature browser test (`tests/demo/walkthrough.js`). It also produces the demo plans and the screenshots in the user guide.

### Bug fixes
- **Deferred orders allocated later.** A drop deferred without a bay and allocated later, or rescheduled, or moved again on its new day, now stays **one line** in *Deferred orders*. That line shows where the orders ended up and when. It's no longer listed a second time under *Reallocated between bays*. **Undo update** on that line undoes the latest step first.

### Edits
- **Fixed routes** are treated like the customer master. They're kept in the browser and read automatically from `MASTER_DATA` when the shared folder is linked, and read again only when the file changes. Plans carry a copy.
- **Customer master** is also read automatically from `MASTER_DATA` when the folder is linked.
- **Header:** shows only the current file name. Click it for the full history.
- **Header buttons:** compact (icons only) on narrower screens.
- **Reset is a full reset of the application.** It clears the plan and days, the customer master and fixed routes, customer edits, the users file and the folder links. The app then reopens on the home page to load the users file again.

## v0.9.2 — 2026-11-05

### Features
- **Shared folder subfolders.** Load day and Open plan read the File_Arch layout: `MASTER_DATA/`, `REPORTS/week_XX/`, `PLANS/week_XX/`.
  - Files are grouped by report, with week chips.
  - Reports named only by weekday (`RES_Tue.xlsx`) get their date from the week folder.
  - `_ARCHIVE`, `_RESTORED` and `PROMPTS` are skipped.
- **Plans saved** into `PLANS/week_XX` as `version_date_time_user`.

### Bug fixes
- New days are checked against the customer master imported with them (not the old one).

## v0.9.1 — 2026-11-05

### Edits
- **Customer master not built in.** It's loaded from `MASTER_DEL_DETAILS.xlsx` at runtime and kept in the browser. Plans and snapshots carry a copy.
- **Real master layout** is read: `Postal Code`, `BAYS`, and `Monday`–`Friday` columns.
- **Repository set up:** `.gitignore` for business data, and browser tests with fake data.
