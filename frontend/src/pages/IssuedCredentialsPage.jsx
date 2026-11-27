import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Ban, ExternalLink, Lock, FileSpreadsheet } from "lucide-react";
import { useWallet } from "../context/WalletContext";
import { useToast } from "../context/ToastContext";
import { getAllCredentials, recordRevocation } from "../services/apiService";
import { revokeCredentialOnChain, extractErrorMessage } from "../services/blockchainService";
import StatusBadge from "../components/StatusBadge";

export default function IssuedCredentialsPage() {
  const { signer, account, isCorrectNetwork, isAuthorizedIssuer, connectWallet } = useWallet();
  const { showToast } = useToast();
  const [credentials, setCredentials] = useState([]);
  const [search, setSearch] = useState("");
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [revoking, setRevoking] = useState(false);

  const loadCredentials = async () => {
    try { setCredentials(await getAllCredentials()); } catch (err) { showToast(err.message, "danger"); }
  };

  useEffect(() => { loadCredentials(); }, []);

  const handleRevoke = async (e) => {
    e.preventDefault();
    if (!signer) return showToast("Connect MetaMask first.", "warning");
    if (!isCorrectNetwork) return showToast("Switch to Hardhat Network (31337).", "warning");
    if (!isAuthorizedIssuer) return showToast("Only authorized issuers can revoke.", "danger");
    if (!revokeReason.trim()) return showToast("Revocation reason is mandatory.", "warning");
    setRevoking(true);
    try {
      const txRes = await revokeCredentialOnChain(signer, revokeTarget.credentialId);
      await recordRevocation(revokeTarget.credentialId, revokeReason.trim(), txRes.txHash);
      showToast(`${revokeTarget.credentialId} revoked on Ethereum!`, "success", "Revoked");
      setRevokeTarget(null); setRevokeReason("");
      await loadCredentials();
    } catch (err) {
      showToast(extractErrorMessage(err), "danger", "Revocation Failed");
    } finally { setRevoking(false); }
  };

  const filtered = credentials.filter(c => {
    const q = search.toLowerCase();
    return c.credentialId.toLowerCase().includes(q)
      || (c.studentName || "").toLowerCase().includes(q)
      || (c.degree || "").toLowerCase().includes(q);
  });

  /* ── Access guards ── */
  if (!account) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#eff6ff" }}><FileSpreadsheet size={32} color="#2563eb" /></div>
        <h4 className="fw-bold mb-2">Issued Credentials</h4>
        <p className="text-secondary mb-4" style={{ maxWidth: 400 }}>Connect your authorized university wallet to manage issued credentials.</p>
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
          Wallet <span className="mono-text">{account}</span> is not an authorized issuer. Switch to your university account in MetaMask.
        </p>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div>
          <h3>Issued Credentials</h3>
          <p className="page-subtitle">Browse all issued academic credentials. Revoke any compromised or invalid record.</p>
        </div>
        <div className="input-group" style={{ maxWidth: 300 }}>
          <span className="input-group-text bg-white"><Search size={15} /></span>
          <input type="text" className="form-control" placeholder="Search ID, student, degree…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Revoke panel */}
      {revokeTarget && (
        <div className="card-clean p-4 mb-4" style={{ border: "2px solid #fed7aa", background: "#fff7ed" }}>
          <h6 className="fw-bold mb-1">Revoke Credential: <span className="mono-text">{revokeTarget.credentialId}</span></h6>
          <p className="small text-secondary mb-3">This action is permanent and recorded on Ethereum. Please provide a mandatory reason.</p>
          <form onSubmit={handleRevoke} className="row g-2 align-items-center">
            <div className="col-md-9">
              <input type="text" className="form-control" placeholder="e.g., Issued with incorrect grade / Academic misconduct"
                value={revokeReason} onChange={e => setRevokeReason(e.target.value)} required />
            </div>
            <div className="col-md-3 d-flex gap-2">
              <button type="submit" className="btn btn-danger flex-grow-1" disabled={revoking} style={{ borderRadius: ".6rem" }}>
                {revoking ? "Revoking…" : "Confirm"}
              </button>
              <button type="button" className="btn btn-outline-secondary" style={{ borderRadius: ".6rem" }}
                onClick={() => { setRevokeTarget(null); setRevokeReason(""); }}>✕</button>
            </div>
          </form>
        </div>
      )}

      <div className="card-clean">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light"><tr>
              <th className="ps-4">Certificate ID</th>
              <th>Student</th>
              <th>Degree & Dept</th>
              <th>Wallet</th>
              <th>Status</th>
              <th className="pe-4">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6">
                  <div className="empty-state">
                    <div className="empty-state-icon" style={{ background: "#f1f5f9" }}><Search size={28} color="#94a3b8" /></div>
                    <div className="fw-semibold">No credentials found</div>
                    <p className="small text-secondary">Try a different search term or issue a new credential.</p>
                  </div>
                </td></tr>
              ) : filtered.map(cred => (
                <tr key={cred.credentialId}>
                  <td className="ps-4 fw-semibold mono-text">{cred.credentialId}</td>
                  <td>{cred.studentName}</td>
                  <td>
                    <div className="fw-medium small">{cred.degree}</div>
                    <div className="text-muted" style={{ fontSize: ".78rem" }}>{cred.department}</div>
                  </td>
                  <td className="mono-text small">{cred.studentWallet.slice(0, 8)}…{cred.studentWallet.slice(-6)}</td>
                  <td><StatusBadge revoked={cred.revoked} /></td>
                  <td className="pe-4">
                    <div className="d-flex gap-2">
                      <Link to={`/certificate/${encodeURIComponent(cred.credentialId)}`}
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                        style={{ borderRadius: ".5rem" }}>
                        Details <ExternalLink size={12} />
                      </Link>
                      {!cred.revoked && (
                        <button className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                          style={{ borderRadius: ".5rem" }} onClick={() => setRevokeTarget(cred)}>
                          <Ban size={12} /> Revoke
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
