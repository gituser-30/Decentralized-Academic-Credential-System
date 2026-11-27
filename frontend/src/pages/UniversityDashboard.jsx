import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FilePlus2, FileSpreadsheet, ShieldCheck, AlertCircle,
  UserPlus, CheckCircle2, XCircle, Lock, Building2,
} from "lucide-react";
import { useWallet } from "../context/WalletContext";
import { useToast } from "../context/ToastContext";
import {
  getTotalCredentialsOnChain, authorizeIssuerOnChain,
  extractErrorMessage, isContractConfigured,
} from "../services/blockchainService";
import { getAllCredentials } from "../services/apiService";
import StatusBadge from "../components/StatusBadge";

export default function UniversityDashboard() {
  const { account, signer, isCorrectNetwork, isAdmin, isAuthorizedIssuer, connectWallet } = useWallet();
  const { showToast } = useToast();
  const [totalOnChain, setTotalOnChain] = useState(0);
  const [credentials, setCredentials] = useState([]);
  const [newIssuer, setNewIssuer] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const loadData = async () => {
    try {
      if (isContractConfigured()) setTotalOnChain(await getTotalCredentialsOnChain());
      setCredentials(await getAllCredentials());
    } catch {}
  };

  useEffect(() => { loadData(); }, [account]);

  const handleAuthorizeIssuer = async (e) => {
    e.preventDefault();
    if (!signer) return showToast("Connect MetaMask first.", "warning");
    if (!isCorrectNetwork) return showToast("Switch to Hardhat Network (31337).", "warning");
    setAuthLoading(true);
    try {
      const r = await authorizeIssuerOnChain(signer, newIssuer.trim());
      showToast(`Issuer authorized! Tx: ${r.txHash.slice(0, 14)}…`, "success", "Issuer Authorized");
      setNewIssuer("");
    } catch (err) {
      showToast(extractErrorMessage(err), "danger", "Authorization Failed");
    } finally { setAuthLoading(false); }
  };

  const activeCount = credentials.filter(c => !c.revoked).length;
  const revokedCount = credentials.filter(c => c.revoked).length;

  /* ── Access guard ── */
  if (!account) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#eff6ff" }}>
          <Building2 size={32} color="#2563eb" />
        </div>
        <h4 className="fw-bold mb-2">University Portal</h4>
        <p className="text-secondary mb-4" style={{ maxWidth: 400 }}>
          Connect your authorized university MetaMask wallet to access the issuer dashboard.
        </p>
        <button className="btn btn-navy px-4 py-2" onClick={connectWallet}>
          Connect MetaMask
        </button>
      </div>
    );
  }

  if (!isAuthorizedIssuer) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#fef2f2" }}>
          <Lock size={32} color="#ef4444" />
        </div>
        <h4 className="fw-bold mb-2">Access Denied</h4>
        <p className="text-secondary mb-3" style={{ maxWidth: 460 }}>
          Connected wallet <span className="mono-text">{account}</span> is not an authorized issuer.
          Switch to your university admin or issuer account in MetaMask.
        </p>
        <div className="role-banner role-banner-locked d-inline-flex">
          <Lock size={16} />
          Only authorized issuer wallets can access this section.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div>
          <h3>University Dashboard</h3>
          <p className="page-subtitle">Manage credential issuance, revocation, and authorized issuer wallets.</p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to="/university/issue" className="btn btn-navy d-flex align-items-center gap-2" style={{ borderRadius: ".6rem" }}>
            <FilePlus2 size={16} /> Issue New Credential
          </Link>
          <Link to="/university/issued" className="btn btn-outline-secondary d-flex align-items-center gap-2" style={{ borderRadius: ".6rem" }}>
            <FileSpreadsheet size={16} /> View All
          </Link>
        </div>
      </div>

      {/* Role badge */}
      <div className={`role-banner ${isAdmin ? "role-banner-issuer" : "role-banner-issuer"} mb-4`}>
        <ShieldCheck size={17} />
        {isAdmin ? "You are the University Administrator (Contract Deployer)." : "You are an Authorized Issuer."}
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Issued (On-Chain)", value: totalOnChain, color: "#2563eb", bg: "#eff6ff", icon: ShieldCheck, accent: "#2563eb" },
          { label: "Active Certificates", value: activeCount, color: "#059669", bg: "#f0fdf4", icon: CheckCircle2, accent: "#10b981" },
          { label: "Revoked Certificates", value: revokedCount, color: "#d97706", bg: "#fff7ed", icon: XCircle, accent: "#f97316" },
        ].map(({ label, value, color, bg, icon: Icon, accent }) => (
          <div className="col-md-4" key={label}>
            <div className="stat-card">
              <div className="stat-card-accent" style={{ background: accent }} />
              <div className="d-flex align-items-center justify-content-between mt-1">
                <div>
                  <div className="stat-label">{label}</div>
                  <div className="stat-value" style={{ color }}>{value}</div>
                </div>
                <div className="stat-icon-box" style={{ background: bg }}>
                  <Icon size={22} color={color} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Authorize new issuer */}
      {isAdmin && (
        <div className="card-clean p-4 mb-4">
          <h6 className="fw-bold d-flex align-items-center gap-2 mb-3">
            <UserPlus size={17} color="#2563eb" />
            Authorize Additional Issuer Wallet
            <span className="badge text-bg-primary ms-1" style={{ fontSize: ".68rem" }}>Admin Only</span>
          </h6>
          <form onSubmit={handleAuthorizeIssuer} className="row g-2 align-items-center">
            <div className="col-md-9">
              <input type="text" className="form-control mono-text"
                placeholder="Enter Ethereum wallet address (0x…)"
                value={newIssuer} onChange={e => setNewIssuer(e.target.value)} required />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-primary w-100" disabled={authLoading}
                style={{ borderRadius: ".6rem" }}>
                {authLoading ? "Authorizing…" : "Authorize Issuer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recent credentials */}
      <div className="card-clean">
        <div className="p-4 border-bottom d-flex align-items-center justify-content-between">
          <h6 className="fw-bold mb-0">Recent Issued Credentials</h6>
          <Link to="/university/issued" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: ".5rem" }}>
            View All
          </Link>
        </div>
        <div className="p-3">
          {credentials.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon" style={{ background: "#eff6ff" }}>
                <FilePlus2 size={28} color="#2563eb" />
              </div>
              <div className="fw-semibold mb-1">No credentials issued yet</div>
              <p className="small text-secondary mb-3">Issue your first certificate to register it on Ethereum.</p>
              <Link to="/university/issue" className="btn btn-navy btn-sm">Issue Credential</Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light"><tr>
                  <th>Certificate ID</th><th>Student Name</th><th>Degree</th><th>Status</th><th></th>
                </tr></thead>
                <tbody>
                  {credentials.slice(0, 5).map(cred => (
                    <tr key={cred.credentialId}>
                      <td className="fw-semibold mono-text">{cred.credentialId}</td>
                      <td>{cred.studentName}</td>
                      <td><span className="text-truncate d-block" style={{ maxWidth: 220 }}>{cred.degree}</span></td>
                      <td><StatusBadge revoked={cred.revoked} /></td>
                      <td><Link to={`/certificate/${encodeURIComponent(cred.credentialId)}`}
                        className="btn btn-sm btn-outline-primary" style={{ borderRadius: ".5rem" }}>Details</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
