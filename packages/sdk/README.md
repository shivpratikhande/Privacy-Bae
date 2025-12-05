# Privacy-Bae SDK

TypeScript SDK for integrating Privacy-Bae private cross-chain payments into your dapp.

## Installation

```bash
npm install @privacy-bae/sdk ethers
```

## Quick Start

```typescript
import { PrivacyBaeSDK } from '@privacy-bae/sdk';
import { ethers } from 'ethers';

// Get signer from wallet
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
  recipient: '0xRecipientAddress...',
  signer,
});

console.log('Transfer submitted!');
console.log('Transfer ID:', result.transferId);
console.log('Transaction:', result.txHash);
```

## API Reference

### `sendPrivate(params: SendPrivateParams): Promise<SendPrivateResult>`

Sends tokens privately from one chain to another.

**Parameters:**
- `fromChainRpc` (string): RPC URL of the source chain
- `fromRouterAddress` (string): Address of the SourceRouter contract
- `tokenAddress` (string): Address of the token to send
- `amount` (string): Amount in wei (use `ethers.parseEther()` to convert)
- `destChainId` (number): Chain ID of the destination
- `destTokenAddress` (string): Token address on destination chain
- `recipient` (string): Recipient address on destination chain
- `signer` (Signer): ethers.js Signer instance

**Returns:**
```typescript
{
  transferId: number;      // Unique transfer ID
  txHash: string;          // Transaction hash
  batchGroup: string;      // Batch group identifier
  timestamp: number;       // Transfer timestamp
}
```

**Example:**
```typescript
const result = await PrivacyBaeSDK.sendPrivate({
  fromChainRpc: 'https://rpc-mumbai.maticvigil.com',
  fromRouterAddress: '0x123...',
  tokenAddress: '0x456...',
  amount: '1000000000000000000', // 1 token
  destChainId: 421614,
  destTokenAddress: '0x789...',
  recipient: '0xabc...',
  signer: await provider.getSigner(),
});
```

### `getTransferStatus(transferId: number, relayerApiUrl: string): Promise<TransferStatus>`

Checks the status of a transfer.

**Parameters:**
- `transferId` (number): Transfer ID returned from `sendPrivate()`
- `relayerApiUrl` (string): URL of the relayer API (e.g., `http://localhost:3001`)

**Returns:**
```typescript
{
  transferId: number;
  status: 'UNKNOWN' | 'PENDING' | 'PROCESSED' | 'EXECUTED';
  message?: string;
  batchGroup?: string;
}
```

**Example:**
```typescript
const status = await PrivacyBaeSDK.getTransferStatus(
  123,
  'http://localhost:3001'
);

if (status.status === 'EXECUTED') {
  console.log('Transfer complete!');
}
```

### `getTransferDetails(transferId: number, sourceRouterAddress: string, provider: Provider): Promise<TransferDetails>`

Retrieves on-chain transfer details from the source chain.

**Parameters:**
- `transferId` (number): Transfer ID
- `sourceRouterAddress` (string): Address of the SourceRouter contract
- `provider` (Provider): ethers.js Provider instance

**Returns:**
```typescript
{
  sender: string;
  token: string;
  amount: string;
  destChainId: number;
  destToken: string;
  recipient: string;
  batchGroup: string;
  timestamp: number;
}
```

### `computeBatchGroup(destChainId: number, destToken: string): string`

Computes the batch group hash for a destination chain and token.

**Parameters:**
- `destChainId` (number): Destination chain ID
- `destToken` (string): Destination token address

**Returns:** Batch group hash (string)

## Error Handling

```typescript
try {
  const result = await PrivacyBaeSDK.sendPrivate(params);
} catch (error) {
  if (error.message.includes('Insufficient balance')) {
    console.error('Not enough tokens');
  } else if (error.message.includes('User rejected')) {
    console.error('Transaction cancelled');
  } else {
    console.error('Transfer failed:', error);
  }
}
```

## Advanced Usage

### Checking Approval Before Transfer

```typescript
import { ethers } from 'ethers';

const tokenContract = new ethers.Contract(
  tokenAddress,
  ['function allowance(address,address) view returns (uint256)'],
  provider
);

const allowance = await tokenContract.allowance(
  signerAddress,
  routerAddress
);

if (allowance < amount) {
  console.log('Need approval first');
}
```

### Monitoring Transfer Progress

```typescript
const transferId = result.transferId;

// Poll every 5 seconds
const interval = setInterval(async () => {
  const status = await PrivacyBaeSDK.getTransferStatus(
    transferId,
    relayerApiUrl
  );
  
  console.log('Status:', status.status);
  
  if (status.status === 'EXECUTED') {
    clearInterval(interval);
    console.log('Transfer complete!');
  }
}, 5000);
```

## TypeScript Types

All types are exported:

```typescript
import {
  SendPrivateParams,
  SendPrivateResult,
  TransferStatus,
  TransferDetails,
} from '@privacy-bae/sdk';
```

## Requirements

- ethers.js v6+
- Node.js 18+ or modern browser with Web3 wallet

## License

MIT
