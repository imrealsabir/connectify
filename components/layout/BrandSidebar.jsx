'use client';

import Link from 'next/link';
import React from 'react';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Target,
  Users,
  MessageCircle,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
} from 'lucide-react';

export default function BrandSidebar({ profile }) {
  const pathname = usePathname();
  const active = pathname.split('/').pop();

  // profile optional, just for showing name/email in sidebar footer
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          CONNECTIFY
        </Link>
        <div className="text-xs text-gray-500 mt-1">Brand Dashboard</div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <Link
          href="/brand/dashboard"
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            active === 'dashboard' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-sm font-medium">Overview</span>
        </Link>

        <Link
          href="/brand/campaigns"
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            active === 'campaigns' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Target className="w-5 h-5" />
          <span className="text-sm font-medium">Manage Campaigns</span>
        </Link>

        <Link
          href="/brand/discover"
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            active === 'discover' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-sm font-medium">Discover Creators</span>
        </Link>

        <Link
          href="/brand/messages"
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            active === 'messages' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">Messages</span>
        </Link>

        <Link
          href="/brand/payments"
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            active === 'payments' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span className="text-sm font-medium">Payments</span>
        </Link>

        <Link
          href="/brand/settings"
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
            active === 'settings' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 px-4 py-3">
          <img
            src={profile?.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop'}
            className="w-10 h-10 rounded-full"
            alt="Brand avatar"
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">{profile?.brand_name || 'Your brand'}</div>
            <div className="text-xs text-gray-500 truncate">{profile?.email || '—'}</div>
          </div>
          <Link href="/logout" className="text-gray-400 hover:text-gray-600" aria-label="Sign out">
            <LogOut className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
