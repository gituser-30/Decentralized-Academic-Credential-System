import React from "react";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

export default function StatusBadge({ revoked }) {
  if (revoked) {
    return (
      <span className="badge d-inline-flex align-items-center gap-1 px-2 py-1"
        style={{ background: "#fff7ed", color: "#c2410c", border: "1px solid #fed7aa", borderRadius: "999px", fontSize: ".78rem" }}>
        <AlertTriangle size={12} /> Revoked
      </span>
    );
  }
  return (
    <span className="badge d-inline-flex align-items-center gap-1 px-2 py-1"
      style={{ background: "#ecfdf5", color: "#15803d", border: "1px solid #bbf7d0", borderRadius: "999px", fontSize: ".78rem" }}>
      <CheckCircle2 size={12} /> Valid
    </span>
  );
}
