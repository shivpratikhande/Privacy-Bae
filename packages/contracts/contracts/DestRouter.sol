// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title DestRouter
 * @dev Destination chain contract that receives batched transfers and executes payouts
 */
contract DestRouter is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Struct for pending transfers
    struct PendingTransfer {
        address recipient;
        uint256 amount;
        address token;
    }

    // Mapping from batch group to pending transfers
    mapping(bytes32 => PendingTransfer[]) public pendingTransfers;

    // Mapping to track executed batches (prevents replay)
    mapping(bytes32 => bool) public executedBatches;

    // Authorized relayer address
    address public relayer;

    // Config
    uint256 public minBatchSize = 2; // Minimum transfers in a batch for privacy

    // Events
    event BatchReceived(
        bytes32 indexed batchGroup,
        uint256 transferCount,
        uint256 totalAmount,
        uint256 timestamp
    );

    event BatchExecuted(
        bytes32 indexed batchGroup,
        uint256 batchSize,
        uint256 totalAmount,
        uint256 timestamp
    );

    event RelayerUpdated(address indexed oldRelayer, address indexed newRelayer);

    modifier onlyRelayer() {
        require(msg.sender == relayer, "Only relayer can call this function");
        _;
    }

    constructor(address _relayer) Ownable(msg.sender) {
        require(_relayer != address(0), "Invalid relayer address");
        relayer = _relayer;
    }

    /**
     * @dev Receives incoming batch from cross-chain message
     * @param batchData Encoded array of (recipient, amount, token, batchGroup)
     */
    function handleIncomingBatch(bytes calldata batchData)
        external
        onlyRelayer
        nonReentrant
    {
        // Decode batch data
        (
            address[] memory recipients,
            uint256[] memory amounts,
            address token,
            bytes32 batchGroup
        ) = abi.decode(batchData, (address[], uint256[], address, bytes32));

        require(recipients.length == amounts.length, "Array length mismatch");
        require(recipients.length > 0, "Empty batch");

        uint256 totalAmount = 0;

        // Add transfers to pending pool
        for (uint256 i = 0; i < recipients.length; i++) {
            require(recipients[i] != address(0), "Invalid recipient");
            require(amounts[i] > 0, "Invalid amount");

            pendingTransfers[batchGroup].push(
                PendingTransfer({
                    recipient: recipients[i],
                    amount: amounts[i],
                    token: token
                })
            );

            totalAmount += amounts[i];
        }

        emit BatchReceived(
            batchGroup,
            recipients.length,
            totalAmount,
            block.timestamp
        );
    }

    /**
     * @dev Executes a batch of pending transfers with randomized order
     * @param batchGroup The batch group to execute
     */
    function executeBatch(bytes32 batchGroup)
        external
        onlyRelayer
        nonReentrant
    {
        PendingTransfer[] storage pending = pendingTransfers[batchGroup];
        require(pending.length >= minBatchSize, "Batch size too small for privacy");

        uint256 batchSize = pending.length;
        address token = pending[0].token;
        uint256 totalAmount = 0;

        // Create a copy in memory for shuffling
        PendingTransfer[] memory shuffled = new PendingTransfer[](batchSize);
        for (uint256 i = 0; i < batchSize; i++) {
            shuffled[i] = pending[i];
            totalAmount += pending[i].amount;
        }

        // Shuffle using Fisher-Yates algorithm with pseudo-random seed
        // Note: This is NOT cryptographically secure, but sufficient for demo/obfuscation
        uint256 seed = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    block.prevrandao,
                    batchGroup
                )
            )
        );

        for (uint256 i = batchSize - 1; i > 0; i--) {
            uint256 j = seed % (i + 1);
            seed = uint256(keccak256(abi.encodePacked(seed)));

            // Swap
            PendingTransfer memory temp = shuffled[i];
            shuffled[i] = shuffled[j];
            shuffled[j] = temp;
        }

        // Execute transfers in randomized order
        for (uint256 i = 0; i < batchSize; i++) {
            IERC20(token).safeTransfer(
                shuffled[i].recipient,
                shuffled[i].amount
            );
        }

        // Clear pending transfers
        delete pendingTransfers[batchGroup];

        emit BatchExecuted(batchGroup, batchSize, totalAmount, block.timestamp);
    }

    /**
     * @dev Get pending transfer count for a batch group
     * @param batchGroup The batch group to check
     */
    function getPendingCount(bytes32 batchGroup)
        external
        view
        returns (uint256)
    {
        return pendingTransfers[batchGroup].length;
    }

    /**
     * @dev Get pending transfers for a batch group
     * @param batchGroup The batch group to check
     */
    function getPendingTransfers(bytes32 batchGroup)
        external
        view
        returns (PendingTransfer[] memory)
    {
        return pendingTransfers[batchGroup];
    }

    /**
     * @dev Update relayer address
     * @param newRelayer New relayer address
     */
    function updateRelayer(address newRelayer) external onlyOwner {
        require(newRelayer != address(0), "Invalid relayer address");
        address oldRelayer = relayer;
        relayer = newRelayer;
        emit RelayerUpdated(oldRelayer, newRelayer);
    }

    /**
     * @dev Update minimum batch size
     * @param newMinBatchSize New minimum batch size
     */
    function updateMinBatchSize(uint256 newMinBatchSize) external onlyOwner {
        require(newMinBatchSize >= 2, "Min batch size must be at least 2");
        minBatchSize = newMinBatchSize;
    }

    /**
     * @dev Emergency withdrawal function (owner only)
     * @param token Token address to withdraw
     * @param amount Amount to withdraw
     */
    function emergencyWithdraw(address token, uint256 amount)
        external
        onlyOwner
    {
        IERC20(token).safeTransfer(owner(), amount);
    }

    /**
     * @dev Fund the router with tokens for payouts
     * @param token Token address
     * @param amount Amount to fund
     */
    function fundRouter(address token, uint256 amount) external {
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
    }
}
