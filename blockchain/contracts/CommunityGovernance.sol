// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/Governor.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorTimelockControl.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface INFTMembership {
    function getVotingPower(uint256 tokenId) external view returns (uint256);
    function ownerOf(uint256 tokenId) external view returns (address);
    function balanceOf(address owner) external view returns (uint256);
    function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256);
}

/**
 * @title CommunityGovernance
 * @dev Governance contract with voting power based on NFT tier
 */
contract CommunityGovernance is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorTimelockControl
{
    INFTMembership public nftContract;

    // Proposal categories
    enum Category { General, Treasury, Technical, Community }

    struct ProposalMetadata {
        Category category;
        string ipfsHash;
        uint256 createdAt;
    }

    mapping(uint256 => ProposalMetadata) public proposalMetadata;

    // Events
    event ProposalCreatedWithMetadata(
        uint256 indexed proposalId,
        Category category,
        string ipfsHash
    );

    constructor(
        INFTMembership _nftContract,
        TimelockController _timelock,
        uint256 _votingDelay,      // 1 day = 7200 blocks
        uint256 _votingPeriod,     // 1 week = 50400 blocks
        uint256 _proposalThreshold // Minimum voting power to propose
    )
        Governor("NFT Community Governance")
        GovernorSettings(_votingDelay, _votingPeriod, _proposalThreshold)
        GovernorTimelockControl(_timelock)
    {
        nftContract = _nftContract;
    }

    // ============ Voting Power ============

    /**
     * @dev Get voting power of an address at a specific block
     */
    function _getVotes(
        address account,
        uint256 /* blockNumber */,
        bytes memory /* params */
    ) internal view override returns (uint256) {
        uint256 balance = nftContract.balanceOf(account);
        if (balance == 0) return 0;

        uint256 totalPower = 0;
        for (uint256 i = 0; i < balance; i++) {
            uint256 tokenId = nftContract.tokenOfOwnerByIndex(account, i);
            totalPower += nftContract.getVotingPower(tokenId);
        }
        return totalPower;
    }

    /**
     * @dev Get voting power (public view)
     */
    function getVotingPower(address account) external view returns (uint256) {
        return _getVotes(account, block.number, "");
    }

    // ============ Proposal Creation ============

    /**
     * @dev Create proposal with metadata
     */
    function proposeWithMetadata(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description,
        Category category,
        string memory ipfsHash
    ) external returns (uint256) {
        uint256 proposalId = propose(targets, values, calldatas, description);

        proposalMetadata[proposalId] = ProposalMetadata({
            category: category,
            ipfsHash: ipfsHash,
            createdAt: block.timestamp
        });

        emit ProposalCreatedWithMetadata(proposalId, category, ipfsHash);
        return proposalId;
    }

    // ============ View Functions ============

    function getProposalMetadata(uint256 proposalId)
        external
        view
        returns (ProposalMetadata memory)
    {
        return proposalMetadata[proposalId];
    }

    function quorum(uint256 /* blockNumber */)
        public
        pure
        override
        returns (uint256)
    {
        // Fixed quorum of 1000 voting power
        return 1000;
    }

    // ============ Required Overrides ============

    function votingDelay()
        public
        view
        override(IGovernor, GovernorSettings)
        returns (uint256)
    {
        return super.votingDelay();
    }

    function votingPeriod()
        public
        view
        override(IGovernor, GovernorSettings)
        returns (uint256)
    {
        return super.votingPeriod();
    }

    function proposalThreshold()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.proposalThreshold();
    }

    function state(uint256 proposalId)
        public
        view
        override(Governor, GovernorTimelockControl)
        returns (ProposalState)
    {
        return super.state(proposalId);
    }

    function _execute(
        uint256 proposalId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) {
        super._execute(proposalId, targets, values, calldatas, descriptionHash);
    }

    function _cancel(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) returns (uint256) {
        return super._cancel(targets, values, calldatas, descriptionHash);
    }

    function _executor()
        internal
        view
        override(Governor, GovernorTimelockControl)
        returns (address)
    {
        return super._executor();
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(Governor, GovernorTimelockControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
