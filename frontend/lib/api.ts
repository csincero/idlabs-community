const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  // Auth
  getNonce: (address: string) => fetchWithAuth(`/auth/nonce/${address}`),

  verify: (message: string, signature: string) =>
    fetchWithAuth('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ message, signature }),
    }),

  refresh: () => fetchWithAuth('/auth/refresh', { method: 'POST' }),

  // Posts
  getPosts: () => fetchWithAuth('/posts'),

  getPost: (id: string) => fetchWithAuth(`/posts/${id}`),

  createPost: (data: { title: string; content: string; minTier?: string }) =>
    fetchWithAuth('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  addComment: (postId: string, content: string) =>
    fetchWithAuth(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  likePost: (postId: string) =>
    fetchWithAuth(`/posts/${postId}/like`, { method: 'POST' }),

  // Leaderboard
  getLeaderboard: (limit?: number) =>
    fetchWithAuth(`/leaderboard${limit ? `?limit=${limit}` : ''}`),

  getLeaderboardByTier: (tier: string) =>
    fetchWithAuth(`/leaderboard/tier/${tier}`),

  getUserRank: (address: string) =>
    fetchWithAuth(`/leaderboard/rank/${address}`),

  // Proposals
  getProposals: (status?: string) =>
    fetchWithAuth(`/proposals${status ? `?status=${status}` : ''}`),

  getProposal: (id: string) => fetchWithAuth(`/proposals/${id}`),

  createProposal: (data: {
    title: string;
    description: string;
    category: string;
    targets: string[];
    values: string[];
    calldatas: string[];
  }) =>
    fetchWithAuth('/proposals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  vote: (proposalId: string, support: number) =>
    fetchWithAuth(`/proposals/${proposalId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ support }),
    }),

  // Audio Rooms
  getAudioRooms: () => fetchWithAuth('/audio/rooms'),

  getAudioRoom: (id: string) => fetchWithAuth(`/audio/rooms/${id}`),

  createAudioRoom: (data: {
    name: string;
    description?: string;
    minTier?: string;
    maxUsers?: number;
  }) =>
    fetchWithAuth('/audio/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  joinAudioRoom: (roomId: string) =>
    fetchWithAuth(`/audio/rooms/${roomId}/join`, { method: 'POST' }),

  leaveAudioRoom: (roomId: string) =>
    fetchWithAuth(`/audio/rooms/${roomId}/leave`, { method: 'POST' }),
};
