'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  MessageCircle,
  Calendar,
  Users,
  BookOpen,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  Crown,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Award,
  Sun,
  Moon
} from 'lucide-react';
import { ConnectButton } from '@/components/ui/ConnectButton';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';

const spaces = [
  { id: 'general', name: 'General', icon: MessageCircle, color: 'bg-blue-500' },
  { id: 'announcements', name: 'Announcements', icon: Sparkles, color: 'bg-purple-500' },
  { id: 'trading', name: 'Trading', icon: TrendingUp, color: 'bg-green-500' },
  { id: 'governance', name: 'Governance', icon: Award, color: 'bg-orange-500' },
];

const navigation = [
  { href: '/community', label: 'Home', icon: Home },
  { href: '/community/spaces', label: 'Spaces', icon: MessageCircle },
  { href: '/community/events', label: 'Events', icon: Calendar },
  { href: '/community/members', label: 'Members', icon: Users },
  { href: '/community/resources', label: 'Resources', icon: BookOpen },
];

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 text-yellow-500" />
      ) : (
        <Moon className="w-5 h-5 text-gray-600" />
      )}
    </button>
  );
}

function CommunityLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const { address, isConnected } = useAccount();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-gray-950">
      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-50">
        <div className="h-full px-4 flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              {sidebarOpen ? <X className="w-5 h-5 dark:text-white" /> : <Menu className="w-5 h-5 dark:text-white" />}
            </button>

            <Link href="/community" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-gray-900 dark:text-white hidden sm:block">NFT Community</span>
            </Link>
          </div>

          {/* Center - Search */}
          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search posts, members, events..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border-none rounded-full text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:bg-white dark:focus:bg-gray-800"
              />
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg relative">
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <ConnectButton />
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transform transition-transform lg:transform-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
          <div className="h-full pt-16 lg:pt-0 flex flex-col">
            {/* Navigation */}
            <nav className="p-4 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/community' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 ${isActive ? 'text-violet-600 dark:text-violet-400' : 'text-gray-500 dark:text-gray-400'}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Spaces */}
            <div className="px-4 mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Spaces</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </div>
              <div className="space-y-1">
                {spaces.map((space) => {
                  const isActive = pathname === `/community/space/${space.id}`;
                  return (
                    <Link
                      key={space.id}
                      href={`/community/space/${space.id}`}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                        isActive
                          ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg ${space.color} flex items-center justify-center`}>
                        <space.icon className="w-3.5 h-3.5 text-white" />
                      </div>
                      {space.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* User Profile Card */}
            {isConnected && address && (
              <div className="mt-auto p-4 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">
                      {address.slice(2, 4).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">NFT Holder</p>
                  </div>
                  <button className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                    <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <CommunityLayoutInner>{children}</CommunityLayoutInner>
    </ThemeProvider>
  );
}
