import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const TEMPLATES_DIR = path.join(ROOT, 'src', 'templates');
const OUT_DIR = path.join(ROOT, 'out-pages');

const BASE_PATH = (process.env.PAGES_BASE_PATH ?? '/IAC').replace(/\/+$/, '');
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://fcbckvjuracalxptkosl.supabase.co';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_bDwgdBvXqsniq7GE0wCbHA_Q5bO0a_D';

const ROUTES = [
  { slug: 'club', template: 'club.html', legacyHtml: true },
  { slug: 'members', template: 'members.html', legacyHtml: true },
  { slug: 'iac-ctrl-7k9m2p', template: 'admin.html', legacyHtml: false },
  { slug: 'sundial', template: 'sundial.html', legacyHtml: true },
  { slug: 'telescope', template: 'telescope.html', legacyHtml: true },
  { slug: 'stellarium', template: 'stellarium.html', legacyHtml: true },
  { slug: 'star-game', template: 'star-game.html', legacyHtml: true },
  { slug: 'book', template: 'book.html', legacyHtml: true }
];

function rewritePaths(html) {
  if (!BASE_PATH) return html;
  let out = html;

  // Rewrite root-relative asset/css/js references in HTML attributes, CSS url(), and JS strings
  out = out.replace(/(["'(])\/(assets|css|js)\//g, `$1${BASE_PATH}/$2/`);

  // Rewrite internal clean route links: href="/club", href="/members", window.location.href = '/members', etc.
  const routePattern = ROUTES.map((r) => r.slug).join('|');
  const routeRegex = new RegExp(`(["'\`])\\/(${routePattern})(?=[/"'\`?#])`, 'g');
  out = out.replace(routeRegex, `$1${BASE_PATH}/$2`);

  // Rewrite root home link href="/" and location.href = '/'
  out = out.replace(/href="\/"/g, `href="${BASE_PATH}/"`);
  out = out.replace(/href='\/'/g, `href='${BASE_PATH}/'`);
  out = out.replace(/location\.href\s*=\s*'\/'/g, `location.href = '${BASE_PATH}/'`);
  out = out.replace(/location\.href\s*=\s*"\/"/g, `location.href = "${BASE_PATH}/"`);

  return out;
}

function injectEnv(html) {
  const payload = JSON.stringify({
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY,
    basePath: BASE_PATH,
    isStaticPages: true
  }).replace(/</g, '\\u003c');

  const envScript = `<script>window.__IAC_RT__=Object.freeze(${payload});</script>`;
  if (html.includes('</head>')) {
    return html.replace('</head>', `  ${envScript}\n</head>`);
  }
  return envScript + html;
}

function build() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // 1. Copy all static files from public/
  fs.cpSync(PUBLIC_DIR, OUT_DIR, { recursive: true });

  // Add .nojekyll so GitHub Pages serves _next / dotfiles cleanly
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');

  // 2. Render index.html at root
  const indexHtml = injectEnv(rewritePaths(fs.readFileSync(path.join(TEMPLATES_DIR, 'index.html'), 'utf8')));
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), indexHtml, 'utf8');

  // 3. Render each route as /<slug>/index.html (and /<slug>.html for public routes)
  for (const { slug, template, legacyHtml } of ROUTES) {
    const srcPath = path.join(TEMPLATES_DIR, template);
    if (!fs.existsSync(srcPath)) continue;
    const html = injectEnv(rewritePaths(fs.readFileSync(srcPath, 'utf8')));

    const routeDir = path.join(OUT_DIR, slug);
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
    if (legacyHtml) {
      fs.writeFileSync(path.join(OUT_DIR, `${slug}.html`), html, 'utf8');
    }
  }

  console.log(`Built GitHub Pages bundle in ${OUT_DIR} (basePath="${BASE_PATH}")`);
}

build();
