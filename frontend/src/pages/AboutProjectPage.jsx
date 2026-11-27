import React from "react";
import { ShieldCheck, Layers, Lock, FileCheck2, Database, Code2, Globe } from "lucide-react";

export default function AboutProjectPage() {
  return (
    <div className="container-fluid px-0">
      <div className="page-header">
        <h3>About the Project</h3>
        <p className="page-subtitle">Decentralized Academic Credential Issuance and Verification System using Ethereum Blockchain</p>
      </div>

      {/* Problem & Solution */}
      <div className="card-clean p-4 mb-4" style={{ background: "linear-gradient(135deg,#0a192f,#0f2342)", borderRadius: "1rem" }}>
        <div className="d-flex align-items-center gap-2 mb-3">
          <ShieldCheck size={22} color="#60a5fa" />
          <h5 className="fw-bold mb-0 text-white">Problem & Solution</h5>
        </div>
        <p className="mb-0" style={{ color: "rgba(255,255,255,.65)", lineHeight: 1.75 }}>
          Traditional paper certificates and centralized university databases are vulnerable to forgery, slow manual verification,
          and single points of failure. This system anchors the cryptographic <strong style={{ color: "#93c5fd" }}>SHA-256 fingerprint</strong> of
          each official PDF certificate onto an Ethereum Solidity smart contract (<code style={{ color: "#a5f3fc" }}>AcademicCredentialRegistry.sol</code>).
          Any employer can verify authenticity in seconds without contacting the university or paying verification fees.
        </p>
      </div>

      <div className="row g-4 mb-4">
        {[
          { icon: Code2, color: "#2563eb", bg: "#eff6ff", title: "Smart Contract", body: "AcademicCredentialRegistry.sol (Solidity ^0.8.24) stores credential hashes on-chain with access-controlled issuance and revocation." },
          { icon: Layers, color: "#7c3aed", bg: "#faf5ff", title: "Full-Stack DApp", body: "React + Vite + Bootstrap 5 frontend, Node.js + Express backend, Ethers.js v6, MetaMask, Hardhat Local Network." },
          { icon: Lock, color: "#059669", bg: "#f0fdf4", title: "Privacy Preserved", body: "No student PII or PDF files are stored on Ethereum. Only the 32-byte SHA-256 hash and wallet addresses are on-chain." },
          { icon: FileCheck2, color: "#d97706", bg: "#fff7ed", title: "Tamper Detection", body: "Changing even 1 byte of the PDF produces a completely different SHA-256 hash, failing verification immediately." },
          { icon: Database, color: "#0891b2", bg: "#ecfeff", title: "Hybrid Storage", body: "PDFs stored locally in backend/uploads/, descriptive metadata in backend/data/metadata.json, cryptographic proof on Ethereum." },
          { icon: Globe, color: "#dc2626", bg: "#fef2f2", title: "Zero-Cost MVP", body: "Runs entirely on Hardhat's local test network with 10,000 pre-funded test ETH accounts — no real money required." },
        ].map(({ icon: Icon, color, bg, title, body }) => (
          <div className="col-md-4" key={title}>
            <div className="card-clean p-4 h-100">
              <div className="rounded-3 d-flex align-items-center justify-content-center mb-3" style={{ width: 44, height: 44, background: bg }}>
                <Icon size={21} color={color} />
              </div>
              <h6 className="fw-bold mb-2">{title}</h6>
              <p className="small mb-0" style={{ color: "#64748b", lineHeight: 1.65 }}>{body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tech stack table */}
      <div className="card-clean p-4">
        <h6 className="fw-bold mb-3">Technology Stack at a Glance</h6>
        <div className="table-responsive">
          <table className="table table-bordered mb-0">
            <thead className="table-light"><tr>
              <th>Layer</th><th>Technology</th><th>Purpose</th>
            </tr></thead>
            <tbody className="small">
              {[
                ["Frontend", "React 18 + Vite", "Modern SPA with fast HMR"],
                ["Styling", "Bootstrap 5", "Responsive, mobile-first layout"],
                ["Blockchain Client", "Ethers.js v6", "Connect wallet, sign & read transactions"],
                ["Wallet", "MetaMask", "Sign issuance & revocation transactions"],
                ["Smart Contract", "Solidity ^0.8.24", "On-chain credential registry"],
                ["Dev Network", "Hardhat (Chain 31337)", "Local Ethereum for zero-cost testing"],
                ["Backend", "Node.js + Express", "REST API for PDF upload & metadata"],
                ["File Upload", "Multer", "Handle multipart/form-data PDF uploads"],
                ["Hashing", "Node.js Crypto (SHA-256)", "Compute tamper-proof document fingerprints"],
              ].map(([layer, tech, purpose]) => (
                <tr key={layer}>
                  <td className="fw-semibold">{layer}</td>
                  <td className="mono-text">{tech}</td>
                  <td style={{ color: "#64748b" }}>{purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
