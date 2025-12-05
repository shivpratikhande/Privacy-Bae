import { ethers, Signer, Provider } from "ethers";

// Contract ABIs
const SOURCE_ROUTER_ABI = [
  "function deposit(address token, uint256 amount, uint256 destChainId, address destToken, address recipient) returns (uint256)",
  "function getTransfer(uint256 transferId) view returns (tuple(address sender, address token, uint256 amount, uint256 destChainId, address destToken, address recipient, bytes32 batchGroup, uint256 timestamp))",
  "function transferCount() view returns (uint256)",
  "event TransferRequested(uint256 indexed transferId, address indexed sender, address token, uint256 amount, uint256 destChainId, address destToken, address recipient, bytes32 batchGroup, uint256 timestamp)",
];

const ERC20_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function decimals() view returns (uint8)",
];

/**
 * Configuration for sending a private transfer
 */
export interface SendPrivateParams {
  /** RPC URL of the source chain */
  fromChainRpc: string;
  /** Address of the SourceRouter contract */
  fromRouterAddress: string;
  /** Address of the token to send */
  tokenAddress: string;
  /** Amount to send (in smallest unit, e.g., wei) */
  amount: string;
  /** Chain ID of the destination chain */
  destChainId: number;
  /** Address of the token on destination chain */
  destTokenAddress: string;
  /** Recipient address on destination chain */
  recipient: string;
  /** Signer (wallet) to use for the transaction */
  signer: Signer;
}

/**
 * Result of a private transfer
 */
export interface SendPrivateResult {
  /** ID of the transfer on source chain */
  transferId: number;
  /** Transaction hash of the deposit */
  txHash: string;
  /** Batch group this transfer belongs to */
  batchGroup: string;
  /** Timestamp of the transfer */
  timestamp: number;
}

/**
 * Transfer status information
 */
export interface TransferStatus {
  transferId: number;
  status: "UNKNOWN" | "PENDING" | "PROCESSED" | "EXECUTED";
  message?: string;
  batchGroup?: string;
}

/**
 * Privacy-Bae SDK for cross-chain private payments
 */
export class PrivacyBaeSDK {
  /**
   * Send tokens privately from one chain to another
   * @param params Transfer parameters
   * @returns Transfer result with ID and transaction hash
   */
  static async sendPrivate(params: SendPrivateParams): Promise<SendPrivateResult> {
    const {
      fromChainRpc,
      fromRouterAddress,
      tokenAddress,
      amount,
      destChainId,
      destTokenAddress,
      recipient,
      signer,
    } = params;

    // Validate inputs
    if (!ethers.isAddress(fromRouterAddress)) {
      throw new Error("Invalid router address");
    }
    if (!ethers.isAddress(tokenAddress)) {
      throw new Error("Invalid token address");
    }
    if (!ethers.isAddress(destTokenAddress)) {
      throw new Error("Invalid destination token address");
    }
    if (!ethers.isAddress(recipient)) {
      throw new Error("Invalid recipient address");
    }

    const amountBigInt = BigInt(amount);
    if (amountBigInt <= 0n) {
      throw new Error("Amount must be greater than 0");
    }

    // Connect to provider if signer doesn't have one
    let connectedSigner = signer;
    if (!signer.provider) {
      const provider = new ethers.JsonRpcProvider(fromChainRpc);
      connectedSigner = signer.connect(provider);
    }

    // Create contract instances
    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, connectedSigner);
    const routerContract = new ethers.Contract(
      fromRouterAddress,
      SOURCE_ROUTER_ABI,
      connectedSigner
    );

    // Check balance
    const signerAddress = await connectedSigner.getAddress();
    const balance = await tokenContract.balanceOf(signerAddress);
    if (balance < amountBigInt) {
      throw new Error(
        `Insufficient balance. Have: ${balance.toString()}, Need: ${amount}`
      );
    }

    // Check and approve if needed
    const allowance = await tokenContract.allowance(signerAddress, fromRouterAddress);
    if (allowance < amountBigInt) {
      console.log("Approving token spend...");
      const approveTx = await tokenContract.approve(fromRouterAddress, amountBigInt);
      await approveTx.wait();
      console.log("Token approved");
    }

    // Deposit tokens
    console.log("Depositing tokens for private transfer...");
    const depositTx = await routerContract.deposit(
      tokenAddress,
      amountBigInt,
      destChainId,
      destTokenAddress,
      recipient
    );

    const receipt = await depositTx.wait();
    console.log("Deposit successful!");

    // Parse the event to get transfer ID
    const event = receipt.logs
      .map((log: any) => {
        try {
          return routerContract.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .find((e: any) => e && e.name === "TransferRequested");

    if (!event) {
      throw new Error("TransferRequested event not found in receipt");
    }

    const transferId = Number(event.args.transferId);
    const batchGroup = event.args.batchGroup;
    const timestamp = Number(event.args.timestamp);

    return {
      transferId,
      txHash: receipt.hash,
      batchGroup,
      timestamp,
    };
  }

  /**
   * Get the status of a transfer
   * @param transferId Transfer ID
   * @param relayerApiUrl URL of the relayer API (e.g., http://localhost:3001)
   * @returns Transfer status
   */
  static async getTransferStatus(
    transferId: number,
    relayerApiUrl: string
  ): Promise<TransferStatus> {
    try {
      const response = await fetch(`${relayerApiUrl}/api/transfer/${transferId}`);

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching transfer status:", error);
      return {
        transferId,
        status: "UNKNOWN",
        message: "Failed to fetch status from relayer",
      };
    }
  }

  /**
   * Get transfer details from the source chain
   * @param transferId Transfer ID
   * @param sourceRouterAddress Address of the SourceRouter contract
   * @param provider Provider for the source chain
   * @returns Transfer details
   */
  static async getTransferDetails(
    transferId: number,
    sourceRouterAddress: string,
    provider: Provider
  ) {
    const routerContract = new ethers.Contract(
      sourceRouterAddress,
      SOURCE_ROUTER_ABI,
      provider
    );

    const transfer = await routerContract.getTransfer(transferId);
    return {
      sender: transfer.sender,
      token: transfer.token,
      amount: transfer.amount.toString(),
      destChainId: Number(transfer.destChainId),
      destToken: transfer.destToken,
      recipient: transfer.recipient,
      batchGroup: transfer.batchGroup,
      timestamp: Number(transfer.timestamp),
    };
  }

  /**
   * Helper to compute batch group (for reference)
   * @param destChainId Destination chain ID
   * @param destToken Destination token address
   * @returns Batch group hash
   */
  static computeBatchGroup(destChainId: number, destToken: string): string {
    return ethers.keccak256(
      ethers.AbiCoder.defaultAbiCoder().encode(
        ["uint256", "address"],
        [destChainId, destToken]
      )
    );
  }
}

// Export types
export * from "./types";

// Default export
export default PrivacyBaeSDK;
