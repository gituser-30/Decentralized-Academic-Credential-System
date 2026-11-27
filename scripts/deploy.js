const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const network = await hre.ethers.provider.getNetwork();

  console.log("====================================================");
  console.log("Deploying AcademicCredentialRegistry...");
  console.log("Deployer (Admin) Address:", deployer.address);
  console.log("Network Name:", hre.network.name);
  console.log("Chain ID:", network.chainId.toString());
  console.log("====================================================");

  const AcademicCredentialRegistry = await hre.ethers.getContractFactory(
    "AcademicCredentialRegistry"
  );
  const registry = await AcademicCredentialRegistry.deploy();
  await registry.waitForDeployment();

  const contractAddress = await registry.getAddress();
  const deployTx = registry.deploymentTransaction();

  console.log("AcademicCredentialRegistry deployed to:", contractAddress);
  console.log("Deployment Transaction Hash:", deployTx ? deployTx.hash : "N/A");

  // Save contract address and ABI for the React frontend
  const artifact = await hre.artifacts.readArtifact("AcademicCredentialRegistry");
  const configData = {
    address: contractAddress,
    chainId: Number(network.chainId),
    networkName: hre.network.name,
    adminAddress: deployer.address,
    deployedAt: new Date().toISOString(),
    abi: artifact.abi,
  };

  const frontendUtilsDir = path.join(__dirname, "..", "frontend", "src", "utils");
  fs.mkdirSync(frontendUtilsDir, { recursive: true });
  fs.writeFileSync(
    path.join(frontendUtilsDir, "contractConfig.json"),
    JSON.stringify(configData, null, 2)
  );
  console.log("Saved contract config & ABI to frontend/src/utils/contractConfig.json");

  const backendDataDir = path.join(__dirname, "..", "backend", "data");
  fs.mkdirSync(backendDataDir, { recursive: true });
  fs.writeFileSync(
    path.join(backendDataDir, "contractConfig.json"),
    JSON.stringify(configData, null, 2)
  );
  console.log("Saved contract config & ABI to backend/data/contractConfig.json");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
