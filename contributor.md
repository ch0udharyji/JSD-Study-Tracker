# Contributors — JSD - Study Tracker

This document lists the contributors for **JSD - Study Tracker** and outlines how implementation responsibilities are divided across the codebase.

## Team Overview

| Name | ID | GitHub | Role | Primary Ownership |
| --- | --- | --- | --- | --- |
| **Shubham Choudhary** | `S26CSEU2333` | [@ch0udharyji](https://github.com/ch0udharyji) | JavaScript | Core state, `localStorage` persistence, Pomodoro timer engine, app bootstrap, timer/settings/theme UI wiring |
| **Divyanshu Kumar** | `S26CSEU2341` | [@geekydivyanshu](https://github.com/geekydivyanshu) | JavaScript | Subjects & tasks logic, statistics engine, SVG charts, task/subject/modal/stats UI rendering & interactions |
| **Janya Suri** | `S26CSEU2290` | [@janyasuri](https://github.com/janyasuri) | UI (HTML/CSS) | Semantic HTML structure, design tokens, light/dark themes, layout grids, component styling, responsive design |

---

## Task Division

### 1. Shubham Choudhary (`S26CSEU2333`) — JavaScript (Core Architecture, Persistence & Timer)

- **Persistence & Data Schema (`js/storage.js` — `App.Storage`)**
  - Implement `localStorage` persistence (`studyPlannerData`), default application state (`getDefaults`), and schema versioning/migration (`CURRENT_SCHEMA`, `migrate`).
  - Provide JSON backup export and import validation (`exportData`, `importData`) and define the fixed subject color `PALETTE`.
- **Reactive State Store (`js/store.js` — `App.Store`)**
  - Implement the centralized state store (`init`, `getState`, `setState`, `update`), subscriber notifications (`subscribe`, `notify`), and lightweight timer persistence (`saveTimerState`).
- **Pomodoro Timer Engine (`js/timer.js` — `App.Timer`)**
  - Build timestamp-based countdown logic (`start`, `pause`, `resume`, `reset`, `skip`, `complete`) across `focus`, `shortBreak`, and `longBreak` modes.
  - Enforce the 50% elapsed rule on skipped focus sessions, log completed sessions (`logSession`), increment linked task Pomodoro counts, and handle auto-start transitions (`getNextMode`).
  - Restore active or paused timers across full page reloads (`resumeIfNeeded`).
- **Application Bootstrap (`js/main.js`)**
  - Wire the startup sequence (`boot`) to initialize the store, bind the UI, subscribe to state updates, and resume any in-progress timer.
- **Timer, Settings, Theme & Notification UI (`js/ui.js` — shared)**
  - Implement timer ring SVG progress updates, live `document.title` countdown updates (`updateTimerDisplay`), and timer status/goal/streak display (`renderTimerInfo`).
  - Implement Web Audio API completion chimes (`playBeep`), browser `Notification` alerts, and Timer-view keyboard shortcuts (`Space`, `R`, `S` via `bindKeyboardShortcuts`).
  - Wire Settings controls (`bindSettingsEvents`, `saveSettings`), theme preference persistence/OS listener (`applyTheme`, `bindThemeEvents`), and JSON import/export UI triggers.

---

### 2. Divyanshu Kumar (`S26CSEU2341`) — JavaScript (Tasks, Subjects, Analytics & Charts)

- **Subjects & Tasks Logic (`js/tasks.js` — `App.Tasks`)**
  - Implement subject management (`addSubject`, `renameSubject`, `deleteSubject`, `getSubjects`, `getSubjectById`), unassigning tasks safely when a subject is deleted.
  - Implement task CRUD and completion toggling (`addTask`, `editTask`, `deleteTask`, `toggleTask`).
  - Support manual task ordering via drag-and-drop (`reorderTasks`) and keyboard-accessible up/down movement (`moveTask`).
  - Build multi-criteria filtering (`filterTasks`: subject, priority, status, due today, keyword search), sorting (due date / priority / custom order), and overdue detection (`isOverdue`).
- **Statistics Engine (`js/stats.js` — `App.Stats`)**
  - Implement pure calculation helpers for daily, weekly, and all-time focus minutes (`focusToday`, `focusThisWeek`, `focusAllTime`).
  - Compute the rolling 7-day series (`last7Days`), per-subject time breakdowns (`timePerSubject`), most productive weekday (`mostProductiveDay`), consecutive local-date streaks (`streak`), daily Pomodoro counts (`pomodorosToday`), and duration formatting (`formatMinutes`).
- **SVG Data Visualization (`js/charts.js` — `App.Charts`)**
  - Render the hand-drawn SVG 7-day focus minutes bar chart (`renderWeeklyChart`) with dynamic Y-axis scaling and empty-state handling.
  - Render the SVG donut chart and color-coded legend for time per subject (`renderSubjectChart`).
- **Navigation, Tasks, Subjects, Modals & Stats UI (`js/ui.js` — shared)**
  - Implement view navigation (`switchView`, `bindNavigation`) and render orchestration (`render`).
  - Build subject sidebar rendering, color palette picker (`renderColorPalette`, `renderSubjects`), and rename/delete confirmation flows (`startRenameSubject`, `confirmDeleteSubject`).
  - Build task card rendering (`createTaskElement`), filter/search toolbar event bindings (`bindTaskEvents`), HTML Drag and Drop handlers, reusable modal/confirm dialogs (`showTaskModal`, `showModal`, `showConfirm`), and Statistics view rendering (`renderStats`).

---

### 3. Janya Suri (`S26CSEU2290`) — UI (HTML / CSS)

- **Document Structure & Accessibility (`index.html`)**
  - Structure the single-page application shell (`#app`), header (`JSD - Study Tracker`), primary navigation bar, and four semantic view sections (`#view-tasks`, `#view-timer`, `#view-stats`, `#view-settings`).
  - Author form controls, ARIA labels/roles (`aria-label`, `role="dialog"`, `aria-modal="true"`), SVG timer ring markup, inline theme-flash prevention script (`studyPlannerTheme`), and modal overlay container (`#modal-overlay`, `#modal`).
- **Design System & Theming (`css/base.css`)**
  - Define CSS custom properties (`:root`) for surfaces, typography scale, brand accents, semantic status colors, shadows, border radii, and the 8-color subject palette.
  - Implement dark mode overrides (`[data-theme="dark"]`), base resets, custom scrollbars, `:focus-visible` focus rings, and `.sr-only` accessibility utilities.
- **Page Layout & Responsive Rules (`css/layout.css`)**
  - Style the header/navigation bar, two-column Tasks workspace (`.tasks-layout`, sticky `.subjects-panel`, `.tasks-panel`), centered Timer/Stats/Settings containers, and modal overlay positioning.
  - Implement responsive breakpoints (`@media (max-width: 768px)` and `@media (max-width: 480px)`) for mobile and tablet layouts.
- **UI Components & Visual States (`css/components.css`)**
  - Style interactive buttons (`.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-icon`), inputs/selects, custom toggle switches (`.toggle`), and the theme switcher (`.theme-switcher`, `.theme-btn`).
  - Style subject items, color swatches (`.color-swatch`), filter toolbar (`.tasks-toolbar`, `.today-toggle`), task cards (`.task-item`, priority/overdue/subject badges, checkboxes, drag-and-drop drop indicators), Pomodoro timer display/progress bar, stat cards, SVG chart legends, and dark-mode refinements.

---

## File Ownership Summary

| File | Contributor(s) | Area |
| --- | --- | --- |
| `index.html` | Janya Suri | HTML structure, views & footer link |
| `Team Members.html` | JSD Team | Contributor directory, GitHub avatar auto-fetch & ownership matrix |
| `css/base.css` | Janya Suri | Design tokens, reset & dark theme |
| `css/layout.css` | Janya Suri | Grid/flex layouts & responsiveness |
| `css/components.css` | Janya Suri | Component & interactive state styles |
| `js/storage.js` | Shubham Choudhary | `localStorage`, schema & export/import |
| `js/store.js` | Shubham Choudhary | Central state & pub/sub store |
| `js/timer.js` | Shubham Choudhary | Pomodoro timer & session logging |
| `js/main.js` | Shubham Choudhary | Application startup & wiring |
| `js/tasks.js` | Divyanshu Kumar | Subjects, tasks, filters & sorting |
| `js/stats.js` | Divyanshu Kumar | Focus statistics & streak calculation |
| `js/charts.js` | Divyanshu Kumar | SVG bar & donut charts |
| `js/ui.js` | Shubham Choudhary & Divyanshu Kumar | Shared UI rendering & DOM event handling |
