import { ethers } from "hardhat";

async function main() {
  console.log("Deploying SourceRouter to source chain...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Deploy SourceRouter
  const SourceRouter = await ethers.getContractFactory("SourceRouter");
  const sourceRouter = await SourceRouter.deploy();
  await sourceRouter.waitForDeployment();

  const sourceRouterAddress = await sourceRouter.getAddress();
  console.log("SourceRouter deployed to:", sourceRouterAddress);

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

  console.log("\n=== Deployment Summary ===");
  console.log("SourceRouter:", sourceRouterAddress);
  console.log("MockToken:", mockTokenAddress);
  console.log("Network:", (await ethers.provider.getNetwork()).name);
  console.log("ChainId:", (await ethers.provider.getNetwork()).chainId);

  console.log("\n=== Save these addresses for your .env file ===");
  console.log(`SOURCE_ROUTER_ADDRESS=${sourceRouterAddress}`);
  console.log(`SOURCE_TOKEN_ADDRESS=${mockTokenAddress}`);
  console.log(`SOURCE_CHAIN_ID=${(await ethers.provider.getNetwork()).chainId}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
