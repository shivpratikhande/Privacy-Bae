import express, { Request, Response } from "express";
import { RelayerService } from "./relayer";
import { logger } from "./logger";

export class ApiServer {
  private app: express.Application;
  private server: any;

  constructor(
    private relayerService: RelayerService,
    private port: number
  ) {
    this.app = express();
    this.app.use(express.json());
    this.setupRoutes();
  }

  private setupRoutes() {
    // Health check
    this.app.get("/health", (req: Request, res: Response) => {
      res.json({ status: "ok", timestamp: new Date().toISOString() });
    });

    // Get relayer status
    this.app.get("/api/status", (req: Request, res: Response) => {
      const status = this.relayerService.getStatus();
      res.json(status);
    });

    // Get pending batches
    this.app.get("/api/batches/pending", (req: Request, res: Response) => {
      const pendingBatches = this.relayerService.getPendingBatches();
      const batches = Array.from(pendingBatches.entries()).map(
        ([key, batch]) => ({
          batchGroup: key,
          transferCount: batch.transfers.length,
          destToken: batch.destToken,
          transfers: batch.transfers.map((t) => ({
            transferId: t.transferId,
            recipient: t.recipient,
            amount: t.amount.toString(),
            timestamp: t.timestamp.toString(),
          })),
        })
      );
      res.json({ batches });
    });

    // Get transfer status by ID
    this.app.get("/api/transfer/:id", (req: Request, res: Response) => {
      const transferId = parseInt(req.params.id);
      const processedTransfers = this.relayerService.getProcessedTransfers();

      if (processedTransfers.has(transferId)) {
        res.json({
          transferId,
          status: "PROCESSED",
          message: "Transfer has been processed and included in a batch",
        });
      } else {
        // Check if it's in pending batches
        const pendingBatches = this.relayerService.getPendingBatches();
        let found = false;

        for (const [batchGroup, batch] of pendingBatches.entries()) {
          const transfer = batch.transfers.find(
            (t) => t.transferId === transferId
          );
          if (transfer) {
            res.json({
              transferId,
              status: "PENDING",
              batchGroup,
              message: "Transfer is pending in batch",
            });
            found = true;
            break;
          }
        }

        if (!found) {
          res.json({
            transferId,
            status: "UNKNOWN",
            message: "Transfer not found",
          });
        }
      }
    });

    // Get all processed transfer IDs
    this.app.get("/api/transfers/processed", (req: Request, res: Response) => {
      const processedTransfers = Array.from(
        this.relayerService.getProcessedTransfers()
      );
      res.json({ count: processedTransfers.length, transferIds: processedTransfers });
    });
  }

  start() {
    this.server = this.app.listen(this.port, () => {
      logger.info(`API server listening on port ${this.port}`);
      logger.info(`Health check: http://localhost:${this.port}/health`);
      logger.info(`Status endpoint: http://localhost:${this.port}/api/status`);
    });
  }

  stop() {
    if (this.server) {
      this.server.close();
      logger.info("API server stopped");
    }
  }
}
