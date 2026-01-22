import { ethers } from 'ethers';
import { logger } from './logger';

// NFTMembership ABI (minimal for reading)
const NFT_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
  'function getVotingPower(uint256 tokenId) view returns (uint256)',
  'function getTier(uint256 tokenId) view returns (uint8)',
  'function tokenData(uint256 tokenId) view returns (uint8 tier, uint256 mintedAt, uint256 points)',
  'function ownerOf(uint256 tokenId) view returns (address)',
];

// Governance ABI (minimal for reading)
const GOVERNANCE_ABI = [
  'function getVotingPower(address account) view returns (uint256)',
  'function proposalThreshold() view returns (uint256)',
  'function state(uint256 proposalId) view returns (uint8)',
];

const TIER_NAMES = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];

class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private nftContract: ethers.Contract | null = null;
  private governanceContract: ethers.Contract | null = null;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(
      process.env.RPC_URL || 'https://eth-sepolia.g.alchemy.com/v2/demo'
    );

    if (process.env.NFT_CONTRACT_ADDRESS) {
      this.nftContract = new ethers.Contract(
        process.env.NFT_CONTRACT_ADDRESS,
        NFT_ABI,
        this.provider
      );
    }

    if (process.env.GOVERNANCE_CONTRACT_ADDRESS) {
      this.governanceContract = new ethers.Contract(
        process.env.GOVERNANCE_CONTRACT_ADDRESS,
        GOVERNANCE_ABI,
        this.provider
      );
    }
  }

  async hasNFT(address: string): Promise<boolean> {
    try {
      if (!this.nftContract) {
        // Development mode - simulate NFT ownership
        logger.warn('NFT contract not configured, simulating ownership');
        return true;
      }

      const balance = await this.nftContract.balanceOf(address);
      return balance > 0n;
    } catch (error) {
      logger.error('Error checking NFT ownership:', error);
      return false;
    }
  }

  async getNFTData(address: string): Promise<{
    tokenId: number;
    tier: string;
    points: number;
  } | null> {
    try {
      if (!this.nftContract) {
        // Development mode - return mock data
        logger.warn('NFT contract not configured, returning mock data');
        return {
          tokenId: 1,
          tier: 'GOLD',
          points: 100,
        };
      }

      const balance = await this.nftContract.balanceOf(address);
      if (balance === 0n) return null;

      // Get first token owned
      const tokenId = await this.nftContract.tokenOfOwnerByIndex(address, 0);
      const tokenData = await this.nftContract.tokenData(tokenId);

      return {
        tokenId: Number(tokenId),
        tier: TIER_NAMES[tokenData.tier] || 'BRONZE',
        points: Number(tokenData.points),
      };
    } catch (error) {
      logger.error('Error getting NFT data:', error);
      return null;
    }
  }

  async getVotingPower(address: string): Promise<number> {
    try {
      if (!this.governanceContract) {
        // Development mode - return mock voting power
        logger.warn('Governance contract not configured, returning mock voting power');
        return 50;
      }

      const power = await this.governanceContract.getVotingPower(address);
      return Number(power);
    } catch (error) {
      logger.error('Error getting voting power:', error);
      return 0;
    }
  }

  async getTokenTier(tokenId: number): Promise<string> {
    try {
      if (!this.nftContract) {
        return 'BRONZE';
      }

      const tier = await this.nftContract.getTier(tokenId);
      return TIER_NAMES[tier] || 'BRONZE';
    } catch (error) {
      logger.error('Error getting token tier:', error);
      return 'BRONZE';
    }
  }

  async getAllUserTokens(address: string): Promise<number[]> {
    try {
      if (!this.nftContract) {
        return [1]; // Mock token
      }

      const balance = await this.nftContract.balanceOf(address);
      const tokens: number[] = [];

      for (let i = 0; i < balance; i++) {
        const tokenId = await this.nftContract.tokenOfOwnerByIndex(address, i);
        tokens.push(Number(tokenId));
      }

      return tokens;
    } catch (error) {
      logger.error('Error getting user tokens:', error);
      return [];
    }
  }
}

export const blockchainService = new BlockchainService();
