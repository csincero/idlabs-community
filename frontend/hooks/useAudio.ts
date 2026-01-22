'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useUserStore } from '@/stores/user';

interface Participant {
  id: string;
  address: string;
  tier: string;
  isMuted: boolean;
}

export function useAudio(roomId: string) {
  const { user } = useUserStore();
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [speakingUsers, setSpeakingUsers] = useState<string[]>([]);

  const socketRef = useRef<Socket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());

  // Initialize socket connection
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !roomId) return;

    const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001', {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('audio:join', roomId);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('audio:user-joined', (userData: Participant) => {
      setParticipants((prev) => [...prev, { ...userData, isMuted: true }]);
      // Initiate WebRTC connection with new user
      createPeerConnection(userData.id);
    });

    socket.on('audio:user-left', ({ userId }: { userId: string }) => {
      setParticipants((prev) => prev.filter((p) => p.id !== userId));
      closePeerConnection(userId);
    });

    socket.on('audio:user-mute-status', ({ userId, isMuted }: { userId: string; isMuted: boolean }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, isMuted } : p))
      );
    });

    // WebRTC signaling
    socket.on('audio:offer', async ({ fromUserId, offer }) => {
      const pc = createPeerConnection(fromUserId);
      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('audio:answer', { roomId, targetUserId: fromUserId, answer });
    });

    socket.on('audio:answer', async ({ fromUserId, answer }) => {
      const pc = peerConnectionsRef.current.get(fromUserId);
      if (pc) {
        await pc.setRemoteDescription(answer);
      }
    });

    socket.on('audio:ice-candidate', async ({ fromUserId, candidate }) => {
      const pc = peerConnectionsRef.current.get(fromUserId);
      if (pc && candidate) {
        await pc.addIceCandidate(candidate);
      }
    });

    return () => {
      socket.emit('audio:leave', roomId);
      socket.disconnect();
      cleanup();
    };
  }, [roomId]);

  const createPeerConnection = useCallback((userId: string) => {
    if (peerConnectionsRef.current.has(userId)) {
      return peerConnectionsRef.current.get(userId)!;
    }

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('audio:ice-candidate', {
          roomId,
          targetUserId: userId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      const audio = new Audio();
      audio.srcObject = event.streams[0];
      audio.play();

      // Detect speaking
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(event.streams[0]);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const checkSpeaking = () => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setSpeakingUsers((prev) =>
          average > 30
            ? prev.includes(userId)
              ? prev
              : [...prev, userId]
            : prev.filter((id) => id !== userId)
        );
        requestAnimationFrame(checkSpeaking);
      };
      checkSpeaking();
    };

    // Add local stream tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    peerConnectionsRef.current.set(userId, pc);
    return pc;
  }, [roomId]);

  const closePeerConnection = (userId: string) => {
    const pc = peerConnectionsRef.current.get(userId);
    if (pc) {
      pc.close();
      peerConnectionsRef.current.delete(userId);
    }
  };

  const cleanup = () => {
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }
  };

  const toggleMute = useCallback(async () => {
    if (!localStreamRef.current) {
      // First unmute - get audio
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = stream;

        // Add tracks to all peer connections
        peerConnectionsRef.current.forEach((pc) => {
          stream.getTracks().forEach((track) => {
            pc.addTrack(track, stream);
          });
        });

        setIsMuted(false);
      } catch (error) {
        console.error('Failed to get microphone:', error);
        return;
      }
    } else {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }

    // Notify others
    socketRef.current?.emit('audio:mute-status', {
      roomId,
      isMuted: !isMuted,
    });
  }, [isMuted, roomId]);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('audio:leave', roomId);
    cleanup();
  }, [roomId]);

  return {
    isConnected,
    isMuted,
    participants,
    speakingUsers,
    toggleMute,
    leaveRoom,
  };
}
