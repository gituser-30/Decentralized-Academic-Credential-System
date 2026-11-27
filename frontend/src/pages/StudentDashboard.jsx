import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Award, CheckCircle2, XCircle, Wallet } from "lucide-react";
import { useWallet } from "../context/WalletContext";
import { getStudentCredentials } from "../services/apiService";
import StatusBadge from "../components/StatusBadge";

export default function StudentDashboard() {
  const { account, connectWallet } = useWallet();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!account) { setCredentials([]); return; }
    setLoading(true);
    getStudentCredentials(account).then(setCredentials).catch(() => setCredentials([])).finally(() => setLoading(false));
  }, [account]);

  const validCount = credentials.filter(c => !c.revoked).length;
  const revokedCount = credentials.filter(c => c.revoked).length;

  if (!account) {
    return (
      <div className="access-denied">
        <div className="empty-state-icon" style={{ background: "#f0fdf4" }}>
          <GraduationCap size={34} color="#059669" />
        </div>
        <h4 className="fw-bold mb-2">Student Portal</h4>
        <p className="text-secondary mb-2" style={{ maxWidth: 420 }}>
          Connect your MetaMask wallet to view the academic credentials issued to your wallet address.
        </p>
        <p className="small mb-4" style={{ color: "#64748b", maxWidth: 380 }}>
          Your credentials are linked to your Ethereum wallet. Only you can see them by connecting the correct wallet.
        </p>
        <button className="btn btn-navy px-4 py-2 d-flex align-items-center gap-2 mx-auto" onClick={connectWallet}>
          <Wallet size={16} /> Connect MetaMask
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div>
          <h3>Student Dashboard</h3>
          <p className="page-subtitle">Academic credentials issued to your connected wallet address.</p>
        </div>
        <Link to="/student/certificates" className="btn btn-navy d-flex align-items-center gap-2" style={{ borderRadius: ".6rem" }}>
          <Award size={16} /> My Certificates
        </Link>
      </div>

      {/* Role banner */}
      <div className="role-banner role-banner-student mb-4">
        <GraduationCap size={17} />
        <span>Showing credentials for wallet: <span className="mono-text fw-semibold">{account}</span></span>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: "My Credentials", value: credentials.length, color: "#2563eb", bg: "#eff6ff", icon: Award, accent: "#3b82f6" },
          { label: "Valid & Active", value: validCount, color: "#059669", bg: "#f0fdf4", icon: CheckCircle2, accent: "#10b981" },
          { label: "Revoked", value: revokedCount, color: "#d97706", bg: "#fff7ed", icon: XCircle, accent: "#f97316" },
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

      <div className="card-clean">
        <div className="p-4 border-bottom d-flex align-items-center justify-content-between">
          <h6 className="fw-bold mb-0">Your Academic Records</h6>
          <Link to="/student/certificates" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: ".5rem" }}>
            View All
          </Link>
        </div>
        <div className="p-3">
          {loading ? (
            <div className="text-secondary small p-3">Loading your credentials from Ethereum…</div>
          ) : credentials.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon" style={{ background: "#f0fdf4" }}><Award size={28} color="#059669" /></div>
              <div className="fw-semibold mb-1">No credentials found</div>
              <p className="small text-secondary">No academic credentials have been issued to your wallet address yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light"><tr>
                  <th>Certificate ID</th><th>University</th><th>Degree</th><th>Year</th><th>Status</th><th></th>
                </tr></thead>
                <tbody>
                  {credentials.map(c => (
                    <tr key={c.credentialId}>
                      <td className="mono-text fw-semibold">{c.credentialId}</td>
                      <td>{c.universityName}</td>
                      <td><span className="text-truncate d-block" style={{ maxWidth: 200 }}>{c.degree}</span></td>
                      <td>{c.passingYear}</td>
                      <td><StatusBadge revoked={c.revoked} /></td>
                      <td>
                        <Link to={`/certificate/${encodeURIComponent(c.credentialId)}`}
                          className="btn btn-sm btn-outline-primary" style={{ borderRadius: ".5rem" }}>View</Link>
                      </td>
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
