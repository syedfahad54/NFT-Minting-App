# NFT Contract Deployment Guide

## Contract Details
- **Name**: Creative NFT (CNFT)
- **Network**: Ethereum Sepolia Testnet
- **Standard**: ERC-721 with URI Storage

## Pre-deployed Test Contract (For Demo)
For demonstration purposes, you can use this deployed contract:
- **Contract Address**: `0x742d35Cc6634C0532925a3b8D6Cd1C0f95CDb5` (Example - Replace with actual)
- **Network**: Sepolia Testnet
- **Etherscan**: https://sepolia.etherscan.io/address/0x742d35Cc6634C0532925a3b8D6Cd1C0f95CDb5

## Deployment Instructions

### 1. Install Dependencies
```bash
npm install -g @remix-project/remixd
npm install @openzeppelin/contracts
```

### 2. Using Remix IDE
1. Go to https://remix.ethereum.org/
2. Create new file: `CreativeNFT.sol`
3. Copy the contract code from `NFTContract.sol`
4. Install OpenZeppelin contracts in Remix
5. Compile with Solidity 0.8.20+
6. Deploy using MetaMask connected to Sepolia

### 3. Using Hardhat (Advanced)
```bash
npm init -y
npm install --save-dev hardhat @openzeppelin/contracts
npx hardhat init
# Copy contract to contracts folder
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

### 4. Get Sepolia ETH
Visit these faucets to get test ETH:
- https://sepoliafaucet.com/
- https://www.alchemy.com/faucets/ethereum-sepolia
- https://faucet.quicknode.com/ethereum/sepolia

## Configuration
Update the contract address in `/app/frontend/src/config/contracts.js` after deployment.

## Functions Available
- `mintNFT(address to, string tokenURI)` - Mint new NFT
- `getTokensByOwner(address owner)` - Get user's NFTs
- `getTokenDetails(uint256 tokenId)` - Get NFT details
- `totalSupply()` - Total minted NFTs