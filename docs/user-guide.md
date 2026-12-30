# Transport HUB — user guide

How to do each task in the Transport HUB (v0.13.10; the file is still `Route Planner.html`). The screenshots come from a small made-up one-week data set (the demo folder in [`demo/`](../demo/README.md) holds a whole made-up month), so you can follow along and present it to the team without using company files.

> **What changed in v0.13.10** (the sections below still describe v0.13.0 where they differ; see the [changelog](CHANGELOG.md)):
> - **Headings:** Overview (Home, POD, Dashboards › SOP, Delivery Shortages, other Power BI dashboards) · Planning (Planning, Uplift, Resources, Printing) · Ops Data (Customers; Crew and Vehicle not implemented yet) · **Summary** (the Change report) · Options. Clicking a heading opens its sub-headings; only Overview changes the screen (Home).
> - **Uploading:** every upload button (click it or drop files on it) opens **Upload Checking**: check or change the **type** and **date** of each file (✓ fits / ⚠ does not fit), add more files, then **Confirm and upload**. Nothing is saved in the company folder before you confirm. For a planning file, the Status column says **New** (a day not loaded yet, also a day that only has orders deferred into it: they are kept) or **Replaces loaded day** (a planning file is already loaded for that day).
> - **Company file:** `MASTER_DATA/<Company name>.json` replaces `users.json`. With no company file, the start offers **Change Repo**, **Check Again** or **Create new Company**.
> - **Plans** are saved as `yyyy-mm-dd_HH.MM.json` in the week of the last day open; the Reports window shows who saved them and with which version.
> - **The version button** (top left) shows the version, user and company. **Click the company name** under it to see the working file and the last files uploaded (v0.13.14, [section 24](#24-v01314-header-files-day-box-and-colours)).
> - **Options:** Users configuration on the page, Dashboards, Files uploaded by type, Customize (honeycomb colour picker, saved for everyone), Themes. Sections fold.
> - **Uplift not done:** choose **Try again** or **Cancel the uplift**.

**Contents**

1. [Start: company folder, your name, computer / path / files check](#1-start-company-folder-your-name-computer--path--files-check)
2. [Load reports (a planning day)](#2-load-reports-a-planning-day)
3. [Open a saved plan](#3-open-a-saved-plan)
4. [Move orders](#4-move-orders)
5. [Defer orders](#5-defer-orders)
6. [Split a customer's orders](#6-split-a-customers-orders)
7. [Insert an order](#7-insert-an-order)
8. [Create a route](#8-create-a-route)
9. [Create a new day](#9-create-a-new-day)
10. [Edit or add customer details](#10-edit-or-add-customer-details)
11. [Docket type (P&W / Check Sheet)](#11-docket-type-pw--check-sheet)
12. [Change report and exporting changes](#12-change-report-and-exporting-changes)
13. [Save and share](#13-save-and-share)
14. [Resources (routes, crews and trucks)](#14-resources-routes-crews-and-trucks)
15. [Printing](#15-printing)
16. [Options: customize, users and files loaded](#16-options-customize-users-and-files-loaded)
17. [Roles: who can do what](#17-roles-who-can-do-what)
18. [Delivery Shortages](#18-delivery-shortages)
19. [Home page](#19-home-page)
20. [Uplifts](#20-uplifts)
21. [Transport HUB: review features (v0.13.0)](#21-transport-hub-review-features-v0130)

Changes by version: sections 21 to 29, and **[30. v0.13.20: years, own files, Save window, undo](#30-v01320-years-own-files-save-window-undo)**.

---

## 1. Start: company folder, your name, computer / path / files check

The planner is **locked** when it opens. Nothing can be used, viewed or changed until you choose your name and pass the checks. The window can't be closed by clicking outside it, pressing Escape or using the keyboard.

1. **Link the company folder.** This is needed once per laptop. Click **📁 Choose folder…** and pick the shared `Route_planning` folder.
2. **Users file.** The app reads `users.json` from `MASTER_DATA`. If there are several, choose one.
3. **Who is planning?** Click your name. Everyone in the company is listed, but on a laptop that's already registered **only its owner can be chosen**; the other names are greyed out.
   - **🔄 Reload users file** reads `users.json` again from `MASTER_DATA`, e.g. after a Master changed it.
   - **Change users file…** picks another users file in `MASTER_DATA`.
4. **Checks, in order:**
   1. **Computer:** each laptop belongs to one person, and staff can't use another person's laptop.
      - **First time:** the laptop is registered to you when you continue.
      - **Afterwards:** only you can use it, and you can't use another laptop.
   2. **Path:** your folder is set in the users file, and the linked folder is your folder.
   3. **Files:** `MASTER_DATA` and `REPORTS` are there, plus the customer master and fixed routes.
5. **The result:**
   - **All green ✓:** no window: the planner opens on **Files › Saved Plans** (step 6).
   - **A ⚠ warning** (e.g. the first time on this laptop, no PLANS folder yet): the window shows the checks; click **Continue**, or **← Go back**.
   - **⛔ Check failed:** the planner stays locked.
     - **Someone else's laptop, or no folder set for you:** there's only **← Go back**. A Master or Manager has to fix it (see below).
     - **Wrong folder linked:** **Continue — choose the folder** lets you pick the right one.
6. **Files › Saved Plans** opens (since v0.13.15; the customer master and fixed routes are read from `MASTER_DATA` first; if the folder has a changed version, the app shows what changed and asks before loading).
   - **Open a plan:** click it and **Open plan**. It opens straight away; only if your planner has changes not saved yet it asks *Save first / Open without saving / Cancel*.
   - **＋ New plan:** a blank plan: no day open, no changes. Choose the day in the day box (a grey day asks to open it) or upload the reports.
   - **Close** goes to the planner with what is already in it. Viewers can only open a plan.
   - The master data window (**Files › Master Data › Check master data…**) is still there when you want it.

## 2. Load reports (a planning day)

Every file type has its own folder, and only files in those folders are listed. Files anywhere else, or with unknown names, aren't shown.

| Folder | Files |
|---|---|
| `MASTER_DATA` | `MASTER_DEL_DETAILS`, `FIXED_ROUTES_DIPSDATA`, `users.json` |
| `REPORTS/week_XX` | `DIPS_Plan_<wd>`, `RES_<wd>`, `PROD_<wd>`, `UPLIFTS_<wd>_AM` / `_PM` (uplifts outstanding, at least twice a day), `POD_<wd>` (older names like `Tue - 03.11.xlsx` also work) |
| `PLANS/week_XX` | saved plans (`.json`) and snapshots (`.html`) |

1. Go to **Planning** and click **⤒ Load day**.
2. The window opens on the **newest week** (use the week chips to switch). Each file shows its day and a tag:
   - **✓ loaded:** this exact file is in the planner.
   - **⚠ changed since loaded:** someone changed the file in the folder after it was loaded.
   - **not loaded**
3. Tick the DIPS Plan and Resources files for the days you want. You can tick several days at once, or Resources on their own to create or update a day.
4. Click **Import selected**. Check the preview (routes, drops, orders, kg, how many are on the map, and any warnings), then click **Add**.
5. **Replacing what's loaded** (a day, the customer master or the fixed routes): a window first shows **what's different**, e.g. orders added or removed, orders on another load, weight changes, and routes. It also warns how many of your changes to that day will be lost. Click **Replace and load** or **← Back**.

| Choose files | Preview |
|---|---|
| ![Load day](img/09-load-day.png) | ![Preview](img/10-load-preview.png) |

| A file changed in the folder | Differences before replacing |
|---|---|
| ![Changed since loaded](img/11-file-changed.png) | ![Replace differences](img/12-replace-differences.png) |

**Upload from this computer.** A report that is not in the company folder yet (e.g. just exported to Downloads) can be uploaded with **⤒ Upload from this computer** (Reports window › Planning Data). The app recognises it (DIPS Plan, Resources, Uplifts, Products, POD), **saves a copy in its folder** and imports it from there. The copy is named **`MM.DD - weekday - type - user - time`**, e.g. `11.13 - Fri - DIPS Plan - Alex - 16.35.xlsx`: MM.DD and the weekday are the day the report is for (from its content: the planning date, the Resources day, the uplift report day; else today), the type, who uploaded it and the time of the upload. Reports go to `REPORTS/week_XX`; check-sheet PDFs dropped in **Printing › Delivery** go to `CHECK_SHEETS/JDE/week_XX`; uplift docket PDFs dropped in **Printing › Uplift** go to `CHECK_SHEETS/UPLIFTS/week_XX`; a Resources sheet uploaded in **Resources › Upload sheet** goes to `REPORTS/week_XX`. Files chosen from the company folder are not copied again. The customer master and fixed routes keep their own names in `MASTER_DATA`.

Every file loaded is listed in **Options › Files loaded**: day, file, what changed, who and when. It's information only, so it isn't a change in the change report.

> **Products** give the CS / EA / KEG totals on the Home page. **Uplifts** are explained in [section 20](#20-uplifts). POD is listed but can't be imported yet. **Days in the planner…** (bottom left of the window) lists the loaded days, where you can remove one.

## 3. Open a saved plan

1. Click **📁 Files** (top right), then **Saved Plans** (the *Open plan* button left the header in v0.13.14).
2. Pick the week, then the plan file (`.json`) from `PLANS/week_XX`, and click **Open plan**. Only plans in `PLANS` are listed.
3. Check who saved it and when, then click **Open this plan**. It replaces what's in your planner, so save your own work first if you need it.
4. If the plan is **more recent** than the one you are working on and you have changes not saved, the conflict window opens instead (as from the red light): choose for each order or customer changed in both plans, or **Open it without my changes**. *More recent* is the time saved inside the plan, not the file date.
5. After opening (and whenever the app starts with a plan), each screen (Planning, Resources, Printing, Uplift, Summary) first shows the **last open day with a DIPS planning** uploaded.

> A **snapshot** (`.html`) opens with a double-click on any computer, without the start window. It's strictly view-only, for people who just need to look at or print the plan.

## 4. Move orders

**One drop** (a customer on a route):

1. In **Planning**, open the route (or click **Expand all**). The map follows the routes you open: with none or all open it shows every route; with some open it shows only those. In **Show on map** you can still switch single routes on or off (e.g. open Bay 1 and 2, then switch Bay 3 on: the map shows the three).
2. Click **Move** on the drop, choose the new route, a reason and an optional note.
3. The window shows the effect on the destination bay (drops and kg). Click **Move**.

**A group:**

1. Tick the drops (or use **▭ Select area** on the map to draw around them).
2. Click **Move** in the bar at the bottom and continue as above.

| One drop | Group selected |
|---|---|
| ![Move one](img/14-move-one.png) | ![Select a group](img/15-select-group.png) |

## 5. Defer orders

**One drop:**

1. Click **Defer** on the drop.
2. Pick the day on the calendar. Days whose files are loaded are highlighted, and the customer's usual days are marked.
3. If that day has routes, choose a **bay** now or leave it unassigned. If the day is not open or has no DIPS plan yet, it is opened and the orders show there at once: **unassigned**, or on the **fixed-route bay** you choose (marked *fixed route*). When the day's Resources are loaded the orders go to that bay's load; if the day has no such bay they stay **not assigned**. Add the reason, then click **Defer**.

**A group:** tick the drops, click **Defer** in the bottom bar and continue as above.

| One drop, onto a bay | Group, no bay yet |
|---|---|
| ![Defer one](img/16-defer-one.png) | ![Defer a group](img/17-defer-group.png) |

**Later:** drops deferred without a bay wait in the change report under **Deferred — not on a bay yet**. Tick them and click **Allocate**. The original line in **Deferred orders** is then updated with the day and bay they ended up on. It doesn't appear again as a reallocation.

![Allocate deferred drops](img/25-allocate.png)

## 6. Split a customer's orders

1. Click **Split** on a drop that has more than one order.
2. Tick the orders that go on a **new line**.
3. Choose the **docket for each line** (**P&W** or **Check Sheet**, for the new line and the remaining line), then click **Split**.
4. Each line can now be moved or deferred on its own. **Merge** puts them back together.

![Split](img/18-split.png)

## 7. Insert an order

1. Click **+ Insert order**.
2. Enter the order number and the Ship To (type the number or start typing a name). The customer's details and usual bay fill in.
3. Choose the bay and, if you like, the weight, address and note.
4. Choose the **docket** (required): **P&W** or **Check Sheet**. The chosen button turns solid. Then click **Insert order**.

![Insert order](img/19-insert-order.png)

## 8. Create a route

1. Click **+ New route**.
2. Fill in bay, loading number, driver, helper and truck (required), plus pallets, km, area and note (optional).
3. Click **Add route**. It appears on the day and in the change report under **New routes**.

![New route](img/20-new-route.png)

## 9. Create a new day

1. Click **＋ Day** next to the day buttons.
2. Pick the date. The new day has **no routes planned yet**: routes come only from the day's **Resources** (load its RESOURCES file, or add the bays in the Resources tab). The fixed routes are only a reference when deferring orders.
3. Click **Create day**. When its DIPS Plan and Resources files arrive, load them and they fill in the same day.

![New day](img/21-new-day.png)

## 10. Edit or add customer details

**Edit:** on the **Customers** map, click a customer and then **✎ Edit details**. Or click a customer in the list that has no location. You can change the name, address, Eircode, bay, delivery days and time window. To fix the location, type the coordinates, click the small map, drag the pin, or search the address / Eircode.

**Add:** click **+ New customer** and fill in the Ship To and details.

Customer changes are listed in the change report. The master file isn't changed, so the edits are what staff copy into the other systems.

![Edit customer](img/22-edit-customer.png)

## 11. Docket type (P&W / Check Sheet)

Every order has a docket:

- **From the planning file:** always **Check Sheet**.
- **Inserted orders:** you choose when inserting (required).
- **Split lines:** you choose for each line when splitting.

The buttons: **P&W** has a pink outline and turns solid pink when chosen; **Check Sheet** has a grey outline and turns solid grey.

You can change it in the **Summary**:

- **Any order of the day selected** (listed in the Summary or not): open the 🧾 **Docket type** section (or press the **Docket changes** box), type the order number — or pick it from the list, or type the customer name or Ship To — and click **Change…**. An order of another day gives a message saying which day it is on.
- **Orders in the tables:** click its tag (**Check Sheet** / **P&W**).

Each change is listed under the **Docket type** section and can be undone. The plan shows the tag on every line. **Wherever the tag P&W / Check Sheet is shown, clicking it changes the docket type** (Viewers can't).

**User tags and colours.** A user's name tag in lists (for example *By* in the Summary) shows only the name, in the colour of that user. On the start window (*Who is planning?*) the 👤 icon stays and every group has its own colour. A Dev user can change the colour of any user in **Options › Users › Colour**. **Reset** goes back to the colour of the user's group. Snapshots (view only) show user tags in grey, because they carry no company data.

## 12. Change report and exporting changes

The **Summary** (was *Change report*) lists every change, with the order numbers staff need in order to update the other systems.

- **Not saved / Saved.** Changes made since the plan was last saved (or opened) are in the **Not saved** part at the top (yellow dot, the same as the yellow light beside 💾 Save); below a line, the **Saved** part has the changes already in the saved plan. After 💾 Save everything moves to **Saved** at once. When you load a more recent plan on top of your changes, your changes stay under **Not saved** until you save. A snapshot shows no parts.
- **Sections, always in this order:** New routes · Reallocations between bays · Deferrals · Inserted orders · Uplifts planned · Docket type · Split lines · Customer details changed. Every section starts **collapsed**: click its heading to open or close it. Resources edits and files loaded are not logged here (files loaded are in Options).
  - **New routes:** Day, Route / Bay (and loading number), Driver (and helper), Truck, Notes, Logged, Undo.
  - **Reallocations between bays:** Day, Customer (Ship To), Orders (with the docket tag), Details (CS / EA / KEG and KGS), From (bay, loading), To (bay, loading), Reason, Logged, Undo.
  - **Deferrals:** the same columns, with **Removed from** and **Rescheduled to** (day, route / bay, loading). It has three parts: **Deferred In · on a bay**, **Deferred In · not allocated (awaiting a bay)** (tick them and **Allocate selected**, or **Allocate…** one) and **Deferred Out**. With a day selected, *In* = orders rescheduled to that day and *Out* = orders taken off it; with **All days** a deferral shows in both, but it is counted once (in the box and in the section heading).
  - **Uplifts planned:** Day, Uplift, Customer, Route (loading), Crew (driver + helper, truck), Planned (**Auto** / **Manual**), Attempt, and a **Products** button that opens and closes the uplift's products.
  - **Docket type:** find any order of the day and change its docket (see [section 11](#11-docket-type-pw--check-sheet)), and the docket changes made.
  - **Split lines:** Day, Customer, Orders on the new line, Details, Line, Reason, Logged, Undo. A split is listed here even when no docket type changed, so it can always be undone.
  - **Customer details changed** (**Dev** users only): grouped by customer (Ship To), with **Before**, **After**, Note, Logged and Undo.
- **Filter boxes** (right of the day buttons): **Deferrals** (In, Out), **Allocations** (Not allocated – awaiting a bay, Reallocated), **Routes added**, **Orders inserted**, **Docket changes**, **P&W orders**, **Orders** and **Uplifts planned**. Click a box to select it with all its sub-boxes, or click one sub-box. The sections with rows to show open; unselect the filter (or ✕) and every section closes again. **P&W orders** keeps only the rows with Pink & White orders. **Orders** is the number of orders of the day selected: information only, it never changes with a filter. The **⤓ Export** buttons write what the filters show (In / Out too), with a **Saved** yes / no column.
- **Search** looks across everything, including driver, helper and truck (it opens the sections with hits, like a filter). **Filter this section** works within one section.
- **Click a column heading** to sort that section (click again to reverse).
- **Logged** shows when and **who** made each change (👤 user tag); the Excel export has a **By** column.
- **Undo** asks where to go back to: **Go back to the previous status** (just before this change) or **Go back to the original status** (as imported: the earlier changes to the same orders or customer are undone too). When the previous status is the original one, nothing is asked. If later changes depend on the one you undo (e.g. you moved a customer's orders and then split that line; you deferred orders and allocated them on the new day; you put orders on a new route), they are listed in the same window and undone with it. Undo on a split's docket line undoes the whole split. Undone changes leave the Summary but stay in the plan's history.
- **↩ Uplifts planned** lists the uplifts planned for the day (or for all days). It is a list, not a change: it is always in the **Saved** part and has its own **⤓ Export**.
- **⤓ Export** on a section, or the export button at the top for everything, creates an Excel file. **Print** prints the report with a signature line.

| Report | P&W filter | After allocating and sorting |
|---|---|---|
| ![Report](img/23-report.png) | ![P&W](img/24-report-pw.png) | ![Report after](img/26-report-after.png) |

## 13. Save and share

> v0.13.20 changed the Save window, the snapshots and how two planners' work is joined: see [section 30](#30-v01320-years-own-files-save-window-undo).

- **💾 Save** (top right) is one button. It opens the save window, with two options:
  - **Plan file (.json):** for planners who'll keep working on it. **Save** puts it straight into `PLANS/week_XX`, using the week of the day you're planning (the name is `version_date_time_user`, e.g. `v0.10.0_2026-11-06_16.05_Alex.json`), or **Save as…** to choose another **folder**. The file name is always `version_date_time_user` and can't be changed, and "saved by" is the user who is in.
  - **Snapshot (.html):** a view-only copy anyone can open with a double-click.
- The line under the app name shows the file you're working on. Click it to see the history (each file remembers the one it was based on).

### When two planners change the same plan (conflicts)

The light beside 💾 Save turns **red + yellow** when a more recent plan is in the repository and you have changes not saved. Click it (or Save) and choose:
- **Continue** (keep working): nothing changes now.
- **Load it** (suggested, highlighted): the most recent plan is opened with your changes on top. If some things were changed in both plans differently, a **conflict table** opens first (in the style of the Summary): one line per order, customer or new route, with the order details (day, bay and loading number, docket, line). The parts that differ are highlighted. For each line choose **A · Mine**, **B · Most recent** (the default) or **Original** (as it was uploaded), then **Apply and open**. The result is not saved until you press Save.
- **Save**: your plan is saved as usual, tagged **⚠ needs review**.

Only plans of the **same repository** are compared: a plan saved in **TESTS** never conflicts with one in **MAIN** (and the other way round).

**What is a conflict?** The app reads the history (log) of both plans. A plan opened from another one carries its history, so the app knows what both plans had in common. A **conflict** is a thing changed in **both** plans after that point, ending on **different** values. Status A is the status both plans had in common:

| Plan 1 (mine) | Plan 2 (most recent) | Result |
|---|---|---|
| A → B | A → C | **Conflict**: you choose B, C or the original |
| B → C (loaded from a plan that had A → B) | A → C | Same end (C): no conflict |
| A → B | B → C (opened from plan 1) | No conflict: plan 2 continues plan 1, C is kept |
| A → B → A (changed and moved back, or Undo) | A → C | No conflict: plan 1 changed nothing in the end, C is kept |
| A → B → C | A → C | Same end: no conflict |
| A → B, then **Undo** (back to A); plan 2 had A → B too | B → C | **Conflict** (the revert is seen, it is not lost) |
| A → B, then **Undo**; plan 2 had A → B too | B, untouched | No conflict: the Undo is kept (A) |

How each kind of change is treated:

| Change in both plans | Treated as |
|---|---|
| **Move vs defer** of the same order | One thing (the order's day and bay): a conflict if the day / bay differ |
| **Split vs move** | Different things (the line vs the bay): no conflict, both are kept (the split line goes where the other plan moved the orders) |
| **Split vs split** of the same orders | A conflict if the lines differ; split lines made in both with the same number are kept apart |
| **Docket** changed in both | A conflict only if the docket types differ (both P&W = no conflict) |
| **Customer details** edited in both | A conflict if the details differ: one line per customer |
| **New route** on the same day with the same loading number, different crews | A conflict (one line per route). Two new routes that only got the same automatic number (NR…) are both kept, yours renumbered |
| **Order inserted** in both with the same internal number | Both orders are kept (yours renumbered) |
| **Insert undone** in one plan, the same order **moved** (or its docket changed) in the other | A conflict: choose the order removed (that plan), moved (the other) or **Original** = where it was inserted |
| **Uplifts, POD, Resources** | Not compared: they come from the most recent plan (as before) |
| Days open, uploads | Joined: both are kept |

A change that loses (the other plan's value was chosen) stays in the history marked as undone by the plan merge, so the next comparison knows it. Plans saved before this version have no full history of their Undo: for them, a thing changed in both differently is a conflict and a thing changed in one plan only is kept (as before).

**↺ Reset** (Master and Manager) clears the **planner** on this laptop:
- the plan and loaded days;
- customer edits;
- the customer master and fixed routes, which are read again from `MASTER_DATA` as soon as you continue.

The company folder link and the users file are **kept**, and the laptop stays registered to its owner. The app goes straight back to **Who is planning?**. Files in the shared folder aren't touched, so save first if you want to keep the plan. **↺ Reset** in the heading always asks first; the **↺ Reset** of the *Allow access* window resets straight away.

## 14. Resources (routes, crews and trucks)

The **Resources** tab shows the routes of a planning day as a sheet. The day is chosen with **buttons**: one per week (‹ › move to other weeks) and one per week day. A **filled** day has a plan open; a **dashed** day has no plan yet, and pressing it asks you to confirm before the plan is opened (an empty day, with no routes until its Resources are loaded or added). The columns are: **Shipment Number, Route / Bay, Driver, Helper, Truck, Drops, Kgs, Pallets, DIPS Total KM, Estimated Time, Comments** (the row numbers are on the left; there is no ID column). Donegal bays are not listed. Planning and Printing use what is in this table.

- Until you change something, the table shows the day's RESOURCES file (and fixed bays). The first edit stores the table **with the plan**; **↺ Back to files** throws the edits away.
- **DIPS Total KM \*** and **Estimated Time \*** come from DIPS. Hover the star: *DIPS calculation. not updated after reallocations*.
- **Edit like Excel:** click a cell and type (or double-click / F2), Enter or Tab to move on, Escape to cancel. Arrow keys move; **drag** or **Shift+click** selects several cells; **Ctrl+C / Ctrl+V** copy and paste blocks, also to and from Excel (pasting past the last row adds rows; one value pasted over a selection fills it); **Delete** clears.
- **Rows:** **＋ Row** is below the table and adds a row below the selected cell; **− Delete rows** deletes the selected rows (it asks first if orders are on that load). **Press a row number and drag** to move the row.
- **Columns:** **＋ Column** (right side of the table) adds a column of your own; **×** in a header hides a standard column (or deletes your own); **Columns…** shows hidden ones again (also **General Area**). **Drag the edge** of a header to resize the column; **press a header and drag** to move the column. Widths and order are saved with the plan.
- **Drops and Kgs follow the plan:** they are read-only and count the orders that are on each route now, so a move or deferral in Planning changes them.
- **＋ Day** (top) creates a new planning day from this tab too.
- **Rename a route:** type the new name in **Route / Bay**. It is shown in Planning, on the map and on the check-sheet covers.
- **⤒ Upload sheet:** load a RESOURCES sheet (.xlsx / .csv) into the open day. If the file name has another date (e.g. `RES_Tue 10.11.xlsx`), you're asked which day. Columns with other names become your own columns.
- **⤓ Export Excel:** the table in the layout of the RESOURCES files (`Shipment, Bay, Driver, Helper, Vehicle, Number of Pallets, DIPS Total KM, General Area, Drops, Kgs`, then Estimated Time, Comments and your columns), named e.g. `RES_Mon 09.11.xlsx`.
- Resources edits are saved with the plan but are not logged in the change report.
- The sub heading under **Resources** has **Resources sheet** and **Customers**. **Uplift Control** is under **Planning** ([section 20](#20-uplifts)).

![Resources](img/31-resources.png)

## 15. Printing

Organises the JDE check-sheet PDF (Offloading Sheet Report or Delivery Docket) by the day's plan: a front page per route, then that route's check sheets, ready to print.

**The top of the screen** keeps the three sections (**Delivery**, **Uplift** — see [section 20](#20-uplifts) — and **Reprint a Docket**) and the day buttons. Once the PDFs are imported, the **summary balloons** are shown to their right: **Source Pages**, **Orders**, **Shipments**, **Routes**, **Reallocations** (applied / total, split in **Moved**, **Deferred In** and **Deferred Out**), **To Check** and **Warnings**. Click **Reallocations** or **To Check** to see only those orders in the routes list (click again to show everything). Click **Warnings** to open the list of warnings on top of the page: **Order**, **Customer** (with the Ship To), **Tag** (Moved, Deferred In, Deferred Out, Inserted, Split, JDE, Uplift) and **Error** (Not in PDF, Customer differs, Customer missing, Duplicate page, Order split across pages, Order in more than one shipment, Page count, No route, To review, Shipment differs). Click a line to open that order in the routes list. A different shipment is **not** a warning when the PDF already puts the order on its planned route.

Everything else is below, steps on the left:

1. **Import PDF**: click **📁 Select Dockets** and tick the PDFs in CHECK_SHEETS › JDE, or click **⤒ Import PDF** / drop a PDF on it (more than one file is fine). The folder window has one chip per week, newest first, and **✓ loaded** / **⚠ changed since loaded** / **not loaded** on every file. **The day of a PDF is read from its first 3 pages (the delivery date), never from its file name.** When you import, the Printing day follows the PDF. **Check Resources** (below the buttons) opens a balloon with the routes of the day: **Route / Bay** (with its shipment), **Driver** (with the helper) and **Truck**, and a button to edit them in Resources.
2. **Reallocations**: only the orders printed on the selected day (orders deferred **out** are not listed): **Order**, **Customer** (with the Ship To), **From** (bay, with the day) and **To** (route / bay, with the loading). An order deferred in and not on a route yet goes to **Not allocated**. Rows not found in the PDF are highlighted. After organising, click an order to open it in **Routes & Organised PDF**.
3. **Organise**: just the button **Organise PDFs** (a line of text only when something stops it). Routes come in the order of the plan; reallocated orders go to their new route; orders deferred to another day stay on this day under **DEFERRED OUT - Do not load**, and the section says the day each one goes to (*Deferred to Tue 10.11*); orders deferred in and not on a route go to **DEFERRED IN - Not allocated**. These two are sections of their own: a route you call "Deferred", "Deferred out" or "Deferred in" is never mixed with them; loads not in Resources go to **UNASSIGNED**; unclear pages to **REVIEW**; signature-only pages are left out. The integrity checks are under the button (✓ All checks passed; open it for the details). When no PDF of the day is imported but orders were deferred in from another day, **Organise PDFs** can still be pressed: it loads only their check sheets (see *Orders deferred from another day* below).

**Review pages not matched.** A page that is not part of an identified order shows the **2 pages before and the 2 pages after it** from the original file (click one to zoom in). The pages are drawn as they come into view. Choose what to do with it: **Print in the Review section**, **Discard page**, **At the end of order …** (the order before it: the page is printed after that order's pages) or **At the start of order …** (the order after it: the page is printed before that order's pages). You can also join it to another order.

**Routes & Organised PDF.** At the top: the title, a tag **Saved** (the organised PDF is saved in the repository, CHECK_SHEETS › Organised, as `date_time_user.pdf`) or **Cancelled** (saving was cancelled; **Not saved** in red when it could not be saved; **Not saved (no repository)** or **Not saved (view only)** in grey when there is no company folder or a Viewer organised it), the search box, **Print Selected** (green), **Print All**, **Print this route** and **Download this route**. On the left, **Select all** and **Expand all / Collapse all**, then one line per route / bay: tick box, **Route / Bay** with all its loadings (a loading **in bold** is also in another route / bay), **Drops** and **Orders**. Click a route to open its orders: **Order**, **Customer** (with the Ship To), **From** (the bay and the day it came from) and **Notes** (UPLIFT, ⚠ a warning). Orders of the same customer (same Ship To) are listed and printed one after another (not grouped). On the right, the organised pages of the selected route; click a page to enlarge it. To print only part of it, tick the routes (and the orders inside a route) and click **Print Selected**. Every page is checked against the original before you print.

**Route front page.** Each route starts with a front page: at the top **Drops**, **Orders**, **TOTAL CS / EA / KEG** and **TOTAL KG**, then the **shipment numbers** of the route; then one line per order: **Order Number**, **Customer Name** (orders of the same Ship To next to each other; the Ship To is not printed), **CS**, **EA**, **KEG** (as in the order: singles are not turned into cases), **Weight** and **Notes** (From + UPLIFT). When only some orders of the route have products (Products report), a line under the totals says *Products missing for N orders*: the totals do not include them.

**Choosing the day.** Planning, Change report, Printing and Resources all pick the day the same way: a button per week (‹ › for other weeks) and one per week day. A **filled** day has a plan open; a **dashed** day has none, and pressing it asks you to confirm before it is opened. The Change report also has **All days**.

**Orders deferred from another day.** An order deferred from day 1 to day 2 has its check sheet in the PDF of day 1. When you organise day 2, the app takes it from the PDF of its original day. If no imported PDF has it, **Organise PDFs loads the PDF of that day from CHECK_SHEETS › JDE by itself** (found by the date in its first pages): the newest PDF first, one at a time, and it stops as soon as the orders are found, so older files are not read. The file is tagged **auto-loaded** in the imported list; only the deferred-in orders are taken from it, and the selected day and your decisions on the pages stay as they are. If an order is still missing, it stays a warning (**Not in PDF**) and the message says why: *no repository connected*, *no check sheets of Mon 09.11 found in CHECK_SHEETS › JDE*, or *not in the check sheets of Mon 09.11* (a PDF of that day is there, but the order is not in it).

**Several PDFs, several days.** Each PDF belongs to one day (its delivery date). A day uses only its own PDF: the shipments of another day's PDF are not shown as unassigned, and the PDF of another day is marked *Another day — not used for the selected day*. A second PDF of the same day is fine; the same PDF twice is refused.

**Delivery: uplifts.** An order whose customer has an uplift planned that day is tagged **UPLIFT &lt;number&gt;** in the route list and on the front page: print their uplift dockets in the **Uplift** section (they are never in the delivery PDF).

**Reprint a Docket** also searches the uplift dockets imported in **Uplift** (tagged UPLIFT). It finds one order, from any imported PDF, by number or customer and prints only its original pages, without a cover. The **Loadings** list on that screen shows the loadings (shipments) of the imported PDFs grouped by the day they were loaded, with their route when the day's Resources are loaded: click one to list its orders.

| Choose from CHECK_SHEETS › JDE | Printing |
|---|---|
| ![JDE folder](img/32-jde-browser.png) | ![Printing](img/33-check-sheet-print.png) |

## 16. Options: customize, users and files loaded

The **Options** tab has these sections. **Theme is always the last one**: any section added later goes above it.

**Customize**

- **Theme:** **Light**, **Dark** or **Same as the browser** (the default; follows the light / dark setting of the browser or computer), for everyone. **Reset** does not change it. It's kept in your browser (not in the plan). Printing always uses the light theme.
- **Colours** (Master and Dev, saved in the company file for everyone): pick a **user group** (Dev, Master, Manager, User, Viewer) or a **bay**, then a tile of the 127-tile honeycomb. A group colour is used for the user icon, the border of the user button and every user tag; bays colour both maps and the route list. Colours are per group, not per user.
- Route names are changed in the **Resources** tab.

**Users** (Master only): the users list with **Manage users…** (roles, folders, laptops, company name).

**Files loaded:** every file loaded into the planner, in three groups: **Master files** (Customers, Fixed routes, Units per case), **Planning** (DIPS, Products, Resources) and **Delivery Control** (POD outstanding, Uplift).

**Week numbers** (Master and Dev): the Monday **week 1** of each year starts on, the week with 1 January or the week after it. See [section 29](#29-v013191-week-numbers-and-the-change-of-year).

Every section and sub-section of Options is **folded each time you open Options**: click a title to open it.

| Options | Dark theme |
|---|---|
| ![Options](img/44-options.png) | ![Dark theme](img/29-plan-dark.png) |

## 17. Roles: who can do what

| | Dev | Master | Manager | User | Viewer |
|---|:-:|:-:|:-:|:-:|:-:|
| View plans, maps and report; print and export | ✅ | ✅ | ✅ | ✅ | ✅ |
| Load days, move, defer, split, insert, routes, days, customers, dockets, save | ✅ | ✅ | ✅ | ✅ | — |
| Undo, remove days or fixed routes, reset | ✅ | ✅ | ✅ | — | — |
| Manage users (Options › Users) | ✅ | ✅ | — | — | — |
| Set the folder path of… | anyone | anyone | themselves, Users and Viewers | themselves | themselves |
| Unregister someone's laptop | anyone else | anyone else | Users and Viewers | — | — |
| Add or remove users | ✅ | ✅ | — | — | — |
| Edit Resources | ✅ | ✅ | ✅ | ✅ | — |
| Printing | ✅ | ✅ | ✅ | ✅ | ✅ |
| Options: theme | ✅ | ✅ | ✅ | ✅ | ✅ |
| Options: bay colours | ✅ | ✅ | — | — | — |
| Options: week numbers | ✅ | ✅ | — | — | — |
| Options: Files loaded | ✅ | ✅ | ✅ | ✅ | ✅ |

**Dev** is a group above Master: everything a Master can do, plus the **TESTS repository** (below). A **Master assigns** a user to the Dev group (Options › Users › Manage users › Role = Dev); once a user is Dev, only a Dev user can change or remove them.

**The TESTS repository.** `TESTS/` in the company folder holds a second copy of the layout (`TESTS/REPORTS/week_XX`, `TESTS/PLANS/week_XX`, `TESTS/CHECK_SHEETS/…`), for trying things without touching the real files. **Only the Dev group** can see it, save or upload there. Whenever a Dev user **saves a plan or a snapshot, uploads reports or files, or saves an organised PDF**, a window asks: **Main repository** or **TESTS repository** (one window per action; a batch of files asks once). In **📁 Reports** a Dev user also has a **Repository: Main | TESTS** switch to browse and import from either. Everybody else always uses the main repository and never sees TESTS.

**Environment tag (Dev).** Below the version tag a Dev user sees **📁 MAIN** or **🧪 TESTS**: the repository of the plan loaded or last saved (before any plan, the one chosen last). The red light only looks at plans of that environment. Click the tag to switch: like a reset, the plan in the planner is cleared and a new plan starts in the other environment. Saving or opening a plan in the other environment also moves you there, as a new plan (no conflict window, no *needs review* tag); **Save as** to another folder keeps the environment.

A **Viewer** sees the planner like a snapshot, with no editing buttons. Roles are guardrails for this prototype, not security; see [backend-blueprint.md](backend-blueprint.md).

| Viewer | Options (Master) |
|---|---|
| ![Viewer](img/42-viewer.png) | ![Options](img/44-options.png) |

## 18. Delivery Shortages

The **📊 Delivery Shortages** tab (top right, in its own colour) shows the Power BI report **IRL Delivery Shortages** inside the planner. It opens with the Microsoft account that is signed in to the browser, so each person sees what their own account allows; **Open in a new window** opens the report on its own.

The link is **not** built into the app (this repository is public). A **Master** sets it once: paste the report link, or the whole `<iframe …>` embed code, in the tab itself or in **Options › Users**. Only `powerbi.com` links are accepted. It is saved in `users.json` (field `deliveryShortagesUrl`), so everyone gets it the next time they open the app.

![Delivery Shortages](img/27-delivery-shortages.png)

## 19. Home page

The planner opens on **Home**, the first tab. It shows the days of a week **one above the other**, each as a wide box (‹ › and the week buttons change the week; it opens on this week when it is loaded).

- A **planned day** (a plan is open for it) shows its summary boxes. Click it to open that day in Planning. Today has a coloured outline.
  - **Bays**, **Drops**, **Orders** — with, under Orders: **Deferred out** (orders of this day now planned for another day), **Deferred in** (orders from another day delivered on this day), **Reallocated** (orders moved to another route within the day) and **P&W** (Pink & White orders).
  - **Kgs**.
  - **Km** and **Pallets**, in **light grey**: they come from the Resources sheet and are not changed by the planner.
  - **Products** — **CS** (cases), **EA** (singles), **KEG** (kegs), from the Products report.
  - **Uplifts** — **Planned** (planned for the day) and **Done** (ticked as collected) and **Complete** (confirmed by the warehouse, gone from the report).
- A **day with no plan** is greyed out. Click it to open the window that creates the plan for that day (Master, Manager and User).
- The line under the title adds up the week and says how many uplifts are outstanding.

Products show *not loaded* until the day's `PROD_<wd>` report is imported (**⤒ Load day** / **📁 Reports**).

![Home](img/35-home.png)

## 20. Uplifts

An **uplift** is a pick-up at a customer (empty kegs, damaged stock). The **uplifts outstanding** report is the JDE **CU report** (what you paste into the `CU_Rep` sheet of the Uplift control workbook), exported **at least twice a day** into `REPORTS/week_XX`. The file name must contain **UPLIFT** or **CU_Rep** (e.g. `UPLIFTS_Wed_AM.xlsx`, `CU_Rep_Wed_PM.xlsx`). Columns: **Order Number, Shipment Number, Ship To, Ship To Name, Customer PO, Scheduled Pick, Ln Ty, Last Status, Next Status, Extended Amount, 2nd Item Number, Description 1**, one row per order line.

**How the lines are summarised** (the same as the workbook's script 1): one uplift per **Order Number**, with the details of its first line, the **lowest Next Status** and the **Extended Amount added up** (Order Value). Lines with no order number, such as the **totals row** at the bottom, are left out. The import preview says how many orders, lines and left-out lines it found.

**The Uplift control workbook itself** (`Uplift_v2.5.xlsx`) can be imported too, once, to bring your history over: its `CU_Rep` sheet is the report, and the **Summary** (Bay, Reschedule, Status, First seen) and **Archive** sheets are kept as notes and archived records. Its Planning and Resources sheets are not used: load the DIPS Plan and RES files as usual.

1. **Load it:** drop the file on the **small square box at the top right of Uplift Control** (or click the box to choose it), or like the other reports (**⤒ Load day**, **📁 Reports**, **Uplift Control › 📁 From the company folder**, which opens Reports › Delivery Control). The **time and day of a report are the moment you upload it** — not the file name and not a date inside the file. You can load several at once: they are read in the order their names suggest (`_AM` before `_PM`).
2. **No duplicated orders.** An order that is already in Uplift Control is **updated**, never added twice: the import preview says how many orders were already there (updated) and how many are new, and warns when the file repeats a line exactly. Orders are matched by Order Number.
3. **The newest report decides** (script 1). An order it lists is **outstanding** (its details and Last seen are refreshed; your note stays); a new order is added with First seen = the report; an order it doesn't list any more is treated as charged: **archived** with its notes and the day and route it was planned on. If it comes back, it is restored with its notes and First seen. A report older than the newest one is kept as a record only.
4. **Matched with the deliveries** (script 2). An outstanding uplift is matched with **every loaded planning day** where the customer has a delivery — **only by the same Ship To** (the address number). The customer's **address is never used** — some addresses are not accurate. It doesn't matter which day of planning is loaded, because you approve each one. The match suggested in the summary is the customer's first delivery from the report on (the **day the report was uploaded**, morning or afternoon), else the latest one loaded. A match is only a **proposal**: the uplift stays **Not Planned** until you **confirm** it in **Uplift Control › Planned days**. Only a match **today or later** is flagged *to confirm* (and only in Planned days); deliveries of days that have passed are not proposed. Then it is planned with that delivery (tag **Auto**) and follows it if the delivery is moved to another route on that day. If the customer has no delivery on the loaded days, there is no match.
5. **Allocate by hand.** Any outstanding uplift can be put on **any route of any loaded day**: **Allocate** in Uplift Control, in the uplift's map popup, or on an *uplift only* stop (tag **Manual · your name**). **Back to automatic** removes it (its match is then to confirm again). Allocating and confirming need the Master, Manager or User role.

Only **planned** uplifts (confirmed or manual) are shown in Planning, Printing › Uplift, the Change report and on Home.

**Planning.** The left side shows the day buttons with the **search box** under them (as wide as the buttons), and the routes / drops / kg boxes with **Show on map** under them, so **Routes & orders** starts higher. The whole left side scrolls as one page. The route list has an **UPLIFT** column between **Orders** and **Kg**: the uplift numbers, in red, on the customer's drop. Like the orders, several numbers of one customer are separated by commas, **at most 3 per line**. An uplift put on a route that doesn't deliver that customer is an **uplift only** stop on that route. Each route counts its uplifts. On the map, uplifts are small **triangles** next to the customer, drawn **under** the delivery dots (the dots stay on top; a triangle can be clicked where no dot covers it). Two buttons under the bay buttons in *Show on map* show or hide them:
- **▲ Uplifts (x)**: x = every uplift outstanding (the same number on every day). Their triangles are grey (dashed) unless planned on the day shown. Dark grey in the light theme, light grey in the dark theme.
- **▲ Planned CU (x)**: x = the uplifts planned on the day shown; triangles in the route's colour.

Click a triangle for the details, **Confirm with this delivery**, **Allocate to a route…** or the history.

**Uplift Control** is a sub heading of **Planning** (Planning › Uplift Control). It has two views:

- **Uplift summary** (opens first): one row per uplift order with **Uplift Order**, **Customer Name** (Ship To and bay; no address), **Status** (the report's Next Status), **Value**, **Route** (bay and driver when planned, just **Not Planned** when not), **Day Planned** (a button that opens the day in Planning, with a tag below: **Auto** when a match was confirmed, **Manual · name** when allocated by hand; Auto shows no name), **Attempt** (1st, 2nd, 3rd… and the days that were not done), **First seen**, **Last seen**, **Comments** (the last comment of the history, with who and when), the **(i)** button and **Allocate**. The boxes on top filter it (outstanding, to confirm, not planned, planned auto / manual, completed, all). **Reports loaded** lists each report with how many uplifts were new or completed.
- **Attempts.** An uplift planned for a day that was **not collected** is marked by the planner with the **Not done** checkbox (Planned days and the summary): the plan goes to its historic (*Not done on 11.11 - Wed (1st attempt)*), the day shows it as **not done**, and the uplift can be planned again right away: the next plan is the **2nd attempt** (then 3rd…). A newer report **never** marks a plan as not done by itself (an uplift still in the report may be waiting for the warehouse), and marking not done does not lock the uplift: you can still confirm or allocate it. The 1st and 2nd attempt can **never be on the same day** (a day that was not done is not offered again). The attempt is shown in the **Attempt** column, in the Change report and, in **Printing › Uplift**, as a **2nd attempt** tag in the list and on the route cover, so the driver knows it is a repeat.
- **Product lines:** the **›** button under an order number opens its product lines (Ln Ty, product, description, amount); press it again (▾) to close them. The same in Planned days.
- **Planned days** (the same week and day buttons as the other tabs): a day lists the deliveries that match an outstanding uplift — uplift, customer, route, driver and the delivery's orders. Tick some and **Confirm selected**, or **Confirm all**; each row also has **Confirm** (and **Unconfirm** once confirmed). Only after confirming is the uplift planned (Auto). **An uplift stays on its day:** when it is charged the line shows **completed**, and when it was **not done** (see Attempts) it shows **not done**; only the status changes. The **boxes** on top (to confirm, confirmed · auto, manual, completed, not done, all) filter the list, and every line has the **(i)** historic button and an **Attempt** column. **An uplift stays on its day:** when it is charged the line shows **completed**, and when it was **not done** (see Attempts) it shows **not done**; only the status changes. The **boxes** on top (to confirm, confirmed · auto, manual, completed, not done, all) filter the list, and every line has the **(i)** historic button and an **Attempt** column.
- **Done is not Complete.** A planned (confirmed or manual) uplift has a **Done** checkbox, in Planned days and in the summary: tick it when the driver collected it. **Done** = collected but **not credited to the customer yet**; the warehouse must confirm it, so the uplift **stays in the report and stays outstanding** (it is not flagged *not done* by a later report, and it is not printed again in Printing › Uplift). **Complete** = collected **and confirmed by the warehouse**: the uplift is **gone from the report**, and moves to the archive (*complete*). Untick Done to undo it; moving or unconfirming the plan removes the mark. Every change is in the historic.
- **Filters in the summary.** Next to the search box: the **📅 day planned** button opens a mini calendar: click a day (only days with uplifts can be picked), or **All days** / **No day (not planned)**; and **All statuses / Status n** by the report's **Status** (Next Status). They combine with the boxes and the search; the **✕** clears them all. **Planned days** also has a **Report status** column (the report's Next Status), beside the plan's **Status**, and an **All statuses / Status n** drop-down to filter by it.
- **Checkboxes and Undo.** **Done** and **Not done** are checkboxes in Planned days (columns *Done* and *Not done*) and in the summary (Day Planned). Their state is part of the plan, so it is **saved with it** (the red / green icon beside Save follows it). Unticking **Not done** goes back to the previous status (the plan is back). **↶ Undo** (beside the line, when there is something to undo) reverts the uplift to its **previous status** (done / not done) and leaves **nothing in the historic**: the line of the change it undoes is taken out too. Every status change is kept (done / not done, confirm / unconfirm, by hand / back to automatic, cancel / restore). ↶ Undo asks: **previous status** (the last change only) or **original status** (as it came from the report; the window lists every change that is undone). When both are the same, nothing is asked. Only the history lines of the undone changes are removed. Unticking **Not done** simply goes back one step.
- **Confirm or cancel.** When a report is loaded and a delivery of the customer matches, the line in Planned days is **to confirm**: **Confirm** plans it, **Cancel** puts the automatic allocation aside (status **cancelled**, not proposed again for that day, and **not** planned by *Confirm all*). The cancellation is kept in the **historic** (i); **Restore** brings the match back to confirm.
- **(i)** opens the **history** of the order: a snapshot each time a report showed it new or changed (status, value, shipment, lines, file), when it was archived or came back, allocations and confirmations (who and when), and the **comments**. Type a comment and **Add comment**: it becomes the order's last comment (the Comments column, and the Status column of the workbook export).
- **🖨 Printing › Uplift** takes you to the uplift dockets: upload the PDF there, and the app organises it with a front page (cover) per route.
- **⤓ Export Excel** writes **Summary** and **Archive** sheets in the layout of the Uplift control workbook (**Bay** = route - driver + helper, e.g. `BAY 01 - Driver 21 + Helper 21`, **Reschedule** = the day planned, Status = your note, First seen, Last seen; Archive with Comments and Archived on).

**Printing › Uplift** organises the **uplift dockets** of the day like the deliveries. This section is only on the **Uplift** screen (not under Delivery or Reprint a Docket).

1. **Import the uplift docket PDF** printed by JDE (*DELIVERY DOCKET … REPRINT … \*\*\*UPLIFT\*\*\**, one page per uplift order): **📁 Choose from CHECK_SHEETS › UPLIFTS** or drop it on the box. An uplift PDF dropped in **Delivery** is sent here instead, so dockets and check sheets are never mixed.
2. **Each docket is matched with the uplifts report** by its **Order No**, and checked: **Customer Number** = Ship To and the **product codes** (the Load No is not checked against the report's shipment: the uplift is collected by the route it is planned on). The table shows **where to collect** it (day and route, e.g. `11.11 - Wed · BAY 02 - Driver 22 + Helper 22`), and flags a docket that isn't in the report, one already completed, one not planned, or a detail that differs (⚠).
3. **Organise uplift PDF:** one cover per route in the order of the day's plan, then each uplift's **original JDE page**; an uplift with no page in the imported PDFs gets a docket made by the planner (customer, address, products, boxes for the quantity collected and the signatures). Check the preview, then **Print** or **Download**. It is a PDF of its own and is saved in **CHECK_SHEETS › Organised** as `date_time_user_UPLIFTS.pdf`.

**Reprint a Docket** also finds the uplift dockets: type the order number, the customer number or part of the name; uplift dockets are tagged **UPLIFT**.

**Summary › Uplifts planned** lists the uplifts planned for the chosen day (see [section 12](#12-change-report-and-exporting-changes)).

| Uplift Control › Planned days: confirm the matches | Planning: UPLIFT column and triangles | Uplift Control › summary |
|---|---|---|
| ![Planned days](img/34-uplift-days.png) | ![Planning with uplifts](img/36-plan-uplifts.png) | ![Uplift Control](img/37-uplift-control.png) |

| Allocate by hand | Uplift dockets matched with the report |
|---|---|
| ![Allocate an uplift](img/38-uplift-allocate.png) | ![Uplift dockets](img/39-uplift-dockets.png) |

| Printing › Uplift | Change report |
|---|---|
| ![Organised uplift PDF](img/40-print-uplift.png) | ![Uplifts planned](img/41-report-uplifts.png) |

## 21. Transport HUB: review features (v0.13.0)

The application is now called **Transport HUB**. What was added after the application review (the plan for the rest is in [review-plan.md](review-plan.md)):

**Planning**
- **Routes & orders line:** the main buttons are on the same line as the title: **+ New route**, **+ New order**, **Expand all**, **Collapse all**, and the actions on the ticked drops: **Move**, **Defer**, **Split**, **Merge** (they wait for a selection). *New route*: only the **name (bay), driver and truck** are mandatory (loading number and helper are optional; a loading number is made up if empty). *New order*: order number, Ship To, bay and docket are mandatory, and the customer name when the customer is not in the master file.
- **Products of each order:** the **›** button on a drop opens the products of its orders (**2nd item number, description, quantity, UOM** — CS, EA…) from the Products report, by order number; **▾** closes them. The price comes later.
- **JDE orders:** orders that are in the **Products** report of the day but not in the DIPS plan (normally shipment `10xxxxxx`) are listed in a banner. **Review JDE orders…** lists each one: confirm the **docket** (Check Sheet / P&W) and the **bay** (and the Ship To if the report has none) and **Add**, or **Ignore**. An order with **no shipment** is flagged for you to decide. Added orders are tagged **JDE order**.
- **EMO:** an order that came straight from the DIPS / Products report for a day that is **not a normal delivery day** of the customer is flagged **EMO** (also counted under Orders on Home). Anything done by hand in the planner (moved, inserted…) does not count; moving it to a normal delivery day takes the flag off.
- **Google Maps:** the map balloon of a customer or a drop has **📍 Google Maps**, which opens that exact location.
- **Same driver, different bays:** a warning suggests merging the bays (**Move … to …** opens Move with all the drops of the second bay).

**Manifest.** **🧾 Manifest** (Planning) makes the loading summary of each bay for the drivers, **without any PDF**: per bay a **Front Page** (date, load number, bay, driver, helper, vehicle, totals of orders, drops, weight, CS, EA, KEG and the list of orders with Ship To, customer, weight, Eircode, address, CS, EA, KEG) and the **Products** (order, customer, item, description, quantity, CS / EA / KEG, type). Orders of the same Ship To are kept together; each order has a shading (white / grey) and customers are separated by a space; type **WIN** is purple and **SPR** light blue. **🖨 Print** (A4 landscape) or **⤓ Excel** (two sheets). The dockets don't wait for the manifest.

**POD outstanding** (Planning › POD). Load the POD report (**Reports › Delivery Control**, or drop it in Reports): the list of the depot's deliveries not charged yet, with the same rule as the uplifts (the newest report decides; an order not in it any more is *complete or cancelled* and goes to the archive; an order already there is updated, not duplicated). Columns: **Order Number, Customer Name (Ship To), Status (JDE), Value, Comments** (the last one) and your **Status**: **CHECK** (red, the default), **Microlise ok, Deferred day** (you pick the day), **Cancel, P&W, JDE stuck**, and **＋ Add option…** for your own. The **(i)** button shows the history: the report, every status change, the comments, and **every planning change of that order** (matched by order number).

**Processes status** (Home). Each day shows **Processes n/14**; click it for the checklist of the day — Routes ok, HUB update check, POD report, Uplift update, QR Safety Walk, Vehicle Walkaround summary, Wines to floor, DIPS closing, Next day Manifest, Rework planning, Reprice, Printing (check sheets, uplifts), Microlise set — and, per route, Microlise check, vehicle loaded, dockets given, EPOD, vehicle walkaround. Who ticked and when is kept in the plan.

**Printing.** The Customer PO of the report and of the PDF are no longer matched. **More than one check-sheet PDF** can be loaded for the same day. The uplift PDF starts with a **summary page** (every uplift printed, with a box to tick when collected).

**v0.13.02 — from the "next steps" list**
- **Reports are identified by their content** (a Products report with *Ship To* / *Ln Ty* columns is no longer taken for an uplift report) and by their name (PROD, UPLIFT / CU_Rep, POD). After a file is read, the preview shows its summary and, above each file name, **what the planner thinks it is**: change it in the list if it is wrong. The planner then checks that the file would fit and, if not, asks **Yes / No**.
- **JDE orders** are **P&W by default** (change to Check Sheet in the window). 
- **Docket tags:** click the **P&W** / **Check Sheet** tag on a customer line (Planning) or in the Change report to **swap** it to the other one; it is logged as a docket change.
- **Planning:** a checkbox on each bay selects **all its orders**; the **Move / Defer** buttons of each customer line are gone — use the main buttons on the Routes & orders line, which act on the ticked drops. **Merge bays…** (same driver): choose which bay stays; the other bays' orders move into it.
- **POD** (Planning › POD) is a wide list **grouped by customer** (all the order numbers in the same column): **Order No., Customer Name (Ship To), Status (JDE), Value, Schedule pick, Planning** (the day the order is allocated in the planning), your **Status** (only the *CHECK* area is red; *Microlise ok* green), **Comments** (the last comment above a box with **add**; no need to open the history) and the **(i)** history. The **›** under each order number opens its **products with the status of each product**. A status or comment of a customer line applies to all its orders. A square box takes the POD report dropped on it.
- **Uplift Control:** the orders of the **same customer are one line** (the numbers in the same column); **› n uplifts · details** opens the full line of each order, and each order keeps its product lines toggle.
- **Drop areas:** every upload has one — the Resources **Upload sheet** button takes a dropped file too.

**v0.13.03 — fixes from the first real reports**
- **Products report:** the real file (*Shipment Number, Or Ty, Order Number, Ship To, Sls Cd2, Ln Ty, Ship To Name, 2nd Item Number, Description 1, Quantity Ordered, UOM, Scheduled Pick…*) is identified as Products (quantity + unit, no Next Status / Extended Amount) and read; **Sls Cd2** (WIN, SPR, BER, CNP…) is the product type.
- **Change report:** it only lists what **still differs from the original as imported**. Swap a docket tag and swap it back, move an order back to its own bay, revert a customer edit — the lines disappear from the report and from the counter (the history is kept in the log). It applies to every section.
- **Merge** (Routes & orders line): tick the bays (or drops) of two or more bays and press **Merge** — choose the bay that stays and the ticked drops move into it. With one bay ticked it puts split lines back together: this undoes the split (its docket lines go back too; later changes that depend on it are listed first).
- **POD:** each order has **its own status**; the comment is one per customer. After loading a POD report the list is refreshed at once.
- **Clear filters (✕):** in Planning it returns the screen to how it opens — all bays collapsed and shown on the map, no selection. The map filter **Uplifts** (not planned) starts off for every user; **Planned CU** starts on.
- **Show on map** is always the right-most button of a customer line.

**v0.13.04 — the save traffic light.** Beside 💾 Save: green (last plan, nothing to save), yellow (changes to save), red (a more recent plan is in the repository), yellow + red (both). With yellow + red, click the light or Save: **keep working**, **load the most recent plan** (the window lists the orders / customers changed in both plans — choose the most recent plan, yours or the original status for each), or **save anyway** (the file is tagged ⚠ needs review). Open plan lists show the same tag.

## 22. v0.13.11: sorting, POD groups, products and Planning

**Lists like Excel (POD, Uplift Control).** Click a column heading to sort by it (▲ / ▼; a third click takes the sort off). The funnel beside the heading lists the values of the column: tick the ones to keep and press **OK**. On a **date column** (Schedule pick, Planning, Day Planned, First seen, Last seen) the funnel opens a **mini calendar** instead: click the days to keep (several, in any month), then **OK**; no day picked = all days. Dates sort in day order. Several columns can be filtered together; **✕** clears everything.

**POD**
- **Customer groups** (Options › POD customer groups, Master): give a name and the Ship To numbers (for example *Staff Cash*, *Sponsorship*). In POD each group has its own **filter box** on top; its orders stay on one line, but **each order has its own comment box**.
- An order **deferred to yesterday or before** turns **red** (like CHECK): check it again.

**Uplifts.** An uplift marked **Done** (still in the report) is no longer matched with other deliveries. After **Not done**, **Try again** lets it match on the planned days again; **Cancel** stops the matching.

**Planning**
- **Balloons:** beside routes, drops and kg, **EMO** (the EMO orders of the day) and **Deferred in** (orders, with routes, drops, kg and EMO). Press one to list and map only those orders; press again to see all.
- **Products:** each customer line shows its **CS / EA / KEG** (KEG = Sls Cd5 *LP*; singles become cases when the Products report gives the units per case). Each bay shows its totals beside drops, orders, kg, pallets, km and time. Click anywhere on a customer line to open or close its products (the › on the right is only a signal; **⌖ Show on map** sits left of it).
- **Same driver on two bays:** a green **⇄ Merge with …** button on both bay lines. **✕** hides that suggestion for good.
- **Day buttons:** green background = DIPS plan loaded; outline only = no DIPS plan, but orders deferred to that day; grey = nothing yet.
- **JDE orders** (*Orders in Products report but not on DIPS Planning*): a wider window; Ship To and name as in the report; a blank shipment when there is none; **›** opens the products of an order; click the **P&W / Check Sheet** tag to swap it; choose the bay and **Add**, or **Ignore**.

**Summary** uses the whole width of the window.

## 23. v0.13.12: units per case, KEGs, dashboards

- **Units per case:** put the list (*Item · Description · Units per case*) in **MASTER_DATA** as `UNITS_PER_CASE.xlsx`, or drop it on any upload button (Upload Checking shows it as **📏 Units per case** and saves it in MASTER_DATA). In the HUB, singles of a product are then shown as cases + singles (10 EA of a 6-bottle case = 1 CS 4 EA). The **Manifest** (print and Excel) keeps the original amounts.
- **KEGs:** a product with **LP** in **Sls Cd5** is always a KEG. Upload Checking says how many KEG lines the Products report has; if it says *no Sls Cd5 column*, KEGs can't be identified from that file. Load the Products reports again after updating to this version.
- **Planning:** the products of each customer are in the **Products** column, next to Kg.
- **Dashboards** start blank: a Master adds the company's own in **Options › Dashboards**, either as an **HTML file** (the file name only, no folders; it is looked for in the company folder, MASTER_DATA, SOP and DOCS and opens inside the HUB) or as an **embed link**. An HTML file must be **self-contained** (CSS, scripts and images inside the file; no localStorage, no sign-in): a **Power BI report** goes in as an embed link. The same section shows where the SOP page is loaded from, or that it is missing.
- **New route** is only for the day it is made for.
- **Uplift Not done → Try again** only changes the status and the history; the uplift is matched again when a new planning day has a delivery to that customer.

## 24. v0.13.14: header, Files, day box and colours

**Header.** The company name is under *Transport HUB* and the version, in small letters. Click it for the **company balloon**:
- **Planning:** the working file (`Saved: "…"`, `Opened: "…"`): click it to see the file history; under it the day, user and time of the plan.
- **Master files:** click the title to see each master file type, how many items it has and when it was last edited.
- **Other reports:** DIPS Plan, Products, Resources, Uplifts and PODs with **Date** (the day the file is for), **User** (the tag of who uploaded it), **Uploaded** (when) and **Check**: ✓ green = it is the most recent file of its type in the repository, ✗ red = a more recent one is there, — = no repository. The details are always of the **last** file uploaded of each type.

The **version button** shows the version, the user and the company. The **user button** has a border in the colour of your group. The buttons are 💾 Save, the traffic light, **📁 Files** and ↺ Reset (*Open plan* is now Files › Saved Plans).

**The day box** (Planning, Uplift › Planned days, Resources, Printing, Summary) shows two weeks: the week number on the left, Monday to Sunday across.
- **↑ / ↓** move one week: back only to the first week with a day open, forward freely.
- The three looks stay: **DIPS plan loaded**, **orders, no DIPS plan**, **no plan yet** (dashed: click it to open the day).
- **One day** (the default): a click shows that day. **Multi-days**: a click adds the day or takes it out (one day always stays).
- **Week number:** every day of that week with a plan. **All Days:** every day of the plan file. Both turn Multi-days on.
- Planning, Resources and Printing show one day at a time: their Multi-days, week numbers and All Days are greyed out.
- **The selection is shared:** a day picked on one screen is picked on the others. A screen that shows one day shows the most recent day selected; going back to One day keeps the most recent day.
- With several days, **Uplift › Planned days** lists the uplifts of every day with a **Day** column, and the **Summary** shows the changes of those days.

**Summary headings** work like POD and Uplift: click a heading to sort (▲ / ▼), click the funnel to tick the values to keep. The **Day** columns open the small calendar. The page **✕** clears them.

## 25. v0.13.15: review of v0.13.14

**Start.** No check window when everything is green; the Files window opens on Saved Plans with **＋ New plan** (see §1). Opening a plan has no summary window any more.

**Day box** (same size on every screen):
- **Today** selects today, one day, and shows its week (no plan yet: it asks to open one). **All** selects every day of the plan file (only with Multi-days on).
- **Multi-days** is a switch: only clicking it turns it on or off. On: a day or a week number adds or takes out its days; unselecting the only week selected goes back to today (Summary with no plan today: empty). Off: a week number selects the last day of that week with a DIPS plan (else with orders). Turning it off keeps the most recent day. Uplift, Resources and Summary can use it; Planning and Printing always show one day.
- The two weeks shown move only with **↑ / ↓** (and Today).
- **Resources with several days:** one sheet per day, oldest first; the full sheet is the one you edit; click a cell of another sheet to edit it.

**Screens.** No titles or comments on top (the tab says where you are). Resources shows its totals beside the day box. In Planning the totals and the *Show on map* bays use the space beside the day box, with no line about the file loaded under it (that is in the company balloon); the the **search box** is in the *Routes & orders* heading, between *New route / New order* and *Move · Defer · Split · Merge · Expand all · Collapse all*.

**Summary.** The first time after the HUB opens it shows **today** (empty if today has no plan); later it keeps your choice. The **Logged** funnel lists the users.

**Files window.** Title *Files*; under it the tags a file of that box can have; no Repo path or File name columns (hover a row for the name). **Days in the planner…** has one section per week; each day lists the last report of each type loaded for it. **Dev** users have a small **📂 path** button on each box (and on each section of the company balloon): click it to copy the folder path, then paste it in the Explorer address bar.

**Options.**
- **Users configuration:** one section per group; click it to open.
- **Dashboards:** *⚠ not saved yet* shows until you click **Save dashboards**: only then other users get them. **SOP** shows only when added here as an HTML file (*Transport-SOP.html*).
- **Files uploaded › Master files:** **📂 Change file…** (Master, Dev) picks the file of `MASTER_DATA` used as that type, whatever its name; a file from elsewhere is copied into `MASTER_DATA`. A file that does not fit the type is refused with a warning (nothing changes). Lists are sorted by week, then file.
- **Customize:** a grey scale row under the honeycomb; the colour of the group or bay chosen is ringed.

**Colours.** The user list at the start shows the group colour as border and text; tags have it as background (black or white text); the user button has it on its icon.


## 26. v0.13.16: POD auto status, Microlise, Customers filters

**POD status (auto).** Until someone picks a status, each order shows the first of these that is true, with *· auto* in its box:
1. **JDE stuck**: Next Status 571, 574 or 575 (the order or one of its lines).
2. The **group name**, when its Ship To is in a POD customer group (Options › POD customer groups).
3. **Deferred day**: the order is deferred in the planning (the day shows beside it, red once it has passed).
4. **Microlise ok**: ticked in the Summary (below).
5. **P&W**: the order's docket in the planning is P&W.
6. **Empties**: every line of the order is an empties line (the Customer PO says "empties", or the item is one of the *Empties item codes* in Options).
7. Otherwise **CHECK** (red).

Other rules that are also true show as small tags under the box. A status you pick always wins (no *auto*); **↺ Automatic** in the list gives the order back to the HUB. **Cancel**, **Charged** and **Collection** are only set by a user.

**Summary › Microlise.** Lines of *Reallocations between bays*, *Deferred In · on a bay* and *Orders inserted* have a **Microlise** tick box (left of *Logged*): tick it when the orders were allocated by hand in Microlise. Their POD status becomes *Microlise ok*.

**Customers (Ops Data).**
- **Filters:** *No Eircode*, *No customer details* (found in the reports but not in the master file), *No fixed routes* (the customer's bay is not a fixed-route bay).
- **Time window:** choose *from* and *to*: only customers whose receiving window covers all of it are shown (customers with no time window are hidden while it is on).
- **Bays (fixed routes):** one button per fixed-route bay, in the bay's colour (the colours of Options › Customize are used on the Customers and Planning maps). Click bays to show only theirs; *All* shows every customer.
- **🔎 Find missing customers:** the customers of the loaded planning and Products reports that are not in the master file. Tick the ones to add: their name and Ship To are saved in the company file for everybody; fill in the rest with ✎ Edit details.

**Planning › 📍 Show customer.** Type a customer name or Ship To: the customer is shown on the map (a bigger, dashed circle when not on the day's planning) so you can see the bays delivering close by. Nothing is added to the plan. Remove it with its ✕; it also goes when the day changes or with ✕ clear filters.

**Printing.**
- *Review pages not matched* shows the page with the page before and after. A page can be printed with the order before or after it, kept for Review or discarded. Once decided it leaves the list (**Show decided** shows those again).
- Click any page (Review, Routes, Organised PDF) to open the zoom window: 3 pages side by side, scroll left / right, zoom 50%–200% with the bar, − / ＋ or Ctrl + mouse wheel.

**Day box.** **All** turns Multi-days on and selects every day; click it again to go back to today (one day).

**Upload Checking** shows only the files you just dropped or chose. **Resources:** a route added in Planning can't be removed by editing Resources (its row comes back, marked by a coloured edge on its number).

**Files.** Only the recent weeks are read when the repository is refreshed (faster); **＋ Older weeks** reads the others.

## 27. v0.13.18: review of v0.13.16

**Printing.**
- The zoom window keeps the same size whatever the zoom: only the pages grow or shrink inside it.
- *Review pages not matched*: a page can be **placed after order A** (the order before it) or **placed after order B** (the order after it), kept in the **Review section**, or **discarded**. (Before, "at the end of A" and "at the start of B" were two choices that printed the page in the same place.)

**Day box (every screen).**
- **Today** is lit whenever today is the only day selected, whether you clicked Today or today's day.
- The two weeks shown try to show the most days open: on Today, All and Multi-days, today's week is on top, unless nothing is open in the week after and something is open in the week before; then today's week goes to the bottom. The arrows still move freely.
- The legend (*DIPS plan loaded*, *orders, no DIPS plan*, *no plan yet*) sits right of the **Planning day** title, on the same line.

**Summary.** In *Deferrals*, **Deferred In** and **Deferred Out** are sub-sections: click their title to close or open each one on its own (both print open).

**Customers (Ops Data).** The panel left of the map is in modules:
- **Top left:** Delivery day, Area and the filter boxes. A box shows its number; click it to filter the list (the box is highlighted).
  - **All Customers** (the customers of the Delivery day and Area chosen) with **Perfect details** (address, Eircode, location, fixed bay, time window and delivery days all filled; notes don't count) and **Missing details**. Click *All Customers* to clear the box filters.
  - **Bays:** the fixed bays per week (each bay × day of the Fixed routes file) for the Delivery day and Area chosen. Click it to list only the customers on a fixed-route bay.
  - **Time Window:** *from* / *to*: only customers whose window covers all of it.
  - **Missing:** Address, Eircode, Location, Fixed Bay (no bay, or a bay that is not a fixed route), Time Window, Delivery Days. Click a small box to list the customers missing it; several = missing any of them; the big box = missing any detail. These numbers follow the Delivery day, Area, Bays and Time window filters.
  - **Not in Master File** (Dev, Master, Manager): customers added with 🔎 Find missing customers.
- **Top right: Bays (fixed routes).** Only the fixed routes of the Area and Delivery days chosen. Click a bay to hide or show its customers (a hidden bay is faded); **All** / **None** act on the bays shown, as in Planning.
- **Bottom:** search, **+ New customer**, and under them the master file totals (customers and bays, never filtered) with how many are shown; **🔎 Find missing customers** (Dev, Master, Manager) and the list. The Bay drop-down list is gone.
- **Edit customer** opens as a balloon on the left (same size as the window was): the Customers map on the right stays usable, and the pin is set on it (click the map or drag the pin). Click a customer in the list to open it. **Find address** looks up the address / Eircode typed (OpenStreetMap) and puts the pin there for you to check.

**Planning.**
- **Show customer** works from the search box: when the text matches nothing on the day, the note under the search lists the other days that match (click one: the day box moves to show it) and offers **📍 Show customer(s)**: every customer of the master file that matches is shown on the map (the map centres on them), nothing is added to the plan, the filters stay, and the search box is cleared.
- The customers shown are listed in **📍 Customers shown**, under the day box (closed by default): ✕ on each, or **✕ all**. They clear when the day changes or with ✕ clear filters.
- No **⤒ Load day** or **＋ Day** buttons (use Files and the day box). **🧾 Manifest** is now a box beside Routes, Drops and Kg.
- The boxes: top row Routes · Drops · Kg · Manifest; bottom row EMO · **Deferrals** (**In**: click to list only them; **Out**: how many orders of the day were deferred to another day).

**Search boxes.** The ✕ beside every search box has the height of the box.

## 28. v0.13.19: POD rework, Save window

**POD.**
- **Filter boxes:** **All** (every order in the report) · **Outstanding**: CHECK, Past deferrals (deferred to today or before), Deferrals (a day to come), P&W, JDE stuck · **Actions**: Charged, Cancel, Collection, Empties, Microlise ok and your POD customer groups (e.g. Staff Cash) · **Others**: status options added by users · **Archive**. Click *Outstanding* or *Actions* to list every order of its boxes; click a box again to show all.
- **One row per order:** the customer name and its comment span the rows of its orders, so each status, comment box (POD groups) and history button stays on its order's line. The same in Uplift Control.
- **Status box:** options in alphabetical order (↺ Automatic and ＋ Add option… last). A status found by the HUB is **bold** (`· auto`). No tags under the box: the Planning column shows the day.
- **Microlise:** an order ticked in Summary › Microlise is *Microlise ok*. If it is still in the POD report the day after its planning day, it turns **CHECK** and gets the comment *Check Microlise date – <day>*.
- **Archive:** the Status column shows **Complete** (last status Charged, Microlise ok, Collection, JDE stuck), **Cancelled** (Cancel) or **Complete/Cancelled** (anything else, and orders archived before v0.13.19).
- **Comments:** the comment on the left, on the right when and who (date, time, user). The same in Uplift Control.
- **Status (JDE):** every status of the order's lines, each once. One line on 571, 574 or 575 = **JDE stuck**.
- **History window** (ⓘ of an order): the order and customer on top, its details in small boxes, a comment box (type, then **＋** or Enter), and the list of comments, status changes (*From → To*) and planning changes, with when and who. **Dev only:** 🗑 deletes a line; **🗑 All** (click twice) deletes the list.

**Planning.**
- JDE orders: the bay list starts with **Unassigned** (to add the order with no bay yet). The JDE warning sits under the day box, beside Show on map.
- Defer: any day can be picked, past days too (to correct orders), except the drop's own day.

**Save window (💾).**
- The window is almost full screen.
- **📄 Planning file:** the changes *Not saved* of **every day** (whatever day is selected elsewhere): a section per day (click its title to close or open it; the balloons count each kind of change), **one line per order** with its changes in the order they were made and where the order is **now**. Click a heading (Order, Customer, Changes, Now) to sort; click again for the other way. 💾 **Save** or **Save as…** saves at once.
- **📸 Snapshots:** pick the days in the day box (click a day or a week number; All / None; several days always). All are selected at first. A snapshot can't be made while the light is yellow: save the planning file first.
- **Save as** opens the browser's *Save file* window: pick any place (the Desktop too, to send the file by email) and, if you want, another file name. It is only a **copy**: the plan is not saved in the repository by it (the light stays yellow until you press 💾 Save).
- **Conflict window** (Load it): one line per conflict with Customer (Ship To), Order, What differs, and the three choices **A · My plan**, **B · Most recent plan**, **C · Original data**, each showing only what differs.
- Before saving, the HUB looks at the repository again: if someone saved a plan a moment ago, you get the red + yellow window instead of saving over it silently.
- **Red + yellow window:** **Go back** (keep working) · **Compare** (load the most recent plan with your changes on top; decide each conflict) · **Change plan** (click twice: your changes are dropped and Saved Plans opens) · **Save** (your plan is saved at once, tagged *needs review*).

**Uplift Control.** A customer with several uplifts is one line: how many, their statuses, the total value, bays, days, highest attempt, first / last seen and the latest comment. **› details** shows each order's full line under it. Its **not done** / **done** boxes act on every planned uplift of the customer.

**POD (review 2).** Every order has its own comment box. **›** beside an order opens its products right under it; **› all lines** under the customer opens them for all its orders. Values show with €.

**After Compare.** When the most recent plan is loaded with your changes on top, a balloon top right says *Changes not saved* (5 s, then it fades): click it to see them in the Summary.

**Windows.** Each window has a fixed size for what it holds (small questions, medium forms, wide tables, full Save and Files).

**Environment (Dev).** Click the MAIN / TESTS tag to switch at once (the planner is cleared and Saved Plans of the other environment opens). With changes not saved you are asked first.

## 29. v0.13.19.1: week numbers and the change of year

**Week 1 of the year (Dev and Master).** **Options › 📅 Week numbers**: for each year pick the Monday week 1 starts on, then **Save week numbers**.
- The two choices are the week with 1 January and the week after it. For 2027: **Mon 28/12/2026** or **Mon 04/01/2027**. The one marked *(standard)* is used when nothing is chosen.
- It is saved in the company file, for everyone. The others see it the next time they open the HUB.
- Every week number follows it, also the last weeks of the year before: with 28/12/2026 as week 1 of 2027, 2026 ends with week 52.
- New files are saved in the `week_XX` folder of the new number. Files already saved stay where they are: those in `week_53` show under **Week 1** in Files.
- Everybody should use v0.13.19.1 or later before it is changed: an older version keeps the standard numbers, and removes the setting when it saves the company file.

**Red light.** The check for a more recent plan now also works in the weeks around 1 January.

---

## 30. v0.13.20: years, own files, Save window, undo

**Folders**
```
company folder/
  MASTER_DATA/
  POD/          one history, no month or year
  UPLIFTS/      one history, no month or year
  CUSTOMERS/    customer edits made in the HUB (the master Excel is never changed)
  PLANS/2026/week_52/   PLANS/2027/week_01/
  REPORTS/2027/week_01/
  CHECK_SHEETS/JDE/2027/week_01/
```
- The year is the year of the **week** (Options › Week numbers): with week 1 of 2027 starting on 28/12/2026, a plan of 29/12/2026 is saved in `PLANS/2027/week_01`.
- Week folders without a year are still read. To tidy up, move them into `2026` by hand once **everybody** has this version. When 28/12/2026 is week 1 of 2027, `week_53` can go in `2026` as it is.
- Everybody changes to this version on the same day. An older version does not see the year folders, POD, UPLIFTS or CUSTOMERS.

**Save (💾).** A section for each part with changes: Planning, Uplift, POD Report, Customers.
- All are ticked. Untick a part to leave it for later: it stays not saved and the light stays yellow.
- One line per order: Order, Day, Customer, Loading + Bay (**before** these changes), then its changes in blocks, from left to right. The block with the strong border is the last change: where the order is now.
- A block shows the type, from → to, and below it the note, the user and the time. A deferral counts in *Deferred Out* and *Deferred In*.
- Click a heading to sort, a type under *Show only* to see the orders with that kind of change, a section to close it.
- *Also saved* counts the reports loaded and the Resources changes: they have no line.
- In Uplift, POD and Customers, what a report changed is one line at the top of the section. **See changes in POD ›** opens the screen on **Not saved**, with a *Changes* column.
- The first save after an older version says *First save in its own folder* for POD, Uplift and Customers.

**Someone saved before you.** A window shows their changes first.
- Different orders: **Join and save** keeps theirs and yours.
- The same order changed by both: choose **Mine** or **Theirs** in its line.
- **Cancel** saves nothing. **Save mine, needs review** (planning only) saves your plan as it is, with the tag.

**Undo and redo.** ↶ ↷ beside 💾, or **Ctrl+Z** / **Ctrl+Y**.
- The last 15 actions, never before the last save **of that part**: if you save only Planning, the POD and Uplift changes can still be undone.
- In POD and Uplift › **Not saved**, ↶ Undo on a line takes back only the last change of that order.
- Point at ↶ to read what it will undo.
- Loading a report goes back in one step; the Excel file stays in REPORTS.
- Options (colours, groups, dashboards) are for the whole company: the undo writes the company file again. If somebody changed the options after you, nothing is undone and a message says so.
- In a text box, Ctrl+Z only undoes the text.
- Not possible: loading a new **customer master** (the page starts again after it).

**Notices of the light.** Yellow for 5 minutes: a notice asks you to save, and comes back 5 minutes after you close it (✕) if there is still something not saved. Red: a more recent plan is in the repository.

**Reasons.** The box in Move, Defer and Allocate starts with `--` and is not mandatory. For now a reason is only shown in lists with a *Reason* column.

**A plan for each month.** Opening or uploading the first day of a new month asks *Start the January plan?*
- **Start:** the plan you are in is saved, then a new one starts with the days of the month and the orders deferred into it.
- **No, keep this plan:** the day opens in the same plan. It is not asked again for that month.
- An upload with days of both months: the days of the old month go in the old plan, the others in the new one.
- POD, Uplift and customer details go on as they are.

**Snapshots.** Nothing is ticked at first. **Plannings** (no day is selected at first: choose the days; Summary and Resources go with them), **Uplift**, **POD Report**. Uplift and POD go as you see them on their screens: check the line under the name for the list and the number of filters.

**Rename the company folder** (for example `Route_Planning` → `HUB`), at a quiet time:
1. Everybody saves and closes the HUB.
2. In the **old** folder, a Dev or Master opens Options › Users configuration and changes the path of **every** user so that it ends in the new name. From now on the old folder lets nobody in, so no work is saved there by mistake.
3. Copy the whole folder beside the old one, with the new name. Share it and sync it on every computer.
4. In the old folder, replace the app with [`hub-moved.html`](hub-moved.html), **renamed to the file name of the app** (`Route Planner.html`). It opens the file of the same name in the folder `HUB` beside it. For another name, change `NEW_FOLDER` in the page.
5. Each user opens the old favourite, clicks the button, presses **Ctrl+D** to save the new favourite, and chooses the new folder when the HUB asks.
