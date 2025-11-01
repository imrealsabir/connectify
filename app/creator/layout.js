import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/serverClient';
import CreatorSidebar from '@/components/CreatorSidebar';

export default async function CreatorLayout({ children }) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user }, error: userErr } = await supabase.auth.getUser();

    if (userErr || !user) {
      redirect('/login');
    }

    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (profileErr || !profile) {
      redirect('/creator-onboarding');
    }

    if (profile.role !== 'creator') {
      redirect('/brand/dashboard');
    }

    if (!profile.onboarding_complete) {
      redirect('/creator-onboarding');
    }

    return (
      <div className="flex min-h-screen bg-gray-50">
        <CreatorSidebar profile={profile} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    );
  } catch (error) {
    if (error?.message?.includes('NEXT_REDIRECT')) throw error;
    redirect('/login');
  }
}