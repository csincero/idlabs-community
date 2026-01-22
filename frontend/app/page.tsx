'use client';

import Link from 'next/link';
import { Shield, Users, Mic, Vote, Trophy, ArrowRight, Sparkles } from 'lucide-react';
import { ConnectButton } from '@/components/ui/ConnectButton';

const features = [
  {
    icon: Shield,
    title: 'NFT-Gated Access',
    description: 'Exclusive access based on your NFT membership tier',
  },
  {
    icon: Users,
    title: 'Tiered Community',
    description: 'Bronze, Silver, Gold, and Diamond membership levels',
  },
  {
    icon: Mic,
    title: 'Audio Rooms',
    description: 'Real-time voice chat with fellow community members',
  },
  {
    icon: Vote,
    title: 'On-Chain Governance',
    description: 'Vote on proposals with voting power based on your tier',
  },
  {
    icon: Trophy,
    title: 'Leaderboard',
    description: 'Earn points and climb the community rankings',
  },
  {
    icon: Sparkles,
    title: 'Exclusive Content',
    description: 'Access premium content and early announcements',
  },
];

const tiers = [
  { name: 'Bronze', price: '0.01 MATIC', power: 10, bg: 'bg-gradient-to-r from-amber-700 to-amber-600', text: 'text-amber-100' },
  { name: 'Silver', price: '0.05 MATIC', power: 25, bg: 'bg-gradient-to-r from-gray-400 to-gray-300', text: 'text-gray-900' },
  { name: 'Gold', price: '0.1 MATIC', power: 50, bg: 'bg-gradient-to-r from-yellow-500 to-yellow-400', text: 'text-yellow-900' },
  { name: 'Diamond', price: '0.5 MATIC', power: 100, bg: 'bg-gradient-to-r from-cyan-400 to-purple-500', text: 'text-white' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-gray-400">Live on Polygon Network</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                NFT Community
              </span>
              <br />
              <span className="text-white">Platform</span>
            </h1>

            <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join an exclusive community powered by NFT membership.
              Access tiered content, participate in governance, and connect with fellow holders.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <ConnectButton />
              <Link
                href="/community"
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#5865f2] hover:bg-[#4752c4] text-white font-semibold transition-colors"
              >
                Enter Community
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16 max-w-lg mx-auto">
              {[
                { label: 'Members', value: '1,234+' },
                { label: 'Audio Rooms', value: '56' },
                { label: 'Proposals', value: '89' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="text-gray-500 text-sm mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              Platform{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                Features
              </span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Everything you need to build and engage with your NFT community
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-white/10 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiers Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              Membership{' '}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                Tiers
              </span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Choose your tier and unlock exclusive benefits
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map((tier, index) => (
              <div
                key={tier.name}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:scale-105 transition-transform duration-300 text-center"
              >
                <div className={`inline-block px-4 py-2 rounded-full ${tier.bg} ${tier.text} font-bold mb-4`}>
                  {tier.name}
                </div>
                <p className="text-2xl font-bold text-white mb-2">{tier.price}</p>
                <p className="text-gray-400 mb-4">
                  Voting Power: <span className="text-cyan-400 font-semibold">{tier.power}</span>
                </p>
                <div className="pt-4 border-t border-white/10">
                  <ul className="text-sm text-gray-400 space-y-2 text-left">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      Access to community
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      Audio room participation
                    </li>
                    {index >= 1 && (
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        Create audio rooms
                      </li>
                    )}
                    {index >= 2 && (
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                        Submit proposals
                      </li>
                    )}
                    {index >= 3 && (
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                        VIP benefits
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="p-10 rounded-3xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-white/10 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              Ready to{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                Join
              </span>
              ?
            </h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Connect your wallet and verify your NFT membership to access the community.
            </p>
            <ConnectButton />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center text-gray-500 text-sm">
          NFT Community Platform - Built on Polygon
        </div>
      </footer>
    </div>
  );
}
