import React from 'react';
import { useWallet } from '../hooks/useWallet';
import { Wallet, Shield, Zap } from 'lucide-react';

const WalletConnection = () => {
  const { connectWallet, isLoading, error, isMetaMaskInstalled } = useWallet();

  if (!isMetaMaskInstalled()) {
    return (
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 max-w-md w-full text-center shadow-lg border border-white/10">
        <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">MetaMask Required</h2>
        <p className="text-gray-300 mb-6">
          MetaMask is required to mint Minikubes Genesis NFTs. Install the most trusted crypto wallet for Web3.
        </p>
        <a
          href="https://metamask.io/download/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          Install MetaMask
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 max-w-md w-full text-center shadow-lg border border-white/10">
      <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <Zap className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-4xl font-bold text-white mb-4">
        Minikubes Genesis
      </h1>
      <p className="text-gray-300 mb-8">
        Create and mint exclusive Minikubes Genesis NFTs on Ethereum Sepolia testnet
      </p>
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-6">
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}
      
      <button
        onClick={connectWallet}
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Connecting...
          </div>
        ) : (
          <div className="flex items-center justify-center">
            <Wallet className="w-5 h-5 mr-2" />
            Connect MetaMask Wallet
          </div>
        )}
      </button>
      
      <div className="mt-6 flex items-center justify-center space-x-4 text-xs text-gray-400">
        <div className="flex items-center">
          <Shield className="w-3 h-3 mr-1" />
          <span>Secure</span>
        </div>
        <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
        <div className="flex items-center">
          <Zap className="w-3 h-3 mr-1" />
          <span>Fast</span>
        </div>
        <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
        <span>Decentralized</span>
      </div>
    </div>
  );
};

export default WalletConnection;