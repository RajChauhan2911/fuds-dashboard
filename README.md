# FUDS International – Field Service Analytics

[ https://fuds-dashboard.onrender.com/ ]

A single-page analytics dashboard for **FUDS International**, a Mumbai-based electronic security and home automation company
([fudsinternational.com](https://fudsinternational.com)). It represents a Field Service Management (FSM) system and helps
management monitor service tickets, technician performance, client ratings and operational trends.

Built as an internship assignment with React, Vite, Tailwind CSS and Recharts. There is no backend: every number on the
dashboard is calculated in the browser from one local JSON file.

---

## Tech stack

| Purpose | Tool |
|---|---|
| UI framework | React 18 + Vite |
| Language | JavaScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Data | Local JSON file (`src/data/fuds_dataset.json`) |

---

## Setup and run

**Requirements:** Node.js 18 or newer and npm.

```bash
# 1. Get the code
git clone https://github.com/RajChauhan2911/fuds-dashboard.git
cd fuds-dashboard

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the address shown in the terminal (normally http://localhost:5173).

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app in development mode |
| `npm run build` | Creates a production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run validate-data` | Checks the dataset for errors (see *Data validation*) |

---

## Features

**Mandatory**
- **KPI cards:** total tickets, completed tickets, pending / in-progress tickets, overdue tickets, average client rating
- **Ticket trend:** bar chart of daily ticket volume with labelled dates
- **Ticket status breakdown:** donut chart of New, Assigned, In Progress, Completed and Overdue tickets
- **Technician performance table:** name and skills, tasks assigned, tasks completed, on-time completion rate, average rating, with sortable columns
- **CSV export:** downloads the technician performance table exactly as currently filtered and sorted

**Bonus**
- Date filters: Today, This Week, This Month and Custom Range, which update every card, chart and table together
- Tickets by service type chart and tickets by zone chart
- Top 3 technician leaderboard with a combined performance score
- One automatically generated insight, written from the filtered data
- Responsive layout for desktop and mobile
- Empty states when a date range has no tickets

---

## Project structure

```
fuds-dashboard/
├── src/
│   ├── data/
│   │   └── fuds_dataset.json     Dataset: technicians + tickets (with client ratings)
│   ├── utils/
│   │   └── calculations.js       All KPI, chart, table, leaderboard, insight and CSV logic
│   ├── components/
│   │   ├── Sidebar.jsx           Navy sidebar with section links
│   │   ├── DateFilter.jsx        Today / This Week / This Month / Custom Range
│   │   ├── KpiCard.jsx           Single KPI card
│   │   ├── Charts.jsx            Trend bar chart, status donut, horizontal bar charts
│   │   ├── TechnicianTable.jsx   Sortable table and CSV export button
│   │   ├── Leaderboard.jsx       Top 3 technicians
│   │   └── Card.jsx              Shared panel and empty state
│   ├── App.jsx                   Page layout and filter state
│   ├── main.jsx
│   └── index.css
├── scripts/
│   └── validateData.js           Dataset checker (npm run validate-data)
├── technicians.csv               CSV copy of the technician data
├── tickets.csv                   CSV copy of the ticket data (ratings included)
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js

```

Components only display data. All calculations are in `src/utils/calculations.js`, and no KPI or chart value is hardcoded
in a component.

---

## Dataset

`src/data/fuds_dataset.json` is the only data source the dashboard reads. `technicians.csv` and `tickets.csv` are the same data
in spreadsheet form, for reference.

| Item | Details |
|---|---|
| Technicians | 10 (name, skills, zone, joining date) |
| Tickets | 50, created between 4 Dec and 23 Dec 2026 |
| Client ratings | 36, one for every completed ticket (rating 1–5 and feedback category) |

**Ticket fields:** `bookingId`, `serviceType`, `clientLocation`, `zone`, `assignedTechnicianId`, `status`, `createdDate`,
`dueDate`, `completedDate`, `clientRating` (`rating` and `feedbackCategory`, only on completed tickets).

**Feedback category:** rating 4–5 is Good, 3 is Average, 1–2 is Poor.

**Services** follow what FUDS International offers on its website: CCTV camera installation and shifting, DVR / NVR
installation, access control, attendance machines, video door phones, intercom / EPABX, WiFi and networking setup, and
projector / AV installation.

**Zones** are stretches of the Mumbai Central railway line: CSMT–Byculla, Parel–Dadar, Sion–Kurla, Ghatkopar–Kanjurmarg,
Bhandup–Mulund and Thane–Kalyan.

The data is dummy data written by hand for this assignment. All names, clients and ratings are fictional.

---

## How the numbers are calculated

### Date filters
| Filter | Range |
|---|---|
| Today | The latest date in the dataset |
| This Week | The last 7 days, including today |
| This Month | The 1st of the month up to today |
| Custom Range | Any start and end date the user picks |

- Filters apply to the ticket **created date**.
- "Today" means the **latest date in the dataset** (23 Dec 2026), not the computer's clock, so the dashboard never opens empty when the data gets older.
- Every KPI card, chart, table, leaderboard and the insight use the same filtered tickets.
- An invalid custom range (empty, or start after end) shows a message and no data.

### KPI cards
| KPI | Calculation |
|---|---|
| Total tickets | Tickets created in the selected range |
| Completed | Status is Completed |
| Pending / In-Progress | New + Assigned + In Progress |
| Overdue | Status is Overdue (not completed and past the due date) |
| Average client rating | Mean rating of completed tickets, shown as `–` when there are none |

### Ticket trend
One bar per day of the selected range (up to 31 days). The default, This Week, shows exactly the last 7 days. Today would be
a single bar, so it shows the last 7 days instead and says so under the chart title.

### On-time completion rate
```
on-time rate = tickets completed on or before the due date / total completed tickets × 100
```
A technician with no completed tickets has no rate. It is shown as `–` in the table and `N/A` in the CSV, so there is never a
division by zero.

### Leaderboard score
Technicians with at least one completed ticket are ranked by a score out of 100:

```
score = 100 × ( 0.40 × normalized completed tasks
              + 0.30 × on-time rate
              + 0.30 × normalized average rating )
```

- Normalized completed tasks = technician's completed tickets ÷ the highest completed count among technicians in the selected period
- On-time rate is used as a fraction between 0 and 1
- Normalized rating = average rating ÷ 5

Example: 4 completed (the highest is 5), 75% on time and a 4.2 average rating gives
`100 × (0.4 × 0.8 + 0.3 × 0.75 + 0.3 × 0.84) = 79.7`.

Ties on score are broken by completed tickets, then by name. Technicians with equal scores share a rank.

### Insight
The insight is built from the filtered tickets and only states things that can be counted:
- the busiest zone and the most requested service, with ticket counts and percentages
- if two or more are tied for the top spot, it says they are tied instead of picking one
- how many tickets are overdue, and which zone has the most overdue tickets (ties reported)

It is not shown when the selected range has fewer than 5 tickets.

### CSV export
The **Export CSV** button downloads the technician performance table as it is currently shown: the same date filter, the
same sort order, and the same calculated values. Columns: Technician, Skills, Zone, Tasks Assigned, Tasks Completed,
On-time Rate (%), Avg Rating. The file name includes the date range, for example
`technician-performance_2026-12-17_to_2026-12-23.csv`. The file opens correctly in Excel, including the en dash in zone names.

---

## Data validation

```bash
npm run validate-data
```

Checks that the dataset:
- has at least 10 technicians and at least 50 tickets
- has unique technician IDs and booking IDs
- gives every completed ticket a whole-number rating from 1 to 5 and a matching feedback category
- has no rating or completed date on tickets that are not completed
- has dates in a sensible order (due and completed dates are not before the created date, nothing completes after the latest date)
- marks tickets Overdue only when the due date has passed, and keeps Assigned / In Progress tickets within their due date
- assigns every ticket except New ones to an existing technician
- reconciles totals: status counts add up to the ticket total, and technician totals add up to the assigned tickets

---

## Assumptions and notes

- **Due dates.** Each ticket has a due date based on its service type (2 or 3 days). This extra field is what makes "overdue" and "on-time" measurable.
- **Statuses.** Overdue is stored as a status in the data. A ticket is Overdue when it is not completed and its due date has passed.
- **New tickets** have no technician yet, so they are not counted in any technician's totals.
- **Ratings** exist only for completed tickets. Late completed tickets are still rated and still count as completed, just not as on time.
- **Filtering by created date.** A ticket created inside the range counts in that range, even if it was completed later.
- **Zones.** Each client location is a station area on the Central line, grouped into the six zones above. A few jobs are covered by a technician from a neighbouring zone, as happens in real operations.
- **Leaderboard scaling.** Completed tasks are scaled against the best technician in the selected range, so scores can change when the filter changes.
- **Colours.** Status colours are grey, light blue, blue, green and red. Blue is the main accent, as in the sidebar and buttons.
- **No extras.** No backend, database, login or external API is used. The CSV export and all charts run in the browser.

## Possible improvements

- Load tickets from an API instead of a local JSON file
- Add ticket-level details and search
- Add technician workload and zone coverage views
