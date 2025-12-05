# Privacy-Bae Smart Contracts

Solidity smart contracts for cross-chain private payments.

## Contracts

### SourceRouter.sol
Deployed on the source chain (e.g., Polygon Mumbai). Handles:
- Token deposits from users
- Escrow of funds
- Emission of `TransferRequested` events

### DestRouter.sol
Deployed on the destination chain (e.g., Arbitrum Sepolia). Handles:
- Receipt of batched transfers from relayer
- Shuffling of transactions for privacy
- Execution of payouts to recipients

### MockToken.sol
ERC20 token for testing purposes.

## Deployment

### Prerequisites
1. Fill in `.env` file with your configuration
2. Ensure you have testnet tokens for gas

### Deploy to Source Chain
```bash
npx hardhat run scripts/deploySource.ts --network mumbai
```

### Deploy to Destination Chain
```bash
npx hardhat run scripts/deployDest.ts --network arbitrumSepolia
```

## Testing
```bash
npx hardhat test
```

## Contract Verification
```bash
npx hardhat verify --network mumbai DEPLOYED_ADDRESS
```

## Architecture

### SourceRouter Events
- `TransferRequested`: Emitted when a user deposits tokens

### DestRouter Functions
- `handleIncomingBatch`: Receives batched transfer data from relayer
- `executeBatch`: Shuffles and executes payouts
- `fundRouter`: Allows funding the router with tokens

## Security Features
- ReentrancyGuard on all external functions
- SafeERC20 for token transfers
- Access control (Ownable, relayer-only functions)
- Emergency withdrawal function

## Gas Optimization
- Batch processing reduces per-transfer gas costs
- Single event emission per deposit
- Efficient storage layout
