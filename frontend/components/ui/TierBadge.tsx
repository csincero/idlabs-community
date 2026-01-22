'use client';

import { Crown, Medal, Award, Star } from 'lucide-react';

interface TierBadgeProps {
  tier: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export function TierBadge({ tier, size = 'md', showIcon = true }: TierBadgeProps) {
  const getTierConfig = (tier: string) => {
    switch (tier.toUpperCase()) {
      case 'DIAMOND':
        return {
          bg: 'bg-gradient-to-r from-cyan-400 to-blue-400',
          text: 'text-black',
          icon: Crown,
        };
      case 'GOLD':
        return {
          bg: 'bg-gradient-to-r from-yellow-500 to-yellow-400',
          text: 'text-black',
          icon: Star,
        };
      case 'SILVER':
        return {
          bg: 'bg-gradient-to-r from-gray-400 to-gray-300',
          text: 'text-black',
          icon: Medal,
        };
      case 'BRONZE':
      default:
        return {
          bg: 'bg-gradient-to-r from-amber-700 to-amber-600',
          text: 'text-white',
          icon: Award,
        };
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const config = getTierConfig(tier);
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${config.bg} ${config.text} ${sizeClasses[size]}`}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {tier.charAt(0) + tier.slice(1).toLowerCase()}
    </span>
  );
}
