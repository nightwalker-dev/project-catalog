<div align="center">

# Project Catalog

**A single-pane Software Engineering Portfolio & Project Catalog crafted with Angular 19, HTML5, Pure Raw CSS (White Claymorphism + Day/Night Mode), and TypeScript.**

[![Angular](https://img.shields.io/badge/Angular-19-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Raw CSS](https://img.shields.io/badge/Styling-Pure%20Raw%20CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)](src/styles.css)
[![Zero Deps](https://img.shields.io/badge/UI%20Libraries-Zero%203rd%20Party-10B981?style=for-the-badge)](#why-i-built-this)
[![Tag](https://img.shields.io/badge/%23everythingaddyourself-Live-2563EB?style=for-the-badge)](https://github.com/nightwalker-dev/project-catalog)

</div>

---

## Why I Built This

I built **Project Catalog** to be a fast, zero-bloat developer portfolio that looks tactile and alive without relying on Tailwind, Bootstrap, Material, or PrimeNG. Every claymorphic surface, Day/Night sun-to-moon transition, spring-animated modal, and icon-mapped file tree is written from scratch in **raw CSS + TypeScript**.

---

## Architecture & Data Flow

```mermaid
flowchart LR
  Data["JSON (projects.json) / CSV (catalog.csv) / Google Sheet"] -->|15s Auto-Sync| Parser["Pure TS CSV & JSON Parser"]
  Parser --> Signals["Angular Signals (projects, language, query)"]
  Signals --> Grid["Claymorphism Card Grid (View Transitions)"]
  Grid -->|Click Card| Modal["Full Project Overview Modal"]
  Modal --> Tree["Icon-Annotated File Tree + Progress Bar"]
```

---

## Highlights & Motion Design

| Feature | How It Works |
| :--- | :--- |
| **White Claymorphism UI** | Layered outer drop shadows (`--clay-out`) paired with inner top-left highlights (`--clay-in`) for soft, inflated 3D cards, pills, and buttons. |
| **Day / Night Sun Toggle** | Morphing sun-with-rays to crescent-moon button in the header (`localStorage`-persisted `data-theme="light" \| "dark"`). |
| **Smooth Motion & Transitions** | Staggered card entrances, spring-curve hover lift, image zoom + saturation boost, animated progress bars, modal pop-in, and `prefers-reduced-motion` support. |
| **Full Project Overview** | Clicking any project card opens its complete overview: **Date Created**, **Progress (%)**, **Tech Stack**, **Icon File Structure** (`📁`, `🐍`, `📘`, `📜`, `⚙️`, `🐳`, `📝`), and **GitHub / Live** links. |
| **Zero-Dependency Backend** | Works out of the box with `public/projects.json`, downloadable `public/catalog.csv`, or any public Google Sheet URL set in `GOOGLE_SHEET_URL`. |

---

## Project Structure

```text
.
├── angular.json          # Angular CLI build & dev-server configuration
├── package.json          # Minimal Angular 19 dependencies (zero 3rd-party UI libs)
├── tsconfig.json         # Strict TypeScript configuration
├── INSTRUCTIONS.md       # Google Sheets & Forms integration guide
├── public/
│   ├── projects.json     # Default JSON catalog backend
│   └── catalog.csv       # Downloadable CSV template (opens in Excel / Sheets)
└── src/
    ├── index.html        # Root HTML shell
    ├── main.ts           # Standalone Angular bootstrap
    ├── styles.css        # Pure raw CSS (White Claymorphism + animations + themes)
    └── app/
        ├── app.ts        # Signals, CSV/JSON parser, theme & modal state
        └── app.html      # Portfolio grid, filters, and Project Overview modal
```

---

## Quick Start

```bash
git clone https://github.com/nightwalker-dev/project-catalog.git
cd project-catalog
npm install
npm start
```

Open **http://localhost:4200** in your browser.

### Connect Your Own Google Sheet (Optional)
1. Create a Google Sheet with Row 1 headers:
   `id, title, language, description, fullDetails, tags, fileStructure, image, github, live, dateCreated, progress`
2. Set sharing to **Anyone with the link → Viewer**.
3. Paste your Google Sheet URL into `GOOGLE_SHEET_URL` in `src/app/app.ts`.
4. Build for production with `npm run build` (`dist/arham-project-catalog/browser/`).

---

<div align="center">

**Tags & Hashtags:**
`#everythingaddyourself` `#angular` `#typescript` `#rawcss` `#claymorphism` `#portfolio` `#projectcatalog` `#webdev` `#softwareengineering` `#opensource`

</div>
