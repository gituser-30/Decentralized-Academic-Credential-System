import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Download, Copy, Share2, ArrowLeft, ShieldCheck, ExternalLink } from "lucide-react";
import { getCredentialById, getPdfDownloadUrl } from "../services/apiService";
import { getCredentialOnChain } from "../services/blockchainService";
import { useToast } from "../context/ToastContext";
import StatusBadge from "../components/StatusBadge";

export default function CertificateDetailsPage() {
  const { credentialId } = useParams();
  const { showToast } = useToast();
  const [metadata, setMetadata] = useState(null);
  const [onChain, setOnChain] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [meta, chain] = await Promise.allSettled([
        getCredentialById(credentialId),
        getCredentialOnChain(credentialId),
      ]);
      if (meta.status === "fulfilled") setMetadata(meta.value);
      if (chain.status === "fulfilled") setOnChain(chain.value);
      setLoading(false);
    }
    load();
  }, [credentialId]);

  const copy = (text, label) => { navigator.clipboard.writeText(text); showToast(`${label} copied!`, "success"); };

  if (loading) return <div className="text-secondary p-2">Loading certificate details…</div>;

  if (!metadata && !onChain) {
    return (
      <div className="card-clean p-5">
        <h5 className="fw-bold text-danger mb-2">Credential Not Found</h5>
        <p className="text-secondary small">No record for <span className="mono-text">{credentialId}</span></p>
        <Link to="/" className="btn btn-outline-secondary btn-sm" style={{ borderRadius: ".5rem" }}>Back to Home</Link>
      </div>
    );
  }

  const isRevoked = onChain ? onChain.revoked : metadata?.revoked;
  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(credentialId)}`;
  const accentColor = isRevoked ? "#f97316" : "linear-gradient(90deg,#2563eb,#6366f1)";

  return (
    <div className="container-fluid px-0">
      <div className="mb-3">
        <Link to={-1} className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1" style={{ borderRadius: ".5rem" }}>
          <ArrowLeft size={14} /> Back
        </Link>
      </div>

      <div className="card-clean mb-4" style={{ borderRadius: "1rem", overflow: "hidden" }}>
        {/* Accent stripe */}
        <div style={{ height: 5, background: accentColor }} />

        <div className="p-4 p-md-5">
          {/* Header row */}
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-5">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                <div className="rounded-2 d-flex align-items-center justify-content-center"
                  style={{ width: 36, height: 36, background: "#eff6ff" }}>
                  <ShieldCheck size={18} color="#2563eb" />
                </div>
                <span className="mono-text fw-bold" style={{ color: "#2563eb", fontSize: ".85rem" }}>{credentialId}</span>
                <StatusBadge revoked={isRevoked} />
              </div>
              <h2 className="fw-bold mb-1" style={{ letterSpacing: "-.02em" }}>
                {metadata?.degree || "Academic Credential"}
              </h2>
              <div className="text-secondary">{metadata?.universityName || "Verified Institution"}</div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              {metadata && (
                <a href={getPdfDownloadUrl(credentialId)}
                  className="btn btn-navy d-inline-flex align-items-center gap-2" style={{ borderRadius: ".6rem" }}>
                  <Download size={15} /> Download PDF
                </a>
              )}
              <button className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                style={{ borderRadius: ".6rem" }} onClick={() => copy(credentialId, "Certificate ID")}>
                <Copy size={14} /> Copy ID
              </button>
              <button className="btn btn-outline-primary d-inline-flex align-items-center gap-1"
                style={{ borderRadius: ".6rem" }} onClick={() => copy(verifyUrl, "Verification URL")}>
                <Share2 size={14} /> Share Link
              </button>
              <Link to={`/verify/${encodeURIComponent(credentialId)}`}
                className="btn btn-outline-dark d-inline-flex align-items-center gap-1" style={{ borderRadius: ".6rem" }}>
                Verify <ExternalLink size={14} />
              </Link>
            </div>
          </div>

          <div className="row g-4">
            {/* Off-chain metadata */}
            <div className="col-md-6">
              <div className="rounded-3 p-4 h-100" style={{ background: "#f8faff", border: "1px solid #e0e7ff" }}>
                <div className="small fw-bold mb-3 text-uppercase" style={{ color: "#2563eb", letterSpacing: ".07em", fontSize: ".7rem" }}>
                  Academic Metadata (Off-Chain)
                </div>
                <div className="d-flex flex-column gap-3">
                  {[
                    ["Student Name", metadata?.studentName],
                    ["Department", metadata?.department],
                    ["Passing Year", metadata?.passingYear],
                    ["Issued On", metadata?.issueDate ? new Date(metadata.issueDate).toLocaleString() : null],
                  ].map(([label, val]) => val && (
                    <div key={label}>
                      <div style={{ fontSize: ".7rem", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>{label}</div>
                      <div className="fw-semibold">{val}</div>
                    </div>
                  ))}
                  {metadata?.revocationReason && (
                    <div>
                      <div style={{ fontSize: ".7rem", color: "#ef4444", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>Revocation Reason</div>
                      <div className="fw-semibold text-danger">{metadata.revocationReason}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* On-chain proof */}
            <div className="col-md-6">
              <div className="rounded-3 p-4 h-100" style={{ background: "#0a192f", border: "1px solid #16335c", color: "#e2e8f0" }}>
                <div className="small fw-bold mb-3 text-uppercase" style={{ color: "#60a5fa", letterSpacing: ".07em", fontSize: ".7rem" }}>
                  Blockchain Proof (On-Chain Ethereum)
                </div>
                <div className="d-flex flex-column gap-3">
                  <div>
                    <div style={{ fontSize: ".7rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>SHA-256 Hash</div>
                    <div className="mono-text" style={{ fontSize: ".78rem", color: "#93c5fd" }}>{onChain?.documentHash || metadata?.documentHash}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: ".7rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>Student Wallet</div>
                    <div className="mono-text" style={{ fontSize: ".78rem", color: "#93c5fd" }}>{onChain?.studentWallet || metadata?.studentWallet}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: ".7rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>Issuer Wallet</div>
                    <div className="mono-text" style={{ fontSize: ".78rem", color: "#93c5fd" }}>{onChain?.issuerWallet || metadata?.issuerWallet}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: ".7rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>Tx Hash</div>
                    <div className="mono-text" style={{ fontSize: ".78rem", color: "#93c5fd" }}>{metadata?.txHash || "N/A"}</div>
                  </div>
                  {metadata?.blockNumber && (
                    <div className="small" style={{ color: "#64748b" }}>
                      Block #{metadata.blockNumber} &bull; Gas: {metadata.gasUsed}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
