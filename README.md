# Project Catalog

A single-pane **Software Engineering Portfolio & Project Catalog** built with **Angular 19, HTML5, Pure Raw CSS (White Claymorphism + Day/Night Mode), and TypeScript**—with **zero third-party UI or CSS libraries**.

`#everythingaddyourself`

---

## Why I Built This

I wanted a fast, single-page portfolio that showcases software engineering projects cleanly without heavy UI frameworks (no Tailwind, Bootstrap, PrimeNG, or Material). Every surface, claymorphic shadow, sun/moon Day–Night toggle, and animated transition is crafted in pure raw CSS and TypeScript, while keeping the data layer flexible enough to run from a local JSON/CSV file or a live Google Sheet.

---

## Features

- **White Claymorphism & Day/Night Mode:** Soft 3D clay surfaces with inner highlights and outer shadows in bright white Day Mode, plus a dark Night Mode toggled via the sun/moon button (persisted in `localStorage`).
- **Language Filter Tabs & Live Search:** Filter projects by programming language (`All`, `Python`, `TypeScript`, `JavaScript`, `C++`, etc.) or search across titles, descriptions, dates, and tags—powered by Angular Signals and the View Transitions API.
- **Full Project Overview Modal:** Clicking any project card opens a full detail view containing:
  - **Date Created** & **Progress (%)** with a visual progress bar
  - **Tech Stack** tags
  - **Icon-Annotated File Structure** (`📁`, `🐍`, `📘`, `📜`, `⚙️`, `🐳`, `📝`, etc.)
  - **GitHub Repository** & **Live Demo** links
- **Zero-Dependency Data Engine:** Parses both JSON (`public/projects.json`) and RFC-4180 CSV (`public/catalog.csv` or any public Google Sheet `/export?format=csv` URL) in pure TypeScript with automatic 15-second polling.

---

## Project Structure

```text
.
├── angular.json          # Angular CLI build & dev-server configuration
├── package.json          # Minimal Angular 19 dependencies (no 3rd-party UI libs)
├── tsconfig.json         # Strict TypeScript configuration
├── INSTRUCTIONS.md       # Detailed setup & Google Sheets integration guide
├── public/
│   ├── projects.json     # Default JSON catalog backend
│   └── catalog.csv       # Downloadable CSV template (opens in Excel / Sheets)
└── src/
    ├── index.html        # Root HTML shell
    ├── main.ts           # Standalone Angular bootstrap
    ├── styles.css        # Pure raw CSS (White Claymorphism + Day/Night themes)
    └── app/
        ├── app.ts        # Signals, CSV/JSON parser, theme & modal state
        └── app.html      # Portfolio grid, filters, and Project Overview modal
```

---

## How Anyone Can Use & Customize It

### 1. Run Locally
```bash
git clone https://github.com/nightwalker-dev/project-catalog.git
cd project-catalog
npm install
npm start
```
Open **http://localhost:4200** in your browser.

### 2. Add Your Own Projects
You have two options:
- **Local JSON (Default):** Edit `public/projects.json` with your own projects.
- **Live Google Sheet Backend:**
  1. Create a Google Sheet with Row 1 headers:
     `id, title, language, description, fullDetails, tags, fileStructure, image, github, live, dateCreated, progress`
  2. Set sharing to **Anyone with the link → Viewer**.
  3. Paste your Google Sheet URL into `GOOGLE_SHEET_URL` in `src/app/app.ts`.
  4. *(Optional)* Link a Google Form via **Tools → Create a new form** in Google Sheets to add projects via form submissions.

### 3. Build for Production
```bash
npm run build
```
The production static bundle is output to `dist/arham-project-catalog/browser/`.

---

`#everythingaddyourself`
