'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Vote, CheckCircle, XCircle, Clock, Plus } from 'lucide-react';
import { useUserStore } from '@/stores/user';
import { useNFT } from '@/hooks/useNFT';
import { api } from '@/lib/api';

type ProposalStatus = 'all' | 'active' | 'passed' | 'defeated' | 'pending';

export default function ProposalsPage() {
  const { user, isAuthenticated } = useUserStore();
  const { hasNFT } = useNFT();
  const [statusFilter, setStatusFilter] = useState<ProposalStatus>('all');

  const { data: proposals, isLoading } = useQuery({
    queryKey: ['proposals', statusFilter],
    queryFn: () => api.getProposals(statusFilter === 'all' ? undefined : statusFilter),
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Clock className="w-5 h-5 text-blue-400" />;
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'defeated':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-500/20 text-blue-400';
      case 'passed':
        return 'bg-green-500/20 text-green-400';
      case 'defeated':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'TREASURY':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'TECHNICAL':
        return 'bg-purple-500/20 text-purple-400';
      case 'COMMUNITY':
        return 'bg-pink-500/20 text-pink-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const canCreateProposal = (user?.tier === 'GOLD' || user?.tier === 'DIAMOND') && hasNFT;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Vote className="w-8 h-8 text-purple-400" />
              <h1 className="text-3xl font-bold">Governance</h1>
            </div>
            <p className="text-gray-400">
              Vote on proposals to shape the future of the community.
            </p>
          </div>
          {canCreateProposal && (
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
              <Plus className="w-5 h-5" />
              Create Proposal
            </button>
          )}
        </motion.div>

        {/* Status Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', 'active', 'pending', 'passed', 'defeated'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                statusFilter === status
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Proposals List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {proposals?.map((proposal: any, index: number) => (
              <motion.div
                key={proposal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusIcon(proposal.status)}
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(proposal.status)}`}>
                        {proposal.status}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${getCategoryColor(proposal.category)}`}>
                        {proposal.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold">{proposal.title}</h3>
                  </div>
                </div>

                <p className="text-gray-400 mb-4 line-clamp-2">
                  {proposal.description}
                </p>

                {/* Voting Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-green-400">For: {proposal.votesFor}</span>
                    <span className="text-red-400">Against: {proposal.votesAgainst}</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-green-400"
                      style={{
                        width: `${
                          proposal.votesFor + proposal.votesAgainst > 0
                            ? (proposal.votesFor / (proposal.votesFor + proposal.votesAgainst)) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">
                    Proposed by {proposal.proposer.slice(0, 6)}...{proposal.proposer.slice(-4)}
                  </span>
                  {proposal.status === 'active' && isAuthenticated && hasNFT && (
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition-colors">
                        Vote For
                      </button>
                      <button className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm transition-colors">
                        Vote Against
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {proposals?.length === 0 && (
          <div className="text-center py-12">
            <Vote className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400">No proposals found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
