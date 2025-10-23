// Smart Contract Configuration for Sepolia Testnet

// MyNFT Contract on Sepolia
import { NFT_ABI } from './abi';

export const CONTRACTS = {
  NFT: {
    address: "0xa38ae80ffa8df65dc6aa7759b2492079ea5fe446", // Deployed MyNFT contract
    abi: NFT_ABI
  }
};

// Network Configuration
export const NETWORKS = {
  sepolia: {
    chainId: '0xAA36A7', // 11155111 in hex
    chainName: 'Sepolia Testnet',
    nativeCurrency: {
      name: 'Sepolia ETH',
      symbol: 'SEP',
      decimals: 18,
    },
    rpcUrls: [
      'https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161', // Public endpoint
      'https://rpc.sepolia.org',
      'https://ethereum-sepolia.publicnode.com'
    ],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  },
};

// Constants
export const CHAIN_ID = 11155111; // Sepolia testnet
export const ETHERSCAN_BASE_URL = 'https://sepolia.etherscan.io';