'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';

export default function StatusPage() {
  const { isConnected } = useAccount();
  const [transferId, setTransferId] = useState('');
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const relayerApiUrl = process.env.NEXT_PUBLIC_RELAYER_API_URL || 'http://localhost:3001';

  const checkStatus = async () => {
    if (!transferId) return;

    setLoading(true);
    try {
      const response = await fetch(`${relayerApiUrl}/api/transfer/${transferId}`);
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error('Error fetching status:', error);
      setStatus({ status: 'ERROR', message: 'Failed to fetch status' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PROCESSED':
      case 'EXECUTED':
        return 'text-green-400';
      case 'PENDING':
        return 'text-yellow-400';
      case 'UNKNOWN':
      case 'ERROR':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PROCESSED':
      case 'EXECUTED':
        return '✅';
      case 'PENDING':
        return '⏳';
      case 'UNKNOWN':
      case 'ERROR':
        return '❌';
      default:
        return '❓';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Transfer Status</h1>
        <p className="text-white/70 mb-8">
          Check the status of your private cross-chain transfer
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-white/90 mb-2 font-medium">Transfer ID</label>
            <div className="flex gap-4">
              <input
                type="text"
                value={transferId}
                onChange={(e) => setTransferId(e.target.value)}
                placeholder="Enter transfer ID..."
                className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={checkStatus}
                disabled={loading || !transferId}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-8 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Checking...' : 'Check Status'}
              </button>
            </div>
          </div>

          {status && (
            <div className="bg-white/5 border border-white/20 rounded-lg p-6 mt-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">{getStatusIcon(status.status)}</span>
                <div>
                  <h3 className={`text-2xl font-bold ${getStatusColor(status.status)}`}>
                    {status.status}
                  </h3>
                  <p className="text-white/70">{status.message}</p>
                </div>
              </div>

              {status.batchGroup && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-white/70 text-sm">
                    <span className="font-medium">Batch Group:</span>{' '}
                    <span className="font-mono text-xs break-all">{status.batchGroup}</span>
                  </p>
                </div>
              )}

              <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <h4 className="text-blue-300 font-medium mb-2">Privacy Note</h4>
                <p className="text-blue-200/80 text-sm">
                  {status.status === 'PROCESSED' || status.status === 'EXECUTED'
                    ? 'Your transfer was batched with other transfers for enhanced privacy. The exact order and timing have been obfuscated.'
                    : 'Your transfer is waiting to be batched with other transfers. This adds a layer of privacy by mixing your transaction with others.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transfers (could be expanded with local storage) */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
        <h2 className="text-2xl font-bold text-white mb-4">Transfer States</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg">
            <span className="text-2xl">📤</span>
            <div>
              <h3 className="text-white font-medium">PENDING_DEPOSIT</h3>
              <p className="text-white/60 text-sm">Tokens deposited on source chain</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg">
            <span className="text-2xl">🔄</span>
            <div>
              <h3 className="text-white font-medium">IN_BATCH</h3>
              <p className="text-white/60 text-sm">Grouped with other transfers</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg">
            <span className="text-2xl">✅</span>
            <div>
              <h3 className="text-white font-medium">EXECUTED</h3>
              <p className="text-white/60 text-sm">Delivered to recipient on destination chain</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
