import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  ShieldCheck, Home, Building2, FilePlus2, FileSpreadsheet,
  GraduationCap, Award, SearchCheck, Info, Wallet, Menu, X,
  AlertTriangle, Lock, ChevronRight,
} from "lucide-react";
import { useWallet } from "../context/WalletContext";

function shortenAddress(addr) {
  if (!addr) return "";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function SidebarLink({ to, end, icon: Icon, children, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
    >
      <span className="link-icon"><Icon size={16} /></span>
      {children}
    </NavLink>
  );
}

function LockedLink({ icon: Icon, children }) {
  return (
    <div className="sidebar-locked">
      <Lock size={14} />
      {children}
    </div>
  );
}

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    account, chainId, isConnecting, hasMetaMask,
    isCorrectNetwork, isAdmin, isAuthorizedIssuer,
    connectWallet, switchToHardhatNetwork,
  } = useWallet();

  const close = () => setSidebarOpen(false);

  // Determine role
  const isIssuer = isAuthorizedIssuer; // includes admin
  const isStudent = account && !isIssuer; // any connected non-issuer wallet
  const isPublic = !account;

  return (
    <div className="app-shell">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1040 }}
          onClick={close}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        {/* Brand */}
        <div className="sidebar-brand d-flex align-items-center justify-content-between">
          <Link to="/" onClick={close} className="text-decoration-none d-flex align-items-center gap-2">
            <div className="sidebar-logo-ring">
              <ShieldCheck size={18} color="#fff" />
            </div>
            <div>
              <div className="sidebar-brand-name">CertChain</div>
              <div className="sidebar-brand-sub">ETHEREUM CREDENTIALS</div>
            </div>
          </Link>
          <button className="btn btn-sm text-secondary d-lg-none border-0" onClick={close}>
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <div className="flex-grow-1 overflow-auto pb-3">

          {/* ── Public / Always visible ── */}
          <div className="sidebar-section-label">General</div>
          <SidebarLink to="/" end icon={Home} onClick={close}>Home</SidebarLink>
          <SidebarLink to="/verify" icon={SearchCheck} onClick={close}>Verify Credential</SidebarLink>
          <SidebarLink to="/about" icon={Info} onClick={close}>About Project</SidebarLink>

          {/* ── University / Issuer section ── */}
          <div className="sidebar-section-label">University Portal</div>
          {isIssuer ? (
            <>
              <SidebarLink to="/university" end icon={Building2} onClick={close}>Dashboard</SidebarLink>
              <SidebarLink to="/university/issue" icon={FilePlus2} onClick={close}>Issue Credential</SidebarLink>
              <SidebarLink to="/university/issued" icon={FileSpreadsheet} onClick={close}>Issued Credentials</SidebarLink>
            </>
          ) : (
            <>
              <LockedLink icon={Building2}>Dashboard</LockedLink>
              <LockedLink icon={FilePlus2}>Issue Credential</LockedLink>
              <LockedLink icon={FileSpreadsheet}>Issued Credentials</LockedLink>
              {!account && (
                <div className="px-3 mt-1">
                  <div className="small text-muted" style={{ fontSize: ".72rem", lineHeight: "1.4", color: "#475569" }}>
                    Connect an authorized university wallet to access.
                  </div>
                </div>
              )}
              {account && !isIssuer && (
                <div className="px-3 mt-1">
                  <div className="small" style={{ fontSize: ".72rem", lineHeight: "1.4", color: "#f97316" }}>
                    Your wallet is not an authorized issuer.
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── Student section ── */}
          <div className="sidebar-section-label">Student Portal</div>
          {account ? (
            <>
              <SidebarLink to="/student" end icon={GraduationCap} onClick={close}>My Dashboard</SidebarLink>
              <SidebarLink to="/student/certificates" icon={Award} onClick={close}>My Certificates</SidebarLink>
            </>
          ) : (
            <>
              <LockedLink icon={GraduationCap}>My Dashboard</LockedLink>
              <LockedLink icon={Award}>My Certificates</LockedLink>
              <div className="px-3 mt-1">
                <div className="small text-muted" style={{ fontSize: ".72rem", lineHeight: "1.4", color: "#475569" }}>
                  Connect your student wallet to view your credentials.
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer network pill */}
        <div className="sidebar-footer">
          <div className="network-pill">
            <div className="network-dot" />
            <span>Hardhat Local • Chain 31337</span>
          </div>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="main-area">
        <header className="topbar">
          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-secondary btn-sm d-lg-none"
              onClick={() => setSidebarOpen(true)}
              style={{ borderRadius: ".5rem" }}
            >
              <Menu size={17} />
            </button>
            <span className="topbar-title d-none d-sm-inline">
              Decentralized Academic Credential System
            </span>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap justify-content-end">
            {/* Wrong network warning */}
            {account && !isCorrectNetwork && (
              <button
                className="btn btn-warning btn-sm d-flex align-items-center gap-1 fw-semibold"
                onClick={switchToHardhatNetwork}
                style={{ borderRadius: ".5rem" }}
              >
                <AlertTriangle size={14} /> Switch to Hardhat (31337)
              </button>
            )}

            {/* Network badge */}
            {account && isCorrectNetwork && (
              <span className="badge d-flex align-items-center gap-1 px-2 py-2"
                style={{ background: "#ecfdf5", color: "#15803d", border: "1px solid #bbf7d0", borderRadius: "999px", fontSize: ".74rem" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
                Hardhat 31337
              </span>
            )}

            {/* Connected wallet pill */}
            {account && (
              <div className="wallet-pill">
                <div className="wallet-avatar">
                  <ShieldCheck size={13} color="#fff" />
                </div>
                {isAdmin && (
                  <span className="badge text-bg-primary me-1" style={{ fontSize: ".68rem", borderRadius: "999px" }}>Admin</span>
                )}
                {!isAdmin && isAuthorizedIssuer && (
                  <span className="badge text-bg-info me-1" style={{ fontSize: ".68rem", borderRadius: "999px" }}>Issuer</span>
                )}
                {!isAuthorizedIssuer && (
                  <span className="badge me-1" style={{ fontSize: ".68rem", borderRadius: "999px", background: "#ecfdf5", color: "#15803d", border: "1px solid #bbf7d0" }}>Student</span>
                )}
                <span className="mono-text fw-semibold" style={{ color: "#0f172a" }}>
                  {shortenAddress(account)}
                </span>
              </div>
            )}

            {/* Connect button */}
            {!account && (
              <button
                className="btn btn-navy btn-sm d-flex align-items-center gap-2 px-3 py-2"
                onClick={connectWallet}
                disabled={isConnecting}
                style={{ borderRadius: ".6rem" }}
              >
                <Wallet size={15} />
                {isConnecting ? "Connecting…" : hasMetaMask ? "Connect MetaMask" : "Install MetaMask"}
              </button>
            )}
          </div>
        </header>

        <main className="content-wrapper">{children}</main>
      </div>
    </div>
  );
}
