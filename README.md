# NFT Community Platform

A full-stack NFT-gated community platform with governance, audio rooms, and leaderboard functionality.

## Features

- **NFT-Gated Access**: Community access requires NFT membership
- **Tiered System**: Bronze, Silver, Gold, and Diamond tiers with different privileges
- **Governance**: On-chain voting with voting power based on NFT tier
- **Audio Rooms**: Real-time WebRTC voice chat
- **Leaderboard**: Points system for community engagement
- **Sign-In with Ethereum (SIWE)**: Secure wallet-based authentication

## Architecture

```
nft-community-platform/
├── blockchain/       # Smart contracts (Hardhat + Solidity)
├── backend/          # REST API (Express + Prisma + Socket.io)
├── frontend/         # Web app (Next.js 14 + wagmi)
├── audio-server/     # WebRTC signaling (Socket.io)
├── docs/             # Documentation
└── nginx/            # Reverse proxy config
```

## Tech Stack

### Blockchain
- Solidity 0.8.20
- Hardhat
- OpenZeppelin Contracts
- ERC-721 with ERC-2981 royalties

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL
- Redis + Bull for queues
- Socket.io
- JWT + SIWE authentication

### Frontend
- Next.js 14 (App Router)
- wagmi + viem
- TailwindCSS
- Framer Motion
- Zustand

### Audio Server
- Node.js
- Socket.io
- WebRTC signaling

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL
- Redis
- MetaMask or compatible wallet

### 1. Clone and Install

```bash
git clone https://github.com/your-repo/nft-community-platform.git
cd nft-community-platform

# Install all dependencies
cd blockchain && npm install && cd ..
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd audio-server && npm install && cd ..
```

### 2. Environment Setup

```bash
# Backend
cp backend/.env.example backend/.env
# Edit with your database URL, JWT secret, and contract addresses

# Frontend
cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_WS_URL=http://localhost:3001
NEXT_PUBLIC_AUDIO_WS_URL=http://localhost:3002
NEXT_PUBLIC_NFT_CONTRACT=your_contract_address
NEXT_PUBLIC_GOVERNANCE_CONTRACT=your_governance_address
EOF
```

### 3. Database Setup

```bash
cd backend
npx prisma generate
npx prisma db push
```

### 4. Deploy Contracts (Local)

```bash
cd blockchain
npm run node          # Terminal 1: Start local node
npm run deploy:local  # Terminal 2: Deploy contracts
```

### 5. Start Services

```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev

# Terminal 3: Audio Server
cd audio-server && npm run dev
```

## Smart Contracts

### NFTMembership
- ERC-721 with tiers (Bronze, Silver, Gold, Diamond)
- Whitelist minting with Merkle proof
- Public minting
- Tier upgrade functionality
- Points system
- ERC-2981 royalties

### CommunityGovernance
- OpenZeppelin Governor implementation
- Voting power based on NFT tier
- TimelockController integration
- Proposal categories

## API Endpoints

### Authentication
- `GET /api/auth/nonce/:address` - Get nonce for SIWE
- `POST /api/auth/verify` - Verify SIWE signature
- `POST /api/auth/refresh` - Refresh JWT token

### Posts
- `GET /api/posts` - List posts (tier-filtered)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post
- `POST /api/posts/:id/comments` - Add comment

### Leaderboard
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/leaderboard/tier/:tier` - Filter by tier
- `GET /api/leaderboard/rank/:address` - Get user rank

### Proposals
- `GET /api/proposals` - List proposals
- `POST /api/proposals` - Create proposal
- `POST /api/proposals/:id/vote` - Vote on proposal

### Audio Rooms
- `GET /api/audio/rooms` - List rooms
- `POST /api/audio/rooms` - Create room (Gold+)
- `POST /api/audio/rooms/:id/join` - Join room
- `POST /api/audio/rooms/:id/leave` - Leave room

## Tier System

| Tier    | Price    | Voting Power | Max Supply | Privileges |
|---------|----------|--------------|------------|------------|
| Bronze  | 0.01 ETH | 10           | 10,000     | Basic access |
| Silver  | 0.05 ETH | 25           | 5,000      | + Silver content |
| Gold    | 0.1 ETH  | 50           | 1,000      | + Create rooms |
| Diamond | 0.5 ETH  | 100          | 100        | + Full access |

## Docker Deployment

```bash
docker-compose up -d
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License
