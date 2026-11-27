import { ethers } from "ethers";
import contractConfig from "../utils/contractConfig.json";

export const HARDHAT_RPC_URL = "http://127.0.0.1:8545";
export const HARDHAT_CHAIN_ID = 31337;
export const HARDHAT_CHAIN_ID_HEX = "0x7a69";

export function isContractConfigured() {
  return Boolean(
    contractConfig &&
      contractConfig.address &&
      Array.isArray(contractConfig.abi) &&
      contractConfig.abi.length > 0
  );
}

export function getContractInfo() {
  return contractConfig;
}

export function getReadOnlyProvider() {
  return new ethers.JsonRpcProvider(HARDHAT_RPC_URL);
}

export function getReadOnlyContract() {
  if (!isContractConfigured()) {
    throw new Error(
      "Smart contract is not deployed yet. Run `npm run deploy` first."
    );
  }
  const provider = getReadOnlyProvider();
  return new ethers.Contract(contractConfig.address, contractConfig.abi, provider);
}

export function getSignerContract(signer) {
  if (!isContractConfigured()) {
    throw new Error(
      "Smart contract is not deployed yet. Run `npm run deploy` first."
    );
  }
  return new ethers.Contract(contractConfig.address, contractConfig.abi, signer);
}

export function extractErrorMessage(err) {
  if (!err) return "Unknown blockchain error";
  if (err.reason) return err.reason;
  if (err.shortMessage) return err.shortMessage;
  if (err.info?.error?.message) return err.info.error.message;
  if (err.message) return err.message;
  return "Transaction failed";
}

export async function checkIssuerStatus(walletAddress) {
  if (!walletAddress || !isContractConfigured()) {
    return { isAdmin: false, isAuthorized: false, adminAddress: null };
  }
  try {
    const contract = getReadOnlyContract();
    const [adminAddr, authorized] = await Promise.all([
      contract.admin(),
      contract.isAuthorizedIssuer(walletAddress),
    ]);
    return {
      isAdmin: adminAddr.toLowerCase() === walletAddress.toLowerCase(),
      isAuthorized: Boolean(authorized),
      adminAddress: adminAddr,
    };
  } catch {
    return { isAdmin: false, isAuthorized: false, adminAddress: null };
  }
}

export async function getTotalCredentialsOnChain() {
  const contract = getReadOnlyContract();
  const total = await contract.totalCredentials();
  return Number(total);
}

export async function issueCredentialOnChain(
  signer,
  credentialId,
  documentHash,
  studentWallet
) {
  const contract = getSignerContract(signer);
  const tx = await contract.issueCredential(
    credentialId,
    documentHash,
    studentWallet
  );
  const receipt = await tx.wait();
  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : "0",
  };
}

export async function revokeCredentialOnChain(signer, credentialId) {
  const contract = getSignerContract(signer);
  const tx = await contract.revokeCredential(credentialId);
  const receipt = await tx.wait();
  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : "0",
  };
}

export async function authorizeIssuerOnChain(signer, issuerAddress) {
  const contract = getSignerContract(signer);
  const tx = await contract.authorizeIssuer(issuerAddress);
  const receipt = await tx.wait();
  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : "0",
  };
}

export async function getCredentialOnChain(credentialId) {
  const contract = getReadOnlyContract();
  const res = await contract.getCredential(credentialId);
  return {
    credentialId: res.id ?? res[0],
    documentHash: res.documentHash ?? res[1],
    studentWallet: res.studentWallet ?? res[2],
    issuerWallet: res.issuerWallet ?? res[3],
    issuedAt: Number(res.issuedAt ?? res[4]),
    revoked: Boolean(res.revoked ?? res[5]),
  };
}

export async function verifyCredentialOnChain(credentialId, documentHash) {
  const contract = getReadOnlyContract();
  const res = await contract.verifyCredential(credentialId, documentHash);
  return {
    isValid: Boolean(res.isValid ?? res[0]),
    isRevoked: Boolean(res.isRevoked ?? res[1]),
    storedHash: res.storedHash ?? res[2],
    studentWallet: res.studentWallet ?? res[3],
    issuerWallet: res.issuerWallet ?? res[4],
    issuedAt: Number(res.issuedAt ?? res[5]),
  };
}

export async function getStudentCredentialIdsOnChain(studentWallet) {
  const contract = getReadOnlyContract();
  return await contract.getStudentCredentials(studentWallet);
}

export async function getAllCredentialIdsOnChain() {
  const contract = getReadOnlyContract();
  return await contract.getAllCredentialIds();
}
