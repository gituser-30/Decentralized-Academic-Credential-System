import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus2, Upload, CheckCircle2, Hash, ExternalLink, Lock, Info } from "lucide-react";
import { ethers } from "ethers";
import { useWallet } from "../context/WalletContext";
import { useToast } from "../context/ToastContext";
import { uploadAndHashPdf, saveCredentialMetadata } from "../services/apiService";
import { issueCredentialOnChain, extractErrorMessage } from "../services/blockchainService";

export default function IssueCredentialPage() {
  const { account, signer, isCorrectNetwork, isAuthorizedIssuer, connectWallet } = useWallet();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    credentialId: "", studentName: "", studentWallet: "",
    universityName: "", degree: "", department: "",
    passingYear: new Date().getFullYear().toString(),
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stepText, setStepText] = useState("");
  const [issuedResult, setIssuedResult] = useState(null);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!account || !signer) return showToast("Connect MetaMask first.", "warning");
    if (!isCorrectNetwork) return showToast("Switch to Hardhat Network (31337).", "warning");
    if (!isAuthorizedIssuer) return showToast("Your wallet is not an authorized issuer.", "danger");
    if (!ethers.isAddress(form.studentWallet.trim())) return showToast("Enter a valid student wallet address.", "danger");
    if (!pdfFile) return showToast("Select a certificate PDF file.", "warning");

    setLoading(true); setIssuedResult(null);
    try {
      setStepText("Step 1/3 — Uploading PDF & computing SHA-256 hash…");
      const uploadRes = await uploadAndHashPdf(pdfFile, form.credentialId.trim());
      setStepText("Step 2/3 — Confirm in MetaMask & waiting for Ethereum to mine the block…");
      const txRes = await issueCredentialOnChain(signer, form.credentialId.trim(), uploadRes.documentHash, form.studentWallet.trim());
      setStepText("Step 3/3 — Saving off-chain academic metadata…");
      await saveCredentialMetadata({
        credentialId: form.credentialId.trim(), studentName: form.studentName.trim(),
        studentWallet: form.studentWallet.trim(), issuerWallet: account,
        universityName: form.universityName.trim(), degree: form.degree.trim(),
        department: form.department.trim(), passingYear: form.passingYear.trim(),
        documentHash: uploadRes.documentHash, pdfFilename: uploadRes.pdfFilename,
        txHash: txRes.txHash, blockNumber: txRes.blockNumber, gasUsed: txRes.gasUsed,
      });
      setIssuedResult({ credentialId: form.credentialId.trim(), documentHash: uploadRes.documentHash, ...txRes });
      showToast("Certificate registered on Ethereum!", "success", "Credential Issued");
    } catch (err) {
      showToast(extractErrorMessage(err), "danger", "Issuance Failed");
    } finally { setLoading(false); setStepText(""); }
  };

  /* ── Access guard ── */
  if (!account) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#eff6ff" }}><FilePlus2 size={32} color="#2563eb" /></div>
        <h4 className="fw-bold mb-2">Issue Academic Credential</h4>
        <p className="text-secondary mb-4" style={{ maxWidth: 400 }}>Connect your authorized university wallet to issue credentials on Ethereum.</p>
        <button className="btn btn-navy px-4 py-2" onClick={connectWallet}>Connect MetaMask</button>
      </div>
    );
  }
  if (!isAuthorizedIssuer) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#fef2f2" }}><Lock size={32} color="#ef4444" /></div>
        <h4 className="fw-bold mb-2">Not Authorized</h4>
        <p className="text-secondary mb-3" style={{ maxWidth: 440 }}>
          Wallet <span className="mono-text">{account}</span> is not an authorized issuer. Switch to your university admin account in MetaMask.
        </p>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="page-header">
        <h3>Issue Academic Credential</h3>
        <p className="page-subtitle">Upload the certificate PDF, compute its SHA-256 hash, and anchor it permanently on Ethereum.</p>
      </div>

      {/* How it works info box */}
      <div className="role-banner role-banner-issuer mb-4">
        <Info size={17} />
        <span>The PDF is hashed with SHA-256 on the backend server. Only the hash (<code>bytes32</code>) is stored on Ethereum — not the PDF itself.</span>
      </div>

      {/* Success result */}
      {issuedResult && (
        <div className="card-clean p-4 mb-4" style={{ border: "2px solid #34d399", background: "linear-gradient(135deg,#ecfdf5,#d1fae5)" }}>
          <div className="d-flex align-items-center gap-2 fw-bold mb-3">
            <CheckCircle2 size={22} color="#059669" /> Credential Registered on Ethereum!
          </div>
          <div className="row g-2 small mb-3">
            {[
              ["Certificate ID", issuedResult.credentialId],
              ["SHA-256 Hash (bytes32)", issuedResult.documentHash],
              ["Transaction Hash", issuedResult.txHash],
              ["Block Number", issuedResult.blockNumber],
              ["Gas Used", issuedResult.gasUsed],
            ].map(([label, val]) => (
              <div className="col-12" key={label}>
                <strong>{label}:</strong>{" "}
                <span className={label.includes("Hash") || label === "Certificate ID" ? "mono-text" : ""}>{val}</span>
              </div>
            ))}
          </div>
          <div className="d-flex gap-2">
            <Link to={`/certificate/${encodeURIComponent(issuedResult.credentialId)}`}
              className="btn btn-sm d-inline-flex align-items-center gap-1"
              style={{ background: "#059669", color: "#fff", borderRadius: ".5rem" }}>
              View Certificate <ExternalLink size={13} />
            </Link>
            <Link to="/university/issued" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: ".5rem" }}>
              All Credentials
            </Link>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="card-clean p-4">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Certificate ID *</label>
              <input type="text" name="credentialId" className="form-control" placeholder="e.g., CERT-2026-001"
                value={form.credentialId} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Student Full Name *</label>
              <input type="text" name="studentName" className="form-control" placeholder="e.g., Alice Johnson"
                value={form.studentName} onChange={handleChange} required />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">Student Wallet Address (MetaMask) *</label>
              <input type="text" name="studentWallet" className="form-control mono-text" placeholder="0x…"
                value={form.studentWallet} onChange={handleChange} required />
              <div className="form-text">This is the student's Ethereum wallet address. They will see the certificate by connecting this wallet.</div>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">University / Institution Name *</label>
              <input type="text" name="universityName" className="form-control" placeholder="e.g., National Institute of Technology"
                value={form.universityName} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Degree / Course *</label>
              <input type="text" name="degree" className="form-control" placeholder="e.g., B.Tech in Computer Science"
                value={form.degree} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Department *</label>
              <input type="text" name="department" className="form-control" placeholder="e.g., CSE"
                value={form.department} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Passing Year *</label>
              <input type="number" name="passingYear" className="form-control" min="1950" max="2100"
                value={form.passingYear} onChange={handleChange} required />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">Official Certificate PDF *</label>
              <div className="p-3 rounded-3" style={{ background: "#f8faff", border: "1.5px dashed #bfdbfe" }}>
                <div className="d-flex align-items-center gap-2 mb-2 small" style={{ color: "#3b82f6" }}>
                  <Upload size={15} />
                  The exact bytes of this PDF are hashed with SHA-256. Only the hash is stored on Ethereum.
                </div>
                <input type="file" accept="application/pdf,.pdf" className="form-control"
                  onChange={e => setPdfFile(e.target.files?.[0] || null)} required />
              </div>
            </div>
          </div>

          <div className="mt-4 d-flex align-items-center gap-3 flex-wrap">
            <button type="submit" className="btn btn-navy px-4 py-2 d-flex align-items-center gap-2"
              disabled={loading} style={{ borderRadius: ".65rem" }}>
              {loading
                ? <><span className="spinner-border spinner-border-sm" /> Processing…</>
                : <><FilePlus2 size={17} /> Hash PDF & Issue on Ethereum</>}
            </button>
            {stepText && (
              <span className="d-flex align-items-center gap-1 small fw-semibold" style={{ color: "#2563eb" }}>
                <Hash size={14} /> {stepText}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
