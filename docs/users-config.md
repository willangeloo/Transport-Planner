# Company file (`<Company name>.json`, was `users.json`)

The Route Planner has no names built in. The list of people, their roles and their folder come from the **company file** in `MASTER_DATA`, named after the company (for example `MASTER_DATA/Demo Transport Ltd.json`). The app reads it fresh every time it opens.

**v0.13.10:**
- An old `users.json` is still read. The first time a Master saves, it is renamed to the company name.
- The file also keeps the dashboards (`dashboards`) and the bay colours (`bayColours`) set in **Options**. A dashboard is `{id, title, url}` (embed link) or `{id, title, type:"file", path}` (an HTML file name only, looked for in the company folder, MASTER_DATA, SOP and DOCS; the page itself is never stored in the file).
- Since v0.13.14 it also keeps the **colour of each user group** (`roleColours`: `{"DEV": "#rrggbb", "MASTER": …}`), picked on the honeycomb in **Options › Customize** by a Master or Dev. A group with no colour uses its default (Dev purple, Master red, Manager orange, User blue, Viewer grey).
- Since v0.13.15 it can keep the **file chosen for each master type** (`masterFiles`: `{"cust": "…xlsx", "fixed": "…xlsx", "upc": "…xlsx"}`), set in **Options › Files uploaded › Master files › Change file…** by a Master or Dev. That file of `MASTER_DATA` is read as that type whatever its name, and no other file is; without it the type is found by name as before.
- Since v0.13.11 it also keeps the **POD customer groups** (`podGroups`: a list of `{"name": "…", "ships": ["Ship To", …]}`), set by a Master in **Options › POD customer groups**.
- Since v0.13.12 **MASTER_DATA** can also hold the **units per case** of the products (`UNITS_PER_CASE.xlsx`: *Item · Description · Units per case*). It is read automatically, like the customer master and the fixed routes. It is company data: never commit it.
- Since v0.13.19.1 it can keep the **first week of a year** (`weekOne`: `{"2027": "2026-12-28"}` = the Monday week 1 of 2027 starts on), set in **Options › Week numbers** by a Master or Dev. Only two dates are accepted for a year: the Monday of the week with 1 January, or the Monday after it; anything else is ignored. A year that is not listed uses the ISO week 1 (the week with 4 January). A version before v0.13.19.1 drops this key when it saves the file.
- Changing the name of the company folder: change every user's `path` first ([user guide, section 30](user-guide.md#30-v01320-years-own-files-save-window-undo)).
- If the folder has no company file, the start window says **Company not found**, with three choices: **Change Repo**, **Check Again** or **Create new Company**. Creating a company makes the folders (`MASTER_DATA`, `REPORTS`, `PLANS`, `CHECK_SHEETS/JDE`, `CHECK_SHEETS/UPLIFTS`) and a company file with you as the first Master. Master data can be added later.

The real file lives only on the shared drive. It's git-ignored and must **never** be committed to this public repository.

Nobody can use the planner without choosing a name from this file and passing the computer, path and files checks; see the [user guide](user-guide.md#1-start-company-folder-your-name-computer--path--files-check).

## Format

```json
{
  "company": "Demo Transport Ltd",
  "users": [
    { "name": "Alex",      "role": "MASTER",  "path": "C:\\Users\\alex\\OneDrive - Demo Transport\\Transport\\Route_planning" },
    { "name": "Sam",       "role": "MANAGER", "path": "C:\\Users\\sam\\OneDrive - Demo Transport\\Transport\\Route_planning" },
    { "name": "Jordan",    "role": "USER",    "path": "" },
    { "name": "Casey",     "role": "USER",    "path": "C:\\Users\\casey\\…\\Route_planning", "device": { "id": "3f9a1c0e7b2d4a65", "since": "2026-11-06T09:12:00Z" } },
    { "name": "Warehouse", "role": "VIEWER",  "path": "C:\\Users\\warehouse\\OneDrive - Demo Transport\\Transport\\Route_planning" }
  ]
}
```

| Field | Required | Meaning |
|---|---|---|
| `company` | no | The company name: shown top left next to the version, on the start windows and in Manage users (a Master can change it there). If left out, it is taken from the file's name (`users_Acme.json` → Acme) |
| `users[].name` | yes | Shown on the start window, in saved file names and in "saved by". Must be unique |
| `users[].role` | yes | `DEV`, `MASTER`, `MANAGER`, `USER` or `VIEWER`. At least one user must be `MASTER` (or `DEV`). `DEV` is above `MASTER` and alone can use the `TESTS` repository; a Master can assign it in the app |
| `users[].path` | for access | The `Route_planning` folder as it appears on that person's laptop. A user with no path can't get in until a Master or Manager sets it |
| `users[].color` | no | **Not used since v0.13.14** (colours are per group, see `roleColours`). An old value is ignored and dropped on the next save. |
| `users[].device` | written by the app | The laptop registered to that person (a random id plus the date). Added the first time they get in on their laptop. Remove it with **Unregister** in Manage users |
| `deliveryShortagesUrl` | no | The Power BI report shown in the **Delivery Shortages** tab (a `https://app.powerbi.com/…` link). A Master sets it in the app (**Options › Users**); only powerbi.com is accepted |
| `shareComputers` | no | `true` lets anyone use any computer. It's **for demos only** (one presenter switching users). Leave it out in the company file |

In JSON every `\` in a Windows path is written twice (`\\`). The demo file is [`demo/Route_planning/MASTER_DATA/users.json`](../demo/Route_planning/MASTER_DATA/users.json).

**Several users files:** if `MASTER_DATA` holds more than one (`users*.json`), the start window lists them so you can choose, in the same way as opening a plan. The choice is remembered on that computer.

## Roles

| Role | Can do |
|---|---|
| **DEV** | Everything a Master can do, plus the **TESTS** repository (`TESTS/` in the company folder): save and upload there. A Master assigns users to this group; only a Dev user can change a Dev user |
| **MASTER** | Everything: add and remove users, change any role, set **anyone's** folder, unregister anyone's laptop, Customize, undo, reset |
| **MANAGER** | Everything except user control and bay colours. Can set **their own** folder |
| **USER** | Create and edit (load days, move, defer, split, insert, routes, days, customers, dockets, save), but not remove anything. Can set **their own** folder |
| **VIEWER** | View only, like a snapshot: open plans, look at the maps and the report, print and export. Can set **their own** folder |

## The checks

When someone picks their name, the app checks, in this order:

1. **Computer:** each laptop belongs to one person, and staff can't use another person's laptop.
   - **First time:** the laptop is registered to them in the company file.
   - **Afterwards:** only the owner is listed on that laptop. Their name fails on any other laptop until a Master (or a Manager, for Users and Viewers) clicks **Unregister**.
2. **Path:**
   - the user has a `path` (only a Master or Manager can set a missing one);
   - the linked folder is that folder (the folder names match, e.g. `Route_planning`);
   - the company folder is available.
3. **Files:**
   - `MASTER_DATA` and `REPORTS` are there (a missing `PLANS` is only a warning, because it's created on the first save);
   - the customer master and fixed routes are there (a warning if not).

**✅ Ready** → **Continue** opens the planner. **⛔ Check failed** → the planner stays locked. A wrong linked folder can be fixed there and then (**Continue — choose the folder**). Someone else's laptop, or no path, can only be fixed by a Master or Manager.

> A browser can't read a folder's full path or the Windows user, so the typed `path` alone can't tell two laptops apart. The laptop registration is what ties a laptop to a person. A different browser on the same laptop counts as a different computer, and so does clearing the browser's site data. If that happens, a Master unregisters the laptop and the owner registers it again.

## Changing users and folders

Only from **inside the planner**, after passing the checks on your own laptop:

- **Your own folder (everyone):** 👤 → **My folder…** → paste the path or **Browse…** → **Save**.
- **Other users (Master only):** **Options › Users** → **Manage users…** → edit roles and folders, or **Unregister** a laptop (a Master can also add or remove users) → **Save to MASTER_DATA**.

Changes are written straight into the company file in `MASTER_DATA`, so everyone gets them the next time they open the app.

**↺ Reset** (Master or Manager) clears the planner but keeps the folder link, the users file and the laptop's registration. The app goes back to **Who is planning?**. To read an updated users file, use **🔄 Reload users file** on that window.

## Important

Roles are **guardrails for the prototype**. A file-only app can't stop someone who edits the file. Real permissions need a server; see [backend-blueprint.md](backend-blueprint.md).
