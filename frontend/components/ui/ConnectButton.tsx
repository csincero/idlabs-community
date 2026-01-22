'use client';

import { useState, useEffect } from 'react';
import { useAccount, useConnect, useDisconnect, useContractRead } from 'wagmi';
import { Wallet, LogOut, Loader2, CheckCircle, XCircle } from 'lucide-react';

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

export function ConnectButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isLoading: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const [mounted, setMounted] = useState(false);

  // Check NFT balance on-chain
  const { data: nftBalance, isLoading: isCheckingNFT } = useContractRead({
    address: NFT_CONTRACT,
    abi: NFT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    enabled: !!address && !!NFT_CONTRACT,
  });

  const hasNFT = nftBalance !== undefined && Number(nftBalance) > 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleConnect = async () => {
    const connector = connectors[0];
    if (connector) {
      connect({ connector });
    }
  };

  const handleDisconnect = () => {
    disconnect();
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold opacity-50">
        <Wallet className="w-5 h-5" />
        Connect Wallet
      </button>
    );
  }

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        {/* NFT Status */}
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${
          isCheckingNFT
            ? 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-400'
            : hasNFT
              ? 'bg-green-500/20 border border-green-500/30 text-green-400'
              : 'bg-red-500/20 border border-red-500/30 text-red-400'
        }`}>
          {isCheckingNFT ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Checking...
            </>
          ) : hasNFT ? (
            <>
              <CheckCircle className="w-4 h-4" />
              NFT Holder
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4" />
              No NFT
            </>
          )}
        </div>

        {/* Address */}
        <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium">
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
        </div>

        {/* Disconnect */}
        <button
          onClick={handleDisconnect}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
          title="Disconnect"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      {isConnecting ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="w-5 h-5" />
          Connect Wallet
        </>
      )}
    </button>
  );
}
