import { ethers } from "hardhat";

async function main() {
  console.log("Deploying DestRouter to destination chain...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // You need to set the relayer address - use deployer for now or set via env
  const relayerAddress = process.env.RELAYER_ADDRESS || deployer.address;
  console.log("Relayer address:", relayerAddress);

  // Deploy DestRouter
  const DestRouter = await ethers.getContractFactory("DestRouter");
  const destRouter = await DestRouter.deploy(relayerAddress);
  await destRouter.waitForDeployment();

  const destRouterAddress = await destRouter.getAddress();
  console.log("DestRouter deployed to:", destRouterAddress);

  // Optionally deploy a mock token for testing
  const MockToken = await ethers.getContractFactory("MockToken");
  const mockToken = await MockToken.deploy(
    "Privacy Token",
    "PRIV",
    ethers.parseEther("1000000") // 1M tokens
  );
  await mockToken.waitForDeployment();

  const mockTokenAddress = await mockToken.getAddress();
  console.log("MockToken deployed to:", mockTokenAddress);

  // Fund the DestRouter with some tokens for payouts
  console.log("\nFunding DestRouter with tokens...");
  const fundAmount = ethers.parseEther("10000"); // 10k tokens
  await mockToken.approve(destRouterAddress, fundAmount);
  await destRouter.fundRouter(mockTokenAddress, fundAmount);
  console.log("DestRouter funded with", ethers.formatEther(fundAmount), "tokens");

  console.log("\n=== Deployment Summary ===");
  console.log("DestRouter:", destRouterAddress);
  console.log("MockToken:", mockTokenAddress);
  console.log("Relayer:", relayerAddress);
  console.log("Network:", (await ethers.provider.getNetwork()).name);
  console.log("ChainId:", (await ethers.provider.getNetwork()).chainId);

  console.log("\n=== Save these addresses for your .env file ===");
  console.log(`DEST_ROUTER_ADDRESS=${destRouterAddress}`);
  console.log(`DEST_TOKEN_ADDRESS=${mockTokenAddress}`);
  console.log(`DEST_CHAIN_ID=${(await ethers.provider.getNetwork()).chainId}`);
  console.log(`RELAYER_ADDRESS=${relayerAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
