import { ApplicationRef, Component, HostListener, OnDestroy, computed, inject, signal } from '@angular/core';

interface FileNode {
  path: string;
  icon: string;
  role: string;
  isDir: boolean;
}

interface Project {
  id: string;
  title: string;
  language: string;
  description: string;
  fullDetails: string;
  tags: string[];
  image: string;
  github: string;
  live: string;
  dateCreated: string;
  progress: number;
  fileStructure: FileNode[];
}

const FALLBACK_IMAGES: Record<string, string[]> = {
  Python: [
    'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=500&fit=crop'
  ],
  TypeScript: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=500&fit=crop'
  ],
  JavaScript: [
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&h=500&fit=crop'
  ],
  'C++': [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=500&fit=crop'
  ]
};
const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=500&fit=crop';

// Optional: paste a public Google Sheet URL here (Share -> Anyone with the link -> Viewer).
// Leave empty to load from public/projects.json by default.
const GOOGLE_SHEET_URL = '';

const FALLBACK_SOURCE = 'projects.json';
const THEME_STORAGE_KEY = 'catalog_theme';
const POLL_INTERVAL_MS = 15000;

@Component({ selector: 'app-root', templateUrl: './app.html' })
export class App implements OnDestroy {
  private appRef = inject(ApplicationRef);
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  readonly projects = signal<Project[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly errorMessage = signal('');
  readonly language = signal('All');
  readonly query = signal('');
  readonly darkMode = signal(this.readSavedTheme());

  readonly selectedProject = signal<Project | null>(null);

  readonly languages = computed(() => ['All', ...new Set(this.projects().map(p => p.language).filter(Boolean))]);

  readonly visible = computed(() => {
    const words = this.query().trim().toLowerCase();
    const language = this.language();
    return this.projects().filter(p =>
      (language === 'All' || p.language === language) &&
      [p.title, p.description, p.fullDetails, p.language, p.dateCreated, ...p.tags].join(' ').toLowerCase().includes(words));
  });

  constructor() {
    this.applyTheme(this.darkMode());
    this.load(true);
    this.pollTimer = setInterval(() => this.load(false), POLL_INTERVAL_MS);
  }

  ngOnDestroy() {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.selectedProject()) this.selectedProject.set(null);
  }

  toggleTheme() {
    const next = !this.darkMode();
    this.darkMode.set(next);
    this.applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
    } catch {}
  }

  setLanguage(language: string) {
    this.animate(() => this.language.set(language));
  }

  reset() {
    this.animate(() => {
      this.language.set('All');
      this.query.set('');
    });
  }

  openProject(project: Project) {
    this.selectedProject.set(project);
  }

  closeProject() {
    this.selectedProject.set(null);
  }

  progressLabel(progress: number): string {
    if (progress >= 100) return 'Completed';
    if (progress >= 60) return 'In Progress';
    if (progress > 0) return 'Early Stage';
    return 'Planned';
  }

  private toFileNode(rawPath: string): FileNode {
    const path = rawPath.trim();
    const isDir = path.endsWith('/');
    const lower = path.toLowerCase();
    if (isDir) return { path, icon: '📁', role: 'Directory', isDir: true };
    if (lower.endsWith('.py')) return { path, icon: '🐍', role: 'Python module', isDir: false };
    if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return { path, icon: '📘', role: 'TypeScript source', isDir: false };
    if (lower.endsWith('.js') || lower.endsWith('.jsx')) return { path, icon: '📜', role: 'JavaScript module', isDir: false };
    if (lower.endsWith('.cpp') || lower.endsWith('.cc') || lower.endsWith('.hpp') || lower.endsWith('.h') || lower.endsWith('.c')) {
      return { path, icon: '⚙️', role: 'C / C++ source', isDir: false };
    }
    if (lower.endsWith('.go')) return { path, icon: '🐹', role: 'Go source', isDir: false };
    if (lower.endsWith('.rs')) return { path, icon: '🦀', role: 'Rust source', isDir: false };
    if (lower.endsWith('.java') || lower.endsWith('.kt')) return { path, icon: '☕', role: 'JVM source', isDir: false };
    if (lower.endsWith('.cs')) return { path, icon: '🔷', role: 'C# source', isDir: false };
    if (lower.endsWith('.swift')) return { path, icon: '🦅', role: 'Swift source', isDir: false };
    if (lower.endsWith('.dart')) return { path, icon: '🎯', role: 'Dart / Flutter source', isDir: false };
    if (lower.endsWith('.rb')) return { path, icon: '💎', role: 'Ruby source', isDir: false };
    if (lower.endsWith('.php')) return { path, icon: '🐘', role: 'PHP source', isDir: false };
    if (lower.endsWith('.sql')) return { path, icon: '🗄️', role: 'SQL query / schema', isDir: false };
    if (lower.endsWith('.sh') || lower.endsWith('.ps1')) return { path, icon: '💻', role: 'Shell script', isDir: false };
    if (lower.endsWith('.sol')) return { path, icon: '⛓️', role: 'Smart contract', isDir: false };
    if (lower.endsWith('.html')) return { path, icon: '🌐', role: 'HTML template', isDir: false };
    if (lower.endsWith('.css') || lower.endsWith('.scss')) return { path, icon: '🎨', role: 'Stylesheet', isDir: false };
    if (lower.endsWith('.json') || lower.endsWith('.yaml') || lower.endsWith('.yml') || lower.endsWith('.toml')) {
      return { path, icon: '🧩', role: 'Configuration / data', isDir: false };
    }
    if (lower.includes('dockerfile')) return { path, icon: '🐳', role: 'Container definition', isDir: false };
    if (lower.includes('cmake')) return { path, icon: '🔧', role: 'CMake build config', isDir: false };
    if (lower.endsWith('.md')) return { path, icon: '📝', role: 'Documentation', isDir: false };
    if (lower.includes('test')) return { path, icon: '🧪', role: 'Test suite', isDir: false };
    return { path, icon: '📄', role: 'Project file', isDir: false };
  }

  private buildFileStructure(rawFiles: string, language: string, slug: string): FileNode[] {
    const customPaths = rawFiles
      .split(/[\n,;]+/)
      .map(s => s.trim())
      .filter(Boolean);
    if (customPaths.length > 0) {
      return customPaths.map(p => this.toFileNode(p));
    }

    const defaults: Record<string, string[]> = {
      Python: ['src/', 'src/main.py', 'src/pipeline.py', 'tests/test_core.py', 'Dockerfile', 'requirements.txt', 'README.md'],
      TypeScript: ['src/', 'src/index.ts', 'src/app.ts', 'src/styles.css', 'package.json', 'tsconfig.json', 'README.md'],
      JavaScript: ['src/', 'src/index.js', 'src/engine.js', 'public/index.html', 'src/styles.css', 'package.json', 'README.md'],
      'C++': ['src/', 'src/main.cpp', 'include/core.hpp', 'shaders/', 'CMakeLists.txt', 'tests/bench.cpp', 'README.md']
    };
    const template = defaults[language] ?? [`src/`, `src/${slug}.ts`, 'package.json', 'README.md'];
    return template.map(p => this.toFileNode(p));
  }

  private buildFullDetails(title: string, language: string, description: string, tags: string[]): string {
    const stackText = tags.length ? tags.join(', ') : language;
    return `${description} Engineered in ${language} with a modular architecture focused on ${stackText}, clean separation of concerns, and maintainable project layout.`;
  }

  private readSavedTheme(): boolean {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  }

  private applyTheme(isDark: boolean) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }

  private resolveFetchUrl(source: string): string {
    const trimmed = source.trim();
    const gsheetMatch = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (gsheetMatch && !trimmed.includes('/export') && !trimmed.includes('/pub')) {
      return `https://docs.google.com/spreadsheets/d/${gsheetMatch[1]}/export?format=csv`;
    }
    const separator = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${separator}_t=${Date.now()}`;
  }

  private parsePayload(text: string): Project[] {
    const trimmed = text.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : (parsed.projects ?? []);
      return list
        .map((item: Record<string, unknown>, index: number) => this.normalizeRow(item, index))
        .filter((item: Project | null): item is Project => item !== null);
    }
    return this.parseCsv(trimmed);
  }

  private parseCsv(csvText: string): Project[] {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentCell = '';
    let inQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
      const ch = csvText[i];
      const next = csvText[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentCell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentCell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentCell);
        currentCell = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += ch;
      }
    }
    if (currentCell.length > 0 || currentRow.length > 0) {
      currentRow.push(currentCell);
      rows.push(currentRow);
    }
    if (rows.length < 2) return [];

    const headers = rows[0].map(h => h.trim().toLowerCase());
    return rows.slice(1)
      .map((cells, index) => {
        const record: Record<string, string> = {};
        headers.forEach((header, idx) => {
          record[header] = (cells[idx] ?? '').trim();
        });
        return this.normalizeRow(record, index);
      })
      .filter((item): item is Project => item !== null);
  }

  private normalizeRow(row: Record<string, unknown>, index: number): Project | null {
    const get = (...keys: string[]) => {
      for (const key of keys) {
        const foundKey = Object.keys(row).find(k => k.trim().toLowerCase() === key);
        if (foundKey && String(row[foundKey] ?? '').trim()) {
          return row[foundKey];
        }
      }
      return '';
    };
    const title = String(get('title', 'project title') ?? '').trim();
    if (!title) return null;
    const rawTags = get('tags', 'tech stack tags');
    const tags = (Array.isArray(rawTags)
      ? rawTags.map(t => String(t))
      : String(rawTags ?? '').split(','))
      .map(t => t.replace(/^["'\s]+|["'\s]+$/g, ''))
      .filter(Boolean);

    const language = String(get('language', 'primary language') || 'Other').trim();
    const cleanUrl = (val: unknown) => {
      const s = String(val ?? '').trim();
      return /^https?:\/\//i.test(s) ? s : '';
    };
    const pool = FALLBACK_IMAGES[language];
    const fallbackImage = pool ? pool[index % pool.length] : DEFAULT_FALLBACK_IMAGE;

    const rawDate = String(get('datecreated', 'date_created', 'date created', 'created', 'date') ?? '').trim();
    const dateCreated = rawDate || `2026-0${(index % 9) + 1}-15`;

    const rawProgress = String(get('progress', 'progress percentage', 'completion', 'status') ?? '').trim();
    const parsedPct = parseInt(rawProgress.replace(/[^0-9]/g, ''), 10);
    const hasLive = Boolean(cleanUrl(get('live', 'live demo url')));
    const progress = !Number.isNaN(parsedPct)
      ? Math.min(100, Math.max(0, parsedPct))
      : (hasLive ? 100 : 80);

    const id = String(get('id', 'project id') || `project-${index + 1}`).trim();
    const description = String(get('description', 'short summary') ?? '').trim();
    const rawDetails = String(get('fulldetails', 'full project details', 'details', 'overview') ?? '').trim();
    const rawFiles = String(get('filestructure', 'file structure', 'files', 'structure') ?? '').trim();

    return {
      id,
      title,
      language,
      description,
      fullDetails: rawDetails || this.buildFullDetails(title, language, description, tags),
      tags,
      image: cleanUrl(get('image', 'cover image url')) || fallbackImage,
      github: cleanUrl(get('github', 'github repository url')),
      live: cleanUrl(get('live', 'live demo url')),
      dateCreated,
      progress,
      fileStructure: this.buildFileStructure(rawFiles, language, id)
    };
  }

  private async load(showLoading: boolean) {
    if (showLoading && this.projects().length === 0) {
      this.status.set('loading');
    }
    try {
      const source = GOOGLE_SHEET_URL.trim() || FALLBACK_SOURCE;
      const url = this.resolveFetchUrl(source);
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      const text = await response.text();
      let parsed = this.parsePayload(text);
      if (parsed.length === 0 && source !== FALLBACK_SOURCE) {
        const fallbackResp = await fetch(this.resolveFetchUrl(FALLBACK_SOURCE), { cache: 'no-store' });
        if (fallbackResp.ok) {
          parsed = this.parsePayload(await fallbackResp.text());
        }
      }
      this.projects.set(parsed);
      if (!this.languages().includes(this.language())) {
        this.language.set('All');
      }
      this.errorMessage.set('');
      this.status.set('ready');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load catalog.';
      this.errorMessage.set(msg);
      if (this.projects().length === 0) {
        this.status.set('error');
      }
    }
  }

  private animate(update: () => void) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !document.startViewTransition) {
      update();
      return;
    }
    document.startViewTransition(() => {
      update();
      this.appRef.tick();
    });
  }
}
