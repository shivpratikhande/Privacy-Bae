'use client';

export default function HowItWorksPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 mb-8">
        <h1 className="text-3xl font-bold text-white mb-4">How Privacy-Bae Works</h1>
        <p className="text-white/80 text-lg mb-8">
          Privacy-Bae enables private cross-chain token transfers through batching and obfuscation.
        </p>

        {/* Architecture Diagram */}
        <div className="bg-black/30 rounded-lg p-6 mb-8 overflow-x-auto">
          <pre className="text-white/80 text-sm font-mono whitespace-pre">
{`
┌─────────────┐       ┌──────────────┐       ┌─────────────┐       ┌─────────────┐       ┌──────────────┐
│             │       │              │       │             │       │             │       │              │
│  User       │──────▶│ SourceRouter │──────▶│   Relayer   │──────▶│ DestRouter  │──────▶│  Recipient   │
│  Wallet     │       │  (Chain A)   │       │   Service   │       │  (Chain B)  │       │   Wallet     │
│             │       │              │       │             │       │             │       │              │
└─────────────┘       └──────────────┘       └─────────────┘       └─────────────┘       └──────────────┘
     │                      │                      │                      │                      │
     │                      │                      │                      │                      │
     │  1. Deposit          │  2. Event            │  3. Batch            │  4. Shuffled         │
     │     Tokens           │     Emitted          │     & Send           │     Payout           │
     │                      │                      │                      │                      │
`}
          </pre>
        </div>

        {/* Steps */}
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              1
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Deposit on Source Chain</h3>
              <p className="text-white/70">
                You approve and deposit tokens into the <code className="bg-black/30 px-2 py-1 rounded">SourceRouter</code> contract on Chain A (e.g., Polygon Mumbai).
                The contract escrows your tokens and emits a <code className="bg-black/30 px-2 py-1 rounded">TransferRequested</code> event containing transfer details.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              2
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Relayer Captures Event</h3>
              <p className="text-white/70">
                The relayer service monitors the <code className="bg-black/30 px-2 py-1 rounded">SourceRouter</code> for events.
                When it detects your transfer, it groups it with other transfers going to the same destination chain and token (same batch group).
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              3
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Batching for Privacy</h3>
              <p className="text-white/70">
                The relayer waits until it collects a minimum number of transfers (e.g., 3) or a timeout period expires.
                This batching mechanism is the first layer of privacy—your transfer is not processed individually but as part of a group.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              4
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Cross-Chain Message</h3>
              <p className="text-white/70">
                The relayer sends a cross-chain message to the <code className="bg-black/30 px-2 py-1 rounded">DestRouter</code> on Chain B (e.g., Arbitrum Sepolia).
                The message contains the batched transfer data (recipients and amounts).
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              5
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Randomized Execution</h3>
              <p className="text-white/70">
                The <code className="bg-black/30 px-2 py-1 rounded">DestRouter</code> shuffles the batch using a pseudo-random algorithm before executing payouts.
                This obfuscates the order and timing, making it harder to link specific deposits to specific payouts.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              6
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Recipient Receives Funds</h3>
              <p className="text-white/70">
                The recipient receives their tokens on Chain B. Due to the batching and shuffling, the transaction is more private than a direct 1:1 transfer.
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Features */}
        <div className="mt-12 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-4">🔒 Privacy Features</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-black/20 rounded-lg p-4">
              <h4 className="text-white font-bold mb-2">✨ Transaction Batching</h4>
              <p className="text-white/70 text-sm">
                Multiple transfers are grouped together, making it difficult to trace individual transactions.
              </p>
            </div>
            <div className="bg-black/20 rounded-lg p-4">
              <h4 className="text-white font-bold mb-2">🔀 Randomized Execution</h4>
              <p className="text-white/70 text-sm">
                Payouts are shuffled before execution, breaking the link between deposit order and payout order.
              </p>
            </div>
            <div className="bg-black/20 rounded-lg p-4">
              <h4 className="text-white font-bold mb-2">⏱️ Timing Obfuscation</h4>
              <p className="text-white/70 text-sm">
                Batch delays add unpredictability to when your transfer is executed.
              </p>
            </div>
            <div className="bg-black/20 rounded-lg p-4">
              <h4 className="text-white font-bold mb-2">🌉 Cross-Chain</h4>
              <p className="text-white/70 text-sm">
                Transfers across chains add another layer of complexity for tracking.
              </p>
            </div>
          </div>
        </div>

        {/* Future Enhancements */}
        <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-blue-300 mb-4">🚀 Future Enhancements</h2>
          <ul className="space-y-2 text-blue-200/80">
            <li>• Integration with zero-knowledge proof systems (e.g., zk-SNARKs) for cryptographic privacy</li>
            <li>• Connection to shielded pools (Tornado Cash style) for enhanced anonymity</li>
            <li>• Support for more chains and bridging protocols (Axelar, LayerZero, etc.)</li>
            <li>• Decentralized relayer network for trustless operation</li>
            <li>• Privacy-preserving recipient notifications</li>
          </ul>
        </div>

        {/* Technical Details */}
        <div className="mt-8 bg-gray-900/50 border border-white/10 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-4">⚙️ Technical Details</h2>
          <div className="space-y-3 text-white/70">
            <p>
              <strong className="text-white">Smart Contracts:</strong> Written in Solidity 0.8.20 with OpenZeppelin libraries for security.
            </p>
            <p>
              <strong className="text-white">Relayer:</strong> Node.js/TypeScript service that monitors on-chain events and coordinates batching.
            </p>
            <p>
              <strong className="text-white">Frontend:</strong> Next.js 14 with React, wagmi for wallet connection, and RainbowKit for UI.
            </p>
            <p>
              <strong className="text-white">SDK:</strong> TypeScript SDK that exposes <code className="bg-black/30 px-2 py-1 rounded">sendPrivate()</code> for easy integration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
