'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Image as ImageIcon,
  Send,
  Bookmark,
  TrendingUp,
  Clock,
  Flame
} from 'lucide-react';

interface Post {
  id: string;
  author: {
    name: string;
    avatar: string;
    tier: 'Diamond' | 'Gold' | 'Silver' | 'Bronze';
  };
  content: string;
  image?: string;
  likes: number;
  comments: number;
  timestamp: string;
  space: string;
  isLiked?: boolean;
}

const mockPosts: Post[] = [
  {
    id: '1',
    author: { name: '0x1234...5678', avatar: 'from-violet-500 to-purple-600', tier: 'Diamond' },
    content: 'Just voted on the new governance proposal! Make sure to check it out and have your say. The community is growing stronger every day.',
    likes: 24,
    comments: 8,
    timestamp: '2h ago',
    space: 'Governance',
  },
  {
    id: '2',
    author: { name: '0xabcd...efgh', avatar: 'from-orange-500 to-red-600', tier: 'Gold' },
    content: 'New NFT drop coming next week! Who is excited? Drop a comment if you are planning to mint.',
    image: 'https://images.unsplash.com/photo-1634973357973-f2ed2657db3c?w=600&h=400&fit=crop',
    likes: 156,
    comments: 42,
    timestamp: '4h ago',
    space: 'Announcements',
  },
  {
    id: '3',
    author: { name: '0x9876...5432', avatar: 'from-green-500 to-teal-600', tier: 'Silver' },
    content: 'Anyone here trading on the secondary market? Looking for tips on when to buy and sell.',
    likes: 12,
    comments: 15,
    timestamp: '6h ago',
    space: 'Trading',
  },
  {
    id: '4',
    author: { name: '0xdef0...1234', avatar: 'from-blue-500 to-cyan-600', tier: 'Bronze' },
    content: 'Just joined the community! Excited to be part of this. What should I check out first?',
    likes: 45,
    comments: 23,
    timestamp: '8h ago',
    space: 'General',
  },
];

const tierBadges = {
  Diamond: { bg: 'bg-cyan-100 dark:bg-cyan-900/50', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-700' },
  Gold: { bg: 'bg-yellow-100 dark:bg-yellow-900/50', text: 'text-yellow-700 dark:text-yellow-300', border: 'border-yellow-200 dark:border-yellow-700' },
  Silver: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-700 dark:text-gray-300', border: 'border-gray-200 dark:border-gray-600' },
  Bronze: { bg: 'bg-orange-100 dark:bg-orange-900/50', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-700' },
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
      {/* Header */}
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
              <span className={`text-xs px-2 py-0.5 rounded-full ${badge.bg} ${badge.text} border ${badge.border}`}>
                {post.author.tier}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>{post.timestamp}</span>
              <span>·</span>
              <span className="text-violet-600 dark:text-violet-400">{post.space}</span>
            </div>
          </div>
        </div>
        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
          <MoreHorizontal className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Content */}
      <p className="text-gray-800 dark:text-gray-200 mb-4 leading-relaxed">{post.content}</p>

      {/* Image */}
      {post.image && (
        <div className="mb-4 rounded-xl overflow-hidden">
          <img src={post.image} alt="" className="w-full h-64 object-cover" />
        </div>
      )}

      {/* Actions */}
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

export default function CommunityHomePage() {
  const { address, isConnected } = useAccount();
  const [newPost, setNewPost] = useState('');
  const [filter, setFilter] = useState<'latest' | 'trending' | 'hot'>('latest');

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    // Handle post submission
    setNewPost('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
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
                  placeholder="Share something with the community..."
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

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => setFilter('latest')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            filter === 'latest'
              ? 'bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Latest
        </button>
        <button
          onClick={() => setFilter('trending')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            filter === 'trending'
              ? 'bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Trending
        </button>
        <button
          onClick={() => setFilter('hot')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            filter === 'hot'
              ? 'bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Flame className="w-4 h-4" />
          Hot
        </button>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {mockPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {/* Load More */}
      <div className="text-center py-8">
        <button className="px-6 py-2 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/30 rounded-lg font-medium transition-colors">
          Load more posts
        </button>
      </div>
    </div>
  );
}
