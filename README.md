# 🎨 Creative NFT Minting Platform

A professional Web3 application for creating, minting, and managing NFTs on Ethereum Sepolia testnet. Built with React, Tailwind CSS, FastAPI, and MongoDB.

## 🌟 Features

### 🔗 Web3 Integration
- **MetaMask Wallet Connection** - Secure wallet integration
- **Sepolia Testnet Support** - Safe testing environment
- **Real-time Network Detection** - Automatic network switching
- **Gas Fee Estimation** - Smart contract interaction optimization

### 🖼️ NFT Creation
- **Image Upload & Optimization** - Support for JPG, PNG, GIF, WebP (max 10MB)
- **Live NFT Preview** - See your NFT before minting
- **Metadata Generation** - OpenSea-compatible metadata standards
- **ERC-721 Smart Contract** - Professional NFT standard implementation

### 📊 Dashboard
- **My NFTs Gallery** - View all your created NFTs
- **Minting Status** - Track pending and completed mints
- **Etherscan Integration** - Direct links to blockchain transactions
- **Collection Statistics** - Track your NFT creation progress

### 🎯 Professional UI/UX
- **Modern Glass Morphism Design** - Beautiful gradient backgrounds
- **Responsive Layout** - Works on desktop and mobile
- **Real-time Notifications** - Toast notifications for all actions
- **Loading States** - Smooth user experience during operations

## 🚀 Getting Started

### Prerequisites
1. **MetaMask Wallet** - [Install MetaMask](https://metamask.io/download/)
2. **Sepolia ETH** - Get free test ETH from faucets:
   - [Sepolia Faucet](https://sepoliafaucet.com/)
   - [Alchemy Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
   - [QuickNode Faucet](https://faucet.quicknode.com/ethereum/sepolia)

### Usage

1. **Connect Wallet**
   - Click "Connect MetaMask Wallet"
   - Approve the connection in MetaMask
   - Ensure you're on Sepolia testnet

2. **Create NFT**
   - Upload your image (JPG, PNG, GIF, WebP)
   - Add name and description
   - Preview your NFT in real-time
   - Click "Mint NFT"

3. **Mint Process**
   - Metadata is created and stored
   - Smart contract transaction is initiated
   - Confirm transaction in MetaMask
   - Wait for blockchain confirmation
   - Your NFT is ready!

4. **View Collection**
   - Switch to "My NFTs" tab
   - Browse your NFT collection
   - Click any NFT for detailed view
   - Visit Etherscan for blockchain details

## 🔧 Technical Stack

### Frontend
- **React 19** - Latest React with advanced features
- **Tailwind CSS** - Utility-first styling
- **Ethers.js** - Ethereum blockchain interaction
- **React Dropzone** - File upload handling
- **Sonner** - Toast notifications

### Backend
- **FastAPI** - High-performance Python API
- **MongoDB** - Document database for metadata
- **Pillow** - Image processing and optimization
- **Motor** - Async MongoDB driver

### Blockchain
- **Ethereum Sepolia** - Testnet for safe development
- **ERC-721 Standard** - NFT token standard
- **OpenZeppelin** - Secure smart contract library

## 📋 Smart Contract Details

### Contract Features
- **Mint Function** - `mintNFT(address to, string tokenURI)`
- **Owner Queries** - `getTokensByOwner(address owner)`
- **Token Details** - `getTokenDetails(uint256 tokenId)`
- **Supply Tracking** - `totalSupply()`

### Contract Address
```
Network: Sepolia Testnet
Address: 0x742d35Cc6634C0532925a3b8D6Cd1C0f95CDb5 (Example)
Explorer: https://sepolia.etherscan.io/address/[CONTRACT_ADDRESS]
```

## 🔄 API Endpoints

### Image Management
- `POST /api/upload-image` - Upload and optimize images
- `POST /api/create-metadata` - Generate NFT metadata

### NFT Operations
- `POST /api/update-nft` - Update NFT with blockchain data
- `GET /api/nfts/{address}` - Get user's NFT collection
- `GET /api/nft/{metadata_id}` - Get NFT details
- `GET /api/stats` - Platform statistics

## 🎨 Design System

### Colors
- **Primary Gradient** - Purple to Pink (`from-purple-600 to-pink-600`)
- **Background** - Dark gradient (`from-slate-900 via-purple-900 to-slate-900`)
- **Glass Effects** - Semi-transparent overlays with backdrop blur

### Components
- **Glass Morphism Cards** - Translucent containers
- **Animated Buttons** - Hover effects and state transitions
- **Responsive Grid** - Adaptive layouts for all screens

## 🔐 Security Features

- **Client-side Image Processing** - Images optimized before upload
- **Input Validation** - Form validation and file type checking
- **Error Handling** - Comprehensive error management
- **Safe Smart Contract** - OpenZeppelin security standards

## 🌐 Network Configuration

### Sepolia Testnet
- **Chain ID** - 11155111 (0xAA36A7)
- **Currency** - SEP (Sepolia ETH)
- **RPC URLs** - Multiple fallback endpoints
- **Block Explorer** - Etherscan Sepolia

## 📱 Mobile Support

- **Responsive Design** - Works on all screen sizes
- **Mobile MetaMask** - Full mobile wallet support
- **Touch Interactions** - Optimized for mobile usage
- **Progressive Web App** - Add to home screen capability

## 🔍 Troubleshooting

### Common Issues

**MetaMask Not Detected**
- Ensure MetaMask is installed and enabled
- Refresh the page after installation
- Check browser compatibility

**Wrong Network**
- Switch to Sepolia testnet in MetaMask
- Use the network switcher in the app
- Add Sepolia manually if needed

**Transaction Failed**
- Ensure sufficient Sepolia ETH for gas
- Check network congestion
- Try increasing gas limit

**Image Upload Failed**
- Check file size (max 10MB)
- Ensure file is valid image format
- Try a different image

## 🚀 Deployment

### Production Checklist
- [ ] Deploy smart contract to mainnet
- [ ] Update contract address in config
- [ ] Set up IPFS storage (Pinata/IPFS)
- [ ] Configure production RPC endpoints
- [ ] Set up domain and SSL
- [ ] Enable analytics and monitoring

## 📄 License

MIT License - feel free to use and modify for your projects.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make your changes
4. Test thoroughly
5. Submit pull request

## 📞 Support

For issues and questions:
- Check the troubleshooting guide
- Review smart contract documentation
- Test on Sepolia before mainnet

---

**🎉 Start minting your NFTs today!**

Visit: [https://dev-capabilities-6.preview.emergentagent.com](https://dev-capabilities-6.preview.emergentagent.com)
