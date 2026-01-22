'use client';

import { useState } from 'react';
import { Search, Filter, Crown, Users, MessageCircle, UserPlus } from 'lucide-react';

interface Member {
  id: string;
  address: string;
  avatar: string;
  tier: 'Diamond' | 'Gold' | 'Silver' | 'Bronze';
  joinedAt: string;
  posts: number;
  followers: number;
  isFollowing?: boolean;
}

const mockMembers: Member[] = [
  { id: '1', address: '0x1234...5678', avatar: 'from-violet-500 to-purple-600', tier: 'Diamond', joinedAt: 'Jan 2024', posts: 156, followers: 423 },
  { id: '2', address: '0xabcd...efgh', avatar: 'from-orange-500 to-red-600', tier: 'Gold', joinedAt: 'Feb 2024', posts: 89, followers: 234, isFollowing: true },
  { id: '3', address: '0x9876...5432', avatar: 'from-green-500 to-teal-600', tier: 'Silver', joinedAt: 'Mar 2024', posts: 45, followers: 123 },
  { id: '4', address: '0xdef0...1234', avatar: 'from-blue-500 to-cyan-600', tier: 'Bronze', joinedAt: 'Apr 2024', posts: 23, followers: 67 },
  { id: '5', address: '0x5678...9abc', avatar: 'from-pink-500 to-rose-600', tier: 'Gold', joinedAt: 'May 2024', posts: 78, followers: 189 },
  { id: '6', address: '0xfedc...ba98', avatar: 'from-indigo-500 to-blue-600', tier: 'Silver', joinedAt: 'Jun 2024', posts: 34, followers: 98 },
];

const tierBadges = {
  Diamond: { bg: 'bg-gradient-to-r from-cyan-400 to-blue-500', text: 'text-white' },
  Gold: { bg: 'bg-gradient-to-r from-yellow-400 to-orange-500', text: 'text-white' },
  Silver: { bg: 'bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-500 dark:to-gray-600', text: 'text-gray-800 dark:text-white' },
  Bronze: { bg: 'bg-gradient-to-r from-orange-400 to-amber-600', text: 'text-white' },
};

function MemberCard({ member }: { member: Member }) {
  const [isFollowing, setIsFollowing] = useState(member.isFollowing || false);
  const badge = tierBadges[member.tier];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md dark:hover:shadow-gray-900/50 transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${member.avatar} flex items-center justify-center`}>
            <span className="text-lg font-bold text-white">
              {member.address.slice(2, 4).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{member.address}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}>
                {member.tier}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">Joined {member.joinedAt}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-4 text-sm">
        <div className="text-center">
          <p className="font-semibold text-gray-900 dark:text-white">{member.posts}</p>
          <p className="text-gray-500 dark:text-gray-400">Posts</p>
        </div>
        <div className="text-center">
          <p className="font-semibold text-gray-900 dark:text-white">{member.followers}</p>
          <p className="text-gray-500 dark:text-gray-400">Followers</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsFollowing(!isFollowing)}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium text-sm transition-colors ${
            isFollowing
              ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          {isFollowing ? 'Following' : 'Follow'}
        </button>
        <button className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors">
          <MessageCircle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
    </div>
  );
}

export default function MembersPage() {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');

  const filteredMembers = mockMembers.filter((member) => {
    const matchesSearch = member.address.toLowerCase().includes(search.toLowerCase());
    const matchesTier = tierFilter === 'all' || member.tier === tierFilter;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Members</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Connect with other NFT holders in the community</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4 text-center">
          <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center mx-auto mb-2">
            <Users className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">1,234</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Members</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4 text-center">
          <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center mx-auto mb-2">
            <span className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">89</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Online Now</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4 text-center">
          <div className="w-10 h-10 rounded-full bg-cyan-100 dark:bg-cyan-900/50 flex items-center justify-center mx-auto mb-2">
            <Crown className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">23</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Diamond Holders</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by address..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Tiers</option>
            <option value="Diamond">Diamond</option>
            <option value="Gold">Gold</option>
            <option value="Silver">Silver</option>
            <option value="Bronze">Bronze</option>
          </select>
        </div>
      </div>

      {/* Members Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => (
          <MemberCard key={member.id} member={member} />
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No members found</p>
        </div>
      )}
    </div>
  );
}
