'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, PhoneOff, Users } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useUserStore } from '@/stores/user';
import { TierBadge } from '@/components/ui/TierBadge';

interface Participant {
  id: string;
  address: string;
  tier: string;
  isMuted: boolean;
  isSpeaking: boolean;
}

interface AudioRoomProps {
  roomId: string;
  roomName: string;
  onLeave: () => void;
}

export function AudioRoom({ roomId, roomName, onLeave }: AudioRoomProps) {
  const { user } = useUserStore();
  const {
    isConnected,
    isMuted,
    participants,
    toggleMute,
    leaveRoom,
    speakingUsers
  } = useAudio(roomId);

  const handleLeave = () => {
    leaveRoom();
    onLeave();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{roomName}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Users className="w-4 h-4" />
            <span>{participants.length} participants</span>
          </div>
        </div>
        <button
          onClick={handleLeave}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          <PhoneOff className="w-5 h-5" />
          Leave
        </button>
      </div>

      {/* Participants Grid */}
      <div className="flex-1 p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {/* Current User */}
          <ParticipantCard
            address={user?.address || ''}
            tier={user?.tier || 'BRONZE'}
            isMuted={isMuted}
            isSpeaking={speakingUsers.includes(user?.id || '')}
            isCurrentUser
          />

          {/* Other Participants */}
          {participants
            .filter((p) => p.id !== user?.id)
            .map((participant) => (
              <ParticipantCard
                key={participant.id}
                address={participant.address}
                tier={participant.tier}
                isMuted={participant.isMuted}
                isSpeaking={speakingUsers.includes(participant.id)}
              />
            ))}
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 border-t border-white/10 flex justify-center gap-4">
        <button
          onClick={toggleMute}
          className={`p-4 rounded-full transition-colors ${
            isMuted
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          {isMuted ? (
            <MicOff className="w-6 h-6" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
        </button>
        <button
          onClick={handleLeave}
          className="p-4 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

interface ParticipantCardProps {
  address: string;
  tier: string;
  isMuted: boolean;
  isSpeaking: boolean;
  isCurrentUser?: boolean;
}

function ParticipantCard({
  address,
  tier,
  isMuted,
  isSpeaking,
  isCurrentUser,
}: ParticipantCardProps) {
  return (
    <motion.div
      animate={{
        scale: isSpeaking ? 1.02 : 1,
        borderColor: isSpeaking ? 'rgb(34, 197, 94)' : 'rgba(255, 255, 255, 0.1)',
      }}
      className="p-4 rounded-xl bg-white/5 border-2 transition-colors"
    >
      <div className="flex flex-col items-center text-center">
        {/* Avatar */}
        <div
          className={`w-16 h-16 rounded-full mb-3 flex items-center justify-center ${
            isSpeaking
              ? 'bg-green-500/20 ring-2 ring-green-500'
              : 'bg-white/10'
          }`}
        >
          {isMuted ? (
            <MicOff className="w-6 h-6 text-red-400" />
          ) : (
            <Mic className={`w-6 h-6 ${isSpeaking ? 'text-green-400' : ''}`} />
          )}
        </div>

        {/* Address */}
        <p className="font-mono text-sm mb-2">
          {address.slice(0, 6)}...{address.slice(-4)}
          {isCurrentUser && <span className="text-brand-400"> (you)</span>}
        </p>

        {/* Tier Badge */}
        <TierBadge tier={tier} size="sm" />
      </div>
    </motion.div>
  );
}
