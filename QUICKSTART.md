# ⚡ Quick Start Guide

Get Privacy-Bae running in 5 minutes!

## What You'll Get

- ✅ Smart contracts deployed on testnets
- ✅ Relayer service running locally
- ✅ Web interface for sending private transfers
- ✅ SDK ready for integration

## Prerequisites

```bash
# Check you have Node.js 18+
node --version

# Install dependencies
npm install
```

You'll also need:
- MetaMask wallet
- Test ETH on Polygon Mumbai ([Get testnet ETH](https://faucet.polygon.technology/))
- Test ETH on Arbitrum Sepolia ([Get testnet ETH](https://faucet.quicknode.com/arbitrum/sepolia))

## 1. Deploy Contracts (2 minutes)

### Setup environment
```bash
cd packages/contracts
cp .env.example .env
```

Edit `.env` and add your `PRIVATE_KEY` (wallet with testnet ETH).

### Deploy to both chains
```bash
# Deploy to Polygon Mumbai
npx hardhat run scripts/deploySource.ts --network mumbai

# Deploy to Arbitrum Sepolia  
npx hardhat run scripts/deployDest.ts --network arbitrumSepolia
```

**📝 Save the addresses printed!** You'll need them next.

## 2. Start Relayer (1 minute)

```bash
cd packages/relayer
cp .env.example .env
```

Edit `.env` with your deployed addresses:
```env
SOURCE_ROUTER_ADDRESS=0x...  # from step 1
DEST_ROUTER_ADDRESS=0x...    # from step 1
RELAYER_PRIVATE_KEY=0x...    # your key (needs gas on Arbitrum)
```

Start it:
```bash
npm run dev
```

✅ Should see: `"Listening for TransferRequested events..."`

## 3. Start Frontend (1 minute)

In a new terminal:

```bash
cd packages/frontend
cp .env.example .env.local
```

Edit `.env.local` with addresses from step 1:
```env
NEXT_PUBLIC_SOURCE_ROUTER_ADDRESS=0x...
NEXT_PUBLIC_DEST_ROUTER_ADDRESS=0x...
NEXT_PUBLIC_SOURCE_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_DEST_TOKEN_ADDRESS=0x...
```

Start it:
```bash
npm run dev
```

✅ Open http://localhost:3000

## 4. Get Test Tokens (1 minute)

```bash
cd packages/contracts
npx hardhat console --network mumbai
```

In the console:
```javascript
const MockToken = await ethers.getContractFactory("MockToken");
const token = await MockToken.attach("YOUR_SOURCE_TOKEN_ADDRESS");
await token.mint("YOUR_WALLET_ADDRESS", ethers.parseEther("1000"));
```

## 5. Send Your First Private Transfer! 🎉

1. Go to http://localhost:3000
2. Connect your wallet
3. Fill the form:
   - From: Polygon Mumbai
   - To: Arbitrum Sepolia
   - Amount: 10
   - Recipient: (any address)
4. Click "Send Privately"
5. Approve + confirm in MetaMask

Watch the relayer terminal - you'll see it batch and process your transfer!

## Check Status

Go to the **Status** page and enter your transfer ID to track it through:
- 📤 PENDING → Waiting for batch
- 🔄 PROCESSED → Batched with others
- ✅ EXECUTED → Delivered privately!

## Next Steps

### For Users
- Try sending multiple transfers to see batching in action
- Check the "How It Works" page to understand the privacy features

### For Developers
- Check out the SDK:
  ```typescript
  import { PrivacyBaeSDK } from '@privacy-bae/sdk';
  await PrivacyBaeSDK.sendPrivate({ ... });
  ```
- Read [packages/sdk/README.md](packages/sdk/README.md) for integration guide
- Explore the contracts in [packages/contracts/contracts/](packages/contracts/contracts/)

## Troubleshooting

**"Insufficient balance"** → Mint tokens (see step 4)

**"Switch to source chain"** → Change MetaMask to Polygon Mumbai

**Transfer stuck** → Wait 30 seconds for batch timeout, or send 2 more transfers

**Relayer not working** → Check it has gas on Arbitrum Sepolia

## Architecture

```
User → SourceRouter (Mumbai) → Relayer → DestRouter (Sepolia) → Recipient
         [Escrow]                [Batch]    [Shuffle + Payout]
```

## What's Happening?

1. **You deposit** tokens on Mumbai
2. **Relayer watches** for your transfer
3. **Groups it** with other transfers (privacy!)
4. **Sends batch** to Sepolia
5. **Shuffles order** (more privacy!)
6. **Pays out** to recipients

The batching + shuffling makes it hard to link your deposit to the final payout. That's the privacy layer!

## Learn More

- 📖 [Full Documentation](README.md)
- 🚀 [Deployment Guide](DEPLOYMENT.md)
- 💻 [SDK Documentation](packages/sdk/README.md)
- 🔧 [Relayer Documentation](packages/relayer/README.md)

---

**Built something cool with Privacy-Bae?** Share it with us!
