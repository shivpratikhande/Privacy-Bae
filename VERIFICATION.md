# ✅ Verification Checklist

Use this checklist to verify your Privacy-Bae deployment is complete and working.

## Pre-Deployment Checks

### Environment Setup
- [ ] Node.js 18+ installed
- [ ] npm 9+ installed
- [ ] MetaMask or Web3 wallet installed
- [ ] Test ETH on Polygon Mumbai (get from [faucet](https://faucet.polygon.technology/))
- [ ] Test ETH on Arbitrum Sepolia (get from [faucet](https://faucet.quicknode.com/arbitrum/sepolia))

### Repository Setup
- [ ] All dependencies installed (`npm install`)
- [ ] `packages/contracts/.env` created and filled
- [ ] `packages/relayer/.env` created (addresses filled after deployment)
- [ ] `packages/frontend/.env.local` created (addresses filled after deployment)

## Deployment Verification

### Smart Contracts
- [ ] SourceRouter deployed to Polygon Mumbai
- [ ] MockToken deployed to Polygon Mumbai
- [ ] DestRouter deployed to Arbitrum Sepolia
- [ ] MockToken deployed to Arbitrum Sepolia
- [ ] DestRouter funded with tokens (10k+ recommended)
- [ ] Contract addresses saved

**Verify on Block Explorers:**
- [ ] Mumbai contracts visible on [mumbai.polygonscan.com](https://mumbai.polygonscan.com/)
- [ ] Arbitrum contracts visible on [sepolia.arbiscan.io](https://sepolia.arbiscan.io/)

### Relayer Service
- [ ] Environment variables configured
- [ ] Relayer wallet has gas on Arbitrum Sepolia (0.01+ ETH recommended)
- [ ] Relayer service starts without errors
- [ ] "Listening for TransferRequested events..." message appears
- [ ] API accessible at http://localhost:3001/health

**Test API:**
```bash
curl http://localhost:3001/health
# Should return: {"status":"ok","timestamp":"..."}

curl http://localhost:3001/api/status
# Should return relayer status
```

### Frontend
- [ ] Environment variables configured with contract addresses
- [ ] Frontend starts without errors
- [ ] Accessible at http://localhost:3000
- [ ] All pages load (/, /status, /how-it-works)
- [ ] Wallet connect button visible

## Functionality Testing

### Wallet Connection
- [ ] Can connect MetaMask to frontend
- [ ] Wallet address displays correctly
- [ ] Can switch between networks

### Token Setup
- [ ] Test tokens minted to your wallet on Mumbai
- [ ] Token balance visible in MetaMask

**Verify balance:**
```bash
cd packages/contracts
npx hardhat console --network mumbai
> const token = await ethers.getContractAt("MockToken", "YOUR_TOKEN_ADDRESS")
> await token.balanceOf("YOUR_WALLET_ADDRESS")
# Should show your minted balance
```

### Transfer Flow

#### Step 1: Send Transfer
- [ ] Fill out send form with valid data
- [ ] Can approve token spend (first time only)
- [ ] Can confirm deposit transaction
- [ ] Transfer ID received
- [ ] Transaction hash received
- [ ] Success message displayed

#### Step 2: Relayer Processing
- [ ] Relayer detects TransferRequested event
- [ ] Transfer added to batch (check relayer logs)
- [ ] Batch processed after timeout or when full
- [ ] `handleIncomingBatch` transaction sent
- [ ] `executeBatch` transaction sent
- [ ] No errors in relayer logs

#### Step 3: Status Tracking
- [ ] Can enter transfer ID on status page
- [ ] Status shows "PENDING" initially
- [ ] Status changes to "PROCESSED" after batch
- [ ] Privacy note displayed

#### Step 4: Recipient Verification
- [ ] Recipient receives tokens on Arbitrum Sepolia
- [ ] Correct amount received
- [ ] Balance visible on [sepolia.arbiscan.io](https://sepolia.arbiscan.io/)

**Verify recipient balance:**
```bash
cd packages/contracts
npx hardhat console --network arbitrumSepolia
> const token = await ethers.getContractAt("MockToken", "YOUR_TOKEN_ADDRESS")
> await token.balanceOf("RECIPIENT_ADDRESS")
# Should show transferred amount
```

### Batching Verification
- [ ] Send 3+ transfers to see batching
- [ ] All transfers grouped in same batch (check relayer logs)
- [ ] All transfers executed in single batch transaction
- [ ] Order randomized (different from submission order)

### SDK Testing
- [ ] SDK can be imported
- [ ] `sendPrivate()` works
- [ ] `getTransferStatus()` works
- [ ] `getTransferDetails()` works

**Test SDK:**
```typescript
import { PrivacyBaeSDK } from '@privacy-bae/sdk';

// Should not throw errors
const result = await PrivacyBaeSDK.sendPrivate({ /* params */ });
const status = await PrivacyBaeSDK.getTransferStatus(result.transferId, relayerUrl);
```

## Security Checks

- [ ] `.env` files NOT committed to git
- [ ] Private keys NOT exposed in code
- [ ] `.gitignore` properly configured
- [ ] Only using testnet tokens
- [ ] Relayer API not publicly exposed (or protected)

## Performance Checks

- [ ] Transfers complete within 1 minute
- [ ] Batches process within timeout period
- [ ] No memory leaks in relayer (long running test)
- [ ] Frontend responsive and fast
- [ ] Gas costs reasonable

## Documentation Verification

- [ ] README.md accurate and complete
- [ ] QUICKSTART.md tested and working
- [ ] DEPLOYMENT.md step-by-step verified
- [ ] All package READMEs present
- [ ] Architecture diagram clear

## Error Handling

Test these error cases:

- [ ] Insufficient balance → Shows error message
- [ ] Wrong network → Prompts to switch
- [ ] Invalid recipient address → Shows validation error
- [ ] Rejected transaction → Shows cancelled message
- [ ] Relayer offline → Status check fails gracefully
- [ ] Invalid transfer ID → Shows "not found" message

## Production Readiness (Future)

For mainnet deployment, additionally verify:

- [ ] Smart contracts audited
- [ ] Relayer secured with secrets manager
- [ ] Frontend deployed to production hosting
- [ ] Monitoring and alerts configured
- [ ] Backup relayers configured
- [ ] Emergency procedures documented
- [ ] Insurance/bounty program considered

## Common Issues

### "Insufficient balance"
✅ **Solution:** Mint test tokens using hardhat console

### "Switch to source chain"
✅ **Solution:** Change MetaMask network to Polygon Mumbai

### "Transfer stuck in PENDING"
✅ **Solution:** Wait 30 seconds for batch timeout, or send 2 more transfers

### "Relayer not processing"
✅ **Solution:** Check relayer has gas on Arbitrum Sepolia, verify contract addresses

### "Contract addresses not found"
✅ **Solution:** Ensure all NEXT_PUBLIC_* variables are set in frontend/.env.local

### "API connection failed"
✅ **Solution:** Verify relayer is running, check API_PORT and URL settings

## Final Checks

- [ ] Complete end-to-end flow tested successfully
- [ ] All documentation accurate
- [ ] No security issues identified
- [ ] Performance acceptable
- [ ] All team members can deploy locally
- [ ] Deployment guide tested by fresh install

## Sign-off

Date: _______________

Tested by: _______________

- [ ] All core functionality working
- [ ] Ready for testnet use
- [ ] Documentation complete
- [ ] Known issues documented

---

## Need Help?

- Check the [README.md](README.md) for overview
- Read [QUICKSTART.md](QUICKSTART.md) for setup
- Review [DEPLOYMENT.md](DEPLOYMENT.md) for detailed steps
- Check package-specific READMEs for details

## Report Issues

If you find issues:
1. Check this checklist first
2. Review the troubleshooting sections
3. Check relayer logs for errors
4. Verify all environment variables
5. Open an issue on GitHub with details

---

**🎉 Once all items are checked, your Privacy-Bae deployment is verified and ready to use!**
