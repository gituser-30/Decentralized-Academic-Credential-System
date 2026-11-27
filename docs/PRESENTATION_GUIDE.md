# Academic Presentation Guide

## 1. Introduction
Good morning/afternoon. Our project is titled **"Decentralized Academic Credential Issuance and Verification System Using Ethereum Blockchain."** It is a blockchain-based web application that enables universities to issue tamper-proof digital certificates and allows employers to verify them instantly without manual intervention.

## 2. Problem Statement
Traditional academic certificates suffer from:
1. **Fake Certificates:** Paper and standard PDF certificates are easy to forge using editing software.
2. **Slow Manual Verification:** Employers must email or call universities and wait days or weeks for confirmation.
3. **Centralized Vulnerability:** If a university's central database is hacked or goes offline, records can be altered or lost.
4. **No Unified Standard:** Every institution has a different verification process.

## 3. Existing System vs. Proposed System
- **Existing System:** Paper-based or centralized SQL databases controlled by a single institution. Verification is slow, manual, and trust-dependent.
- **Proposed System:** A decentralized Ethereum smart contract stores the cryptographic **SHA-256 hash** of each certificate PDF. Verification is instant, automated, and mathematically provable.

## 4. Objectives
- Eliminate fake academic degrees using SHA-256 hashing + Ethereum immutability.
- Protect student privacy by keeping personal data and PDFs off-chain.
- Support credential revocation with full transparency.
- Provide a zero-wallet, one-click public verification portal for employers.

## 5. Technology Stack
- **Solidity (`^0.8.24`):** Smart contract language for `AcademicCredentialRegistry.sol`.
- **Hardhat:** Local Ethereum blockchain (Chain ID `31337`) for zero-cost development and testing.
- **Ethers.js v6 & MetaMask:** Connects the React UI to Ethereum for signing transactions.
- **React.js, Vite & Bootstrap 5:** Modern responsive academic dashboard.
- **Node.js, Express, Multer & Crypto:** Handles PDF uploads, off-chain storage, and SHA-256 hashing.

## 6. Architecture & Working Methodology
1. **Issuance:** University uploads PDF -> Backend computes SHA-256 -> University signs `issueCredential()` via MetaMask -> Hash stored on Ethereum.
2. **Storage:** Student views certificates linked to their MetaMask address, downloads PDF, and shares verification URL.
3. **Verification:** Employer enters Certificate ID + uploads PDF -> Backend computes SHA-256 -> Smart contract `verifyCredential()` compares hashes and checks revocation status -> Displays **VALID (Green)**, **REVOKED (Orange)**, or **INVALID/TAMPERED (Red)**.

## 7. Advantages
- **Tamper-Proof:** Modifying 1 byte of the PDF fails verification.
- **Instant & Free Verification:** Read-only blockchain calls require zero gas and zero wallet.
- **Privacy-Preserving:** No PII or full PDFs are stored on the public blockchain.
- **Transparent Revocation:** Mistaken or fraudulent degrees can be revoked on-chain.

## 8. Limitations
- Uses a local Hardhat node for academic demonstration (would need a public testnet/mainnet or Layer-2 like Polygon for production).
- Off-chain PDFs are stored locally on the backend server (production systems can use IPFS).

## 9. Future Scope
- Decentralized PDF storage using IPFS / Filecoin.
- QR code embedding directly inside generated PDF certificates.
- Multi-university consortium governance and W3C Verifiable Credentials support.

## 10. Conclusion
By combining SHA-256 cryptographic hashing with Ethereum smart contracts, our system provides a secure, transparent, and practical solution to academic credential fraud.
