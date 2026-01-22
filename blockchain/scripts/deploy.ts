import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy NFTMembership
  console.log("\n1. Deploying NFTMembership...");
  const NFTMembership = await ethers.getContractFactory("NFTMembership");
  const nft = await NFTMembership.deploy(
    "NFT Community Membership",  // name
    "NFTCM",                     // symbol
    deployer.address,            // royalty receiver
    250                          // 2.5% royalty
  );
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("NFTMembership deployed to:", nftAddress);

  // Deploy TimelockController for governance
  console.log("\n2. Deploying TimelockController...");
  const TimelockController = await ethers.getContractFactory("TimelockController");
  const minDelay = 24 * 60 * 60; // 1 day
  const timelock = await TimelockController.deploy(
    minDelay,
    [],  // proposers (will be set to governor)
    [],  // executors (will be set to governor)
    deployer.address // admin
  );
  await timelock.waitForDeployment();
  const timelockAddress = await timelock.getAddress();
  console.log("TimelockController deployed to:", timelockAddress);

  // Deploy CommunityGovernance
  console.log("\n3. Deploying CommunityGovernance...");
  const CommunityGovernance = await ethers.getContractFactory("CommunityGovernance");
  const governance = await CommunityGovernance.deploy(
    nftAddress,
    timelockAddress,
    7200,    // voting delay (1 day in blocks)
    50400,   // voting period (1 week in blocks)
    10       // proposal threshold (min voting power)
  );
  await governance.waitForDeployment();
  const governanceAddress = await governance.getAddress();
  console.log("CommunityGovernance deployed to:", governanceAddress);

  // Setup roles on timelock
  console.log("\n4. Setting up timelock roles...");
  const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
  const EXECUTOR_ROLE = await timelock.EXECUTOR_ROLE();
  const ADMIN_ROLE = await timelock.DEFAULT_ADMIN_ROLE();

  await timelock.grantRole(PROPOSER_ROLE, governanceAddress);
  await timelock.grantRole(EXECUTOR_ROLE, governanceAddress);
  // Optionally revoke admin role from deployer for full decentralization
  // await timelock.revokeRole(ADMIN_ROLE, deployer.address);

  console.log("Roles configured successfully");

  // Summary
  console.log("\n========================================");
  console.log("DEPLOYMENT COMPLETE");
  console.log("========================================");
  console.log("NFTMembership:       ", nftAddress);
  console.log("TimelockController:  ", timelockAddress);
  console.log("CommunityGovernance: ", governanceAddress);
  console.log("========================================");

  // Verify instructions
  console.log("\nTo verify on Etherscan:");
  console.log(`npx hardhat verify --network sepolia ${nftAddress} "NFT Community Membership" "NFTCM" "${deployer.address}" 250`);
  console.log(`npx hardhat verify --network sepolia ${timelockAddress} ${minDelay} [] [] "${deployer.address}"`);
  console.log(`npx hardhat verify --network sepolia ${governanceAddress} "${nftAddress}" "${timelockAddress}" 7200 50400 10`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
