# Privacy-Bae 🔒

**End-to-end cross-chain private payment router with TypeScript SDK**

Privacy-Bae enables private token transfers across EVM chains using transaction batching and randomized execution. Users can send tokens from Chain A to Chain B with enhanced privacy through batch obfuscation, and developers can integrate private payments into their dapps using a simple `sendPrivate()` function.

## 🌟 Features

- **Cross-Chain Transfers**: Send tokens between different EVM chains (Polygon Mumbai ↔ Arbitrum Sepolia)
- **Privacy Through Batching**: Transactions are grouped and shuffled for obfuscation
- **Simple SDK**: Easy-to-use TypeScript SDK for dapp integration
- **Full Stack**: Smart contracts, relayer service, and frontend UI
- **Real-time Status**: Track your transfer through the batching and execution process

## 📁 Project Structure

```
Privacy-Bae/
├── packages/
│   ├── contracts/       # Solidity smart contracts (SourceRouter, DestRouter)
│   ├── relayer/         # Node.js relayer service for cross-chain messaging
│   ├── sdk/             # TypeScript SDK for easy integration
│   └── frontend/        # Next.js web application
└── package.json         # Workspace configuration
```

## 🏗️ Architecture

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐       ┌─────────────┐       ┌──────────────┐
│             │       │              │       │             │       │             │       │              │
│  User       │──────▶│ SourceRouter │──────▶│   Relayer   │──────▶│ DestRouter  │──────▶│  Recipient   │
│  Wallet     │       │  (Chain A)   │       │   Service   │       │  (Chain B)  │       │   Wallet     │
│             │       │              │       │             │       │             │       │              │
└─────────────┘       └──────────────┘       └─────────────┘       └─────────────┘       └──────────────┘
     │                      │                      │                      │                      │
     │                      │                      │                      │                      │
     │  1. Deposit          │  2. Event            │  3. Batch            │  4. Shuffled         │
     │     Tokens           │     Emitted          │     & Send           │     Payout           │
```

### How It Works

1. **Deposit**: User deposits tokens on SourceRouter (Chain A)
2. **Event Capture**: Relayer listens for TransferRequested events
3. **Batching**: Relayer groups transfers with the same destination
4. **Cross-Chain Message**: Relayer sends batched data to DestRouter (Chain B)
5. **Shuffled Execution**: DestRouter randomizes and executes payouts
6. **Privacy**: Batching + randomization obfuscates individual transfers

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MetaMask or another Web3 wallet
- Test tokens on Polygon Mumbai and/or Arbitrum Sepolia testnets

### Installation

1. **Clone the repository**
   ```bash
   cd Privacy-Bae
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy the example env files and fill in your values:
   ```bash
   cp packages/contracts/.env.example packages/contracts/.env
   cp packages/relayer/.env.example packages/relayer/.env
   cp packages/frontend/.env.example packages/frontend/.env.local
   ```

### Deployment

#### 1. Deploy Smart Contracts

**Deploy to Source Chain (Polygon Mumbai):**
```bash
cd packages/contracts
npx hardhat run scripts/deploySource.ts --network mumbai
```

**Deploy to Destination Chain (Arbitrum Sepolia):**
```bash
npx hardhat run scripts/deployDest.ts --network arbitrumSepolia
```

Save the deployed contract addresses and update your `.env` files.

#### 2. Start the Relayer Service

```bash
cd packages/relayer
npm run dev
```

The relayer will start listening for events on the source chain and relaying them to the destination chain.

#### 3. Start the Frontend

```bash
cd packages/frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📚 SDK Usage

Integrate Privacy-Bae into your dapp:

```typescript
import { PrivacyBaeSDK } from '@privacy-bae/sdk';
import { ethers } from 'ethers';

// Get signer from your wallet
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();

// Send a private transfer
const result = await PrivacyBaeSDK.sendPrivate({
  fromChainRpc: 'https://rpc-mumbai.maticvigil.com',
  fromRouterAddress: '0x...',
  tokenAddress: '0x...',
  amount: ethers.parseEther('10').toString(),
  destChainId: 421614,
  destTokenAddress: '0x...',
  recipient: '0x...',
  signer,
});

console.log('Transfer ID:', result.transferId);
console.log('Transaction Hash:', result.txHash);

// Check transfer status
const status = await PrivacyBaeSDK.getTransferStatus(
  result.transferId,
  'http://localhost:3001'
);

console.log('Status:', status.status); // PENDING, PROCESSED, or EXECUTED
```

## 🔧 Configuration

### Contracts (`packages/contracts/.env`)

```env
PRIVATE_KEY=your_private_key
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
SOURCE_ROUTER_ADDRESS=0x...
DEST_ROUTER_ADDRESS=0x...
RELAYER_ADDRESS=0x...
```

### Relayer (`packages/relayer/.env`)

```env
SOURCE_CHAIN_RPC=https://rpc-mumbai.maticvigil.com
DEST_CHAIN_RPC=https://sepolia-rollup.arbitrum.io/rpc
SOURCE_ROUTER_ADDRESS=0x...
DEST_ROUTER_ADDRESS=0x...
RELAYER_PRIVATE_KEY=0x...
BATCH_SIZE=3
BATCH_TIMEOUT_MS=30000
API_PORT=3001
```

### Frontend (`packages/frontend/.env.local`)

```env
NEXT_PUBLIC_SOURCE_ROUTER_ADDRESS=0x...
NEXT_PUBLIC_DEST_ROUTER_ADDRESS=0x...
NEXT_PUBLIC_SOURCE_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_DEST_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_RELAYER_API_URL=http://localhost:3001
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
```

## 🧪 Testing

### Test the Contracts

```bash
cd packages/contracts
npx hardhat test
```

### Test End-to-End Flow

1. Start the relayer service
2. Start the frontend
3. Connect your wallet with test tokens
4. Send a private transfer
5. Check the status page to see your transfer progress

## 🔒 Privacy Features

- **Transaction Batching**: Multiple transfers grouped together
- **Randomized Execution**: Payouts shuffled before execution
- **Timing Obfuscation**: Batch delays add unpredictability
- **Cross-Chain**: Additional complexity for transaction tracking

## 🎯 Future Enhancements

- [ ] Zero-knowledge proof integration (zk-SNARKs)
- [ ] Shielded pools (Tornado Cash style)
- [ ] Support for more chains (Ethereum, Optimism, etc.)
- [ ] Real Axelar/LayerZero integration
- [ ] Decentralized relayer network
- [ ] Privacy-preserving notifications

## 📖 Documentation

- [How It Works](http://localhost:3000/how-it-works) - Detailed explanation of the system
- [SDK Documentation](packages/sdk/README.md) - SDK API reference
- [Smart Contracts](packages/contracts/README.md) - Contract documentation

## 🛠️ Technology Stack

- **Smart Contracts**: Solidity 0.8.20, OpenZeppelin, Hardhat
- **Relayer**: Node.js, TypeScript, ethers.js, Express
- **Frontend**: Next.js 14, React, TailwindCSS, wagmi, RainbowKit
- **SDK**: TypeScript, ethers.js

## 🔐 Security Considerations

⚠️ **This is a v1 demo/proof-of-concept**

- The shuffling algorithm uses pseudo-randomness (not cryptographically secure)
- The relayer is centralized (single point of trust)
- No formal audit has been conducted
- Use only on testnets with test tokens

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For questions or issues, please open an issue on GitHub.

---

Built with 🔒 by Privacy-Bae Team
