import * as dotenv from "dotenv";
import { ethers } from "ethers";
import { RelayerService } from "./relayer";
import { ApiServer } from "./api";
import { logger } from "./logger";

dotenv.config();

async function main() {
  logger.info("Starting Privacy-Bae Relayer Service...");

  // Validate environment variables
  const requiredEnvVars = [
    "SOURCE_CHAIN_RPC",
    "DEST_CHAIN_RPC",
    "SOURCE_ROUTER_ADDRESS",
    "DEST_ROUTER_ADDRESS",
    "RELAYER_PRIVATE_KEY",
  ];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`);
    }
  }

  // Initialize providers
  const sourceProvider = new ethers.JsonRpcProvider(process.env.SOURCE_CHAIN_RPC);
  const destProvider = new ethers.JsonRpcProvider(process.env.DEST_CHAIN_RPC);

  // Initialize relayer wallet
  const relayerWallet = new ethers.Wallet(
    process.env.RELAYER_PRIVATE_KEY!,
    destProvider
  );

  logger.info(`Relayer address: ${relayerWallet.address}`);

  // Get network info
  const sourceNetwork = await sourceProvider.getNetwork();
  const destNetwork = await destProvider.getNetwork();

  logger.info(`Source Chain: ${sourceNetwork.name} (Chain ID: ${sourceNetwork.chainId})`);
  logger.info(`Destination Chain: ${destNetwork.name} (Chain ID: ${destNetwork.chainId})`);

  // Initialize relayer service
  const relayerService = new RelayerService(
    sourceProvider,
    destProvider,
    relayerWallet,
    process.env.SOURCE_ROUTER_ADDRESS!,
    process.env.DEST_ROUTER_ADDRESS!
  );

  // Start listening for events
  await relayerService.start();

  // Start API server
  const apiPort = parseInt(process.env.API_PORT || "3001");
  const apiServer = new ApiServer(relayerService, apiPort);
  apiServer.start();

  logger.info("Relayer service is running...");

  // Handle graceful shutdown
  process.on("SIGINT", async () => {
    logger.info("Shutting down...");
    await relayerService.stop();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    logger.info("Shutting down...");
    await relayerService.stop();
    process.exit(0);
  });
}

main().catch((error) => {
  logger.error("Fatal error:", error);
  process.exit(1);
});
