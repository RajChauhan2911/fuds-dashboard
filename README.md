# FUDS International – Field Service Analytics

A single-page analytics dashboard for a Field Service Management (FSM) system, built as an internship assignment.
Stack: React + Vite, Tailwind CSS, Recharts, Lucide React. No backend – all data comes from local JSON files.

## Run it

Requires Node.js 18 or newer.

```bash
npm install
npm run dev       # opens at http://localhost:5173
```

Other commands:

```bash
npm run build          # production build in /dist
npm run preview        # serve the production build
```

## Features

- KPI cards: total tickets, completed, pending / in-progress, overdue, average client rating
- Daily ticket volume bar chart and ticket status donut chart
- Technician performance table with column sorting and CSV export (exports the current sort order)
- Date filters (Today, This Week, This Month, Custom Range) that update every card, chart and table
- Bonus: service type chart, zone-wise chart, top 3 technician leaderboard, auto-generated insight, responsive layout

## Project structure

```
src/
  data/         fuds_dataset.json   (dummy dataset: technicians + tickets with client ratings)
  utils/        calculations.js   (all KPI / chart / table calculations and CSV export)
  components/   Sidebar, KpiCard, DateFilter, Charts, TechnicianTable, Leaderboard, Card
  App.jsx       page layout and filter state
```

## Dataset

`src/data/fuds_dataset.json` is the only data source. The dashboard reads it directly. It is kept small on purpose.

- 10 technicians (name, skills, zone, joining date)
- 50 service tickets from 4 Dec to 23 Dec 2026 (booking ID, service type, client and location, assigned technician,
  status, created / due / completed dates)
- A client rating (1-5) and feedback category for each of the 36 completed tickets, stored inside the ticket as `clientRating`
  (4-5 Good, 3 Average, 1-2 Poor)

The services match what FUDS International offers on its website: CCTV installation and shifting, DVR / NVR installation,
access control, attendance machines, video door phones, intercom / EPABX, WiFi and networking, and projector / AV installation.

**Zones follow the Mumbai Central line:** CSMT–Byculla, Parel–Dadar, Sion–Kurla, Ghatkopar–Kanjurmarg, Bhandup–Mulund and
Thane–Kalyan. Technician and client names are all Hindu names. The data was typed in by hand, so it has small
irregularities: a few late jobs, some jobs covered by a technician from the next zone, and gaps in the booking numbers.

## How numbers are calculated

- "Today" is the latest date in the dataset (23 Dec 2026), so the dashboard still shows data when opened later.
- This Week is the last 7 days including today. This Month is the 1st of the month up to today.
- Filters apply to the ticket created date.
- Pending / In-Progress = New + Assigned + In Progress. Overdue tickets are not completed and past their due date.
- On-time rate = completed tickets finished on or before the due date / all completed tickets × 100; technicians with no completed tickets have no rate.
- The trend chart follows the selected date range (up to 31 days); the default This Week range shows the last 7 days.
- The leaderboard ranks technicians with completed tickets by a combined score: 40% normalized completed tasks, 30% on-time rate, and 30% normalized client rating. Completed tasks are normalized against the highest technician total in the selected period; ratings are normalized against the 5-point scale.

## Assumptions and notes

- All data is dummy data created for this assignment. Names, locations and ratings are fictional.
- Zones are stretches of the Mumbai Central railway line, grouped by nearby stations (for example Sion–Kurla covers Sion, Kurla and Vidyavihar).
- Every ticket has a due date based on its service type (2 to 4 days). A ticket is Overdue when it is not completed and past that date. The due date is an extra field added to the dataset to make this possible.
- New tickets have no technician assigned yet, so they do not count towards any technician's totals.
- Ratings exist only for completed tickets. Feedback category is derived from the rating (4-5 Good, 3 Average, 1-2 Poor).
- Technicians with no completed tickets in the selected period show "–" for on-time rate and rating, and are sorted to the bottom.
- No backend, authentication or external APIs are used. The CSV export runs fully in the browser.
