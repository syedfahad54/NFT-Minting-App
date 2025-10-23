# 🚀 NFT Platform Deployment Guide

## Quick Start (For Demo)

The platform is already deployed and ready to use:

**🌐 Live URL**: https://dev-capabilities-6.preview.emergentagent.com

### Demo Setup Instructions

1. **Install MetaMask**
   - Visit: https://metamask.io/download/
   - Install MetaMask browser extension
   - Create or import wallet

2. **Get Sepolia ETH (Free)**
   - Visit any of these faucets:
     - https://sepoliafaucet.com/
     - https://www.alchemy.com/faucets/ethereum-sepolia
     - https://faucet.quicknode.com/ethereum/sepolia
   - Enter your wallet address
   - Receive free Sepolia ETH for testing

3. **Deploy Smart Contract (Optional)**
   - Use Remix IDE: https://remix.ethereum.org/
   - Copy contract code from `/app/contracts/NFTContract.sol`
   - Compile with Solidity 0.8.20+
   - Deploy to Sepolia testnet
   - Update contract address in `/app/frontend/src/config/contracts.js`

## 🏗️ Architecture Overview

```
Frontend (React + Tailwind) ← → Backend (FastAPI) ← → MongoDB
                ↓
        Web3 Integration (Ethers.js)
                ↓
        Smart Contract (Sepolia)
                ↓
            Etherscan
```

## 📁 Project Structure

```
/app/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── hooks/           # Custom hooks
│   │   └── config/          # Configuration files
│   └── package.json
├── backend/                 # FastAPI backend
│   ├── server.py           # Main API server
│   ├── uploads/            # Image storage
│   └── requirements.txt
├── contracts/              # Smart contracts
│   ├── NFTContract.sol     # ERC-721 contract
│   └── deployment.md       # Contract deployment guide
└── README.md              # Documentation
```

## ⚙️ Configuration Files

### Frontend Config (`/app/frontend/src/config/contracts.js`)
```javascript
export const CONTRACTS = {
  NFT: {
    address: "YOUR_DEPLOYED_CONTRACT_ADDRESS",
    abi: [/* CONTRACT ABI */]
  }
};
```

### Environment Variables
- **Frontend** (`/app/frontend/.env`)
  ```
  REACT_APP_BACKEND_URL=https://dev-capabilities-6.preview.emergentagent.com
  ```
- **Backend** (`/app/backend/.env`)
  ```
  MONGO_URL="mongodb://localhost:27017"
  DB_NAME="test_database"
  CORS_ORIGINS="*"
  ```

## 🔧 Development Setup

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB
- MetaMask browser extension

### Installation
```bash
# Frontend
cd /app/frontend
yarn install
yarn start

# Backend
cd /app/backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

## 🌐 Production Deployment

### 1. Smart Contract Deployment

#### Using Remix IDE (Recommended)
1. Go to https://remix.ethereum.org/
2. Create new file: `CreativeNFT.sol`
3. Copy contract code from `/app/contracts/NFTContract.sol`
4. Install OpenZeppelin contracts
5. Compile with Solidity 0.8.20+
6. Connect MetaMask to Sepolia
7. Deploy contract
8. Copy contract address

#### Using Hardhat (Advanced)
```bash
npm init -y
npm install --save-dev hardhat @openzeppelin/contracts
npx hardhat init
# Add contract to contracts/ folder
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

### 2. Update Configuration
```javascript
// Update /app/frontend/src/config/contracts.js
export const CONTRACTS = {
  NFT: {
    address: "YOUR_ACTUAL_CONTRACT_ADDRESS", // Replace this
    abi: [/* Keep the same ABI */]
  }
};
```

### 3. IPFS Integration (Optional)

For production, replace local file storage with IPFS:

#### Setup Pinata
1. Sign up at https://pinata.cloud/
2. Get API key and secret
3. Update backend to use Pinata API

#### Code Changes
```python
# Add to backend server.py
import requests

async def upload_to_ipfs(file_content):
    files = {'file': file_content}
    headers = {
        'pinata_api_key': 'YOUR_PINATA_KEY',
        'pinata_secret_api_key': 'YOUR_PINATA_SECRET'
    }
    response = requests.post(
        'https://api.pinata.cloud/pinning/pinFileToIPFS',
        files=files,
        headers=headers
    )
    return f"https://gateway.pinata.cloud/ipfs/{response.json()['IpfsHash']}"
```

### 4. RPC Endpoints

For production, use dedicated RPC providers:

#### Infura Setup
1. Sign up at https://infura.io/
2. Create new project
3. Get project ID

#### Update Configuration
```javascript
// Update RPC URLs in contracts.js
rpcUrls: [
  `https://sepolia.infura.io/v3/YOUR_PROJECT_ID`,
  'https://rpc.sepolia.org' // Fallback
]
```

## 🔍 Testing Guide

### Manual Testing Steps
1. **Wallet Connection**
   - Connect MetaMask
   - Verify network detection
   - Test network switching

2. **Image Upload**
   - Upload various image formats
   - Test file size limits
   - Verify image optimization

3. **NFT Creation**
   - Fill form with valid data
   - Preview NFT appearance
   - Test form validation

4. **Minting Process**
   - Submit mint transaction
   - Confirm in MetaMask
   - Wait for confirmation
   - Verify transaction on Etherscan

5. **Dashboard**
   - View created NFTs
   - Test NFT details modal
   - Verify Etherscan links

### Automated Testing
```bash
# Install testing dependencies
cd /app/frontend
yarn add --dev @testing-library/react @testing-library/jest-dom

# Run tests
yarn test
```

## 📊 Monitoring & Analytics

### Recommended Tools
- **Error Tracking**: Sentry
- **Analytics**: Google Analytics
- **Performance**: Lighthouse
- **Uptime**: UptimeRobot

### Implementation
```javascript
// Add to frontend
import { analytics } from './analytics';

// Track NFT mints
analytics.track('NFT_MINTED', {
  tokenId: nft.token_id,
  creator: account
});
```

## 🔒 Security Considerations

### Frontend Security
- Input validation and sanitization
- File type and size restrictions
- XSS protection
- HTTPS enforcement

### Backend Security
- Request rate limiting
- File upload restrictions
- Input validation
- Database security

### Smart Contract Security
- OpenZeppelin standards
- Reentrancy protection
- Access control
- Gas optimization

## 🎯 Performance Optimization

### Frontend
- Code splitting
- Image optimization
- Lazy loading
- Bundle analysis

### Backend
- Database indexing
- Response caching
- Image compression
- CDN integration

## 📈 Scaling Considerations

### Database
- MongoDB Atlas for cloud hosting
- Proper indexing strategy
- Connection pooling

### File Storage
- IPFS for decentralized storage
- CDN for faster delivery
- Image optimization pipeline

### Infrastructure
- Load balancing
- Auto-scaling
- Geographic distribution

## 🔄 Maintenance

### Regular Tasks
- Monitor gas prices
- Update dependencies
- Security audits
- Performance monitoring

### Backup Strategy
- Database backups
- Code repository
- Contract verification

## 📞 Support & Resources

### Documentation
- [OpenZeppelin Docs](https://docs.openzeppelin.com/)
- [Ethers.js Docs](https://docs.ethers.io/)
- [React Docs](https://react.dev/)
- [FastAPI Docs](https://fastapi.tiangolo.com/)

### Community
- Ethereum Stack Exchange
- OpenZeppelin Forum
- React Community
- Web3 Discord servers

---

**🎉 Your NFT platform is ready for launch!**

Remember to test thoroughly on Sepolia before deploying to mainnet.