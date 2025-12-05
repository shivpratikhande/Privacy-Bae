# Privacy-Bae Relayer Service

Cross-chain relayer service that monitors source chain events and coordinates batched transfers to the destination chain.

## Features

- Event monitoring on source chain
- Automatic batching of transfers
- Configurable batch size and timeout
- REST API for status queries
- Automatic retry on failures

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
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

3. **Run the service**
   ```bash
   npm run dev
   ```

## Configuration

### Environment Variables

- `SOURCE_CHAIN_RPC`: RPC endpoint for source chain
- `DEST_CHAIN_RPC`: RPC endpoint for destination chain
- `SOURCE_ROUTER_ADDRESS`: SourceRouter contract address
- `DEST_ROUTER_ADDRESS`: DestRouter contract address
- `RELAYER_PRIVATE_KEY`: Private key for relayer wallet
- `BATCH_SIZE`: Minimum number of transfers per batch (default: 3)
- `BATCH_TIMEOUT_MS`: Max time to wait for batch (default: 30000ms)
- `POLL_INTERVAL_MS`: Event polling interval (default: 5000ms)
- `API_PORT`: API server port (default: 3001)
- `LOG_LEVEL`: Logging level (default: info)

## API Endpoints

### GET `/health`
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-05T10:00:00.000Z"
}
```

### GET `/api/status`
Get relayer status

**Response:**
```json
{
  "isRunning": true,
  "pendingBatchesCount": 2,
  "processedTransfersCount": 15,
  "config": {
    "batchSize": 3,
    "batchTimeoutMs": 30000,
    "pollIntervalMs": 5000
  }
}
```

### GET `/api/batches/pending`
Get all pending batches

**Response:**
```json
{
  "batches": [
    {
      "batchGroup": "0x123...",
      "transferCount": 2,
      "destToken": "0x456...",
      "transfers": [...]
    }
  ]
}
```

### GET `/api/transfer/:id`
Get transfer status by ID

**Response:**
```json
{
  "transferId": 123,
  "status": "PENDING",
  "batchGroup": "0x123...",
  "message": "Transfer is pending in batch"
}
```

### GET `/api/transfers/processed`
Get all processed transfer IDs

**Response:**
```json
{
  "count": 15,
  "transferIds": [1, 2, 3, ...]
}
```

## How It Works

1. **Event Listening**: Monitors `TransferRequested` events from SourceRouter
2. **Batching**: Groups transfers by `batchGroup` (same destination chain + token)
3. **Trigger Conditions**:
   - Batch reaches `BATCH_SIZE` transfers → process immediately
   - Batch times out after `BATCH_TIMEOUT_MS` → process anyway
4. **Cross-Chain Relay**: 
   - Calls `DestRouter.handleIncomingBatch()` with encoded transfer data
   - Calls `DestRouter.executeBatch()` to shuffle and payout
5. **Status Tracking**: Maintains processed transfer IDs and pending batches

## Batch Processing Flow

```
TransferRequested Event
        ↓
   Add to Batch
        ↓
  Size >= 3 OR Timeout?
        ↓
   Encode Batch Data
        ↓
handleIncomingBatch(data)
        ↓
   executeBatch(group)
        ↓
   Mark as Processed
```

## Logging

Logs are written to:
- Console (colored output)
- `combined.log` (all logs)
- `error.log` (errors only)

Set log level via `LOG_LEVEL` environment variable:
- `error`: Only errors
- `warn`: Warnings and errors
- `info`: General info (default)
- `debug`: Detailed debug info

## Production Deployment

### Using PM2

```bash
npm install -g pm2
npm run build
pm2 start dist/index.js --name privacy-bae-relayer
pm2 save
pm2 startup
```

### Using Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN npm run build
CMD ["node", "dist/index.js"]
```

### Using systemd

Create `/etc/systemd/system/privacy-bae-relayer.service`:

```ini
[Unit]
Description=Privacy-Bae Relayer Service
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/relayer
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Then:
```bash
sudo systemctl enable privacy-bae-relayer
sudo systemctl start privacy-bae-relayer
```

## Monitoring

### Health Checks

Set up a cron job or monitoring service to ping `/health`:

```bash
curl http://localhost:3001/health
```

### Metrics to Watch

- Pending batch count (should not grow indefinitely)
- Processed transfer count (should increase over time)
- API response times
- Error logs

## Security

- **Private Key**: Never commit `.env` file. Use secrets management in production.
- **API Access**: Consider adding authentication for production deployments
- **Rate Limiting**: Add rate limiting to prevent API abuse
- **Network Security**: Restrict access to RPC endpoints

## Troubleshooting

**Relayer not processing batches:**
- Check RPC connection: `curl $SOURCE_CHAIN_RPC -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'`
- Verify contract addresses are correct
- Ensure relayer wallet has enough gas on destination chain
- Check logs for errors: `tail -f error.log`

**Transfers stuck in PENDING:**
- Check if batch size is too large (not enough transfers to fill batch)
- Verify BATCH_TIMEOUT_MS is set appropriately
- Check relayer wallet balance for gas

**API not responding:**
- Verify API_PORT is not in use: `lsof -i :3001`
- Check firewall rules
- Review logs for startup errors

## License

MIT
