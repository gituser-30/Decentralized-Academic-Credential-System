# Live Demonstration Workflow

Follow these exact steps during your academic presentation:

## Step 1: Start the Local Ethereum Blockchain
Open Terminal 1 in the project root folder:
```bash
npx hardhat node
```
- This starts a local Ethereum node at `http://127.0.0.1:8545` (Chain ID `31337`).
- Keep this terminal running! Note **Account #0** (University Admin) and **Account #1** (Student) private keys printed in the terminal.

## Step 2: Deploy the Smart Contract
Open Terminal 2 in the project root folder:
```bash
npm run deploy
```
- Deploys `AcademicCredentialRegistry.sol` to the local Hardhat node.
- Automatically saves the Contract Address and ABI to `frontend/src/utils/contractConfig.json`.

## Step 3: Start Backend & Frontend
Open Terminal 3 (Backend):
```bash
npm --prefix backend start
```
Open Terminal 4 (Frontend):
```bash
npm --prefix frontend run dev
```
Open `http://localhost:5173` in Chrome.

## Step 4: Connect MetaMask
1. Add Hardhat Local network in MetaMask (`RPC: http://127.0.0.1:8545`, `Chain ID: 31337`, `Currency: ETH`) or click **"Switch to Hardhat (31337)"** in the top bar.
2. Import **Account #0** (University Admin) and **Account #1** (Student) using their private keys from Terminal 1.
3. Select **Account #0** in MetaMask and click **Connect MetaMask**.

## Step 5: Issue a Certificate (University)
1. Go to **Issue Credential** (`/university/issue`).
2. Enter Certificate ID (e.g., `CERT-2026-001`), Student Name, Student Wallet (**Account #1** address), University, Degree, Department, Passing Year, and upload a sample PDF.
3. Click **Hash PDF & Issue on Ethereum** and **Confirm** in MetaMask.
4. Observe the **Transaction Hash**, **Block Number**, **Gas Used**, and **SHA-256 Hash**.

## Step 6: View as a Student
1. Switch MetaMask to **Account #1** (Student).
2. Go to **My Certificates** (`/student/certificates`).
3. Show that only certificates belonging to Account #1 appear. Download the PDF or copy the Verification Link.

## Step 7: Verify as an Employer (Valid PDF)
1. Open **Verify Credential** (`/verify`) — works even without MetaMask connected.
2. Enter `CERT-2026-001` and upload the **exact same PDF**.
3. Click **Verify Credential** -> **GREEN: VALID AND AUTHENTIC**.

## Step 8: Test a Modified/Tampered PDF
1. Upload any **different or edited PDF** with ID `CERT-2026-001`.
2. Click **Verify Credential** -> **RED: INVALID OR TAMPERED** (SHA-256 hash mismatch).

## Step 9: Revoke & Re-Verify
1. Switch MetaMask back to **Account #0** (University).
2. Go to **Issued Credentials**, click **Revoke** on `CERT-2026-001`, enter a reason (e.g., `"Issued in error"`), and confirm in MetaMask.
3. Go back to **Verify Credential**, enter `CERT-2026-001` with the original PDF -> **ORANGE: REVOKED**.
