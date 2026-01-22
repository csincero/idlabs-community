'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Mic, Users, Plus, Lock } from 'lucide-react';
import { useUserStore } from '@/stores/user';
import { useNFT } from '@/hooks/useNFT';
import { TierBadge } from '@/components/ui/TierBadge';
import { api } from '@/lib/api';

export default function AudioRoomsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useUserStore();
  const { hasNFT } = useNFT();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: rooms, isLoading } = useQuery({
    queryKey: ['audioRooms'],
    queryFn: api.getAudioRooms,
    enabled: isAuthenticated && hasNFT,
  });

  const joinRoomMutation = useMutation({
    mutationFn: (roomId: string) => api.joinAudioRoom(roomId),
    onSuccess: (data, roomId) => {
      router.push(`/audio-rooms/${roomId}`);
    },
  });

  const canAccessRoom = (roomTier: string) => {
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = user?.tier ? tierOrder.indexOf(user.tier) : -1;
    const roomTierIndex = tierOrder.indexOf(roomTier);
    return userTierIndex >= roomTierIndex;
  };

  const canCreateRoom = user?.tier === 'GOLD' || user?.tier === 'DIAMOND';

  if (!isAuthenticated || !hasNFT) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Mic className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">NFT Required</h1>
          <p className="text-gray-400">
            You need to own an NFT membership to access audio rooms.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Mic className="w-8 h-8 text-green-400" />
              <h1 className="text-3xl font-bold">Audio Rooms</h1>
            </div>
            <p className="text-gray-400">
              Join voice conversations with fellow community members.
            </p>
          </div>
          {canCreateRoom && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Room
            </button>
          )}
        </motion.div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms?.map((room: any, index: number) => {
              const canAccess = canAccessRoom(room.minTier);
              const isFull = room.currentParticipants >= room.maxUsers;

              return (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-6 rounded-xl border ${
                    canAccess
                      ? 'bg-white/5 border-white/10 hover:border-green-500/50'
                      : 'bg-white/5 border-white/5 opacity-60'
                  } transition-colors`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <Mic className="w-6 h-6 text-green-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{room.name}</h3>
                        <TierBadge tier={room.minTier} size="sm" />
                      </div>
                    </div>
                    {!canAccess && <Lock className="w-5 h-5 text-gray-500" />}
                  </div>

                  {room.description && (
                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                      {room.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Users className="w-4 h-4" />
                      <span>
                        {room.currentParticipants}/{room.maxUsers}
                      </span>
                    </div>

                    <button
                      onClick={() => joinRoomMutation.mutate(room.id)}
                      disabled={!canAccess || isFull || joinRoomMutation.isPending}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        canAccess && !isFull
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-gray-600 cursor-not-allowed'
                      }`}
                    >
                      {isFull ? 'Full' : canAccess ? 'Join' : 'Locked'}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {rooms?.length === 0 && (
          <div className="text-center py-12">
            <Mic className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400">No audio rooms available right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
