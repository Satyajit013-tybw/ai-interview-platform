import { NextResponse } from 'next/server';
import { verifyTokenEdge } from '@/lib/auth';

// Routes that require authentication
const protectedPaths = [
  '/dashboard', '/questions', '/interview', '/analytics',
  '/resume', '/company-prep', '/schedule', '/ai-coach',
  '/practice-rooms', '/achievements', '/leaderboard',
  '/profile', '/settings',
];

// Routes only for non-authenticated users
const authPaths = ['/login', '/register', '/forgot-password'];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  // Check if path is admin path
  const isAdminPath = pathname.startsWith('/admin');

  // Check if path needs protection (general user)
  const isProtected = protectedPaths.some(path => pathname.startsWith(path));
  const isAuthPage = authPaths.some(path => pathname.startsWith(path));

  // 1. Admin Route Protection
  // Exclude admin auth pages from protection
  if (isAdminPath && !pathname.startsWith('/admin/login') && !pathname.startsWith('/admin/register')) {
    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyTokenEdge(token);
    if (!payload || payload.role !== 'admin') {
      // If logged in but not admin, redirect to user dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // Allow admin
    return NextResponse.next();
  }

  // 2. General Protected Routes
  if (isProtected) {
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyTokenEdge(token);
    if (!payload) {
      // Invalid token
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('token');
      return response;
    }
  }

  // 3. Auth Pages (Login/Register/AdminAuth)
  const isPublicAdminAuth = pathname.startsWith('/admin/login') || pathname.startsWith('/admin/register');

  if ((isAuthPage || isPublicAdminAuth) && token) {
    const payload = await verifyTokenEdge(token);
    if (payload) {
      if (payload.role === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*', '/dashboard/:path*', '/questions/:path*', '/interview/:path*',
    '/analytics/:path*', '/resume/:path*', '/company-prep/:path*',
    '/schedule/:path*', '/ai-coach/:path*', '/practice-rooms/:path*',
    '/achievements/:path*', '/leaderboard/:path*', '/profile/:path*',
    '/settings/:path*', '/login', '/register', '/forgot-password',
  ],
};
