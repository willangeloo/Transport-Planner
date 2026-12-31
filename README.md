# Transport Planner

**Transport HUB** (the file is still `Route Planner.html`) is a single-file HTML app for the transport department. It has no backend, and everything runs in the browser. Planners use it to:

- load each day's planning and RESOURCES Excel files;
- see drops on a map by bay;
- move, defer, insert or split orders, add routes, and edit or add customers;
- produce a change report used to update other systems;
- share plans as `.json` files or view-only `.html` snapshots;
- tag every order's docket (P&W / Check Sheet);
- keep each day's routes, crews and trucks in an Excel-like **Resources** sheet;
- organise the JDE check-sheet PDF by route, in the order of the day's plan (**Printing**);
- plan the **uplifts** (pick-ups of empty kegs or damaged stock) from the outstanding report: with the customer's delivery or by hand, on the map as triangles, confirmed and followed in **Planning › Uplift Control** and printed apart;
- see the week at a glance on the **Home** page (one balloon per day with its totals);
- follow the **POD outstanding** list, print the **Manifest** of each bay and tick the **daily processes** (v0.13.0);
- give each person a role (Dev, Master, Manager, User, Viewer) from a users file.

Open `Route Planner.html` in Chrome or Edge.

| Read this | For |
|---|---|
| [docs/user-guide.md](docs/user-guide.md) | How to do each task, with screenshots |
| [demo/README.md](demo/README.md) | The demo month (September 2026, 1,500 customers): made-up data to try or present the app |
| [docs/users-config.md](docs/users-config.md) | The users file (`users.json`) and roles |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | What changed in each version |
| [docs/backend-blueprint.md](docs/backend-blueprint.md) | How to build the production version with a backend |
| [docs/presentation.html](docs/presentation.html) | Slides for the managers' team: what is built (v0.12.6) and where the app can go next |

## No data in this repository

The app reads everything at runtime from files the planner chooses. The only spreadsheets in the repository are the invented [demo month](demo/README.md).

| File | How it gets into the app |
|---|---|
| Company file, `MASTER_DATA/<Company name>.json` (was `users.json`: people, roles, folders, dashboards, bay colours) | Read from `MASTER_DATA` on the start window. Nobody can use the planner without picking a name from it and passing the folder check. See [users-config.md](docs/users-config.md) |
| `MASTER_DEL_DETAILS.xlsx` (customer master) | Read from `MASTER_DATA` when the shared folder is linked (or **Load day** → drop the file). It's kept in the browser and copied into saved plans and snapshots |
| `FIXED_ROUTES_DIPSDATA.xls` | Same as the customer master |
| Planning + RESOURCES (`DIPS_Plan_<wd>.xlsx`, `RES_<wd>.xlsx`) | **Load day**, or **Resources → Upload sheet** for RESOURCES |
| Uplifts outstanding: the JDE CU report (`CU_Rep` layout; name with *UPLIFT* or *CU_Rep*, e.g. `UPLIFTS_<wd>_AM.xlsx`) and Products (`PROD_<wd>.xlsx`) | **Load day** / **📁 Reports**. The uplifts report is exported at least twice a day: the newest one says what is outstanding (it replaces the two scripts of the Uplift control workbook). Products give the CS / EA / KEG totals on the Home page |
| Uplift docket PDF (JDE *DELIVERY DOCKET … \*\*\*UPLIFT\*\*\**) | `CHECK_SHEETS/UPLIFTS/<year>/week_XX`, imported in **Printing → Uplift**, matched with the uplifts report by Order No. Read in the browser only |
| Check-sheet PDF (JDE Offloading Sheet / Delivery Docket) | `CHECK_SHEETS/JDE/<year>/week_XX`, imported from **Printing → Import PDF**. The day is read from the first 3 pages of the PDF, not from its name. Read in the browser only, never saved with the plan. Organised PDFs are saved in `CHECK_SHEETS/Organised` as `date_time_user.pdf`. PDFs are git-ignored (except the demo week's fake ones) |

## Shared folder

Each user links the shared **Route_planning** folder once (👤 button). After that, the app reads its subfolders:

- **Load day** lists the files by section (DIPS Plan, Resources, Products, Uplifts, POD, Customer master, Fixed routes), with one chip per `week_XX` folder. It opens on the week with the newest files.
- **Dates:** a report named only with its weekday (`RES_Tue.xlsx`) gets its date from the week folder plus the weekday. For example, `REPORTS/week_45/RES_Tue.xlsx` is 03.11 - Tue. Planning files still take the date from the *Date Promised Shipment* column.
- **Old names:** `Tue - 03.11.xlsx`, `Tue - 03.11 RESOURCES.xlsx` and `… - PRODUCTS.xlsx` are recognised too, and folder names are matched without case (`REPORT` / `REPORTS`, `Week_45` / `week_45`).
- **Upload Checking (v0.13.10):** files dropped or chosen from your computer are listed with their type and date (both can be changed). Only when you confirm is each one saved in `REPORTS/week_XX` (PDFs in `CHECK_SHEETS/JDE` or `CHECK_SHEETS/UPLIFTS`) as `MM.DD - weekday - type - user - time`, with the type you confirmed, and imported.
- **Skipped:** `_ARCHIVE`, `_RESTORED` and `PROMPTS` are ignored. POD is listed but can't be imported yet.
- **MASTER_DATA:** the customer master and fixed routes are read automatically, and read again only when those files change.
- **💾 Save** saves into `PLANS/<year>/week_XX` (the week of the last day open in the planning; the first week of the year is set in Options › Week numbers) as `yyyy-mm-dd_HH.MM.json`, for example `2026-11-06_16.05.json`. The user, the app version and the tags are written inside the file. **Save as / share** lets you choose the place, or make a snapshot.
- **Open plan** lists `PLANS/<year>/week_XX` (and old week folders without a year) the same way.

## Folder layout

The repo mirrors the shared "Planning app" folder. Data folders exist only on your PC / Drive and are git-ignored:

| Path | In git | Contents |
|---|---|---|
| `Route Planner.html` | yes | The app (current version) |
| `docs/` | yes | User guide, changelog, users file, backend blueprint |
| `demo/` | yes | The demo month (made-up data, safe to share) |
| `tests/` | yes | Browser tests and the demo generator |
| `MASTER_DATA/` | no | Customer master, fixed routes, manifest, the company file `<Company name>.json` |
| `REPORTS/<year>/week_XX/` | no | Daily reports |
| `PLANS/<year>/week_XX/` | no | Saved plans and snapshots |
| `POD/`, `UPLIFTS/`, `CUSTOMERS/` | no | POD, uplifts and customer edits (v0.13.20), one dated file per save |
| `_ARCHIVE/` | no | Old app versions and samples |

## Contributing

Branch names, the PR flow and versioning are described in [CONTRIBUTING.md](CONTRIBUTING.md).

## Versions

There is one file name, `Route Planner.html`. The current version is **v0.13.20.1** (BETA). What changed in each version is in [docs/CHANGELOG.md](docs/CHANGELOG.md). The version shown in the app header comes from `APP_VERSION` in the file. Releases are tagged on `main` after merging (see [CONTRIBUTING.md](CONTRIBUTING.md)).

## Customer master columns

Column names are matched loosely. The first sheet that has a Ship To column plus Latitude or Eircode is used:

| Field | Accepted headers |
|---|---|
| Ship To | Ship To, Ship To Number, Account, Customer Number… |
| Name | Ship To Name, Customer Name, Name… |
| Address | Address, or Address Line 1–4 / Town / County joined |
| Eircode | Eircode, Postcode, Postal Code |
| Coordinates | Latitude / Longitude (or Lat / Lng) |
| Bay | Bay, BAYS, Delivery Bay, Trip Tag |
| Delivery days | Delivery Days (`Mon, Wed`, `MON/THU` or `.M.W...`), or one column per day (Monday … Friday, or Mon … Sat) |
| Time window | Time Window, or Open / Close (From / To) |
