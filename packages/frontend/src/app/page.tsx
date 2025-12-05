'use client';

import { useState } from 'react';
import { useAccount, useSwitchChain } from 'wagmi';
import { ethers } from 'ethers';
import { PrivacyBaeSDK } from '@privacy-bae/sdk';

const CHAINS = [
  { id: 80001, name: 'Polygon Mumbai', rpc: 'https://rpc-mumbai.maticvigil.com' },
  { id: 421614, name: 'Arbitrum Sepolia', rpc: 'https://sepolia-rollup.arbitrum.io/rpc' },
];

export default function Home() {
  const { address, isConnected, chain } = useAccount();
  const { switchChain } = useSwitchChain();

  const [fromChain, setFromChain] = useState(80001);
  const [toChain, setToChain] = useState(421614);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!isConnected || !address) {
      setError('Please connect your wallet');
      return;
    }

    if (!amount || !recipient) {
      setError('Please fill in all fields');
      return;
    }

    if (chain?.id !== fromChain) {
      setError('Please switch to the source chain');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Get router addresses from environment
      const sourceRouterAddress = process.env.NEXT_PUBLIC_SOURCE_ROUTER_ADDRESS;
      const destRouterAddress = process.env.NEXT_PUBLIC_DEST_ROUTER_ADDRESS;
      const tokenAddress = process.env.NEXT_PUBLIC_SOURCE_TOKEN_ADDRESS;
      const destTokenAddress = process.env.NEXT_PUBLIC_DEST_TOKEN_ADDRESS;

      if (!sourceRouterAddress || !destRouterAddress || !tokenAddress || !destTokenAddress) {
        throw new Error('Contract addresses not configured');
      }

      // Get signer from window.ethereum
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Convert amount to wei
      const amountWei = ethers.parseEther(amount).toString();

      // Send private transfer using SDK
      const result = await PrivacyBaeSDK.sendPrivate({
        fromChainRpc: CHAINS.find(c => c.id === fromChain)!.rpc,
        fromRouterAddress: sourceRouterAddress,
        tokenAddress,
        amount: amountWei,
        destChainId: toChain,
        destTokenAddress,
        recipient,
        signer,
      });

      setResult(result);
      console.log('Transfer result:', result);
    } catch (err: any) {
      console.error('Transfer error:', err);
      setError(err.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
        <h1 className="text-3xl font-bold text-white mb-2">Send Privately</h1>
        <p className="text-white/70 mb-8">
          Transfer tokens cross-chain with privacy through batching
        </p>

        {!isConnected ? (
          <div className="text-center py-12">
            <p className="text-white/70 mb-4">Connect your wallet to get started</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* From Chain */}
            <div>
              <label className="block text-white/90 mb-2 font-medium">From Chain</label>
              <select
                value={fromChain}
                onChange={(e) => setFromChain(Number(e.target.value))}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {CHAINS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-gray-900">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* To Chain */}
            <div>
              <label className="block text-white/90 mb-2 font-medium">To Chain</label>
              <select
                value={toChain}
                onChange={(e) => setToChain(Number(e.target.value))}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {CHAINS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-gray-900">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-white/90 mb-2 font-medium">Amount (PRIV)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Recipient */}
            <div>
              <label className="block text-white/90 mb-2 font-medium">Recipient Address</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="0x..."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-red-200">
                {error}
              </div>
            )}

            {/* Result */}
            {result && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4">
                <p className="text-green-200 font-medium mb-2">✅ Transfer Submitted!</p>
                <p className="text-green-200/80 text-sm mb-1">Transfer ID: {result.transferId}</p>
                <p className="text-green-200/80 text-sm break-all mb-1">
                  Transaction: {result.txHash}
                </p>
                <p className="text-green-200/80 text-sm">
                  Your transfer is being batched for privacy. Check the Status page to track it.
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleSend}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Send Privately'}
            </button>

            {chain?.id !== fromChain && (
              <button
                onClick={() => switchChain({ chainId: fromChain })}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-6 rounded-lg transition-all"
              >
                Switch to {CHAINS.find(c => c.id === fromChain)?.name}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
