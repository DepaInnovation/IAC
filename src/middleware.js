import { NextResponse } from 'next/server';

// Lightweight in-memory sliding-window rate limiter
const RATE_LIMIT_WINDOW_MS = 60_000;
const API_MAX_REQUESTS = 90;
const ADMIN_MAX_REQUESTS = 120;
const hits = new Map();

function isRateLimited(bucketKey, maxRequests) {
  const now = Date.now();
  const entry = hits.get(bucketKey);
  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    hits.set(bucketKey, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (hits.size > 2000) {
    for (const [k, v] of hits.entries()) {
      if (now - v.start > RATE_LIMIT_WINDOW_MS) hits.delete(k);
    }
  }
  return entry.count > maxRequests;
}

function getClientIp(request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

export function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const method = request.method.toUpperCase();

  // Block dangerous or legacy HTTP methods (XST)
  if (method === 'TRACE' || method === 'TRACK') {
    return new NextResponse('Method Not Allowed', { status: 405 });
  }

  // Reject excessively long URLs
  if (pathname.length + search.length > 2048) {
    return new NextResponse('URI Too Long', { status: 414 });
  }

  // Block path traversal & null-byte attempts (raw or percent-encoded)
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return new NextResponse('Bad Request', { status: 400 });
  }

  if (
    pathname.includes('..') ||
    pathname.includes('\0') ||
    decodedPath.includes('..') ||
    decodedPath.includes('\0') ||
    pathname.includes('\\')
  ) {
    return new NextResponse('Bad Request', { status: 400 });
  }

  // Enforce read-only HTTP methods & rate limiting on public API routes
  if (pathname.startsWith('/api/')) {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      return NextResponse.json(
        { error: 'Method Not Allowed' },
        { status: 405, headers: { Allow: 'GET, HEAD, OPTIONS' } }
      );
    }
    const ip = getClientIp(request);
    if (isRateLimited(`api:${ip}`, API_MAX_REQUESTS)) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }
  }

  // Block common scanner / predictable admin probe paths
  const lowerPath = decodedPath.toLowerCase();
  if (
    lowerPath === '/admin' ||
    lowerPath.startsWith('/admin/') ||
    lowerPath === '/admin.html' ||
    lowerPath === '/wp-admin' ||
    lowerPath.startsWith('/wp-admin/') ||
    lowerPath === '/wp-login.php' ||
    lowerPath.startsWith('/.env') ||
    lowerPath.startsWith('/.git')
  ) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // Rate limit secret admin surface
  if (pathname.startsWith('/iac-ctrl-7k9m2p')) {
    const ip = getClientIp(request);
    if (isRateLimited(`admin:${ip}`, ADMIN_MAX_REQUESTS)) {
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: { 'Retry-After': '60' }
      });
    }
  }

  const res = NextResponse.next();
  res.headers.set('X-Request-Id', crypto.randomUUID());

  // Extra defense-in-depth for admin route
  if (pathname.startsWith('/iac-ctrl-7k9m2p')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
