import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useWallet } from '../hooks/useWallet';
import { ETHERSCAN_BASE_URL, CONTRACTS } from '../config/contracts';
import { ImageOff, ShoppingCart, DollarSign } from 'lucide-react';
import { ethers } from 'ethers';


const Marketplace = () => {
  const { account, signer } = useWallet();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState(null);

  // Fetch marketplace listings from contract
  const fetchListings = async () => {
    try {
      if (!signer) return;

      const contract = new ethers.Contract(
        CONTRACTS.NFT.address,
        CONTRACTS.NFT.abi,
        signer
      );

      // Get total supply (simplified, assuming sequential minting)
      // For a real implementation, you'd need to track all tokens
      const listings = [];

      // Check first 100 tokens for listings (simplified approach)
      for (let tokenId = 0; tokenId < 100; tokenId++) {
        try {
          // Check if token exists and get price
          const price = await contract.tokenPrices(tokenId);

          if (price > 0) {
            // Token is listed for sale
            const owner = await contract.ownerOf(tokenId);
            listings.push({
              tokenId: tokenId,
              price: price,
              seller: owner,
              name: `MyNFT #${tokenId}`,
              description: 'NFT from MyNFT contract',
              image_url: '/placeholder-nft.svg'
            });
          }
        } catch (error) {
          // Token doesn't exist or not listed, continue
          continue;
        }
      }

      setListings(listings);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
      toast.error('Failed to load marketplace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  // Buy NFT from marketplace
  const buyNFT = async (listing) => {
    if (!account) {
      toast.error('Please connect your wallet');
      return;
    }

    try {
      toast.info('Processing purchase...');

      const contract = new ethers.Contract(
        CONTRACTS.NFT.address,
        CONTRACTS.NFT.abi,
        signer
      );

      // Convert price to wei
      const priceInWei = ethers.parseEther(listing.price.toString());

      // Estimate gas
      const gasEstimate = await contract.buyNFT.estimateGas(listing.tokenId, {
        value: priceInWei
      });
      const gasLimit = gasEstimate * 120n / 100n;

      // Execute purchase
      const tx = await contract.purchaseNFT(listing.tokenId, {
        value: priceInWei,
        gasLimit
      });

      toast.info('Waiting for confirmation...');

      const receipt = await tx.wait();

      toast.success('NFT purchased successfully!');
      fetchListings(); // Refresh listings
    } catch (error) {
      console.error('Purchase failed:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user');
      } else if (error.message?.includes('insufficient funds')) {
        toast.error('Insufficient funds for purchase');
      } else {
        toast.error(error.message || 'Failed to purchase NFT');
      }
    }
  };

  // Format price from wei to ETH
  const formatPrice = (priceInWei) => {
    return ethers.formatEther(priceInWei.toString());
  };

  // Listing Card Component
  const ListingCard = ({ listing }) => (
    <div
      onClick={() => setSelectedListing(listing)}
      className="bg-white/10 backdrop-blur-md rounded-xl overflow-hidden hover:bg-white/15 transition-all duration-300 cursor-pointer transform hover:scale-105"
    >
      {/* Image */}
      <div className="aspect-square bg-gray-900/50 overflow-hidden">
        <img
          src={listing.image_url}
          alt={listing.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzc0MTUxIi8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTEwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3Mjg5IiBmb250LXNpemU9IjE2IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiI+Tm8gSW1hZ2U8L3RleHQ+Cjwvc3ZnPg==';
          }}
        />
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-lg mb-2 truncate">{listing.name}</h3>
        <p className="text-gray-300 text-sm mb-3 line-clamp-2">{listing.description}</p>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-bold text-lg">
              {formatPrice(listing.price)} ETH
            </span>
          </div>
          <span className="text-purple-400 text-sm font-medium">
            #{listing.tokenId}
          </span>
        </div>

        {/* Buy Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            buyNFT(listing);
          }}
          disabled={!account}
          className="w-full mt-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>{account ? 'Buy Now' : 'Connect Wallet'}</span>
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="max-w-full mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-4">NFT Marketplace</h2>
          <p className="text-gray-300">Discover and buy unique NFTs</p>
        </div>

        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-300">Loading marketplace...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-white mb-4">NFT Marketplace</h2>
        <p className="text-gray-300">Discover and buy unique NFTs from creators</p>
      </div>

      {listings.length === 0 ? (
        <div className="text-center py-16">
          <ImageOff className="w-16 h-16 mx-auto mb-6 text-gray-400" />
          <h3 className="text-2xl font-semibold text-white mb-4">No NFTs Listed</h3>
          <p className="text-gray-300 mb-8 max-w-md mx-auto">
            No NFTs are currently listed for sale. Check back later or list your own NFTs for sale.
          </p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-white mb-2">{listings.length}</div>
              <div className="text-gray-300">NFTs for Sale</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">
                {listings.reduce((sum, listing) => sum + parseFloat(formatPrice(listing.price)), 0).toFixed(2)}
              </div>
              <div className="text-gray-300">Total ETH Volume</div>
            </div>
          </div>

          {/* Listings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing.tokenId} listing={listing} />
            ))}
          </div>
        </>
      )}

      {/* Selected Listing Modal would go here if needed */}
    </div>
  );
};

export default Marketplace;