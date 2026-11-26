<div align="center">

<a href="https://www.bennett.edu.in/">
  <img src="https://www.bennett.edu.in/wp-content/uploads/2025/01/NAAC-Logo-2025-webp-1.webp" alt="Bennett University Logo" height="64">
</a>

# JSD - Study Tracker

**A Client-Side Study Planning, Pomodoro Focus Timer, and Analytics Web Application**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![SVG](https://img.shields.io/badge/SVG-FFB13B?style=for-the-badge&logo=svg&logoColor=black)
![localStorage](https://img.shields.io/badge/Storage-localStorage-6C5CE7?style=for-the-badge)
![Web Audio API](https://img.shields.io/badge/Audio-Web_Audio_API-00B894?style=for-the-badge)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0984E3?style=for-the-badge)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[Project Report (.docx)](doc/JSD-Study-Tracker-Project-Report.docx) &bull; [Team Members Page](Team%20Members.html) &bull; [Contributor Matrix](contributor.md)

</div>

First-year university students frequently struggle to manage time across lectures, programming labs, assignments, and self-study—often leading to fragmented schedules, last-minute cramming, and burnout. **JSD - Study Tracker** (named after team initials **J**anya, **S**hubham, and **D**ivyanshu) unifies subject-organized task planning, a drift-free timestamp Pomodoro timer, and hand-drawn SVG study analytics inside a zero-dependency web application that runs directly in any modern browser—even over `file://`.

> Developed at **Bennett University** for **Web Development Course (`2026FSWD100`)**. Full academic documentation is available in [doc/JSD-Study-Tracker-Project-Report.docx](doc/JSD-Study-Tracker-Project-Report.docx), and contributor roles are detailed in [contributor.md](contributor.md) and [Team Members.html](Team%20Members.html).

---

## Screenshots & Visual Showcase

### Tasks & Subjects Workspace (Light & Dark Themes)

<table>
  <tr>
    <td align="center" width="50%">
      <img src="media/tasks-light.png" alt="Tasks Workspace in Light Theme" width="100%">
      <br><sub><b>Light Theme:</b> Sticky subjects sidebar, overdue red highlight, priority badges, Pomodoro counters, and persistent footer</sub>
    </td>
    <td align="center" width="50%">
      <img src="media/tasks-dark.png" alt="Tasks Workspace in Dark Theme" width="100%">
      <br><sub><b>Dark Theme:</b> True-charcoal surfaces (<code>[data-theme="dark"]</code>) synced across views and pages</sub>
    </td>
  </tr>
</table>

### Pomodoro Focus Timer & Hand-Drawn SVG Charts

<table>
  <tr>
    <td align="center" width="50%">
      <img src="media/pomodoro-timer.png" alt="Active Pomodoro Timer View" width="100%">
      <br><sub><b>Pomodoro Timer:</b> Timestamp-based SVG progress ring, linked task selector, daily goal bar, 5-day streak, and shortcuts</sub>
    </td>
    <td align="center" width="50%">
      <img src="media/statistics-charts.png" alt="Statistics View with SVG Bar and Donut Charts" width="100%">
      <br><sub><b>Statistics &amp; SVG Charts:</b> Summary cards, 7-day focus minutes bar chart, and subject-wise donut breakdown</sub>
    </td>
  </tr>
</table>

### Task Modal, Settings & Team Directory

<table>
  <tr>
    <td align="center" width="33%">
      <img src="media/task-modal.png" alt="Add Task Modal Dialog" width="100%">
      <br><sub><b>Task Modal:</b> Accessible <code>role="dialog"</code> modal for adding/editing prioritized tasks</sub>
    </td>
    <td align="center" width="33%">
      <img src="media/settings-dark.png" alt="Settings View in Dark Mode" width="100%">
      <br><sub><b>Settings &amp; Backup:</b> Timer durations, System/Light/Dark switcher, toggles, and JSON export/import</sub>
    </td>
    <td align="center" width="33%">
      <img src="media/team-members.png" alt="Team Members Directory Page" width="100%">
      <br><sub><b>Team Members Page:</b> Linked from the website footer with contributor cards and ownership matrix</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="media/mobile-responsive.png" alt="Mobile Responsive Layout at 375px width" width="280">
  <br><sub><b>Mobile Responsive Layout (375 &times; 812 px):</b> Single-column stacked layout via CSS Grid/Flex media queries with zero horizontal overflow</sub>
</p>

---

## Architecture & User Flow

<p align="center">
  <img src="media/user-flow.png" alt="JSD - Study Tracker User and Data Flow Diagram" width="92%">
  <br><sub><b>End-to-End User &amp; Data Flow:</b> Startup hydration, task planning, Pomodoro 50% skip logging rule, analytics, and localStorage persistence</sub>
</p>

<p align="center">
  <img src="media/site-map-architecture.png" alt="JSD - Study Tracker Site Map and Modular Architecture" width="92%">
  <br><sub><b>Site Map &amp; Modular Architecture:</b> Four SPA views in <code>index.html</code>, footer-linked <code>Team Members.html</code>, CSS layers, and <code>window.App</code> IIFE dependency chain</sub>
</p>

---

## How to Use

1. Double-click `index.html` to open the app in your browser (or open it over `file://`—no server, build step, or installation required).
2. Add subjects with custom colors, create tasks with priorities and due dates, and start focused Pomodoro sessions linked to your active tasks.
3. Click **Team Members** in the bottom website footer at any time to view [Team Members.html](Team%20Members.html) with contributor profiles and file ownership details.
4. All user data and theme preferences persist locally in your browser's `localStorage`.

---

## Features

### Subjects
- Add subjects with a color from the fixed 8-color palette (`PALETTE`).
- Rename subjects inline/via modal or delete subjects safely—deleting a subject unassigns its tasks (`subjectId = null`) without deleting task records.

### Tasks
- Create tasks with title, subject, priority (`high` / `medium` / `low`), due date, and estimated pomodoros.
- Edit, delete, complete, or uncomplete tasks (`escapeHTML` / `escapeAttr` sanitization applied).
- Filter by subject, priority, or status (`all` / `active` / `done`), search by keyword, and sort by due date or priority.
- **Today** toggle shows only tasks due on the current local date; overdue active tasks are marked with a red border and `OVERDUE` badge.
- Pomodoro progress is displayed per task (e.g., `3 / 4`).
- Drag and drop tasks to reorder (HTML Drag and Drop API) with up/down arrow buttons as a keyboard-accessible fallback.

### Pomodoro Timer
- Three modes: **Focus** (default `25` min), **Short Break** (`5` min), and **Long Break** (`15` min after every `4` focus sessions).
- All durations and auto-start behavior are editable in **Settings**.
- **Timestamp-based countdown:** stores `endTime = Date.now() + duration` and computes remaining time from `Date.now()` every `500 ms`, keeping it accurate across background tabs and surviving full page reloads (`resumeIfNeeded`).
- Live countdown updates the SVG progress ring (`r = 120`, circumference `753.98`) and `document.title`.
- Synthesizes a 3-tone completion chime (`880 Hz`, `880 Hz`, `1100 Hz`) via the **Web Audio API** and triggers browser `Notification` alerts when permitted.

### Session Logging Rule (50% Rule)
A focus session is recorded in history in two cases:
1. The focus session runs to completion (`00:00`).
2. The focus session is **skipped** after at least **50 percent** of its duration has elapsed (`elapsed >= total * 0.5`).

Skipping a focus session before the halfway mark discards it without logging. Break sessions are never logged.

### Keyboard Shortcuts (Timer View)
| Key | Action |
| --- | --- |
| `Space` | Start / Pause / Resume |
| `R` | Reset current timer |
| `S` | Skip to next mode |

Shortcuts are automatically disabled while focus is inside an `<input>`, `<select>`, or `<textarea>` element.

### Daily Goal & Streak
- Configurable daily Pomodoro goal in Settings (default: `8`).
- Live progress bar on the Timer view (`completed / goal`).
- Consecutive study-day streak computed using local `YYYY-MM-DD` date strings (never UTC) so late-night study sessions count on the user's local calendar day.

### Statistics & Hand-Drawn SVG Charts
- Summary cards for focus time **Today**, **This Week** (Sunday start), **All Time**, and **Most Productive Day**.
- **Weekly Bar Chart (`#chart-weekly`):** Hand-drawn SVG bars for the last 7 days with dynamic Y-axis scaling (`10`/`15`/`30`/`60`-min steps).
- **Time by Subject Donut Chart (`#chart-subjects`):** Hand-drawn SVG arc paths with total center readout, color-coded legend, and percentages.
- Friendly empty-state messages when no session data is recorded yet.

### Website Footer & Team Directory (`Team Members.html`)
- Persistent footer across `index.html` and `Team Members.html` with quick navigation between the Study Tracker app, Team Members page, and GitHub repository.
- Auto-fetches each contributor's GitHub profile photo (`https://github.com/<username>.png?size=200` with `api.github.com` fallback and offline initials fallback) alongside clickable GitHub profile badges and the codebase ownership matrix.

### Settings, Themes & Data Management
- Edit timer durations, toggle **Auto-start next session**, toggle **Sound enabled**, and set **Daily Goal**.
- Switch between **System**, **Light**, and **Dark** themes (`studyPlannerTheme` persisted in `localStorage` with an inline pre-paint guard).
- **Export Data (JSON)** downloads `study-planner-data.json`; **Import Data (JSON)** validates `subjects`, `tasks`, and `sessions` arrays before replacing state after confirmation.

---

## File Structure

```text
JSD-Study-Tracker/
├── index.html                           # SPA shell (Tasks, Timer, Statistics, Settings) + footer
├── Team Members.html                    # Dedicated Team Members & Codebase Ownership page
├── css/
│   ├── base.css                         # CSS reset, :root design tokens, [data-theme="dark"]
│   ├── layout.css                       # Flex app shell, sticky sidebar grid, footer, breakpoints
│   └── components.css                   # Buttons, toggles, task cards, SVG timer, charts, team cards
├── js/
│   ├── storage.js                       # App.Storage: localStorage read/write, schema v1, JSON I/O
│   ├── store.js                         # App.Store: centralized state, update(), subscribe/notify
│   ├── timer.js                         # App.Timer: timestamp timer logic (no DOM), 50% rule
│   ├── tasks.js                         # App.Tasks: subject/task CRUD, filters, search, sorting
│   ├── stats.js                         # App.Stats: pure focus-time & local-date streak calculations
│   ├── charts.js                        # App.Charts: hand-drawn SVG bar & donut charts
│   ├── ui.js                            # App.UI: DOM rendering, events, Web Audio beep, shortcuts
│   └── main.js                          # Application bootstrap & startup wiring
├── doc/
│   └── JSD-Study-Tracker-Project-Report.docx # Formatted Bennett University mini-project report
├── media/                               # Application screenshots & architecture/flow diagrams
├── contributor.md                       # Detailed team roles and module ownership
├── LICENSE                              # MIT License
└── README.md                            # Project documentation
```

---

## Verification & Test Summary

Verified end-to-end in **Headless Chromium (`152.0.7977.65`)** over Chrome DevTools Protocol directly against `index.html` and `Team Members.html` (`11 / 11` checks passed, `0` uncaught runtime exceptions):

| Test ID | Scope Verified | Observed Outcome | Status |
| --- | --- | --- | --- |
| `TC-01` | Initial load (`index.html`) | Title `"JSD - Study Tracker"`, 4 nav tabs, `#view-tasks` active | Pass |
| `TC-02` | Subject add, rename & delete safety | 4 subjects added; rename persisted; deleting subject unassigns tasks (`null`) | Pass |
| `TC-03` | Task CRUD, overdue & completion toggle | 5 tasks rendered; 1 `.overdue` red highlight; 1 `.done` strikethrough | Pass |
| `TC-04` | Search, Today toggle & priority filter | Search `"binary"` → `1`; Today → `2`; Priority `high` → `2` | Pass |
| `TC-05` | Pomodoro controls, 50% skip & 4th long break | `<50%` skip logs `0`; `>=50%` skip logs `1`; 4th completion → `longBreak` | Pass |
| `TC-06` | Full page reload timer persistence | Running timer resumed (`24:59`), daily goal `5 / 8`, streak `5` | Pass |
| `TC-07` | Statistics cards & hand-drawn SVG charts | Today `2h 5m`, Week `6h 40m`, All `7h 5m`, Best `Thursday`; SVG bars & donut slices rendered | Pass |
| `TC-08` | JSON Export/Import & Dark mode switch | `schemaVersion: 1`; invalid JSON rejected; valid accepted; `data-theme="dark"` | Pass |
| `TC-09` | Mobile responsive layout (`375 × 812 px`) | Single-column grid (`343px`); `scrollWidth === innerWidth` (`375px`) | Pass |
| `TC-10` | Runtime console/exception monitoring | `0` uncaught JavaScript errors across full E2E suite | Pass |
| `TC-11` | Footer link to `Team Members.html` & GitHub avatars | Navigates to `Team Members.html` (`3` cards, `3` live GitHub photos + offline initials fallback, `13` table rows, `0` mobile overflow) | Pass |

---

## Technical Notes

- **Zero External Dependencies:** No frameworks, no npm packages, no CDN links, and no build step.
- **`file://` Compatible:** Uses ordered `<script defer>` tags and IIFEs attached to the global `window.App` namespace instead of ES modules to avoid `file://` CORS restrictions.
- **Persistence:** Uses browser `localStorage` under `studyPlannerData` (with `schemaVersion: 1` for future migrations) and `studyPlannerTheme`.
- **Graphics & Audio:** Charts and timer progress ring are built with pure inline/DOM SVG; completion alerts are synthesized using the Web Audio API.

---

## Contributors

Developed at **Bennett University** (`Web Development Course — 2026FSWD100`). Full task division and file ownership are documented in [contributor.md](contributor.md) and [Team Members.html](Team%20Members.html):

| Name | Enrollment No. | GitHub | Role | Primary Ownership |
| --- | --- | --- | --- | --- |
| **Shubham Choudhary** | `S26CSEU2333` | [@ch0udharyji](https://github.com/ch0udharyji) | JavaScript | Core store, `localStorage` persistence, Pomodoro engine, bootstrap, timer/settings/theme UI |
| **Divyanshu Kumar** | `S26CSEU2341` | [@geekydivyanshu](https://github.com/geekydivyanshu) | JavaScript | Subjects & tasks logic, statistics engine, SVG charts, task/modal/stats UI |
| **Janya Suri** | `S26CSEU2290` | [@janyasuri](https://github.com/janyasuri) | UI (HTML/CSS) | Semantic HTML5 views, design tokens, light/dark themes, layout grids, component styling |

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
