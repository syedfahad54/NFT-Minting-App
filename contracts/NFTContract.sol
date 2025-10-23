// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC2981/ERC2981.sol";
import "./RewardToken.sol";

contract CreativeNFT is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard, ERC2981 {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    // Mapping from token ID to creator
    mapping(uint256 => address) public tokenCreators;
    
    // Mapping from token ID to creation timestamp
    mapping(uint256 => uint256) public tokenTimestamps;

    // Marketplace structures
    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;
        bool active;
    }

    // Mapping from token ID to listing details
    mapping(uint256 => Listing) public listings;

    // Mapping from token ID to price (for compatibility)
    mapping(uint256 => uint256) public tokenPrices;

    // Reward Token
    RewardToken public rewardToken;

    // Events
    event NFTMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string tokenURI,
        uint256 timestamp
    );

    event NFTBurned(
        uint256 indexed tokenId,
        address indexed owner,
        uint256 timestamp
    );

    event NFTListed(
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price,
        uint256 timestamp
    );

    event NFTPurchased(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 price,
        uint256 timestamp
    );

    event RoyaltiesPaid(
        uint256 indexed tokenId,
        uint256 amount,
        address indexed creator
    );

    event RewardsGranted(
        address indexed buyer,
        address indexed seller,
        uint256 amountBuyer,
        uint256 amountSeller
    );

    constructor(address rewardTokenAddress) ERC721("Creative NFT", "CNFT") {
        _setDefaultRoyalty(msg.sender, 500); // 5% royalty
        rewardToken = RewardToken(rewardTokenAddress);
    }

    /**
     * @dev Mint a new NFT
     * @param to Address to mint the NFT to
     * @param tokenURI Metadata URI for the NFT
     * @return tokenId The ID of the newly minted token
     */
    function mintNFT(address to, string memory tokenURI) 
        public 
        returns (uint256) 
    {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        // Store creator and timestamp
        tokenCreators[tokenId] = to;
        tokenTimestamps[tokenId] = block.timestamp;
        
        // Grant minting reward
        rewardToken.mint(to, 10 * 10**18); // 10 RWT tokens

        emit NFTMinted(tokenId, to, tokenURI, block.timestamp);

        return tokenId;
    }

    /**
     * @dev Burn an NFT (only owner can burn)
     * @param tokenId Token ID to burn
     */
    function burnNFT(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Only owner can burn");

        // Clear creator and timestamp mappings
        delete tokenCreators[tokenId];
        delete tokenTimestamps[tokenId];

        // Grant burn reward
        rewardToken.mint(msg.sender, 5 * 10**18); // 5 RWT tokens

        _burn(tokenId);

        emit NFTBurned(tokenId, msg.sender, block.timestamp);
    }

    /**
     * @dev List NFT for sale
     * @param tokenId Token ID to list
     * @param price Sale price in wei
     */
    function listNFT(uint256 tokenId, uint256 price) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Only owner can list");
        require(price > 0, "Price must be greater than 0");
        require(!listings[tokenId].active, "NFT already listed");

        listings[tokenId] = Listing({
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            active: true
        });

        tokenPrices[tokenId] = price;

        emit NFTListed(tokenId, msg.sender, price, block.timestamp);
    }

    /**
     * @dev Buy listed NFT
     * @param tokenId Token ID to purchase
     */
    function purchaseNFT(uint256 tokenId) public payable nonReentrant {
        Listing memory listing = listings[tokenId];
        require(listing.active, "NFT not listed for sale");
        require(msg.value == listing.price, "Incorrect payment amount");
        require(msg.sender != listing.seller, "Cannot buy your own NFT");

        // Mark listing as inactive
        listings[tokenId].active = false;
        tokenPrices[tokenId] = 0;
        tokenPrices[tokenId] = 0;

        // Pay royalties
        (address recipient, uint256 royaltyAmount) = royaltyInfo(tokenId, msg.value);
        if (royaltyAmount > 0) {
            payable(recipient).transfer(royaltyAmount);
            emit RoyaltiesPaid(tokenId, royaltyAmount, recipient);
        }

        // Transfer funds to seller
        payable(listing.seller).transfer(msg.value - royaltyAmount);

        // Transfer NFT to buyer
        _transfer(listing.seller, msg.sender, tokenId);

        // Grant rewards
        rewardToken.mint(msg.sender, 5 * 10**18); // 5 RWT for buyer
        rewardToken.mint(listing.seller, 10 * 10**18); // 10 RWT for seller
        emit RewardsGranted(msg.sender, listing.seller, 5, 10);

        emit NFTPurchased(tokenId, listing.seller, msg.sender, listing.price, block.timestamp);
    }

    /**
     * @dev Cancel NFT listing
     * @param tokenId Token ID to cancel listing for
     */
    function cancelListing(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Only owner can cancel listing");
        require(listings[tokenId].active, "NFT not listed");

        listings[tokenId].active = false;
    }

    /**
     * @dev Get listing details
     * @param tokenId Token ID to query
     * @return listing Listing details
     */
    function getListing(uint256 tokenId) public view returns (Listing memory) {
        return listings[tokenId];
    }

    /**
     * @dev Get total number of tokens minted
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Get NFTs owned by a specific address
     * @param owner Address to query
     * @return tokenIds Array of token IDs owned by the address
     */
    function getTokensByOwner(address owner) 
        public 
        view 
        returns (uint256[] memory) 
    {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < _tokenIdCounter.current(); i++) {
            if (_exists(i) && ownerOf(i) == owner) {
                tokenIds[index] = i;
                index++;
            }
        }
        
        return tokenIds;
    }

    /**
     * @dev Get detailed NFT information
     * @param tokenId Token ID to query
     * @return owner Owner address
     * @return creator Creator address
     * @return tokenURI Metadata URI
     * @return timestamp Creation timestamp
     */
    function getTokenDetails(uint256 tokenId) 
        public 
        view 
        returns (
            address owner,
            address creator,
            string memory tokenURI,
            uint256 timestamp
        ) 
    {
        require(_exists(tokenId), "Token does not exist");
        
        return (
            ownerOf(tokenId),
            tokenCreators[tokenId],
            tokenURI(tokenId),
            tokenTimestamps[tokenId]
        );
    }

    /**
     * @dev Set the default royalty for the contract.
     * @param receiver The address to receive royalties.
     * @param feeNumerator The royalty percentage in basis points (e.g., 500 for 5%).
     */
    function setDefaultRoyalty(address receiver, uint96 feeNumerator) public onlyOwner {
        _setDefaultRoyalty(receiver, feeNumerator);
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}