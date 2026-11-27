import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, Building2, GraduationCap, SearchCheck,
  Lock, FileCheck2, Cpu, ArrowRight, Zap,
} from "lucide-react";
import {
  getTotalCredentialsOnChain,
  isContractConfigured,
  getContractInfo,
} from "../services/blockchainService";
import { useWallet } from "../context/WalletContext";

export default function LandingPage() {
  const [totalOnChain, setTotalOnChain] = useState(null);
  const { account, isAuthorizedIssuer, connectWallet, hasMetaMask } = useWallet();
  const contractInfo = getContractInfo();
  const configured = isContractConfigured();

  useEffect(() => {
    if (!configured) return;
    getTotalCredentialsOnChain().then(setTotalOnChain).catch(() => {});
  }, [configured]);

  const isIssuer = isAuthorizedIssuer;

  return (
    <div className="container-fluid px-0">
      {/* Hero */}
      <div className="hero-banner mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge px-3 py-2 mb-3 d-inline-flex align-items-center gap-2"
              style={{ background: "rgba(96,165,250,.18)", color: "#93c5fd", border: "1px solid rgba(96,165,250,.25)", borderRadius: "999px", fontSize: ".78rem" }}>
              <Zap size={13} /> Ethereum Blockchain • SHA-256 Tamper Detection • Zero-Cost
            </span>
            <h1 className="display-6 fw-bold mb-3" style={{ letterSpacing: "-.02em", lineHeight: 1.15 }}>
              Tamper-Proof Academic<br />Credentials on Ethereum
            </h1>
            <p className="mb-4" style={{ color: "rgba(255,255,255,.7)", fontSize: ".95rem", lineHeight: 1.7 }}>
              Universities issue digital certificates anchored by SHA-256 hash on Ethereum.
              Students own and share their credentials via MetaMask. Employers verify authenticity
              in seconds — without any intermediary.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/verify"
                className="btn btn-light fw-semibold px-4 py-2 d-flex align-items-center gap-2"
                style={{ borderRadius: ".65rem" }}>
                <SearchCheck size={17} /> Verify a Certificate
              </Link>
              {isIssuer ? (
                <Link to="/university"
                  className="btn btn-outline-light px-4 py-2 d-flex align-items-center gap-2"
                  style={{ borderRadius: ".65rem" }}>
                  <Building2 size={17} /> University Portal
                </Link>
              ) : account ? (
                <Link to="/student"
                  className="btn btn-outline-light px-4 py-2 d-flex align-items-center gap-2"
                  style={{ borderRadius: ".65rem" }}>
                  <GraduationCap size={17} /> Student Portal
                </Link>
              ) : (
                <button onClick={connectWallet}
                  className="btn btn-outline-light px-4 py-2 d-flex align-items-center gap-2"
                  style={{ borderRadius: ".65rem" }}>
                  Connect MetaMask
                </button>
              )}
            </div>
          </div>
          <div className="col-lg-5">
            <div className="rounded-4 p-4"
              style={{ background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.12)", backdropFilter: "blur(10px)" }}>
              <div className="small fw-bold mb-3" style={{ color: "#7dd3fc", letterSpacing: ".07em", textTransform: "uppercase", fontSize: ".7rem" }}>
                Live Network Status
              </div>
              {[
                ["Network", "Hardhat Local (31337)"],
                ["Contract", configured ? "Deployed ✓" : "Not Deployed"],
                ["On-Chain Records", totalOnChain !== null ? totalOnChain : "—"],
                ["Gas Cost", "0 ETH (Test Network)"],
              ].map(([label, val]) => (
                <div key={label} className="d-flex justify-content-between py-2"
                  style={{ borderBottom: "1px solid rgba(255,255,255,.07)", fontSize: ".875rem" }}>
                  <span style={{ color: "rgba(255,255,255,.55)" }}>{label}</span>
                  <span className="fw-semibold">{val}</span>
                </div>
              ))}
              {configured && (
                <div className="mt-3 mono-text" style={{ color: "rgba(255,255,255,.4)", fontSize: ".72rem" }}>
                  {contractInfo.address}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="row g-3 mb-4">
        {[
          { icon: Building2, color: "#2563eb", bg: "#eff6ff", step: "01", title: "University Issues", body: "Authorized universities upload the certificate PDF. The backend computes its exact SHA-256 hash. The university registers that hash on Ethereum via MetaMask — permanently." },
          { icon: GraduationCap, color: "#059669", bg: "#f0fdf4", step: "02", title: "Student Owns & Shares", body: "Students connect MetaMask to view credentials issued to their wallet address. Download the official PDF and share a one-click public verification link with employers." },
          { icon: SearchCheck, color: "#7c3aed", bg: "#faf5ff", step: "03", title: "Employer Verifies", body: "No wallet needed. Employers enter a Certificate ID and upload the PDF. The system compares SHA-256 hashes on Ethereum and checks revocation status instantly." },
        ].map(({ icon: Icon, color, bg, step, title, body }) => (
          <div className="col-md-4" key={step}>
            <div className="card-clean p-4 h-100 position-relative overflow-hidden">
              <div className="position-absolute top-0 end-0 p-3"
                style={{ fontSize: "3.5rem", fontWeight: 900, color: "rgba(0,0,0,.03)", lineHeight: 1 }}>
                {step}
              </div>
              <div className="rounded-3 d-flex align-items-center justify-content-center mb-3"
                style={{ width: 44, height: 44, background: bg }}>
                <Icon size={21} color={color} />
              </div>
              <h6 className="fw-bold mb-2">{title}</h6>
              <p className="mb-0 small" style={{ color: "#64748b", lineHeight: 1.6 }}>{body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Why hybrid */}
      <div className="card-clean p-4">
        <h6 className="fw-bold mb-3">Why Hybrid On-Chain + Off-Chain Architecture?</h6>
        <div className="row g-3">
          {[
            { icon: Lock, color: "#2563eb", title: "Privacy Preserved", body: "No student names or raw PDFs are on the public blockchain — only cryptographic hashes and wallet addresses." },
            { icon: FileCheck2, color: "#059669", title: "Tamper-Proof Integrity", body: "Changing even a single pixel in a PDF produces a completely different SHA-256 hash, failing verification immediately." },
            { icon: Cpu, color: "#d97706", title: "Low Gas Cost", body: "Storing a 32-byte hash (bytes32) on Ethereum costs minimal gas compared to storing full documents on-chain." },
          ].map(({ icon: Icon, color, title, body }) => (
            <div className="col-md-4 d-flex gap-3" key={title}>
              <div className="flex-shrink-0 mt-1"><Icon size={19} color={color} /></div>
              <div>
                <div className="fw-semibold mb-1 small">{title}</div>
                <div className="small" style={{ color: "#64748b", lineHeight: 1.6 }}>{body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
