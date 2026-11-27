import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  SearchCheck, CheckCircle2, XCircle, AlertTriangle, Upload, Shield,
} from "lucide-react";
import { hashPdfOnly, getCredentialById } from "../services/apiService";
import { verifyCredentialOnChain, getCredentialOnChain } from "../services/blockchainService";

export default function VerifyCredentialPage() {
  const { credentialId: paramId } = useParams();
  const [credentialId, setCredentialId] = useState(paramId || "");
  const [pdfFile, setPdfFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => { if (paramId) setCredentialId(paramId); }, [paramId]);

  const handleVerify = async (e) => {
    e.preventDefault();
    const id = credentialId.trim();
    if (!id) return;
    setLoading(true); setResult(null);
    try {
      let computedHash = null;
      if (pdfFile) {
        const hashRes = await hashPdfOnly(pdfFile);
        computedHash = hashRes.documentHash;
      }
      let metadata = null;
      try { metadata = await getCredentialById(id); } catch {}

      if (computedHash) {
        try {
          const onChain = await verifyCredentialOnChain(id, computedHash);
          if (onChain.isRevoked) {
            setResult({ status: "REVOKED", title: "REVOKED", subtitle: "This certificate was previously issued but has been officially revoked on Ethereum.", computedHash, onChain, metadata });
          } else if (onChain.isValid) {
            setResult({ status: "VALID", title: "VALID AND AUTHENTIC", subtitle: "Certificate ID exists on Ethereum, the PDF's SHA-256 hash matches exactly, and it has not been revoked.", computedHash, onChain, metadata });
          } else {
            setResult({ status: "INVALID", title: "INVALID OR TAMPERED", subtitle: "The uploaded PDF's SHA-256 hash does NOT match the hash stored on Ethereum. This document may have been modified.", computedHash, onChain, metadata });
          }
        } catch {
          setResult({ status: "INVALID", title: "INVALID OR TAMPERED", subtitle: "Certificate ID does not exist on the Ethereum smart contract.", computedHash, onChain: null, metadata: null });
        }
      } else {
        try {
          const cred = await getCredentialOnChain(id);
          const base = { storedHash: cred.documentHash, issuerWallet: cred.issuerWallet, studentWallet: cred.studentWallet, issuedAt: cred.issuedAt };
          if (cred.revoked) {
            setResult({ status: "REVOKED", title: "REVOKED", subtitle: "This certificate record exists on Ethereum but has been revoked. Upload the PDF for full hash verification.", computedHash: null, onChain: { ...base, isRevoked: true }, metadata });
          } else {
            setResult({ status: "VALID", title: "VALID AND AUTHENTIC", subtitle: "Certificate ID exists and is active on Ethereum. Upload the original PDF for cryptographic file-hash verification.", computedHash: null, onChain: { ...base, isRevoked: false }, metadata });
          }
        } catch {
          setResult({ status: "INVALID", title: "INVALID OR TAMPERED", subtitle: "Certificate ID does not exist on the Ethereum smart contract.", computedHash: null, onChain: null, metadata: null });
        }
      }
    } finally { setLoading(false); }
  };

  const statusConfig = {
    VALID:    { icon: CheckCircle2, cls: "verification-box-valid",    iconColor: "#059669" },
    INVALID:  { icon: XCircle,      cls: "verification-box-invalid",  iconColor: "#dc2626" },
    REVOKED:  { icon: AlertTriangle, cls: "verification-box-revoked", iconColor: "#c2410c" },
  };

  return (
    <div className="container-fluid px-0">
      <div className="page-header">
        <div className="d-flex align-items-center gap-2 mb-1">
          <h3 className="mb-0">Credential Verification</h3>
          <span className="badge px-2 py-1"
            style={{ background: "#faf5ff", color: "#7c3aed", border: "1px solid #e9d5ff", borderRadius: "999px", fontSize: ".75rem" }}>
            No Wallet Required
          </span>
        </div>
        <p className="page-subtitle">Verify any academic credential directly against the Ethereum blockchain — publicly and instantly.</p>
      </div>

      <div className="row g-4">
        {/* Form */}
        <div className="col-lg-5">
          <div className="card-clean p-4">
            <form onSubmit={handleVerify}>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Certificate ID *</label>
                <input type="text" className="form-control mono-text" placeholder="e.g., CERT-2026-001"
                  value={credentialId} onChange={e => setCredentialId(e.target.value)} required />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold small">
                  Upload Certificate PDF
                  <span className="text-muted fw-normal ms-1">(Recommended for tamper check)</span>
                </label>
                <div className="p-3 rounded-3" style={{ background: "#f8faff", border: "1.5px dashed #bfdbfe" }}>
                  <div className="d-flex align-items-center gap-2 mb-2 small" style={{ color: "#3b82f6" }}>
                    <Upload size={14} /> Computes SHA-256 and compares it with Ethereum.
                  </div>
                  <input type="file" accept="application/pdf,.pdf" className="form-control"
                    onChange={e => setPdfFile(e.target.files?.[0] || null)} />
                </div>
              </div>
              <button type="submit" className="btn btn-navy w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                disabled={loading} style={{ borderRadius: ".65rem" }}>
                {loading
                  ? <><span className="spinner-border spinner-border-sm" /> Verifying on Ethereum…</>
                  : <><SearchCheck size={17} /> Verify Credential</>}
              </button>
            </form>

            {/* How it works */}
            <div className="mt-4 pt-4 border-top">
              <div className="small fw-bold mb-2" style={{ color: "#64748b", letterSpacing: ".05em", textTransform: "uppercase", fontSize: ".7rem" }}>
                How Verification Works
              </div>
              {[
                ["1", "Enter the Certificate ID provided by the student."],
                ["2", "Upload the PDF certificate (optional but strongly recommended)."],
                ["3", "System computes the SHA-256 hash of your uploaded PDF."],
                ["4", "Smart contract compares hashes and checks revocation status."],
                ["5", "Result is returned directly from Ethereum — not from any server."],
              ].map(([n, text]) => (
                <div key={n} className="d-flex gap-2 mb-2 small" style={{ color: "#64748b" }}>
                  <span className="fw-bold" style={{ color: "#2563eb", minWidth: "1rem" }}>{n}</span>
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="col-lg-7">
          {!result ? (
            <div className="card-clean h-100 d-flex flex-column align-items-center justify-content-center" style={{ minHeight: 320 }}>
              <div className="rounded-circle d-flex align-items-center justify-content-center mb-3"
                style={{ width: 72, height: 72, background: "#f1f5f9" }}>
                <Shield size={34} color="#94a3b8" />
              </div>
              <h5 className="fw-bold mb-2">Ready to Verify</h5>
              <p className="small text-secondary text-center mb-0" style={{ maxWidth: 360 }}>
                Enter a Certificate ID and optionally upload the PDF to verify its authenticity and revocation status on Ethereum.
              </p>
            </div>
          ) : (() => {
            const { icon: Icon, cls, iconColor } = statusConfig[result.status];
            return (
              <div className={cls}>
                <div className="d-flex align-items-start gap-3 mb-4">
                  <Icon size={40} color={iconColor} style={{ flexShrink: 0 }} />
                  <div>
                    <h4 className="fw-bold mb-1">{result.title}</h4>
                    <div className="small" style={{ lineHeight: 1.6 }}>{result.subtitle}</div>
                  </div>
                </div>

                {result.onChain && (
                  <div className="rounded-3 p-3 mb-3"
                    style={{ background: "rgba(255,255,255,.65)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,.8)" }}>
                    <div className="small fw-bold mb-2 text-uppercase" style={{ fontSize: ".7rem", letterSpacing: ".07em", opacity: .7 }}>
                      On-Chain Ethereum Proof
                    </div>
                    <div className="row g-2 small">
                      <div className="col-12"><strong>Issuer Wallet:</strong> <span className="mono-text">{result.onChain.issuerWallet}</span></div>
                      <div className="col-12"><strong>Student Wallet:</strong> <span className="mono-text">{result.onChain.studentWallet}</span></div>
                      <div className="col-12"><strong>On-Chain SHA-256 Hash:</strong> <span className="mono-text">{result.onChain.storedHash}</span></div>
                      {result.computedHash && (
                        <div className="col-12"><strong>Uploaded PDF Hash:</strong> <span className="mono-text">{result.computedHash}</span></div>
                      )}
                      <div className="col-12"><strong>Issued:</strong> {new Date(result.onChain.issuedAt * 1000).toLocaleString()}</div>
                    </div>
                  </div>
                )}

                {result.metadata && (
                  <div className="rounded-3 p-3"
                    style={{ background: "rgba(255,255,255,.65)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,.8)" }}>
                    <div className="small fw-bold mb-2 text-uppercase" style={{ fontSize: ".7rem", letterSpacing: ".07em", opacity: .7 }}>
                      Academic Metadata & Transaction
                    </div>
                    <div className="row g-2 small">
                      <div className="col-md-6"><strong>Student:</strong> {result.metadata.studentName}</div>
                      <div className="col-md-6"><strong>University:</strong> {result.metadata.universityName}</div>
                      <div className="col-md-6"><strong>Degree:</strong> {result.metadata.degree}</div>
                      <div className="col-md-6"><strong>Passing Year:</strong> {result.metadata.passingYear}</div>
                      <div className="col-12"><strong>Issuance Tx:</strong> <span className="mono-text">{result.metadata.txHash}</span></div>
                      {result.metadata.revocationReason && (
                        <div className="col-12 fw-semibold"><strong>Revocation Reason:</strong> {result.metadata.revocationReason}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
