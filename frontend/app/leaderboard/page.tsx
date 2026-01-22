'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Trophy, Medal, Award, Crown } from 'lucide-react';
import { TierBadge } from '@/components/ui/TierBadge';
import { api } from '@/lib/api';

type FilterTier = 'all' | 'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND';

export default function LeaderboardPage() {
  const [filterTier, setFilterTier] = useState<FilterTier>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', filterTier],
    queryFn: () =>
      filterTier === 'all'
        ? api.getLeaderboard()
        : api.getLeaderboardByTier(filterTier),
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-300" />;
    if (rank === 3) return <Award className="w-6 h-6 text-amber-600" />;
    return <span className="w-6 text-center font-bold">{rank}</span>;
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-yellow-400" />
            <h1 className="text-3xl font-bold">Leaderboard</h1>
          </div>
          <p className="text-gray-400">
            Top community members ranked by points earned through participation.
          </p>
        </motion.div>

        {/* Tier Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', 'BRONZE', 'SILVER', 'GOLD', 'DIAMOND'] as const).map((tier) => (
            <button
              key={tier}
              onClick={() => setFilterTier(tier)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filterTier === tier
                  ? 'bg-brand-600 text-white'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {tier === 'all' ? 'All Tiers' : tier}
            </button>
          ))}
        </div>

        {/* Leaderboard Table */}
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500 mx-auto" />
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Rank</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Address</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Tier</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-400">Points</th>
                </tr>
              </thead>
              <tbody>
                {data?.users?.map((user: any, index: number) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-t border-white/5 hover:bg-white/5"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {getRankIcon(user.rank)}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono">
                      {user.walletAddress}
                    </td>
                    <td className="px-4 py-4">
                      <TierBadge tier={user.tier} />
                    </td>
                    <td className="px-4 py-4 text-right font-bold">
                      {user.points.toLocaleString()}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data?.hasMore && (
          <div className="mt-4 text-center">
            <button className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
