import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { toast } from 'sonner';
import { useWallet } from '../hooks/useWallet';
import { CONTRACTS } from '../config/contracts';
import ImageUpload from './ImageUpload';
import NFTPreview from './NFTPreview';
import CircularGallery from './CircularGallery';
import ProfileCard from './ProfileCard';
import axios from 'axios';
import { Zap, Sparkles, Info, Clock, CheckCircle, AlertTriangle, Link, Palette } from 'lucide-react';
import { motion, AnimatePresence } from "framer-motion";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MintingInterface = () => {
  const { account, signer, isConnected, isCorrectNetwork } = useWallet();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);

  // Process state
  const [isUploading, setIsUploading] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [mintingStep, setMintingStep] = useState('');
  const [fileId, setFileId] = useState(null);
  const [metadataId, setMetadataId] = useState(null);
  const [mintedNFT, setMintedNFT] = useState(null);
  const [isContractOwner, setIsContractOwner] = useState(false);
  const [galleryItems, setGalleryItems] = useState([]);
  const [showMintForm, setShowMintForm] = useState(false);

  // Custom placeholder items for the gallery
  const placeholderItems = [
    { image: '/1.jpeg', text: 'Genesis Art #1' },
    { image: '/2.jpeg', text: 'Genesis Art #2' },
    { image: '/3.jpeg', text: 'Genesis Art #3' },
    { image: '/4.jpeg', text: 'Genesis Art #4' },
    { image: '/5.jpeg', text: 'Genesis Art #5' },
    { image: '/6.jpeg', text: 'Genesis Art #6' },
    { image: '/7.jpeg', text: 'Genesis Art #7' },
    { image: '/8.jpeg', text: 'Genesis Art #8' },
    { image: '/9.jpeg', text: 'Genesis Art #9' },
    { image: '/10.jpeg', text: 'Genesis Art #10' }
  ];

  // Check if user is contract owner
  useEffect(() => {
    const checkOwnership = async () => {
      if (!signer) return;

      try {
        const contract = new ethers.Contract(
          CONTRACTS.NFT.address,
          CONTRACTS.NFT.abi,
          signer
        );
        const owner = await contract.owner();
        setIsContractOwner(owner.toLowerCase() === account.toLowerCase());
      } catch (error) {
        console.error('Error checking ownership:', error);
        setIsContractOwner(false);
      }
    };

    checkOwnership();
  }, [account, signer]);

  // Preload images to prevent blinking
  const preloadImages = (items) => {
    items.forEach(item => {
      const img = new Image();
      img.src = item.image;
    });
  };

  // Fetch NFTs for gallery
  const fetchGalleryNFTs = async () => {
    if (!account) return;

    try {
      console.log('Fetching gallery NFTs for account:', account);
      const response = await axios.get(`${API}/nfts/${account}`);
      const { nfts } = response.data;
      console.log('Fetched NFTs:', nfts);
      const items = nfts.map(nft => ({
        image: nft.image_url,
        text: nft.name
      }));
      console.log('Gallery items:', items);
      setGalleryItems(items);
    } catch (error) {
      console.error('Error fetching gallery NFTs:', error);
    }
  };

  useEffect(() => {
    // Preload placeholder images immediately
    preloadImages(placeholderItems);
    fetchGalleryNFTs();
  }, [account]);

  // Listen for NFT minting events to refresh the gallery
  useEffect(() => {
    const handleNFTMinted = () => {
      console.log('NFT minted event received, refreshing gallery...');
      fetchGalleryNFTs();
    };

    window.addEventListener('nftMinted', handleNFTMinted);

    return () => {
      window.removeEventListener('nftMinted', handleNFTMinted);
    };
  }, []);

  // Handle image upload
  const handleImageUpload = async (file) => {
    if (!file) {
      setUploadedImage(null);
      setFileId(null);
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API}/upload-image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Create preview URL for display
      const imageWithPreview = {
        ...file,
        preview: URL.createObjectURL(file)
      };

      setUploadedImage(imageWithPreview);
      setFileId(response.data.file_id);
      toast.success('Image uploaded successfully!');
    } catch (error) {
      console.error('Image upload failed:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  // Validate form
  const validateForm = () => {
    if (!name.trim()) {
      toast.error('Please enter an NFT name');
      return false;
    }
    if (!description.trim()) {
      toast.error('Please enter a description');
      return false;
    }
    if (!uploadedImage || !fileId) {
      toast.error('Please upload an image');
      return false;
    }
    if (!isConnected) {
      toast.error('Please connect your wallet');
      return false;
    }
    if (!isCorrectNetwork) {
      toast.error('Please switch to Sepolia testnet');
      return false;
    }
    return true;
  };

  // Create metadata
  const createMetadata = async () => {
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('creator_address', account);
      formData.append('file_id', fileId);

      const response = await axios.post(`${API}/create-metadata`, formData);
      return response.data;
    } catch (error) {
      console.error('Metadata creation failed:', error);
      throw new Error('Failed to create metadata');
    }
  };

  // Update NFT with blockchain data
  const updateNFTWithBlockchainData = async (metadataId, tokenId, transactionHash) => {
    try {
      const formData = new FormData();
      formData.append('metadata_id', metadataId);
      formData.append('transaction_hash', transactionHash);
      formData.append('token_id', tokenId);
      formData.append('contract_address', CONTRACTS.NFT.address);

      await axios.post(`${API}/update-nft`, formData);
      console.log('Backend updated with blockchain data');
    } catch (error) {
      console.error('Failed to update backend with blockchain data:', error);
      // Don't throw error, as minting was successful
    }
  };

  // Main mint function
  const handleMint = async () => {
    if (!validateForm()) return;

    setIsMinting(true);
    setMintingStep('Creating metadata...');

    try {
      // Step 1: Create metadata
      const metadataResponse = await createMetadata();
      setMetadataId(metadataResponse.nft_data.id);

      setMintingStep('Minting NFT on blockchain...');

      const contract = new ethers.Contract(
        CONTRACTS.NFT.address,
        CONTRACTS.NFT.abi,
        signer
      );

      // Estimate gas
      const gasEstimate = await contract.safeMint.estimateGas(account);
      const gasLimit = gasEstimate * 120n / 100n;

      // Mint NFT
      const tokenURI = `${BACKEND_URL}/api/metadata/${metadataId}`;
      const tx = await contract.mintNFT(account, tokenURI, { gasLimit });
      setMintingStep('Waiting for confirmation...');

      const receipt = await tx.wait();

      // Get the token ID from the Transfer event (ERC721 minting emits Transfer)
      let tokenId = null;
      console.log('Receipt logs:', receipt.logs);

      for (const log of receipt.logs) {
        try {
          const parsedLog = contract.interface.parseLog(log);
          console.log('Parsed log:', parsedLog);
          if (parsedLog.name === 'Transfer' &&
              parsedLog.args.from === ethers.ZeroAddress &&
              parsedLog.args.to.toLowerCase() === account.toLowerCase()) {
            tokenId = Number(parsedLog.args.tokenId);
            console.log('Found token ID:', tokenId);
            break;
          }
        } catch (e) {
          console.log('Failed to parse log:', log, e);
          continue;
        }
      }

      if (tokenId === null) {
        // Fallback: try to get token ID by checking the latest minted token
        console.log('Trying fallback method to get token ID...');
        try {
          const totalSupply = await contract.totalSupply();
          console.log('Total supply:', totalSupply);
          // Check the most recently minted token
          const latestTokenId = Number(totalSupply) - 1;
          const owner = await contract.ownerOf(latestTokenId);
          if (owner.toLowerCase() === account.toLowerCase()) {
            tokenId = latestTokenId;
            console.log('Found token ID via fallback:', tokenId);
          } else {
            // If not, check a few before that
            for (let i = 1; i <= 5; i++) {
              try {
                const checkTokenId = latestTokenId - i;
                const checkOwner = await contract.ownerOf(checkTokenId);
                if (checkOwner.toLowerCase() === account.toLowerCase()) {
                  tokenId = checkTokenId;
                  console.log('Found token ID via extended fallback:', tokenId);
                  break;
                }
              } catch (e) {
                continue;
              }
            }
          }
        } catch (error) {
          console.error('Fallback method failed:', error);
        }
      }

      if (tokenId !== null) {
        // Update backend with blockchain data
        await updateNFTWithBlockchainData(metadataId, tokenId, tx.hash);

        // Success!
        const finalNFTData = {
          id: tokenId,
          name: `Minikubes Genesis #${tokenId}`,
          description: description,
          image_url: uploadedImage.preview,
          token_id: tokenId,
          transaction_hash: tx.hash,
          contract_address: CONTRACTS.NFT.address,
          created_at: new Date().toISOString()
        };

        setMintedNFT(finalNFTData);
        toast.success('Genesis NFT minted successfully!');

        // Trigger dashboard refresh by dispatching a custom event
        console.log('🎉 Minting successful! Dispatching nftMinted event with tokenId:', tokenId);
        window.dispatchEvent(new CustomEvent('nftMinted', {
          detail: { tokenId, transactionHash: tx.hash }
        }));

      } else {
        // Still show success even if we can't get token ID
        const finalNFTData = {
          id: Date.now(), // Temporary ID
          name: `Minikubes Genesis (Transaction: ${tx.hash.slice(0, 6)}...)`,
          description: description,
          image_url: uploadedImage.preview,
          token_id: null, // Will be shown as pending
          transaction_hash: tx.hash,
          contract_address: CONTRACTS.NFT.address,
          created_at: new Date().toISOString()
        };

        setMintedNFT(finalNFTData);
        toast.success('Genesis NFT minted successfully! Check your wallet for the new token.');

        // Trigger dashboard refresh even without token ID
        window.dispatchEvent(new CustomEvent('nftMinted', {
          detail: { tokenId: null, transactionHash: tx.hash }
        }));
      }

      // Reset form
      setName('');
      setDescription('');
      setUploadedImage(null);
      setFileId(null);

    } catch (error) {
      console.error('Minting failed:', error);
      if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user');
      } else {
        toast.error(error.message || 'Failed to mint NFT');
      }
    } finally {
      setIsMinting(false);
      setMintingStep('');
    }
  };

  // Reset after successful mint
  const resetAfterMint = () => {
    setMintedNFT(null);
    setMetadataId(null);
  };

  if (mintedNFT) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-3">Genesis NFT Minted!</h2>
          <p className="text-gray-300 text-lg">Your Minikubes Genesis NFT has been created and recorded on the blockchain</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 rounded-2xl p-8 border border-emerald-500/20 shadow-lg">
          <NFTPreview nftData={mintedNFT} account={account} />
          
          <div className="mt-8 text-center">
            <button
              onClick={resetAfterMint}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 shadow-lg transform hover:scale-105"
            >
              <Zap className="w-5 h-5 inline mr-2" />
              Mint Another Genesis NFT
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto px-4">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
        {/* Left Side - Main Content */}
        <div className="text-center lg:text-left">
          <h1 className="text-6xl font-bold text-white mb-6">
            Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Genesis NFTs</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            Mint your exclusive Minikubes Genesis collection on the Sepolia testnet.
            Join the future of digital art with blockchain-powered NFTs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <div className="bg-blue-600/10 border border-blue-600/20 rounded-xl p-4">
              <div className="flex items-center space-x-2 text-blue-400 font-semibold">
                <Link className="w-5 h-5" />
                <span>Blockchain Secured</span>
              </div>
              <div className="text-blue-300 text-sm">Every NFT is immutably stored on Ethereum</div>
            </div>
            <div className="bg-cyan-600/10 border border-cyan-600/20 rounded-xl p-4">
              <div className="flex items-center space-x-2 text-cyan-400 font-semibold">
                <Palette className="w-5 h-5" />
                <span>Creative Freedom</span>
              </div>
              <div className="text-cyan-300 text-sm">Upload any artwork and mint as NFT</div>
            </div>
          </div>
        </div>

        {/* Right Side - Profile Card */}
        <div className="flex justify-center lg:justify-end">
          <ProfileCard
            name="Mr Retailer"
            title="Blockchain Expert"
            handle="Minikubes"
            status="Online"
            contactText="Contact Me"
            avatarUrl="/nft.png"
            showUserInfo={true}
            enableTilt={true}
            enableMobileTilt={false}
            onContactClick={() => console.log('Contact clicked')}
          />
        </div>
      </div>

      <div className="relative my-24 text-center py-20">
        {/* Background glow animation */}
        <div className="absolute inset-0 flex items-center justify-center -z-10">
          <div className="w-96 h-96 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        </div>

        {/* Landing Card */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 border border-white/10 shadow-2xl max-w-4xl mx-auto mb-8">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
            Start Minting
          </h2>

          <p className="text-lg md:text-xl text-gray-300 max-w-xl mx-auto mb-8">
            Mint your NFT in seconds and showcase it to the world.
          </p>

          {!showMintForm && (
            <button
              onClick={() => setShowMintForm(true)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-10 py-4 rounded-xl font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-lg"
            >
              Mint Now
            </button>
          )}
        </div>

        <AnimatePresence>
          {showMintForm && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12"
            >
              {/* Minting Form */}
              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-lg relative">
                  {/* Close Button */}
                  <button
                    onClick={() => setShowMintForm(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200 p-1 hover:bg-white/10 rounded-lg"
                    title="Close minting form"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  <h3 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                    <Sparkles className="w-5 h-5" />
                    <span>Genesis Details</span>
                  </h3>

                  <div className="space-y-6">
                    {/* Image Upload */}
                    <ImageUpload
                      onImageUpload={handleImageUpload}
                      uploadedImage={uploadedImage}
                      isUploading={isUploading}
                    />

                    {/* Name Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Collection Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your genesis artwork name"
                        className="w-full bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all duration-200"
                        maxLength={50}
                      />
                      <p className="text-gray-400 text-xs mt-1">
                        Will be displayed as "Minikubes Genesis #[Token ID]" • {name.length}/50 characters
                      </p>
                    </div>

                    {/* Description Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell the story behind your genesis creation..."
                        rows={4}
                        className="w-full bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all duration-200 resize-none"
                        maxLength={200}
                      />
                      <p className="text-gray-400 text-xs mt-1">{description.length}/200 characters</p>
                    </div>


                    {/* Mint Button */}
                    <button
                      onClick={handleMint}
                      disabled={isMinting || !isConnected || !isCorrectNetwork}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
                    >
                      {isMinting ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                          <Clock className="w-5 h-5 mr-2" />
                          {mintingStep}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          <Zap className="w-5 h-5 mr-2" />
                          Mint Genesis NFT
                        </div>
                      )}
                    </button>

                    {/* Info with Demo Mode Notice */}
                    <div className="bg-blue-600/10 border border-blue-600/20 rounded-xl p-4">
                      <div className="flex items-start space-x-3">
                        <Info className="w-5 h-5 text-blue-400 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="text-blue-400 font-medium mb-2 text-left">Genesis Minting Info</h4>
                          <ul className="text-blue-300 text-sm space-y-1 text-left">
                            <li>• Upload your unique artwork and create metadata</li>
                            <li>• Get free Sepolia ETH from faucets for gas</li>
                            <li>• Your Genesis metadata stored securely</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 flex items-center justify-center">
                <NFTPreview
                  uploadedImage={uploadedImage}
                  name={name}
                  description={description}
                  account={account}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Circular Gallery */}
      <div className="mt-16">
        <h2 className="text-4xl font-bold text-white text-center mb-8">NFT Collection Gallery</h2>
        <div style={{ height: '600px', position: 'relative' }}>
          <CircularGallery
            bend={3}
            textColor="#ffffff"
            borderRadius={0.05}
            scrollEase={0.02}
            items={placeholderItems}
          />
        </div>
      </div>
    </div>
  );
};

export default MintingInterface;