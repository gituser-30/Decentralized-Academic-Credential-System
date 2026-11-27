# 42 Technical Viva Questions & Answers

### Blockchain & Ethereum Basics
1. **What is a blockchain?**
   A distributed, append-only digital ledger where data is grouped into cryptographically linked blocks, making past records tamper-resistant.
2. **Why did you choose Ethereum instead of Bitcoin?**
   Bitcoin is mainly for currency transfers, whereas Ethereum supports Turing-complete **smart contracts** via the EVM.
3. **What is the EVM?**
   The Ethereum Virtual Machine is the runtime environment that executes Solidity smart contract bytecode across all Ethereum nodes.
4. **What is a smart contract?**
   A self-executing program deployed on Ethereum whose logic and rules cannot be altered after deployment.
5. **What is gas in Ethereum?**
   Gas measures the computational effort required to execute an operation. Write transactions cost gas; read-only (`view`) calls are free.
6. **Why does verification cost zero gas in your app?**
   `verifyCredential()` and `getCredential()` are `view` functions, which read state locally from an RPC node without creating a transaction.
7. **What is Chain ID 31337?**
   It is the standard Chain ID for the local Hardhat Ethereum test network.
8. **What is an RPC URL?**
   Remote Procedure Call URL (`http://127.0.0.1:8545`) is the HTTP endpoint used by our app and MetaMask to communicate with the Ethereum node.
9. **What is a transaction hash (`txHash`)?**
   A unique 64-character hexadecimal identifier generated for every state-changing Ethereum transaction, serving as a permanent receipt.
10. **What is a block number?**
    The sequential index of the block in which a transaction was mined and confirmed.

### Solidity & Smart Contract (`AcademicCredentialRegistry.sol`)
11. **Which Solidity version did you use and why?**
    Solidity `^0.8.24`, which includes built-in arithmetic overflow/underflow checks and modern compiler optimizations.
12. **What data is stored inside the `Credential` struct?**
    `credentialId`, `documentHash` (`bytes32`), `studentWallet`, `issuerWallet`, `issuedAt`, and `revoked`.
13. **Why did you use `bytes32` for `documentHash` instead of `string`?**
    A SHA-256 hash is always 32 bytes. Storing `bytes32` fits in a single EVM storage slot, saving significant gas compared to a dynamic `string`.
14. **How do you prevent unauthorized users from issuing certificates?**
    Using the `onlyAuthorizedIssuer` modifier, which checks `require(authorizedIssuers[msg.sender])`.
15. **Who is the initial admin?**
    The wallet that deploys the contract (`admin = msg.sender` in the `constructor()`).
16. **Can the admin add more university issuers?**
    Yes, via `authorizeIssuer(address issuer)`, which is protected by `onlyAdmin`.
17. **How do you prevent duplicate Certificate IDs?**
    `require(credentials[credentialId].issuedAt == 0, "Credential ID already exists");`.
18. **How do you prevent invalid wallet addresses?**
    `require(studentWallet != address(0), "Invalid student wallet address");`.
19. **Why do you emit events (`CredentialIssued`, `CredentialRevoked`, `IssuerAuthorized`)?**
    Events create searchable logs on the blockchain so frontends and auditors can track contract activity cheaply.
20. **Can a revoked certificate be un-revoked?**
    No, in our contract `revokeCredential` permanently sets `revoked = true` and blocks double revocation.

### Cryptography & Hashing
21. **What is SHA-256?**
    Secure Hash Algorithm 256-bit—a one-way cryptographic hash function that maps any input bytes to a unique 256-bit (32-byte) digest.
22. **Can you recover the original PDF from its SHA-256 hash?**
    No. SHA-256 is a one-way function (pre-image resistant).
23. **What happens if someone changes one comma in the PDF?**
    Due to the **avalanche effect**, the SHA-256 hash changes completely, causing `verifyCredential()` to return `isValid = false`.
24. **Where is the SHA-256 hash calculated?**
    In the Node.js backend using `crypto.createHash("sha256").update(buffer).digest("hex")` on the exact raw PDF bytes.
25. **Why must both issuance and verification hash the exact same file bytes?**
    If a file is re-saved or re-compressed, its bytes change and the SHA-256 hash will no longer match.

### Architecture, Privacy & Storage
26. **Why didn't you store the PDF file on Ethereum?**
    Storing megabytes of data on Ethereum is prohibitively expensive and bloats the blockchain.
27. **Why didn't you store student names on Ethereum?**
    Blockchains are public and immutable; storing personal data (PII) violates privacy principles like GDPR.
28. **What is stored off-chain in your system?**
    The PDF files (`backend/uploads/`) and descriptive metadata like student name, degree, and revocation reason (`backend/data/metadata.json`).
29. **What happens if someone tampers with `metadata.json`?**
    Even if off-chain metadata is altered, the employer's verification checks the **on-chain SHA-256 hash** against the uploaded PDF bytes, which cannot be faked.
30. **What could replace local `uploads/` in a production system?**
    Decentralized storage such as IPFS or Arweave.

### MetaMask, Hardhat & Ethers.js
31. **What is MetaMask?**
    A browser wallet extension that manages private keys and signs transactions on behalf of the user.
32. **What is the difference between `BrowserProvider` and `JsonRpcProvider` in Ethers.js v6?**
    `BrowserProvider` wraps `window.ethereum` (MetaMask) for user-signed transactions; `JsonRpcProvider` connects directly to `http://127.0.0.1:8545` for read-only verification without a wallet.
33. **What is a `Signer` in Ethers.js?**
    An object representing an Ethereum account capable of signing transactions (obtained via `provider.getSigner()`).
34. **Why doesn't an employer need MetaMask to verify a certificate?**
    Verification only calls `view` functions via `JsonRpcProvider`, requiring no signature or gas.
35. **What is an ABI?**
    Application Binary Interface—the JSON specification of a contract's functions and events needed by Ethers.js to encode/decode calls.
36. **How does your frontend know the deployed contract address?**
    `scripts/deploy.js` automatically writes the address and ABI to `frontend/src/utils/contractConfig.json`.
37. **What happens if the user is on Ethereum Mainnet instead of Hardhat in MetaMask?**
    Our `WalletContext` detects `chainId !== 31337` and shows a **"Switch to Hardhat (31337)"** button using `wallet_switchEthereumChain`.
38. **What is Hardhat?**
    A local Ethereum development framework used to compile Solidity, run automated tests, and host a local blockchain node.
39. **How many automated tests did you write and what do they cover?**
    13 Mocha/Chai tests covering deployment, admin/issuer authorization, issuance, duplicate/unauthorized rejections, verification, tamper detection, and revocation.
40. **Why did you use Express + Multer on the backend?**
    Multer parses `multipart/form-data` PDF uploads into memory buffers so Node.js `crypto` can hash the exact bytes before saving to disk.
41. **What is the difference between `INVALID` (Red) and `REVOKED` (Orange) in verification?**
    `INVALID` means the Certificate ID doesn't exist or the PDF hash doesn't match; `REVOKED` means the ID exists and was issued by the university, but was later cancelled.
42. **Is any real money required to run this project?**
    No. It uses Hardhat's local network with pre-funded test ETH and local storage.
