# 🚀 Deployment Guide

Complete step-by-step guide to deploy Privacy-Bae from scratch.

## Prerequisites

- [ ] Node.js 18+ installed
- [ ] MetaMask or another Web3 wallet
- [ ] Test ETH on Polygon Mumbai testnet ([Faucet](https://faucet.polygon.technology/))
- [ ] Test ETH on Arbitrum Sepolia testnet ([Faucet](https://faucet.quicknode.com/arbitrum/sepolia))
- [ ] Private key for deployment wallet
- [ ] (Optional) Polygonscan and Arbiscan API keys for verification
- [ ] (Optional) WalletConnect Project ID from [cloud.walletconnect.com](https://cloud.walletconnect.com/)

## Step 1: Install Dependencies

```bash
cd Privacy-Bae
npm install
```

This will install all dependencies for all packages in the monorepo.

## Step 2: Deploy Smart Contracts

### 2.1 Configure Contracts

Create `packages/contracts/.env`:

```env
# Deployer private key (must have testnet ETH on both chains)
PRIVATE_KEY=your_private_key_here

# RPC URLs
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc

# Optional: for contract verification
POLYGONSCAN_API_KEY=your_polygonscan_api_key
ARBISCAN_API_KEY=your_arbiscan_api_key
```

### 2.2 Deploy to Source Chain (Polygon Mumbai)

```bash
cd packages/contracts
npx hardhat run scripts/deploySource.ts --network mumbai
```

**Save the output!** You'll need:
- `SOURCE_ROUTER_ADDRESS`
- `SOURCE_TOKEN_ADDRESS`

Example output:
```
SourceRouter deployed to: 0x1234567890123456789012345678901234567890
MockToken deployed to: 0xabcdefabcdefabcdefabcdefabcdefabcdef
```

### 2.3 Deploy to Destination Chain (Arbitrum Sepolia)

```bash
npx hardhat run scripts/deployDest.ts --network arbitrumSepolia
```

**Save the output!** You'll need:
- `DEST_ROUTER_ADDRESS`
- `DEST_TOKEN_ADDRESS`
- `RELAYER_ADDRESS` (your deployer address by default)

### 2.4 Fund the Destination Router

The DestRouter needs tokens to pay out to recipients. You can:

**Option A: Via Hardhat Console**
```bash
npx hardhat console --network arbitrumSepolia
```

```javascript
const MockToken = await ethers.getContractFactory("MockToken");
const token = await MockToken.attach("DEST_TOKEN_ADDRESS");
const destRouter = await ethers.getContractAt("DestRouter", "DEST_ROUTER_ADDRESS");

// Approve and fund with 10,000 tokens
await token.approve(destRouter.address, ethers.parseEther("10000"));
await destRouter.fundRouter(token.address, ethers.parseEther("10000"));
```

**Option B: Use the deployed script** (the deploy script already does this with 10k tokens)

## Step 3: Configure and Start Relayer

### 3.1 Configure Relayer

Create `packages/relayer/.env`:

```env
# RPC URLs
SOURCE_CHAIN_RPC=https://rpc-mumbai.maticvigil.com
DEST_CHAIN_RPC=https://sepolia-rollup.arbitrum.io/rpc

# Contract addresses from deployment
SOURCE_ROUTER_ADDRESS=0x...  # From Step 2.2
DEST_ROUTER_ADDRESS=0x...    # From Step 2.3

# Relayer private key (must have gas on destination chain)
RELAYER_PRIVATE_KEY=your_relayer_private_key

# Batch configuration
BATCH_SIZE=3
BATCH_TIMEOUT_MS=30000
POLL_INTERVAL_MS=5000

# API
API_PORT=3001
LOG_LEVEL=info
```

⚠️ **Important**: The `RELAYER_PRIVATE_KEY` wallet must:
- Have testnet ETH on Arbitrum Sepolia for gas
- Match the `RELAYER_ADDRESS` set in DestRouter deployment

### 3.2 Start the Relayer

```bash
cd packages/relayer
npm run dev
```

You should see:
```
[info]: Starting Privacy-Bae Relayer Service...
[info]: Relayer address: 0x...
[info]: Source Chain: mumbai (Chain ID: 80001)
[info]: Destination Chain: arbitrum-sepolia (Chain ID: 421614)
[info]: Listening for TransferRequested events...
[info]: API server listening on port 3001
```

**Leave this terminal running!**

## Step 4: Configure and Start Frontend

### 4.1 Configure Frontend

Create `packages/frontend/.env.local`:

```env
# Contract addresses from deployment
NEXT_PUBLIC_SOURCE_ROUTER_ADDRESS=0x...  # From Step 2.2
NEXT_PUBLIC_DEST_ROUTER_ADDRESS=0x...    # From Step 2.3
NEXT_PUBLIC_SOURCE_TOKEN_ADDRESS=0x...   # From Step 2.2
NEXT_PUBLIC_DEST_TOKEN_ADDRESS=0x...     # From Step 2.3

# Relayer API URL
NEXT_PUBLIC_RELAYER_API_URL=http://localhost:3001

# WalletConnect Project ID (optional, but recommended)
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
```

### 4.2 Start the Frontend

In a new terminal:

```bash
cd packages/frontend
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## Step 5: Test the Flow

### 5.1 Get Test Tokens

You'll need test tokens on Polygon Mumbai. Use the deployed MockToken:

**Via Hardhat Console:**
```bash
cd packages/contracts
npx hardhat console --network mumbai
```

```javascript
const MockToken = await ethers.getContractFactory("MockToken");
const token = await MockToken.attach("SOURCE_TOKEN_ADDRESS");

// Mint 1000 tokens to your wallet
await token.mint("YOUR_WALLET_ADDRESS", ethers.parseEther("1000"));
```

### 5.2 Send a Private Transfer

1. Open [http://localhost:3000](http://localhost:3000)
2. Connect your wallet (MetaMask)
3. Make sure you're on Polygon Mumbai network
4. Fill in the form:
   - **From Chain**: Polygon Mumbai
   - **To Chain**: Arbitrum Sepolia
   - **Amount**: 10 (or any amount you have)
   - **Recipient**: Any address (can be your own address)
5. Click "Send Privately"
6. Approve the token spend in MetaMask (first time only)
7. Confirm the deposit transaction
8. Save the **Transfer ID** from the success message

### 5.3 Check Status

1. Go to the **Status** page
2. Enter your Transfer ID
3. Click "Check Status"
4. You should see:
   - Status: `PENDING` → waiting for batch
   - Status: `PROCESSED` → batch executed

### 5.4 Verify on Destination Chain

Switch MetaMask to Arbitrum Sepolia and check the recipient address balance:

```javascript
// Via Hardhat console on arbitrumSepolia network
const token = await MockToken.attach("DEST_TOKEN_ADDRESS");
await token.balanceOf("RECIPIENT_ADDRESS");
```

Or use Arbiscan: `https://sepolia.arbiscan.io/address/RECIPIENT_ADDRESS`

## Troubleshooting

### Issue: "Cannot find contract addresses"

**Solution**: Make sure all environment variables are set correctly in `.env.local` with the `NEXT_PUBLIC_` prefix.

### Issue: Relayer not processing batches

**Solutions**:
1. Check relayer logs for errors
2. Verify relayer wallet has gas on Arbitrum Sepolia
3. Ensure contract addresses are correct
4. Check RPC URLs are accessible

### Issue: Transfer stuck in PENDING

**Solutions**:
1. Wait for batch timeout (30 seconds by default)
2. Send more transfers to fill the batch (needs 3 transfers)
3. Reduce `BATCH_SIZE` in relayer config to 2

### Issue: Transaction fails with "Insufficient balance"

**Solution**: Make sure you minted test tokens to your wallet (Step 5.1)

### Issue: "Invalid recipient address"

**Solution**: Use a valid Ethereum address starting with `0x` (42 characters total)

## Production Deployment

### Smart Contracts
- Deploy to mainnet networks (NOT testnets)
- Verify contracts on Etherscan/Arbiscan
- Use a multisig for contract ownership
- Audit contracts before mainnet deployment

### Relayer
- Use a secrets manager (AWS Secrets Manager, HashiCorp Vault)
- Deploy with PM2 or Docker
- Set up monitoring and alerts
- Use a dedicated server with high uptime
- Consider deploying multiple relayers for redundancy

### Frontend
- Deploy to Vercel, Netlify, or your own hosting
- Set environment variables in hosting platform
- Configure custom domain
- Enable analytics and error tracking

### Security Checklist
- [ ] Never commit private keys or `.env` files
- [ ] Use hardware wallets for mainnet deployments
- [ ] Enable 2FA on all services
- [ ] Regular security audits
- [ ] Set up monitoring and alerting
- [ ] Document disaster recovery procedures

## Next Steps

1. **Test thoroughly** with multiple transfers
2. **Experiment** with different batch sizes
3. **Integrate the SDK** into your own dapp
4. **Join the community** and contribute improvements
5. **Read the docs** in each package's README

## Quick Reference

### Deployed Contract Addresses

Save these after deployment:

| Contract | Network | Address |
|----------|---------|---------|
| SourceRouter | Polygon Mumbai | 0x... |
| DestRouter | Arbitrum Sepolia | 0x... |
| Source Token | Polygon Mumbai | 0x... |
| Dest Token | Arbitrum Sepolia | 0x... |

### Service URLs

- Frontend: http://localhost:3000
- Relayer API: http://localhost:3001
- Relayer Health: http://localhost:3001/health

### Useful Commands

```bash
# Start everything in development
npm run dev:relayer    # In terminal 1
npm run dev:frontend   # In terminal 2

# Build everything
npm run build

# Deploy contracts
npm run deploy:source  # Polygon Mumbai
npm run deploy:dest    # Arbitrum Sepolia

# Test contracts
npm run test:contracts
```

---

🎉 **Congratulations!** You now have a fully functional cross-chain private payment system running!
