import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function middleware(request) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;

  // Public routes that don't need auth
  const publicRoutes = ['/', '/login', '/brand-signup', '/creator-signup'];
  const isPublicRoute = publicRoutes.includes(pathname) || 
    pathname.startsWith('/_next') || 
    pathname.startsWith('/api');

  // Allow creator-onboarding for authenticated users
  const isCreatorOnboarding = pathname === '/creator-onboarding';

  // If trying to access protected route without auth, redirect to login
  if (!user && !isPublicRoute && !isCreatorOnboarding) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Handle creator-onboarding route
  if (isCreatorOnboarding) {
    if (!user) {
      // Unauthenticated users should go to login
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Fetch profile for authenticated users
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, onboarding_complete')
      .eq('id', user.id)
      .maybeSingle();

    // If no profile, redirect to signup
    if (!profile) {
      return NextResponse.redirect(new URL('/creator-signup', request.url));
    }

    // Only creators should access onboarding
    if (profile.role !== 'creator') {
      return NextResponse.redirect(new URL('/brand/dashboard', request.url));
    }

    // If already onboarded, redirect to dashboard
    if (profile.onboarding_complete) {
      return NextResponse.redirect(new URL('/creator/dashboard', request.url));
    }

    // Allow access to onboarding page
    return response;
  }

  // If authenticated user tries to access auth pages, redirect to dashboard
  if (user && (pathname === '/login' || pathname === '/brand-signup' || pathname === '/creator-signup')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, onboarding_complete')
      .eq('id', user.id)
      .maybeSingle();

    if (profile) {
      if (profile.role === 'brand') {
        return NextResponse.redirect(new URL('/brand/dashboard', request.url));
      } else if (profile.role === 'creator') {
        if (profile.onboarding_complete) {
          return NextResponse.redirect(new URL('/creator/dashboard', request.url));
        } else {
          return NextResponse.redirect(new URL('/creator-onboarding', request.url));
        }
      }
    }
  }

  // Check creator routes - protect /creator/* routes
  if (user && pathname.startsWith('/creator/')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, onboarding_complete')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Ensure only creators can access creator routes
    if (profile.role !== 'creator') {
      return NextResponse.redirect(new URL('/brand/dashboard', request.url));
    }

    // Ensure onboarding is complete (layout will handle dashboard redirects)
    if (!profile.onboarding_complete) {
      return NextResponse.redirect(new URL('/creator-onboarding', request.url));
    }
  }

  // Check brand routes - protect /brand/* routes
  if (user && pathname.startsWith('/brand/')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Ensure only brands can access brand routes
    if (profile.role !== 'brand') {
      return NextResponse.redirect(new URL('/creator/dashboard', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
