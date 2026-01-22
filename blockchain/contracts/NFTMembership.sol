// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

/**
 * @title NFTMembership
 * @dev NFT-gated community membership with tiers and royalties
 */
contract NFTMembership is
    ERC721,
    ERC721Enumerable,
    ERC721URIStorage,
    ERC2981,
    AccessControl,
    Pausable
{
    using Counters for Counters.Counter;

    // Roles
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    // Tiers
    enum Tier { Bronze, Silver, Gold, Diamond }

    // Token data
    struct TokenData {
        Tier tier;
        uint256 mintedAt;
        uint256 points;
    }

    // State
    Counters.Counter private _tokenIdCounter;
    bytes32 public merkleRoot;
    mapping(uint256 => TokenData) public tokenData;
    mapping(address => bool) public hasMinted;

    // Tier pricing (in wei)
    mapping(Tier => uint256) public tierPrices;

    // Tier supply limits
    mapping(Tier => uint256) public tierMaxSupply;
    mapping(Tier => uint256) public tierMinted;

    // Base URI
    string private _baseTokenURI;

    // Events
    event MembershipMinted(address indexed to, uint256 tokenId, Tier tier);
    event TierUpgraded(uint256 indexed tokenId, Tier oldTier, Tier newTier);
    event PointsUpdated(uint256 indexed tokenId, uint256 newPoints);
    event MerkleRootUpdated(bytes32 newRoot);

    constructor(
        string memory name,
        string memory symbol,
        address royaltyReceiver,
        uint96 royaltyFeeNumerator
    ) ERC721(name, symbol) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);

        // Set default royalty (2.5%)
        _setDefaultRoyalty(royaltyReceiver, royaltyFeeNumerator);

        // Set tier prices
        tierPrices[Tier.Bronze] = 0.01 ether;
        tierPrices[Tier.Silver] = 0.05 ether;
        tierPrices[Tier.Gold] = 0.1 ether;
        tierPrices[Tier.Diamond] = 0.5 ether;

        // Set tier max supply
        tierMaxSupply[Tier.Bronze] = 10000;
        tierMaxSupply[Tier.Silver] = 5000;
        tierMaxSupply[Tier.Gold] = 1000;
        tierMaxSupply[Tier.Diamond] = 100;
    }

    // ============ Minting ============

    /**
     * @dev Whitelist mint with Merkle proof
     */
    function whitelistMint(
        Tier tier,
        bytes32[] calldata merkleProof
    ) external payable whenNotPaused {
        require(!hasMinted[msg.sender], "Already minted");
        require(msg.value >= tierPrices[tier], "Insufficient payment");
        require(tierMinted[tier] < tierMaxSupply[tier], "Tier sold out");

        // Verify merkle proof
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
        require(
            MerkleProof.verify(merkleProof, merkleRoot, leaf),
            "Invalid proof"
        );

        _mintMembership(msg.sender, tier);
    }

    /**
     * @dev Public mint (non-whitelist)
     */
    function publicMint(Tier tier) external payable whenNotPaused {
        require(!hasMinted[msg.sender], "Already minted");
        require(msg.value >= tierPrices[tier], "Insufficient payment");
        require(tierMinted[tier] < tierMaxSupply[tier], "Tier sold out");

        _mintMembership(msg.sender, tier);
    }

    /**
     * @dev Admin mint (free)
     */
    function adminMint(
        address to,
        Tier tier
    ) external onlyRole(MINTER_ROLE) {
        require(tierMinted[tier] < tierMaxSupply[tier], "Tier sold out");
        _mintMembership(to, tier);
    }

    function _mintMembership(address to, Tier tier) internal {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        _safeMint(to, tokenId);

        tokenData[tokenId] = TokenData({
            tier: tier,
            mintedAt: block.timestamp,
            points: 0
        });

        tierMinted[tier]++;
        hasMinted[to] = true;

        emit MembershipMinted(to, tokenId, tier);
    }

    // ============ Tier Management ============

    /**
     * @dev Upgrade tier (pay difference)
     */
    function upgradeTier(uint256 tokenId, Tier newTier) external payable {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        Tier currentTier = tokenData[tokenId].tier;
        require(uint8(newTier) > uint8(currentTier), "Can only upgrade");

        uint256 priceDiff = tierPrices[newTier] - tierPrices[currentTier];
        require(msg.value >= priceDiff, "Insufficient payment");
        require(tierMinted[newTier] < tierMaxSupply[newTier], "Tier sold out");

        // Update counters
        tierMinted[currentTier]--;
        tierMinted[newTier]++;

        // Update token data
        Tier oldTier = tokenData[tokenId].tier;
        tokenData[tokenId].tier = newTier;

        emit TierUpgraded(tokenId, oldTier, newTier);
    }

    /**
     * @dev Get voting power based on tier
     */
    function getVotingPower(uint256 tokenId) external view returns (uint256) {
        require(_exists(tokenId), "Token does not exist");
        Tier tier = tokenData[tokenId].tier;

        if (tier == Tier.Diamond) return 100;
        if (tier == Tier.Gold) return 50;
        if (tier == Tier.Silver) return 25;
        return 10; // Bronze
    }

    /**
     * @dev Get tier of token
     */
    function getTier(uint256 tokenId) external view returns (Tier) {
        require(_exists(tokenId), "Token does not exist");
        return tokenData[tokenId].tier;
    }

    // ============ Points System ============

    /**
     * @dev Update points (admin only)
     */
    function updatePoints(
        uint256 tokenId,
        uint256 points
    ) external onlyRole(ADMIN_ROLE) {
        require(_exists(tokenId), "Token does not exist");
        tokenData[tokenId].points = points;
        emit PointsUpdated(tokenId, points);
    }

    /**
     * @dev Add points (admin only)
     */
    function addPoints(
        uint256 tokenId,
        uint256 points
    ) external onlyRole(ADMIN_ROLE) {
        require(_exists(tokenId), "Token does not exist");
        tokenData[tokenId].points += points;
        emit PointsUpdated(tokenId, tokenData[tokenId].points);
    }

    // ============ Admin Functions ============

    function setMerkleRoot(bytes32 _merkleRoot) external onlyRole(ADMIN_ROLE) {
        merkleRoot = _merkleRoot;
        emit MerkleRootUpdated(_merkleRoot);
    }

    function setTierPrice(Tier tier, uint256 price) external onlyRole(ADMIN_ROLE) {
        tierPrices[tier] = price;
    }

    function setTierMaxSupply(Tier tier, uint256 maxSupply) external onlyRole(ADMIN_ROLE) {
        require(maxSupply >= tierMinted[tier], "Below minted");
        tierMaxSupply[tier] = maxSupply;
    }

    function setBaseURI(string memory baseURI) external onlyRole(ADMIN_ROLE) {
        _baseTokenURI = baseURI;
    }

    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    function withdraw() external onlyRole(ADMIN_ROLE) {
        uint256 balance = address(this).balance;
        payable(msg.sender).transfer(balance);
    }

    // ============ View Functions ============

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function totalMinted() external view returns (uint256) {
        return _tokenIdCounter.current();
    }

    function getTierInfo(Tier tier) external view returns (
        uint256 price,
        uint256 maxSupply,
        uint256 minted,
        uint256 available
    ) {
        return (
            tierPrices[tier],
            tierMaxSupply[tier],
            tierMinted[tier],
            tierMaxSupply[tier] - tierMinted[tier]
        );
    }

    // ============ Required Overrides ============

    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override(ERC721, ERC721Enumerable) whenNotPaused {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage, ERC2981, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
