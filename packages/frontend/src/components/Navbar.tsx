'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-black/20 backdrop-blur-lg border-b border-white/10">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-white">
            🔒 Privacy-Bae
          </Link>

          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-white/80 hover:text-white transition-colors"
            >
              Send
            </Link>
            <Link
              href="/status"
              className="text-white/80 hover:text-white transition-colors"
            >
              Status
            </Link>
            <Link
              href="/how-it-works"
              className="text-white/80 hover:text-white transition-colors"
            >
              How It Works
            </Link>
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
