// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title SourceRouter
 * @dev Source chain contract that escrows tokens and emits events for cross-chain transfers
 */
contract SourceRouter is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Transfer ID counter
    uint256 public transferCount;

    // Struct to hold transfer details
    struct Transfer {
        address sender;
        address token;
        uint256 amount;
        uint256 destChainId;
        address destToken;
        address recipient;
        bytes32 batchGroup;
        uint256 timestamp;
    }

    // Mapping from transfer ID to transfer details
    mapping(uint256 => Transfer) public transfers;

    // Events
    event TransferRequested(
        uint256 indexed transferId,
        address indexed sender,
        address token,
        uint256 amount,
        uint256 destChainId,
        address destToken,
        address recipient,
        bytes32 batchGroup,
        uint256 timestamp
    );

    event TransferCancelled(uint256 indexed transferId, address indexed sender);

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Deposits tokens to be sent to another chain
     * @param token Address of the token to transfer
     * @param amount Amount of tokens to transfer
     * @param destChainId ID of the destination chain
     * @param destToken Address of the token on destination chain
     * @param recipient Address to receive tokens on destination chain
     */
    function deposit(
        address token,
        uint256 amount,
        uint256 destChainId,
        address destToken,
        address recipient
    ) external nonReentrant returns (uint256) {
        require(token != address(0), "Invalid token address");
        require(amount > 0, "Amount must be greater than 0");
        require(recipient != address(0), "Invalid recipient address");
        require(destChainId != block.chainid, "Cannot send to same chain");

        // Compute batch group (groups transfers with same destination and token)
        bytes32 batchGroup = keccak256(
            abi.encodePacked(destChainId, destToken)
        );

        // Increment transfer count
        transferCount++;
        uint256 transferId = transferCount;

        // Store transfer details
        transfers[transferId] = Transfer({
            sender: msg.sender,
            token: token,
            amount: amount,
            destChainId: destChainId,
            destToken: destToken,
            recipient: recipient,
            batchGroup: batchGroup,
            timestamp: block.timestamp
        });

        // Transfer tokens from sender to this contract
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);

        // Emit event for relayer to pick up
        emit TransferRequested(
            transferId,
            msg.sender,
            token,
            amount,
            destChainId,
            destToken,
            recipient,
            batchGroup,
            block.timestamp
        );

        return transferId;
    }

    /**
     * @dev Get transfer details by ID
     * @param transferId ID of the transfer
     */
    function getTransfer(uint256 transferId)
        external
        view
        returns (Transfer memory)
    {
        return transfers[transferId];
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
}
