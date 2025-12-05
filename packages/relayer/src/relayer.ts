import { ethers } from "ethers";
import { logger } from "./logger";

// ABIs for the router contracts
const SOURCE_ROUTER_ABI = [
  "event TransferRequested(uint256 indexed transferId, address indexed sender, address token, uint256 amount, uint256 destChainId, address destToken, address recipient, bytes32 batchGroup, uint256 timestamp)",
  "function getTransfer(uint256 transferId) view returns (tuple(address sender, address token, uint256 amount, uint256 destChainId, address destToken, address recipient, bytes32 batchGroup, uint256 timestamp))",
];

const DEST_ROUTER_ABI = [
  "function handleIncomingBatch(bytes calldata batchData) external",
  "function executeBatch(bytes32 batchGroup) external",
  "function getPendingCount(bytes32 batchGroup) view returns (uint256)",
  "function minBatchSize() view returns (uint256)",
];

interface PendingTransfer {
  transferId: number;
  sender: string;
  token: string;
  amount: bigint;
  destChainId: bigint;
  destToken: string;
  recipient: string;
  batchGroup: string;
  timestamp: bigint;
}

interface BatchGroup {
  batchGroup: string;
  transfers: PendingTransfer[];
  destToken: string;
}

export class RelayerService {
  private sourceContract: ethers.Contract;
  private destContract: ethers.Contract;
  private pendingBatches: Map<string, BatchGroup> = new Map();
  private processedTransfers: Set<number> = new Set();
  private batchInterval: NodeJS.Timeout | null = null;
  private isRunning: boolean = false;

  // Configuration
  private readonly BATCH_SIZE = parseInt(process.env.BATCH_SIZE || "3");
  private readonly BATCH_TIMEOUT_MS = parseInt(process.env.BATCH_TIMEOUT_MS || "30000"); // 30 seconds
  private readonly POLL_INTERVAL_MS = parseInt(process.env.POLL_INTERVAL_MS || "5000"); // 5 seconds

  constructor(
    private sourceProvider: ethers.Provider,
    private destProvider: ethers.Provider,
    private relayerWallet: ethers.Wallet,
    private sourceRouterAddress: string,
    private destRouterAddress: string
  ) {
    this.sourceContract = new ethers.Contract(
      sourceRouterAddress,
      SOURCE_ROUTER_ABI,
      sourceProvider
    );

    this.destContract = new ethers.Contract(
      destRouterAddress,
      DEST_ROUTER_ABI,
      relayerWallet
    );
  }

  async start() {
    if (this.isRunning) {
      logger.warn("Relayer is already running");
      return;
    }

    this.isRunning = true;
    logger.info("Starting relayer service...");

    // Start listening for new events
    this.listenToSourceEvents();

    // Start batch processing loop
    this.startBatchProcessing();

    logger.info("Relayer service started successfully");
  }

  async stop() {
    this.isRunning = false;

    if (this.batchInterval) {
      clearInterval(this.batchInterval);
      this.batchInterval = null;
    }

    // Remove all listeners
    this.sourceContract.removeAllListeners();

    logger.info("Relayer service stopped");
  }

  private listenToSourceEvents() {
    logger.info("Listening for TransferRequested events...");

    this.sourceContract.on(
      "TransferRequested",
      async (
        transferId: bigint,
        sender: string,
        token: string,
        amount: bigint,
        destChainId: bigint,
        destToken: string,
        recipient: string,
        batchGroup: string,
        timestamp: bigint
      ) => {
        try {
          const transferIdNum = Number(transferId);

          if (this.processedTransfers.has(transferIdNum)) {
            logger.debug(`Transfer ${transferIdNum} already processed, skipping`);
            return;
          }

          logger.info(`New transfer requested: ${transferIdNum}`);
          logger.info(`  From: ${sender}`);
          logger.info(`  Amount: ${ethers.formatEther(amount)}`);
          logger.info(`  To: ${recipient}`);
          logger.info(`  Batch Group: ${batchGroup}`);

          const transfer: PendingTransfer = {
            transferId: transferIdNum,
            sender,
            token,
            amount,
            destChainId,
            destToken,
            recipient,
            batchGroup,
            timestamp,
          };

          await this.addToBatch(transfer);
          this.processedTransfers.add(transferIdNum);
        } catch (error) {
          logger.error("Error handling TransferRequested event:", error);
        }
      }
    );
  }

  private async addToBatch(transfer: PendingTransfer) {
    const batchGroupKey = transfer.batchGroup;

    if (!this.pendingBatches.has(batchGroupKey)) {
      this.pendingBatches.set(batchGroupKey, {
        batchGroup: batchGroupKey,
        transfers: [],
        destToken: transfer.destToken,
      });
    }

    const batch = this.pendingBatches.get(batchGroupKey)!;
    batch.transfers.push(transfer);

    logger.info(
      `Added transfer ${transfer.transferId} to batch ${batchGroupKey}. Batch size: ${batch.transfers.length}`
    );

    // If batch is full, process immediately
    if (batch.transfers.length >= this.BATCH_SIZE) {
      logger.info(`Batch ${batchGroupKey} is full, processing immediately`);
      await this.processBatch(batchGroupKey);
    }
  }

  private startBatchProcessing() {
    this.batchInterval = setInterval(async () => {
      await this.processAllBatches();
    }, this.POLL_INTERVAL_MS);
  }

  private async processAllBatches() {
    const now = Date.now();

    for (const [batchGroupKey, batch] of this.pendingBatches.entries()) {
      if (batch.transfers.length === 0) continue;

      // Check if batch has timed out or reached minimum size
      const oldestTransfer = batch.transfers[0];
      const age = now - Number(oldestTransfer.timestamp) * 1000;

      if (
        batch.transfers.length >= this.BATCH_SIZE ||
        age >= this.BATCH_TIMEOUT_MS
      ) {
        logger.info(
          `Processing batch ${batchGroupKey} (size: ${batch.transfers.length}, age: ${age}ms)`
        );
        await this.processBatch(batchGroupKey);
      }
    }
  }

  private async processBatch(batchGroupKey: string) {
    const batch = this.pendingBatches.get(batchGroupKey);

    if (!batch || batch.transfers.length === 0) {
      return;
    }

    try {
      logger.info(`Processing batch ${batchGroupKey} with ${batch.transfers.length} transfers`);

      // Prepare batch data
      const recipients = batch.transfers.map((t) => t.recipient);
      const amounts = batch.transfers.map((t) => t.amount);
      const token = batch.destToken;
      const batchGroup = batch.batchGroup;

      // Encode batch data
      const batchData = ethers.AbiCoder.defaultAbiCoder().encode(
        ["address[]", "uint256[]", "address", "bytes32"],
        [recipients, amounts, token, batchGroup]
      );

      // Send batch to destination chain
      logger.info("Sending handleIncomingBatch transaction...");
      const tx1 = await this.destContract.handleIncomingBatch(batchData);
      const receipt1 = await tx1.wait();
      logger.info(`handleIncomingBatch tx: ${receipt1.hash}`);

      // Execute the batch
      logger.info("Sending executeBatch transaction...");
      const tx2 = await this.destContract.executeBatch(batchGroup);
      const receipt2 = await tx2.wait();
      logger.info(`executeBatch tx: ${receipt2.hash}`);

      logger.info(`✅ Batch ${batchGroupKey} processed successfully!`);

      // Remove processed batch
      this.pendingBatches.delete(batchGroupKey);
    } catch (error) {
      logger.error(`Error processing batch ${batchGroupKey}:`, error);
      // Don't delete the batch, it will be retried on next interval
    }
  }

  // Public methods for API
  public getPendingBatches(): Map<string, BatchGroup> {
    return this.pendingBatches;
  }

  public getProcessedTransfers(): Set<number> {
    return this.processedTransfers;
  }

  public getStatus() {
    return {
      isRunning: this.isRunning,
      pendingBatchesCount: this.pendingBatches.size,
      processedTransfersCount: this.processedTransfers.size,
      config: {
        batchSize: this.BATCH_SIZE,
        batchTimeoutMs: this.BATCH_TIMEOUT_MS,
        pollIntervalMs: this.POLL_INTERVAL_MS,
      },
    };
  }
}
