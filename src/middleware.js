import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('veeradmin_token')?.value;

  // Clone headers and set current pathname
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  // Protect all /veeradmin routes
  if (pathname.startsWith('/veeradmin')) {
    // If on the login page itself
    if (pathname === '/veeradmin') {
      if (token) {
        // Logged in user redirect to dashboard
        return NextResponse.redirect(new URL('/veeradmin/dashboard', request.url));
      }
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        }
      });
    }

    // If on dashboard, services, gallery etc. and not logged in
    if (!token) {
      return NextResponse.redirect(new URL('/veeradmin', request.url));
    }
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    }
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images (public images)
     * - assets (public assets)
     */
    '/((?!_next/static|_next/image|favicon.ico|images|assets|veer-international-logo.png|icon.png).*)',
  ],
};
