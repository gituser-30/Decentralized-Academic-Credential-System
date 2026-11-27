# System Architecture — Decentralized Academic Credential System

## 1. High-Level Overview

This system uses a **Hybrid On-Chain + Off-Chain Architecture** to issue, store, and verify academic certificates securely at zero cost during local academic demonstration.

- **Frontend (React + Vite + Bootstrap 5 + Ethers.js v6)**: Provides the user interface for Universities, Students, and Employers. Connects directly to MetaMask for signing blockchain transactions and uses a read-only JSON-RPC provider for public verification.
- **Backend (Node.js + Express + Multer + Crypto)**: Handles PDF file uploads, computes the exact **SHA-256** cryptographic hash of the PDF bytes, stores the PDF files in `backend/uploads/`, and stores descriptive off-chain metadata (student name, degree, department, transaction hash) in `backend/data/metadata.json`.
- **Blockchain (Ethereum / Hardhat Local Network, Chain ID 31337)**: Runs the `AcademicCredentialRegistry.sol` Solidity smart contract, which stores the immutable mapping of `credentialId` to its `bytes32` SHA-256 `documentHash`, `studentWallet`, `issuerWallet`, `issuedAt`, and `revoked` flag.

---

## 2. Why Hybrid Storage? (On-Chain vs Off-Chain)

Storing full PDF files or personal student information directly on Ethereum is expensive and violates privacy because blockchains are public and permanent.

| Data | Stored Where? | Reason |
| :--- | :--- | :--- |
| **Certificate ID** | On-Chain + Off-Chain | Unique lookup key |
| **SHA-256 PDF Hash (`bytes32`)** | On-Chain | Tamper-proof mathematical fingerprint (only 32 bytes!) |
| **Student & Issuer Wallet Addresses** | On-Chain | Proves who issued and who owns the credential |
| **Issue Timestamp & Revoked Flag** | On-Chain | Immutable issuance time and live revocation status |
| **Original PDF File** | Off-Chain (`backend/uploads/`) | Too large for blockchain storage |
| **Student Name, Degree, Dept, Year** | Off-Chain (`backend/data/metadata.json`) | Keeps personal data off public ledger |

---

## 3. Data Flow Diagrams

### A. Issuance Flow (University)
1. University connects MetaMask (authorized issuer wallet) on the **Issue Credential** page.
2. University fills in student/course details and selects the official PDF.
3. Frontend sends the PDF to `POST /api/credentials/upload`.
4. Backend computes `SHA-256(pdfBytes)` -> `0x...` (`bytes32`) and saves the PDF in `backend/uploads/`.
5. Frontend calls `contract.issueCredential(credentialId, documentHash, studentWallet)` via MetaMask (`Signer`).
6. User confirms the transaction in MetaMask; Hardhat mines the block and returns the `txHash`.
7. Frontend saves descriptive metadata + `txHash` via `POST /api/credentials`.

### B. Verification Flow (Employer — No Wallet Needed)
1. Employer opens `/verify`, enters `credentialId`, and uploads the candidate's PDF.
2. Frontend sends the PDF to `POST /api/credentials/hash` (computes SHA-256 without saving the file).
3. Frontend calls `contract.verifyCredential(credentialId, computedHash)` using a **read-only provider** (`http://127.0.0.1:8545`).
4. Smart contract checks existence, compares `storedHash == computedHash`, and checks `revoked`:
   - **GREEN (`VALID AND AUTHENTIC`)**: Exists, hash matches, not revoked.
   - **ORANGE (`REVOKED`)**: Exists, but `revoked == true`.
   - **RED (`INVALID OR TAMPERED`)**: Does not exist, or hash mismatch.

### C. Revocation Flow (University)
1. University selects a credential on **Issued Credentials**, enters a mandatory reason, and clicks **Confirm Revocation**.
2. Frontend calls `contract.revokeCredential(credentialId)` via MetaMask.
3. Once mined, frontend updates off-chain metadata with the reason and revocation `txHash` via `PATCH /api/credentials/:id/revoke`.
