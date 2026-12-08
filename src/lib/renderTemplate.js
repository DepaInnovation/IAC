import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

const templateCache = new Map();

export function serveTemplate(filename, { isAdmin = false } = {}) {
  let html = templateCache.get(filename);

  if (!html || process.env.NODE_ENV !== 'production') {
    const filePath = path.join(process.cwd(), 'src', 'templates', filename);
    html = fs.readFileSync(filePath, 'utf-8');
    if (process.env.NODE_ENV === 'production') {
      templateCache.set(filename, html);
    }
  }

  // Safely inject public Supabase config from server environment variables
  const runtimeEnv = JSON.stringify({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  }).replace(/</g, '\\u003c');

  const envScript = `<script>window.__IAC_ENV__=${runtimeEnv};</script>`;
  const rendered = html.replace('</head>', `  ${envScript}\n</head>`);

  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': isAdmin
      ? 'no-store, no-cache, must-revalidate'
      : 'public, s-maxage=60, stale-while-revalidate=300'
  };

  if (isAdmin) {
    headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive';
  }

  return new NextResponse(rendered, { status: 200, headers });
}
