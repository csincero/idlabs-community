'use client';

import { useEffect, useState } from 'react';
import { useAccount, useContractRead } from 'wagmi';
import { useUserStore } from '@/stores/user';

const NFT_CONTRACT = process.env.NEXT_PUBLIC_NFT_CONTRACT as `0x${string}`;

const NFT_ABI = [
  {
    inputs: [{ name: 'owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export function useNFT() {
  const { address, isConnected } = useAccount();
  const { user, isAuthenticated } = useUserStore();
  const [hasNFT, setHasNFT] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { data: balance } = useContractRead({
    address: NFT_CONTRACT,
    abi: NFT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    enabled: !!address && !!NFT_CONTRACT,
  });

  useEffect(() => {
    if (!isConnected) {
      setHasNFT(false);
      setIsLoading(false);
      return;
    }

    // If authenticated, use backend data
    if (isAuthenticated && user?.tokenId) {
      setHasNFT(true);
      setIsLoading(false);
      return;
    }

    // Otherwise check on-chain
    if (balance !== undefined) {
      setHasNFT(balance > 0n);
      setIsLoading(false);
    }
  }, [isConnected, isAuthenticated, user, balance]);

  return {
    hasNFT,
    isLoading,
    tokenId: user?.tokenId,
    tier: user?.tier,
    votingPower: user?.tier
      ? user.tier === 'DIAMOND'
        ? 100
        : user.tier === 'GOLD'
        ? 50
        : user.tier === 'SILVER'
        ? 25
        : 10
      : 0,
  };
}
