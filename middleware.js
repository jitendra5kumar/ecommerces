import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

function needsAdmin(pathname, method) {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return true;

  if (pathname === '/api/seed' || pathname.startsWith('/api/products/seed')) return true;
  if (pathname === '/api/customers' || pathname.startsWith('/api/customers/')) return true;
  if (pathname === '/api/inquiries') return method !== 'POST';
  if (pathname === '/api/settings') return method !== 'GET';

  // Public: customers posting a product review
  if (/^\/api\/products\/[^/]+\/reviews$/.test(pathname) && method === 'POST') return false;

  if (pathname === '/api/products' || pathname.startsWith('/api/products/')) {
    return method !== 'GET';
  }
  if (pathname === '/api/categories' || pathname.startsWith('/api/categories/')) {
    return method !== 'GET';
  }
  if (pathname === '/api/coupons' || pathname.startsWith('/api/coupons/')) {
    return method !== 'GET';
  }
  if (pathname === '/api/newsletter') return method !== 'POST';
  // Customers track and cancel their own orders; those routes check ownership themselves.
  if (pathname === '/api/orders/track') return false;
  if (/^\/api\/orders\/[^/]+\/cancel$/.test(pathname)) return false;
  // Single order endpoints (view / change status / delete) are admin only
  if (pathname.startsWith('/api/orders/')) return true;

  return false;
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  if (!needsAdmin(pathname, method)) return NextResponse.next();

  const session = await getSession(request);
  const isAdmin = session?.role === 'admin';
  if (isAdmin) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json(
      {
        success: false,
        message: session ? 'Admin access required.' : 'Please sign in as admin.',
      },
      { status: session ? 403 : 401 }
    );
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', pathname);
  loginUrl.searchParams.set('admin', '1');
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};

