// lib/supabase/serverClient.js
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createServerSupabaseClient() {
  // createServerClient expects the project URL and the anon/publishable key
  // and an object with cookie helpers (we use next/headers cookies())
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        // cookieStore is the Next.js cookies() helper (sync in this environment)
        getAll: () => cookies().getAll(),
        setAll: (cookiesToSet) => {
          // middleware handles setting cookies for refresh; Server Components cannot set cookies.
          // Implementing setAll here is optional — leaving a no-op to avoid runtime errors.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookies().set(name, value, options)
            );
          } catch {
            // ignore — server components may not allow setting cookies here.
          }
        },
      },
    }
  );
}
