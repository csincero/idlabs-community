'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageSquare, Users, Mic, Vote, TrendingUp } from 'lucide-react';
import { useUserStore } from '@/stores/user';
import { useNFT } from '@/hooks/useNFT';
import { TierBadge } from '@/components/ui/TierBadge';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useUserStore();
  const { hasNFT, isLoading } = useNFT();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500" />
      </div>
    );
  }

  if (!hasNFT) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold mb-4">NFT Required</h1>
          <p className="text-gray-400 mb-6">
            You need to own an NFT membership to access the dashboard.
          </p>
          <Link
            href="/"
            className="px-6 py-3 bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors"
          >
            Mint NFT
          </Link>
        </div>
      </div>
    );
  }

  const quickActions = [
    {
      title: 'Community Feed',
      description: 'View and create posts',
      icon: MessageSquare,
      href: '/dashboard/feed',
      color: 'bg-blue-500/20 text-blue-400',
    },
    {
      title: 'Audio Rooms',
      description: 'Join voice conversations',
      icon: Mic,
      href: '/audio-rooms',
      color: 'bg-green-500/20 text-green-400',
    },
    {
      title: 'Governance',
      description: 'Vote on proposals',
      icon: Vote,
      href: '/proposals',
      color: 'bg-purple-500/20 text-purple-400',
    },
    {
      title: 'Leaderboard',
      description: 'Check your ranking',
      icon: TrendingUp,
      href: '/leaderboard',
      color: 'bg-orange-500/20 text-orange-400',
    },
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-3xl font-bold">Welcome back!</h1>
            {user?.tier && <TierBadge tier={user.tier} />}
          </div>
          <p className="text-gray-400">
            {user?.address?.slice(0, 6)}...{user?.address?.slice(-4)}
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-gray-400 text-sm">Points</p>
            <p className="text-2xl font-bold">{user?.points || 0}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-gray-400 text-sm">Tier</p>
            <p className="text-2xl font-bold capitalize">{user?.tier?.toLowerCase() || 'None'}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-gray-400 text-sm">Voting Power</p>
            <p className="text-2xl font-bold">
              {user?.tier === 'DIAMOND' ? 100 :
               user?.tier === 'GOLD' ? 50 :
               user?.tier === 'SILVER' ? 25 : 10}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-gray-400 text-sm">Token ID</p>
            <p className="text-2xl font-bold">#{user?.tokenId || '-'}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={action.href}
                className="block p-6 rounded-xl bg-white/5 border border-white/10 hover:border-brand-500/50 transition-colors"
              >
                <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-4`}>
                  <action.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-1">{action.title}</h3>
                <p className="text-sm text-gray-400">{action.description}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
