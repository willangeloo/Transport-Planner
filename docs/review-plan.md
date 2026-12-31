# Transport HUB — application review: what is done, what is planned

Source: the *Application Review* task (workflows of the department against the features and rules of the application). Status at **v0.13.0** (branch `improve-test`). Legend: ✅ done · 🟡 partly / was already there · 📋 planned (rules and plan below) · ❓ question for you.

## 1. Checked against the application

| Review item | Status | Notes |
|---|---|---|
| Application name: **Transport HUB** | ✅ | Title, header, windows. The file is still `Route Planner.html` (links, tests and the plan file id `route-planner` stay). |
| **Resources**: route details filled by staff | ✅ | Resources tab (v0.11). |
| **Planning**: DIPS report, Products, Resources as sources | ✅ | |
| Products lines with shipments not in DIPS → added to the plan, same rule as unassigned, listed as **JDE orders** | ✅ | Banner **Review JDE orders…** on the day: confirm docket and bay, or ignore; no shipment flagged. Orders are tagged *JDE order*. ❓ see questions 1–2. |
| **New route**: name, driver, truck mandatory; not expected on PDF files | ✅ | Loading number and helper optional (a number is made up). PDF re-order only moves the page; no warning was added for manual routes. |
| **New order**: order number, ship to, name, bay, docket mandatory | ✅ | Name is required when the customer is not in the master. |
| **Deferrals** (push to other days, regular bays of the day, pre-select a bay, shown as deferred when the day loads) | 🟡 | Was already there (v0.8–v0.11). |
| **Reallocations** (move between bays) | 🟡 | Was already there. |
| Checkbox on routes and orders; one main button acts on the selection; **buttons on the Routes & Orders line**: + New Route, + New Order, Expand All, Collapse All, Move, Defer, Split, Merge | ✅ | All eight on the line. *Show on map* stays on the order line. The floating bar at the bottom of the map is still there (same actions); say if you want it removed. *Merge* puts split lines back on one line (the "pop-up to choose a bay or enter a new one" is not built: ❓ 3). |
| Different bays, same driver → suggest merging | ✅ | Warning with a button that opens Move for the second bay. |
| **Uplift**: upload, summarise by order, disappeared = complete or cancelled, done / not done / filter / comment / history | ✅ | v0.12.x. |
| **Messages**: fewer, shorter; details belong in the documentation and presentations | 📋 | Not touched tonight (it is a judgement call on each message). Proposal: keep only warnings and results that change what the user does; move explanations to the user guide. A list of the current messages can be made for you to mark. |
| **Products** toggle on the planning screen (2nd item number, description 1, quantity, UOM CS / EA, price later) | ✅ | **›** on each drop; price later. Product lines are stored compactly with the plan. |
| **EMO** (order straight from DIPS / Products for a day that is not a normal delivery day; rework by hand is not EMO; moving it to the right day removes the flag) | ✅ | Flag in Planning and a count on Home. Based on the customer's delivery days in the master file. |
| **POD report** (outstanding list, same rule as uplift, no matching / done / not done; columns; user status list; historic; planning changes in the historic by order number) | ✅ | Planning › POD. ❓ 4 (the real POD report columns). |
| **Manifest** (front page + products, no PDF needed, no lock of the dockets) | ✅ | Print and Excel. ❓ 5 (`Manifest_v2.xlsm` was not available: macros and formulas not checked). |
| **Google Maps** button | ✅ | In the customer / drop balloons. |
| **Printing**: no Customer PO matching; more than one file for the same day; uplift summary page | ✅ | The summary page lists every uplift printed, with a tick box. |
| **Change report**: one main search box for all sections | 🟡 | Already so (the box above the report filters every section; each section also has its own box). |
| **Processes status** (daily and route) | ✅ | Home: **Processes n/14** per day → checklist with who / when; per-route items. The QR Safety Walk is a tick only (see 2.4). |
| Home pages: dashboards, summaries and status (POD, uplifts, vehicles, crew), charts | 📋 | 2.5 |
| Truck "profile" / crew "profile" | 📋 | 2.1, 2.2 |
| Agency time sheet | 📋 | 2.3 |
| Warnings, alerts, reminders | 📋 | 2.4 |

## 2. Planned (rules proposed, nothing built yet)

These need decisions from you; each one has a first version that can be built in one session.

### 2.1 Truck profile
- **Data:** truck id (as in Resources), type, plate, status (active / in workshop), **details**, **maintenance** (service due date, last service, notes), **daily walkarounds** (date, who, result: ok / defect, defect text, photo link).
- **Rules:** the truck chosen in Resources must exist in the list (suggest, don't block); a truck *in workshop* is flagged on the bay; an expired service date raises a reminder (2.4).
- **Uploads / reports:** the walkaround summaries and reports are uploaded to `TRUCKS/<truck>/…` in the company folder; the profile shows the list and the latest status ("summary track of status and uploads").
- **First version:** a *Vehicles* tab (table + profile window, saved in the plan folder as `MASTER_DATA/trucks.json`), walkaround upload and the status column.

### 2.2 Crew profile
- **Data:** name, phone, **agency** (or direct), driving licence (number, expiry), **training** (type, date, expiry), **access card** (number, **enabled / disabled**, expiry).
- **Rules:** reminders for expiries (licence, training, card, default 30 days); a disabled card or an expired licence flags the crew on the route they are planned on.
- **Privacy:** personal data (phone, licence): kept in `MASTER_DATA/crew.json` of the company folder only (never in the repository); visible to Manager and above.
- **First version:** *Crew* tab with the table, the profile window and the expiry reminders.

### 2.3 Agency time sheet
- **Who:** the receptionist. **Per person per day:** clock-in, clock-out, break (if done), **job** (each job has its own hourly rate), **food allowance** (a value paid for each break, **optional, not regular** → a tick).
- **Report:** week summary of **hours and values** per person, per agency and for the department (Excel + print), ready to send to the agency.
- **Rules:** rates are a list (job → €/h) kept by Master; hours = out − in − unpaid break; a week closes when the report is sent (then it is read-only).
- **Reminder:** a day with a clock-in and no clock-out is flagged next morning.
- **First version:** a *Time sheets* tab with the day entry, the rate list and the weekly report.

### 2.4 Warnings, alerts, reminders
- A *Reminders* box on Home, built from rules: a process of the day not ticked after its time (e.g. *Uplift update* by 12:00), expiries (2.1, 2.2), POD orders still CHECK after 2 days, a more recent plan in the repository (already shown by the red circle), unsaved changes at closing.
- **Rule format:** `{what, when, who}`; each user sees the reminders for their role; a reminder is cleared by doing the thing, or snoozed with a reason (kept in the historic).
- **QR Safety Walk:** flags the designated staff to do it (daily / weekly / monthly) → the same rule engine, with a per-person assignment list.

### 2.5 Home dashboards
- **Boxes:** POD (outstanding, CHECK, stuck), Uplifts (outstanding, planned, done), Vehicles (in workshop, walkarounds missing), Crew (expiring documents), Processes (days complete).
- **Charts:** orders / drops / kg per day of the week, uplifts planned vs complete, POD by status, deferrals and reallocations per week (department efficiency). Drawn in the page (no server).
- **Reports for meetings:** one-page weekly summary (print / PDF) for the director / board meetings.
- **Link to BI:** the Delivery Shortages and SOP tabs are already there.

### 2.6 Conflicts between planners (spec 13.19, to decide)
**Decided (spec 13.20):** Save shows the other person's changes first, then joins both; only an order changed by both is asked (option 2, with a look before it). Built in v0.13.20. The *Git ideas* (an ID, a hash and the ID of the base in every file, and a compare of base, mine and newest) are for **v0.13.21**.

**Found (v0.13.19):** the two plans sent in were saved 29 s apart from the same plan; each moved the same two orders to a different bay. The conflict rules would have caught it, but Save only trusted the 5-minute check. Fixed: the repository is looked at again when 💾 is pressed and before writing.

Options for the rest, simplest first (no backend; most users have low tech skills, so as few extra steps as possible):
1. **Day owner (recommended):** opening a day to edit writes a small file `PLANS/LOCKS/<date>.json` (who, since when; renewed every minute while the HUB is open, gone after 15 min without renewal). Others see *“22.12 is being planned by X”* and the day is view-only for them unless they press **Take over** (X is told at their next save). Prevents most conflicts before they happen, with one rule people already follow (“agree who owns each day”).
2. **Save merges by itself:** when a newer plan exists, the changes that don't clash are merged without asking (the rules already exist), and only orders changed in both plans are asked, one plain question each (*“Order 123: Bay 02 (you) or Bay 03 (X)?”*). No more *needs review* files.
3. **Faster check while there are unsaved changes:** every minute instead of 5 (file dates only, cheap), so the red light shows sooner.
4. **Keep as is:** warning + *needs review* tag (today).

1 + 2 together would cover daily operations with no extra steps for the person who owns the day. The server version (one data set as the source of truth) removes the problem.

## 2b. "Next steps" list (v0.13.02)

| Item | Status | Notes |
|---|---|---|
| JDE orders: P&W by default, changeable | ✅ | |
| Products vs uplift confusion; change the identification when uploading; fit check | ✅ | Content rule: quantity + unit with no JDE status / amount = Products. The name (PROD / UPLIFT / POD) also counts. ❓ 8 |
| P&W / Check Sheet tag swaps on click (Planning and Change report) | ✅ | |
| Merge: same driver → choose the bay | ✅ | Window with the bays; the others move into the chosen one. |
| POD: wide, columns, grouped by customer, products with status, inline comments, colours | ✅ | One status / comment per customer line applies to all its orders (history written for each order). |
| Uplift Control grouped by customer | ✅ | One line per customer with the numbers in a column; *details* opens the full lines. Planned days is still one line per delivery. |
| Every upload option has a drop area | 🟡 | Added to POD, Uplift, Reports (before) and the Resources button. |
| Every screen has a main search box with an ✕ that clears its filters | 🟡 | Done for Customers, Planning, Change report, Uplift Control, POD, Printing. **Not** Home, Resources and Options: the Resources sheet is an editable grid where row positions matter, so hiding rows would break copy / paste (❓ 9). |
| Planning: one checkbox per bay; no Move / Defer on each customer line | ✅ | The map balloon still has its own Move / Defer. |
| **13.11:** Excel-like sort / filter headings (POD, Uplift Control) | ✅ | v0.13.11. Not on the other tables (Summary keeps its own sortable headings). |
| **13.11:** POD customer groups (Staff Cash, Sponsorship): own filter box, comment per order | ✅ | Groups and Ship To numbers are set in Options (company file), not in the code. |
| **13.11:** Products CS / EA / KEG per customer and per bay; KEG = Sls Cd5 LP | ✅ | v0.13.12: units per case from MASTER_DATA (inside the HUB only); KEG rule fixed. Not yet tried on the real Products report. |
| **13.11:** EMO and Deferred in balloons; merge suggestion on the bay lines; no warning sections; 3 looks of the day buttons; JDE window | ✅ | v0.13.11. |

## 3. Questions

1. **JDE orders — customer:** the Products report may not carry the Ship To / name. Since v0.13.11 they can't be changed in the window (spec 13.11): an order with no Ship To can't be added. Before, the user typed them in the window (and the customer must be in the master to show on the map). Does the real Products report have *Shipment Number* and *Ship To* columns? The shipment test is built on a column called `SHIPMENT NUMBER`.
2. **JDE orders — weight:** added with weight 0 (the Products report has none). OK, or should a default be asked?
3. **Merge** on the Routes & Orders line puts split lines of one customer back together. The review mentions a pop-up to *select the details of one bay or insert new ones* — I read it as merging **bays** (two bays → one). Today the same-driver warning moves the drops of the second bay to the first. Is that the intended *Merge*?
4. **POD report:** I do not have a real POD report. The import expects `Order Number` and takes `Ship To`, `Customer Name`, `Status` / `Next Status`, `Extended Amount` / `Order Value`, and a date if they exist. Please send the real column names.
5. **Manifest:** please upload `Manifest_v2.xlsm`: I want to check its macros and formulas so the new manifest follows the same rules (the *Type* WIN / SPR is guessed from the product text if the Products report has no *Type* column).
6. **EMO:** it uses the customer's delivery days of the master file. A customer with no days in the master is never EMO.
7. **Processes:** the list of 14 daily and 5 route processes is taken from the review text; the *QR Safety Walk* as a daily item only for now.
8. **Identification:** the real Products and Uplift reports: which column names do they have in common? The rule now is: *quantity + unit and no Next Status / Extended Amount = Products*.
9. **Search boxes:** Home, Resources and Options have no search box yet. For Resources I propose to **highlight** the matching cells instead of hiding rows. "…as selecting tab to open screen" was not clear to me: should the filters be cleared every time a tab is opened?
10. **POD / Uplift grouped lines:** a status or comment set on a customer line goes to all its orders. If you need a different status per order, open the (i) history… or tell me and I add a per-order status in the product toggle.
10. **Products conversion (13.11):** ✅ answered — the units-per-case sheet is master data (`MASTER_DATA/UNITS_PER_CASE.xlsx`), used inside the HUB only; printing keeps the original amounts (v0.13.12).
