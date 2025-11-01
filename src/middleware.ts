import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// --- DEPRECATED LOGIC ---
// The following route protection logic has been removed.
// It was checking for a server-side cookie, but the application uses
// client-side localStorage for authentication, which caused a conflict.
// const protectedRoutes = ['/settings'];

export function middleware(request: NextRequest) {
  // const { pathname } = request.nextUrl;
  // const isAuthenticated = request.cookies.get('isAuthenticated')?.value;

  // The check for authentication is now handled inside the page components
  // themselves (e.g., in `settings/page.tsx`).
  // if (protectedRoutes.includes(pathname) && !isAuthenticated) {
  //   return NextResponse.redirect(new URL('/login', request.url));
  // }

  // Allow every request to proceed. Client-side logic will handle auth.
  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};