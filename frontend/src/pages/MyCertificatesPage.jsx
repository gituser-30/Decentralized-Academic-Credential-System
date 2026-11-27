import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Copy, Share2, ExternalLink, Award, Wallet } from "lucide-react";
import { useWallet } from "../context/WalletContext";
import { useToast } from "../context/ToastContext";
import { getStudentCredentials, getPdfDownloadUrl } from "../services/apiService";
import StatusBadge from "../components/StatusBadge";

export default function MyCertificatesPage() {
  const { account, connectWallet } = useWallet();
  const { showToast } = useToast();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!account) { setCredentials([]); return; }
    setLoading(true);
    getStudentCredentials(account).then(setCredentials).catch(() => setCredentials([])).finally(() => setLoading(false));
  }, [account]);

  const copy = (text, label) => { navigator.clipboard.writeText(text); showToast(`${label} copied!`, "success"); };

  if (!account) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#f0fdf4" }}><Award size={34} color="#059669" /></div>
        <h4 className="fw-bold mb-2">My Certificates</h4>
        <p className="text-secondary mb-4" style={{ maxWidth: 420 }}>
          Connect your MetaMask wallet to view, download, and share your academic certificates.
        </p>
        <button className="btn btn-navy px-4 py-2 d-flex align-items-center gap-2 mx-auto" onClick={connectWallet}>
          <Wallet size={16} /> Connect MetaMask
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="page-header">
        <h3>My Certificates</h3>
        <p className="page-subtitle">Download your official PDFs, copy Certificate IDs, and share verification links with employers.</p>
      </div>

      {loading ? (
        <div className="text-secondary">Loading your certificates…</div>
      ) : credentials.length === 0 ? (
        <div className="card-clean">
          <div className="empty-state">
            <div className="empty-state-icon" style={{ background: "#f0fdf4" }}><Award size={32} color="#059669" /></div>
            <div className="fw-semibold mb-1">No certificates yet</div>
            <p className="small text-secondary">No academic credentials have been issued to <span className="mono-text">{account}</span></p>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {credentials.map(cred => {
            const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(cred.credentialId)}`;
            return (
              <div className="col-lg-6" key={cred.credentialId}>
                <div className="card-clean h-100 d-flex flex-column" style={{ borderRadius: "1rem", overflow: "hidden" }}>
                  {/* Colour band by status */}
                  <div style={{ height: 5, background: cred.revoked ? "#f97316" : "linear-gradient(90deg,#2563eb,#6366f1)" }} />
                  <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <span className="mono-text fw-bold" style={{ fontSize: ".78rem", color: "#2563eb" }}>{cred.credentialId}</span>
                          <h5 className="fw-bold mb-1 mt-1" style={{ lineHeight: 1.25 }}>{cred.degree}</h5>
                          <div className="small" style={{ color: "#64748b" }}>{cred.universityName}</div>
                        </div>
                        <StatusBadge revoked={cred.revoked} />
                      </div>

                      <div className="rounded-3 p-3 mb-3" style={{ background: "#f8faff", border: "1px solid #e0e7ff" }}>
                        <div className="row g-2 small">
                          {[
                            ["Student", cred.studentName], ["Department", cred.department],
                            ["Passing Year", cred.passingYear],
                            ["Issued On", new Date(cred.issueDate).toLocaleDateString()],
                          ].map(([label, val]) => (
                            <div className="col-6" key={label}>
                              <div style={{ color: "#94a3b8", fontSize: ".7rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".05em" }}>{label}</div>
                              <div className="fw-semibold">{val}</div>
                            </div>
                          ))}
                          <div className="col-12 mt-1">
                            <div style={{ color: "#94a3b8", fontSize: ".7rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".05em" }}>Tx Reference</div>
                            <div className="mono-text" style={{ fontSize: ".75rem" }}>{cred.txHash}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                      <a href={getPdfDownloadUrl(cred.credentialId)}
                        className="btn btn-navy btn-sm d-inline-flex align-items-center gap-1" style={{ borderRadius: ".5rem" }}>
                        <Download size={13} /> Download PDF
                      </a>
                      <button className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                        style={{ borderRadius: ".5rem" }} onClick={() => copy(cred.credentialId, "Certificate ID")}>
                        <Copy size={13} /> Copy ID
                      </button>
                      <button className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                        style={{ borderRadius: ".5rem" }} onClick={() => copy(verifyUrl, "Verification URL")}>
                        <Share2 size={13} /> Share Link
                      </button>
                      <Link to={`/certificate/${encodeURIComponent(cred.credentialId)}`}
                        className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1" style={{ borderRadius: ".5rem" }}>
                        Details <ExternalLink size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
