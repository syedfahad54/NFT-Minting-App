import React from 'react';
import { ETHERSCAN_BASE_URL } from '../config/contracts';
import { User, Calendar, Zap, Shield, ExternalLink, Hash } from 'lucide-react';

const NFTPreview = ({ nftData, uploadedImage, name, description, account }) => {
  if (!uploadedImage && !nftData) {
    return (
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
          <Zap className="w-5 h-5" />
          <span>NFT Preview</span>
        </h3>
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-8 text-center border border-white/5">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-400">Upload an image to preview your Minikubes Genesis NFT</p>
        </div>
      </div>
    );
  }

  const previewImage = nftData?.image_url || uploadedImage?.preview;
  const previewName = nftData?.name || name;
  const previewDescription = nftData?.description || description;

  // Generate automatic NFT number for preview
  const nftNumber = nftData?.token_id || Math.floor(Math.random() * 9999) + 1;
  const displayName = previewName ? `Minikubes Genesis #${nftNumber}` : `Minikubes Genesis #${nftNumber}`;

  return (
    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
        <Zap className="w-5 h-5" />
        <span>Live Preview</span>
      </h3>
      
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 space-y-4 border border-white/5">
        {/* Image */}
        <div className="aspect-square bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden border border-white/10">
          {previewImage ? (
            <img
              src={previewImage}
              alt="NFT Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <p className="text-sm">No image uploaded</p>
              </div>
            </div>
          )}
        </div>

        {/* Metadata */}
        <div className="space-y-4">
          <div>
            <h4 className="text-xl font-bold text-white mb-1">
              {displayName}
            </h4>
            <p className="text-sm font-medium text-indigo-400">Minikubes Genesis Collection</p>
          </div>

          <div>
            <p className="text-gray-300 text-sm leading-relaxed">
              {previewDescription || 'Add a description to tell the story behind your Genesis NFT...'}
            </p>
          </div>

          {/* Creator Info */}
          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium">CREATOR</p>
                <p className="text-white text-sm font-semibold">
                  {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}
                </p>
              </div>
            </div>
          </div>

          {/* Properties */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 text-center border border-white/5">
              <Shield className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-gray-400 text-xs font-medium mb-1">NETWORK</p>
              <p className="text-emerald-400 text-sm font-bold">Sepolia</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 text-center border border-white/5">
              <Zap className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
              <p className="text-gray-400 text-xs font-medium mb-1">STANDARD</p>
              <p className="text-indigo-400 text-sm font-bold">ERC-721</p>
            </div>
          </div>

          {/* Transaction Info (if minted) */}
          {nftData?.transaction_hash && (
            <div className="border-t border-white/10 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Hash className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-400 text-sm font-medium">Token ID</span>
                </div>
                <span className="text-white text-sm font-bold">
                  #{nftData.token_id}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-400 text-sm font-medium">Transaction</span>
                </div>
                {nftData.transaction_hash.startsWith('0x') && nftData.transaction_hash.length === 66 ? (
                  <a
                    href={`${ETHERSCAN_BASE_URL}/tx/${nftData.transaction_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center space-x-1 font-medium"
                  >
                    <span>Etherscan</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-purple-400 text-sm font-medium">Demo Mode</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NFTPreview;