# Project Catalog — Usage & Google Sheets Setup Guide

A single-pane software engineering portfolio built with **HTML, raw CSS, TypeScript, and JSON/CSV** (no third-party UI or CSS libraries).

---

## 1. Running the App Locally

Open a terminal inside the project folder and run:

```bash
npm install
npm start
```

Then open **http://localhost:4200** in your browser.

---

## 2. Features in the UI

- **Day / Night Mode (Sun Toggle):** Click the small sun/moon button in the top-right corner to switch between Day Mode and Night Mode. Your preference is saved in `localStorage`.
- **Language Filter Tabs:** Click `All`, `Python`, `TypeScript`, `JavaScript`, `C++` (or any language present in your sheet) to filter projects smoothly.
- **Search Bar:** Type keywords to filter across project titles, descriptions, languages, and tags.
- **Download Excel Sheet:** Click **Download Excel Sheet** in the top-right to download `catalog.csv`, which opens directly in Microsoft Excel or Google Sheets. Visitors can only download the sheet—they cannot modify or override your backend source.

---

## 3. Google Sheet Column Structure

Your Google Sheet must have these exact column headers in **Row 1**:

| Column | Required | Example |
| :--- | :--- | :--- |
| `id` | Yes | `vision-board` |
| `title` | Yes | `Vision Board Engine` |
| `language` | Yes | `Python` |
| `description` | Yes | `Real-time camera object tracking pipeline built with OpenCV.` |
| `tags` | No | `Computer vision, AI, OpenCV` (comma-separated) |
| `image` | No | `https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=800&h=500&fit=crop` |
| `github` | No | `https://github.com/your-username/your-repo` |
| `live` | No | `https://your-live-demo.com` (leave blank if not deployed yet) |
| `dateCreated` | No | `2026-08-15` (used in Project Detail view) |
| `progress` | No | `100` or `85%` (shows progress bar in Project Detail view) |

---

## 3B. Attaching a Form to Your Google Sheet for Data Entry

You have **two ways** to enter new projects into your Google Sheet using a form:

### Option A: Official Google Form (No Code)
1. Open your Google Sheet → click **Tools → Create a new form** (or **Insert → Form**).
2. Add fields matching your columns (`id`, `title`, `language`, `description`, `fullDetails`, `tags`, `fileStructure`, `image`, `github`, `live`, `dateCreated`, `progress`).
3. Every form submission automatically adds a new row to your Google Sheet, and the website syncs it within 15 seconds.

### Option B: Direct Submit from the In-App "+ Add Project" Form (Apps Script)
1. In your Google Sheet, go to **Extensions → Apps Script** and paste:
   ```javascript
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
     const data = JSON.parse(e.postData.contents);
     sheet.appendRow([
       data.id, data.title, data.language, data.description,
       (data.tags || []).join(', '), data.image, data.github,
       data.live, data.dateCreated, data.progress + '%'
     ]);
     return ContentService.createTextOutput(JSON.stringify({ ok: true }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
2. Click **Deploy → New deployment → Web app** (Execute as: **Me**, Who has access: **Anyone**), copy the Web App URL, and paste it into `APPS_SCRIPT_URL` in `src/app/app.ts`.
3. Until you add `APPS_SCRIPT_URL`, clicking **Add & Copy Sheet Row** in the app's **+ Add Project** modal previews the project immediately and copies a tab-separated row to your clipboard so you can paste (`Cmd+V`) straight into Google Sheets.

---

## 4. Prompt to Generate Your Google Sheet

Copy and paste this prompt into Google Sheets Gemini (or ChatGPT/Claude) to generate your sheet rows with web image links:

```text
Create a CSV / Google Sheet table for a software engineer's project portfolio catalog with these exact column headers in row 1:
id, title, language, description, tags, image, github, live

Rules:
1. Generate 6 to 8 realistic software engineering projects across 4 languages: Python, TypeScript, JavaScript, and C++.
2. "id" should be a short lowercase kebab-case slug (e.g., api-gateway).
3. "description" should be 1 concise sentence explaining what the project does.
4. "tags" should be 2 to 3 comma-separated skills or tools inside quotes (e.g., "TypeScript, API, Node").
5. "image" must be a valid public Unsplash image URL matching the project topic (format: https://images.unsplash.com/photo-<ID>?w=800&h=500&fit=crop).
6. "github" should be a GitHub repository URL, and "live" should be a demo URL or left blank for upcoming projects.
Output only the table so I can paste it directly into Google Sheets.
```

---

## 5. How to Provide Your Google Sheet Link

1. Open your Google Sheet.
2. Click **Share** (top-right) → under **General access**, change **Restricted** to **Anyone with the link** (role: **Viewer**).
3. Click **Copy link**.
4. Either:
   - Paste the link directly in chat and ask me to connect it for you, **or**
   - Open `src/app/app.ts` and paste your link into `GOOGLE_SHEET_URL` on line 14:
     ```ts
     const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit';
     ```
5. The app automatically converts your Google Sheet link to CSV and refreshes every 15 seconds whenever you update the sheet.
