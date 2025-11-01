import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/serverClient';
import BrandSidebar from '@/components/layout/BrandSidebar';

export default async function BrandLayout({ children }) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user }, error: userErr } = await supabase.auth.getUser();

    if (userErr || !user) {
      redirect('/login');
    }

    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('role, brand_name, username, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    if (profileErr || !profile) {
      redirect('/login');
    }

    if (profile.role !== 'brand') {
      if (profile.role === 'creator') {
        redirect('/creator/dashboard');
      } else {
        redirect('/');
      }
    }

    return (
      <div className="flex h-screen bg-gray-50">
        <BrandSidebar profile={profile} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    );
  } catch (error) {
    if (error?.message?.includes('NEXT_REDIRECT')) throw error;
    redirect('/login');
  }
}