'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  Search,
  Package,
  ShoppingCart,
  MessageCircle,
  BarChart3,
  DollarSign,
  User,
  LogOut,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

export default function CreatorSidebar({ profile }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const navItems = [
    { href: '/creator/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/creator/campaigns', icon: Briefcase, label: 'My Campaigns' },
    { href: '/creator/browse', icon: Search, label: 'Browse Campaigns' },
    { href: '/creator/packages', icon: Package, label: 'Packages' },
    { href: '/creator/orders', icon: ShoppingCart, label: 'Orders' },
    { href: '/creator/messages', icon: MessageCircle, label: 'Messages', badge: 0 },
    { href: '/creator/earnings', icon: DollarSign, label: 'Earnings' },
    { href: '/creator/profile', icon: User, label: 'Profile' },
  ];

  const isActive = (href) => {
    if (href === '/creator/dashboard') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="p-6 border-b border-gray-200">
        <Link href="/" className="text-xl font-semibold tracking-tight block">
          CONNECTIFY
        </Link>
        <div className="text-xs text-gray-500 mt-1">Creator Dashboard</div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                active
                  ? 'text-gray-900 bg-gray-100'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="ml-auto px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 px-4 py-3">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name || profile.username}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="w-5 h-5 text-gray-500" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {profile?.full_name || profile?.username || 'Creator'}
            </div>
            <div className="text-xs text-gray-500 truncate">
              @{profile?.username || 'username'}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
