# Complete Beginner's User Guide (Start to Finish)

Welcome! You do **not** need to know blockchain or coding to use this app. Just follow these simple steps in order.

---

## Part 1: Starting the App (4 Simple Terminal Commands)

You will open **4 small terminal windows** (in VS Code or PowerShell) inside the project folder:
`d:\Blockchain Development course\decentralised document verification`

### Window 1 — Start the Local Blockchain
Run:
```bash
npx hardhat node
```
Wait until you see a list of **Account #0, Account #1, ...** with `10000 ETH`. **Leave this window open.**

### Window 2 — Deploy the Smart Contract
Run:
```bash
npm run deploy
```
You will see: `AcademicCredentialRegistry deployed to: 0x...`. (You can close or keep this window.)

### Window 3 — Start the Backend Server
Run:
```bash
npm --prefix backend start
```
You will see: `Backend server running on http://127.0.0.1:5000`. **Leave this window open.**

### Window 4 — Start the Website
Run:
```bash
npm --prefix frontend run dev
```
You will see a link like `http://localhost:5173`. **Open that link in Google Chrome.**

---

## Part 2: Setting Up MetaMask (One-Time Setup)

1. Install the **MetaMask** extension in Chrome if you haven't already.
2. In **Window 1** (the Hardhat window), copy the **Private Key** of **Account #0** (this will be the **University**).
3. Open MetaMask -> Click the account circle at the top -> **Add account or hardware wallet** -> **Import account** -> Paste the Private Key -> Click **Import**.
4. Repeat step 3 with **Account #1**'s Private Key (this will be the **Student**).
5. On the website (`http://localhost:5173`), click **Connect MetaMask** in the top-right corner.
6. If you see a yellow button **"Switch to Hardhat (31337)"**, click it and approve in MetaMask.

---

## Part 3: How to Use Each Role

### Role A: University (Issuing a Certificate)
1. Make sure **Account #0 (University)** is selected in MetaMask.
2. On the left menu, click **Issue Credential**.
3. Fill in the form:
   - **Certificate ID:** e.g. `CERT-2026-001`
   - **Student Full Name:** e.g. `Alice Johnson`
   - **Student Wallet Address:** Copy **Account #1**'s address from MetaMask and paste it here.
   - **University, Degree, Department, Passing Year:** Fill in any details.
   - **Official Certificate PDF:** Choose any `.pdf` file from your computer.
4. Click **Hash PDF & Issue on Ethereum**.
5. MetaMask will pop up -> Click **Confirm**.
6. Wait 1 second — you will see a green box with the **Transaction Hash**!

### Role B: Student (Viewing & Downloading Your Certificate)
1. Open MetaMask and switch to **Account #1 (Student)**.
2. On the left menu, click **My Certificates**.
3. You will now see your certificate!
   - Click **Download PDF** to download your certificate.
   - Click **Copy ID** to copy `CERT-2026-001`.
   - Click **Share Verify Link** to copy a link you can send to any employer.

### Role C: Employer (Verifying a Certificate — No MetaMask Needed!)
1. On the left menu, click **Verify Credential** (or open the shared link).
2. Type the **Certificate ID** (`CERT-2026-001`).
3. Upload the **Certificate PDF** you received from the student.
4. Click **Verify Credential**.
5. Look at the result box:
   - **GREEN (`VALID AND AUTHENTIC`)**: The certificate is 100% real and untouched.
   - **RED (`INVALID OR TAMPERED`)**: Either the ID is fake, or someone edited the PDF.
   - **ORANGE (`REVOKED`)**: The university cancelled this certificate.

### How to Revoke (Cancel) a Certificate (University Only)
1. Switch MetaMask back to **Account #0 (University)**.
2. Click **Issued Credentials** on the left menu.
3. Click **Revoke** next to the certificate, type a reason (e.g., `"Issued with wrong grade"`), and click **Confirm Revocation** -> Confirm in MetaMask.
4. Now if anyone verifies that certificate, it will show **ORANGE: REVOKED**.
