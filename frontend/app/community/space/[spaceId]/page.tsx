'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useAccount } from 'wagmi';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Image as ImageIcon,
  Send,
  Bookmark,
  ArrowLeft,
  Settings,
  Users,
  Bell
} from 'lucide-react';
import Link from 'next/link';

interface Post {
  id: string;
  author: {
    name: string;
    avatar: string;
    tier: 'Diamond' | 'Gold' | 'Silver' | 'Bronze';
  };
  content: string;
  likes: number;
  comments: number;
  timestamp: string;
  isLiked?: boolean;
}

const spaceInfo: Record<string, { name: string; description: string; members: number; color: string }> = {
  general: { name: 'General', description: 'General discussions about the community', members: 1234, color: 'bg-blue-500' },
  announcements: { name: 'Announcements', description: 'Official updates and news', members: 1234, color: 'bg-purple-500' },
  trading: { name: 'Trading', description: 'NFT trading tips and discussions', members: 567, color: 'bg-green-500' },
  governance: { name: 'Governance', description: 'Proposals and voting discussions', members: 345, color: 'bg-orange-500' },
};

const mockPosts: Post[] = [
  {
    id: '1',
    author: { name: '0x1234...5678', avatar: 'from-violet-500 to-purple-600', tier: 'Diamond' },
    content: 'Welcome to this space! Feel free to start discussions and engage with the community.',
    likes: 45,
    comments: 12,
    timestamp: '1h ago',
  },
  {
    id: '2',
    author: { name: '0xabcd...efgh', avatar: 'from-orange-500 to-red-600', tier: 'Gold' },
    content: 'Great to see this community growing! Looking forward to more engagement.',
    likes: 23,
    comments: 5,
    timestamp: '3h ago',
  },
];

const tierBadges = {
  Diamond: { bg: 'bg-cyan-100 dark:bg-cyan-900/50', text: 'text-cyan-700 dark:text-cyan-300' },
  Gold: { bg: 'bg-yellow-100 dark:bg-yellow-900/50', text: 'text-yellow-700 dark:text-yellow-300' },
  Silver: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-700 dark:text-gray-300' },
  Bronze: { bg: 'bg-orange-100 dark:bg-orange-900/50', text: 'text-orange-700 dark:text-orange-300' },
};

function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(post.isLiked || false);
  const [likes, setLikes] = useState(post.likes);

  const handleLike = () => {
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
  };

  const badge = tierBadges[post.author.tier];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 hover:shadow-md dark:hover:shadow-gray-900/50 transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${post.author.avatar} flex items-center justify-center`}>
            <span className="text-sm font-bold text-white">
              {post.author.name.slice(2, 4).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900 dark:text-white">{post.author.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}>
                {post.author.tier}
              </span>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">{post.timestamp}</span>
          </div>
        </div>
        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
          <MoreHorizontal className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      <p className="text-gray-800 dark:text-gray-200 mb-4 leading-relaxed">{post.content}</p>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-1">
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
              liked ? 'text-red-500 bg-red-50 dark:bg-red-900/30' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
            <span className="text-sm font-medium">{likes}</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm font-medium">{post.comments}</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
        </div>
        <button className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Bookmark className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default function SpacePage() {
  const params = useParams();
  const spaceId = params.spaceId as string;
  const { address, isConnected } = useAccount();
  const [newPost, setNewPost] = useState('');

  const space = spaceInfo[spaceId] || { name: spaceId, description: '', members: 0, color: 'bg-gray-500' };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    setNewPost('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Space Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <Link href="/community" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg lg:hidden">
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </Link>
            <div className={`w-14 h-14 rounded-xl ${space.color} flex items-center justify-center`}>
              <span className="text-2xl font-bold text-white">{space.name[0]}</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{space.name}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{space.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <Bell className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <Settings className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {space.members} members
          </span>
        </div>
      </div>

      {/* Create Post */}
      {isConnected && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 mb-6">
          <form onSubmit={handleSubmitPost}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-white">
                  {address?.slice(2, 4).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder={`Share something in ${space.name}...`}
                  className="w-full resize-none border-none focus:outline-none text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 bg-transparent min-h-[80px]"
                />
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <button type="button" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-500 dark:text-gray-400">
                      <ImageIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={!newPost.trim()}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-400 dark:disabled:text-gray-500 text-white rounded-lg font-medium text-sm transition-colors flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Post
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Posts */}
      <div className="space-y-4">
        {mockPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
