import React, { useState } from 'react';
import './App.css';
import { useWallet } from './hooks/useWallet';
import WalletConnection from './components/WalletConnection';
import Navigation from './components/Navigation';
import MintingInterface from './components/MintingInterface';
import Dashboard from './components/Dashboard';
import Marketplace from './components/Marketplace';
import { Toaster } from 'sonner';

function App() {
  const { isConnected, isCorrectNetwork } = useWallet();
  const [activeTab, setActiveTab] = useState('mint');

  return (
    <div className="min-h-screen bg-black">
        <Toaster position="bottom-center" richColors />

        {/* Navigation */}
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="container mx-auto px-4 py-8">
          {!isConnected ? (
            // Wallet Connection Screen
            <div className="flex items-center justify-center min-h-[80vh]">
              <WalletConnection />
            </div>
          ) : !isCorrectNetwork ? (
            // Wrong Network Screen
            <div className="flex items-center justify-center min-h-[80vh]">
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 max-w-md w-full text-center shadow-lg border border-white/10">
                <div className="text-6xl mb-6">⚠️</div>
                <h2 className="text-2xl font-bold text-white mb-4">Wrong Network</h2>
                <p className="text-gray-300 mb-6">
                  Please switch to Sepolia testnet to use Minikubes Genesis.
                </p>
                <button
                  onClick={() => window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: '0xAA36A7' }], // Sepolia
                  })}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 shadow-lg"
                >
                  Switch to Sepolia
                </button>
              </div>
            </div>
          ) : (
            // Main Application
            <div className="max-w-screen-2xl mx-auto">
              {activeTab === 'mint' && <MintingInterface />}
              {activeTab === 'marketplace' && <Marketplace />}
              {activeTab === 'dashboard' && <Dashboard />}
            </div>
          )}
        </div>
    </div>
  );
}

export default App;