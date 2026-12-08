import { NextResponse } from 'next/server';

// Lightweight in-memory sliding-window rate limiter for API routes
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 90;
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (hits.size > 2000) {
    for (const [k, v] of hits.entries()) {
      if (now - v.start > RATE_LIMIT_WINDOW_MS) hits.delete(k);
    }
  }
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Block path traversal attempts
  if (pathname.includes('..') || pathname.includes('\0')) {
    return new NextResponse('Bad Request', { status: 400 });
  }

  // Rate limit API endpoints
  if (pathname.startsWith('/api/')) {
    const ip =
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }
  }

  const res = NextResponse.next();

  // Extra defense-in-depth for admin route
  if (pathname.startsWith('/admin')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
