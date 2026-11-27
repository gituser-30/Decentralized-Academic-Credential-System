const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "..", "data");
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
const METADATA_FILE = path.join(DATA_DIR, "metadata.json");

// Ensure required directories and metadata file exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(METADATA_FILE)) {
  fs.writeFileSync(METADATA_FILE, JSON.stringify({}, null, 2));
}

function readMetadataStore() {
  try {
    const raw = fs.readFileSync(METADATA_FILE, "utf-8");
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
}

function writeMetadataStore(data) {
  fs.writeFileSync(METADATA_FILE, JSON.stringify(data, null, 2));
}

/**
 * Computes the SHA-256 hash of exact PDF bytes and formats it as a 0x-prefixed bytes32 hex string.
 * @param {Buffer} buffer Raw PDF file bytes
 * @returns {string} 0x-prefixed 64-character hex string (bytes32)
 */
function computeSha256Bytes32(buffer) {
  const hashHex = crypto.createHash("sha256").update(buffer).digest("hex");
  return `0x${hashHex}`;
}

function sanitizeFilename(credentialId) {
  return credentialId.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/**
 * POST /api/credentials/upload
 * Uploads a PDF certificate, computes its SHA-256 hash, and stores the PDF off-chain.
 */
exports.uploadAndHashPdf = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload a PDF certificate file." });
    }

    const credentialId = (req.body.credentialId || "").trim();
    if (!credentialId) {
      return res.status(400).json({ error: "Credential ID is required." });
    }

    const documentHash = computeSha256Bytes32(req.file.buffer);
    const safeId = sanitizeFilename(credentialId);
    const pdfFilename = `${safeId}.pdf`;
    const filePath = path.join(UPLOADS_DIR, pdfFilename);

    fs.writeFileSync(filePath, req.file.buffer);

    return res.status(200).json({
      message: "PDF uploaded and hashed successfully.",
      credentialId,
      documentHash,
      pdfFilename,
      fileSize: req.file.size,
    });
  } catch (error) {
    console.error("Error in uploadAndHashPdf:", error);
    return res.status(500).json({ error: "Failed to process PDF upload." });
  }
};

/**
 * POST /api/credentials/hash
 * Computes the SHA-256 hash of an uploaded PDF for verification without saving it to disk.
 */
exports.hashPdfOnly = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload a PDF file to hash." });
    }

    const documentHash = computeSha256Bytes32(req.file.buffer);

    return res.status(200).json({
      documentHash,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
  } catch (error) {
    console.error("Error in hashPdfOnly:", error);
    return res.status(500).json({ error: "Failed to compute PDF hash." });
  }
};

/**
 * POST /api/credentials
 * Saves off-chain descriptive metadata and Ethereum transaction reference after on-chain issuance.
 */
exports.saveCredentialMetadata = (req, res) => {
  try {
    const {
      credentialId,
      studentName,
      studentWallet,
      issuerWallet,
      universityName,
      degree,
      department,
      passingYear,
      documentHash,
      pdfFilename,
      txHash,
      blockNumber,
      gasUsed,
    } = req.body;

    if (!credentialId || !studentWallet || !documentHash || !txHash) {
      return res.status(400).json({
        error: "credentialId, studentWallet, documentHash, and txHash are required.",
      });
    }

    const store = readMetadataStore();
    store[credentialId] = {
      credentialId,
      studentName: studentName || "",
      studentWallet,
      issuerWallet: issuerWallet || "",
      universityName: universityName || "",
      degree: degree || "",
      department: department || "",
      passingYear: passingYear || "",
      issueDate: new Date().toISOString(),
      documentHash,
      pdfFilename: pdfFilename || `${sanitizeFilename(credentialId)}.pdf`,
      txHash,
      blockNumber: blockNumber ?? null,
      gasUsed: gasUsed ?? null,
      revoked: false,
      revocationReason: null,
      revokedTxHash: null,
      revokedAt: null,
    };

    writeMetadataStore(store);

    return res.status(201).json({
      message: "Credential metadata saved.",
      credential: store[credentialId],
    });
  } catch (error) {
    console.error("Error in saveCredentialMetadata:", error);
    return res.status(500).json({ error: "Failed to save credential metadata." });
  }
};

/**
 * GET /api/credentials
 * Returns all off-chain credential metadata records.
 */
exports.getAllCredentials = (req, res) => {
  const store = readMetadataStore();
  const list = Object.values(store).sort(
    (a, b) => new Date(b.issueDate) - new Date(a.issueDate)
  );
  return res.status(200).json(list);
};

/**
 * GET /api/credentials/student/:wallet
 * Returns off-chain metadata for credentials belonging to a specific student wallet.
 */
exports.getCredentialsByStudent = (req, res) => {
  const wallet = (req.params.wallet || "").toLowerCase();
  const store = readMetadataStore();
  const list = Object.values(store)
    .filter((item) => (item.studentWallet || "").toLowerCase() === wallet)
    .sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));
  return res.status(200).json(list);
};

/**
 * GET /api/credentials/:id
 * Returns off-chain metadata for a single credential ID.
 */
exports.getCredentialById = (req, res) => {
  const store = readMetadataStore();
  const cred = store[req.params.id];
  if (!cred) {
    return res.status(404).json({ error: "Credential metadata not found." });
  }
  return res.status(200).json(cred);
};

/**
 * GET /api/credentials/:id/pdf
 * Downloads or views the stored certificate PDF.
 */
exports.downloadPdf = (req, res) => {
  const store = readMetadataStore();
  const cred = store[req.params.id];
  const filename = cred
    ? cred.pdfFilename
    : `${sanitizeFilename(req.params.id)}.pdf`;
  const filePath = path.join(UPLOADS_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Certificate PDF file not found." });
  }

  return res.download(filePath, filename);
};

/**
 * PATCH /api/credentials/:id/revoke
 * Records revocation reason and transaction hash after on-chain revocation.
 */
exports.recordRevocation = (req, res) => {
  const { revocationReason, revokedTxHash } = req.body;
  if (!revocationReason || !revocationReason.trim()) {
    return res.status(400).json({ error: "Revocation reason is required." });
  }

  const store = readMetadataStore();
  const cred = store[req.params.id];
  if (!cred) {
    return res.status(404).json({ error: "Credential metadata not found." });
  }

  cred.revoked = true;
  cred.revocationReason = revocationReason.trim();
  cred.revokedTxHash = revokedTxHash || null;
  cred.revokedAt = new Date().toISOString();

  writeMetadataStore(store);

  return res.status(200).json({
    message: "Revocation recorded in metadata.",
    credential: cred,
  });
};
