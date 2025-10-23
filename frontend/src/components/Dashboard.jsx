import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useWallet } from '../hooks/useWallet';
import { ETHERSCAN_BASE_URL, CONTRACTS } from '../config/contracts';
import { ImageOff, Flame, DollarSign, AlertTriangle } from 'lucide-react';
import { ethers } from 'ethers';
import Rewards from './Rewards';
import Royalties from './Royalties';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;


const Dashboard = () => {
  const { account, signer } = useWallet();
  const [activeTab, setActiveTab] = useState('nfts');
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNFT, setSelectedNFT] = useState(null);
  const [showBurnModal, setShowBurnModal] = useState(false);
  const [showListModal, setShowListModal] = useState(false);
  const [listPrice, setListPrice] = useState('');
  const [nftToBurn, setNftToBurn] = useState(null);
  const [nftToList, setNftToList] = useState(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  // Fetch user's NFTs from backend
  const fetchUserNFTs = async () => {
    if (!account) {
      console.log('No account available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('🔍 Fetching NFTs from backend for account:', account);

      const response = await axios.get(`${API}/nfts/${account}`);
      const { nfts: backendNfts, total_count } = response.data;

      // Map backend NFTs to frontend format
      const nfts = backendNfts.map(nft => ({
        id: nft.id,
        token_id: nft.token_id,
        name: nft.name,
        description: nft.description,
        image_url: nft.image_url,
        status: nft.status || 'active',
        created_at: nft.created_at,
        contract_address: nft.contract_address,
        transaction_hash: nft.transaction_hash,
        burn_transaction_hash: nft.burn_transaction_hash,
        burned_at: nft.burned_at,
        last_transfer_at: nft.last_transfer_at
      }));

      console.log(`🎉 Final result: ${nfts.length} NFTs found from backend`);
      setNfts(nfts);
      setHasLoadedOnce(true);

      if (nfts.length === 0) {
        console.log('❌ No NFTs found for this account');
      }

    } catch (error) {
      console.error('❌ Failed to fetch NFTs:', error);
      const errorMessage = error.response?.data?.detail ||
        (error.message?.includes('network')
          ? 'Network error. Please check your connection and try again.'
          : 'Failed to load your NFTs. Please check your wallet connection and try again.');
      setError(errorMessage);
      toast.error('Failed to load NFTs');
    } finally {
      setLoading(false);
    }
  };

  // Burn NFT on blockchain
  const burnNFTOnBlockchain = async (tokenId) => {
    try {
      const contract = new ethers.Contract(
        CONTRACTS.NFT.address,
        CONTRACTS.NFT.abi,
        signer
      );

      // Estimate gas
      const gasEstimate = await contract.burn.estimateGas(tokenId);
      const gasLimit = gasEstimate * 120n / 100n;

      // Send transaction
      const tx = await contract.burnNFT(tokenId, { gasLimit });
      return tx;
    } catch (error) {
      console.error('Blockchain burn failed:', error);
      if (error.code === 'ACTION_REJECTED' || error.message?.includes('user rejected')) {
        throw new Error('Transaction rejected by user');
      }
      throw new Error('Failed to burn NFT on blockchain');
    }
  };

  // Handle NFT burn
  const handleBurnNFT = async (nft) => {
    setNftToBurn(nft);
    setShowBurnModal(true);
  };

  // Confirm burn NFT
  const confirmBurnNFT = async () => {
    if (!nftToBurn) return;

    setShowBurnModal(false);

    try {
      toast.info('Burning NFT on blockchain...');

      const tx = await burnNFTOnBlockchain(nftToBurn.token_id);
      toast.info('Waiting for confirmation...');

      const receipt = await tx.wait();

      toast.success('NFT burned successfully!');
      fetchUserNFTs(); // Refresh the list
    } catch (error) {
      console.error('Burn failed:', error);
      toast.error(error.message || 'Failed to burn NFT');
    } finally {
      setNftToBurn(null);
    }
  };

  // Handle NFT listing
  const handleListNFT = async (nft) => {
    setNftToList(nft);
    setShowListModal(true);
  };

  // Confirm list NFT
  const confirmListNFT = async () => {
    if (!nftToList || !listPrice || isNaN(listPrice) || parseFloat(listPrice) <= 0) {
      toast.error('Please enter a valid price', { position: 'bottom-center' });
      return;
    }

    setShowListModal(false);

    try {
      toast.info('Listing NFT for sale...');

      const contract = new ethers.Contract(
        CONTRACTS.NFT.address,
        CONTRACTS.NFT.abi,
        signer
      );

      // Convert price to wei
      const priceInWei = ethers.parseEther(listPrice);

      // Estimate gas
      const gasEstimate = await contract.listForSale.estimateGas(nftToList.token_id, priceInWei);
      const gasLimit = gasEstimate * 120n / 100n;

      // List NFT
      const tx = await contract.listNFT(nftToList.token_id, priceInWei, { gasLimit });
      toast.info('Waiting for confirmation...');

      const receipt = await tx.wait();

      toast.success('NFT listed for sale successfully!');
      fetchUserNFTs(); // Refresh the list
    } catch (error) {
      console.error('Listing failed:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user');
      } else {
        toast.error(error.message || 'Failed to list NFT');
      }
    } finally {
      setNftToList(null);
      setListPrice('');
    }
  };

  useEffect(() => {
    if (account) {
      console.log('🔄 Account changed, fetching NFTs...');
      fetchUserNFTs();
    } else {
      // Clear NFTs when no account
      console.log('🚫 No account connected, clearing NFTs');
      setNfts([]);
      setLoading(false);
    }
  }, [account]);


  // Listen for NFT minting events to refresh the collection
  useEffect(() => {
    const handleNFTMinted = (event) => {
      console.log('🎉 NFT minted event received:', event.detail);
      // Refresh NFTs after a short delay to allow blockchain confirmation
      setTimeout(() => {
        if (account) {
          console.log('🔄 Refreshing NFT collection after mint...');
          fetchUserNFTs();
        }
      }, 3000); // Wait 3 seconds for blockchain confirmation
    };

    console.log('👂 Setting up NFT minted event listener');
    window.addEventListener('nftMinted', handleNFTMinted);

    return () => {
      console.log('🧹 Cleaning up NFT minted event listener');
      window.removeEventListener('nftMinted', handleNFTMinted);
    };
  }, [account]);

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // NFT Card Component
  const NFTCard = ({ nft }) => (
    <div
      onClick={() => setSelectedNFT(nft)}
      className="bg-white/10 backdrop-blur-md rounded-xl overflow-hidden hover:bg-white/15 transition-all duration-300 cursor-pointer transform hover:scale-105"
    >
      {/* Image */}
      <div className="aspect-square bg-gray-900/50 overflow-hidden">
        <img
          src={nft.image_url}
          alt={nft.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzc0MTUxIi8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTEwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3Mjg5IiBmb250LXNpemU9IjE2IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiI+Tm8gSW1hZ2U8L3RleHQ+Cjwvc3ZnPg==';
          }}
        />
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-lg mb-2 truncate">{nft.name}</h3>
        <p className="text-gray-300 text-sm mb-3 line-clamp-2">{nft.description}</p>
        
        {/* Status */}
        <div className="flex items-center justify-between">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            nft.token_id !== null && nft.token_id !== undefined
              ? 'bg-green-600/20 text-green-400 border border-green-600/30'
              : 'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30'
          }`}>
            {nft.token_id !== null && nft.token_id !== undefined ? 'Minted' : 'Pending'}
          </div>
          
          {nft.token_id !== null && nft.token_id !== undefined && (
            <span className="text-purple-400 text-sm font-medium">
              #{nft.token_id}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  // NFT Detail Modal
  // NFT Detail Modal
const NFTDetailModal = ({ nft, onClose }) => (
  <div
    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    onClick={onClose}
  >
    <div
      className="bg-white/10 backdrop-blur-md rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto relative"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Image */}
          <div className="aspect-square bg-gray-900/50 rounded-lg overflow-hidden">
            <img src={nft.image_url} alt={nft.name} className="w-full h-full object-cover" />
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">{nft.name}</h2>
              <p className="text-gray-300">{nft.description}</p>
            </div>

            {/* Properties */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Status</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    nft.token_id !== null && nft.token_id !== undefined
                      ? 'bg-green-600/20 text-green-400'
                      : 'bg-yellow-600/20 text-yellow-400'
                  }`}
                >
                  {nft.token_id !== null && nft.token_id !== undefined ? 'Minted' : 'Pending'}
                </span>
              </div>

              {nft.token_id !== null && nft.token_id !== undefined && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Token ID</span>
                    <span className="text-white font-medium">#{nft.token_id}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-400">Network</span>
                    <span className="text-purple-400">Sepolia</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-400">Created</span>
                    <span className="text-white">{formatDate(nft.created_at)}</span>
                  </div>
                </>
              )}
            </div> {/* ✅ closed properties div properly */}

            {/* Links */}
            {nft.transaction_hash && (
              <div className="space-y-2">
                {nft.transaction_hash.startsWith('0x') && nft.transaction_hash.length === 66 ? (
                  <>
                    <a
                      href={`${ETHERSCAN_BASE_URL}/tx/${nft.transaction_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      View on Etherscan
                    </a>

                    {nft.contract_address && (
                      <a
                        href={`${ETHERSCAN_BASE_URL}/address/${nft.contract_address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        View Contract
                      </a>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center w-full bg-purple-600/20 border border-purple-600/30 text-purple-400 px-4 py-2 rounded-lg">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Demo Mode - Simulated Transaction
                  </div>
                )}
              </div>
            )}

            {/* List for Sale Button */}
            {nft.token_id !== null && nft.token_id !== undefined && nft.status !== 'burned' && (
              <div className="space-y-2">
                <button
                  onClick={() => handleListNFT(nft)}
                  className="flex items-center justify-center w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  List for Sale
                </button>
              </div>
            )}

            {/* Burn Button */}
            {nft.token_id !== null && nft.token_id !== undefined && nft.status !== 'burned' && (
              <div className="space-y-2">
                <button
                  onClick={() => handleBurnNFT(nft)}
                  className="flex items-center justify-center w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <Flame className="w-4 h-4 mr-2" />
                  Burn NFT
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
);

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-full mx-auto px-4">
        <h1 className="text-4xl font-bold text-white mb-8">My NFT Dashboard</h1>

        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('nfts')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'nfts' ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            My NFTs
          </button>
          <button
            onClick={() => setActiveTab('rewards')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'rewards' ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            Rewards
          </button>
          <button
            onClick={() => setActiveTab('royalties')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'royalties' ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            Royalties
          </button>
        </div>

        {activeTab === 'nfts' && (
          <div>
            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
              </div>
            )}

            {error && (
              <div className="bg-red-600/20 border border-red-600/30 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                  <AlertTriangle className="w-5 h-5 text-red-400 mr-2" />
                  <span className="text-red-400">{error}</span>
                </div>
              </div>
            )}

            {!loading && !error && (
              <div>
                {nfts.length === 0 ? (
                  <div className="text-center py-12">
                    <ImageOff className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">No NFTs found</p>
                    <p className="text-gray-500">Start by minting your first NFT!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {nfts.map((nft) => (
                      <NFTCard key={nft.id} nft={nft} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedNFT && (
              <NFTDetailModal nft={selectedNFT} onClose={() => setSelectedNFT(null)} />
            )}

            {showBurnModal && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl max-w-md w-full p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Burn NFT</h3>
                  <p className="text-gray-300 mb-6">Are you sure you want to burn "{nftToBurn?.name}"? This action cannot be undone.</p>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setShowBurnModal(false)}
                      className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmBurnNFT}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Burn
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showListModal && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl max-w-md w-full p-6">
                  <h3 className="text-xl font-bold text-white mb-4">List NFT for Sale</h3>
                  <div className="mb-4">
                    <label className="block text-gray-300 mb-2">Price (ETH)</label>
                    <input
                      type="number"
                      value={listPrice}
                      onChange={(e) => setListPrice(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400"
                      placeholder="0.01"
                      step="0.01"
                    />
                  </div>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setShowListModal(false)}
                      className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmListNFT}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      List
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rewards' && <Rewards />}
        {activeTab === 'royalties' && <Royalties />}
      </div>
    </div>
  );
};

export default Dashboard;
