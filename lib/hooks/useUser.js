'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * useUser()
 * - Provides the current authenticated Supabase user on the client
 * - Automatically listens to login/logout state changes
 */
export function useUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.warn('[useUser] getUser error:', error.message);
      }
      setUser(data?.user ?? null);
      setLoading(false);
    }

    // Load immediately
    loadUser();

    // Subscribe to auth state changes (login/logout)
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[useUser] auth change:', event);
        setUser(session?.user ?? null);
      }
    );

    return () => subscription?.subscription.unsubscribe();
  }, []);

  return { user, loading };
}
