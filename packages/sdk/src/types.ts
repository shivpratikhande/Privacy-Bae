/**
 * Type definitions for Privacy-Bae SDK
 */

export interface SendPrivateParams {
  fromChainRpc: string;
  fromRouterAddress: string;
  tokenAddress: string;
  amount: string;
  destChainId: number;
  destTokenAddress: string;
  recipient: string;
  signer: any; // ethers.Signer type
}

export interface SendPrivateResult {
  transferId: number;
  txHash: string;
  batchGroup: string;
  timestamp: number;
}

export interface TransferStatus {
  transferId: number;
  status: "UNKNOWN" | "PENDING" | "PROCESSED" | "EXECUTED";
  message?: string;
  batchGroup?: string;
}

export interface TransferDetails {
  sender: string;
  token: string;
  amount: string;
  destChainId: number;
  destToken: string;
  recipient: string;
  batchGroup: string;
  timestamp: number;
}
