const API_BASE = "http://127.0.0.1:5000/api/credentials";

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function uploadAndHashPdf(file, credentialId) {
  const formData = new FormData();
  formData.append("pdf", file);
  formData.append("credentialId", credentialId);

  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function hashPdfOnly(file) {
  const formData = new FormData();
  formData.append("pdf", file);

  const res = await fetch(`${API_BASE}/hash`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function saveCredentialMetadata(payload) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function getAllCredentials() {
  const res = await fetch(API_BASE);
  return handleResponse(res);
}

export async function getStudentCredentials(wallet) {
  const res = await fetch(`${API_BASE}/student/${encodeURIComponent(wallet)}`);
  return handleResponse(res);
}

export async function getCredentialById(credentialId) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(credentialId)}`);
  return handleResponse(res);
}

export async function recordRevocation(credentialId, revocationReason, revokedTxHash) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(credentialId)}/revoke`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ revocationReason, revokedTxHash }),
  });
  return handleResponse(res);
}

export function getPdfDownloadUrl(credentialId) {
  return `${API_BASE}/${encodeURIComponent(credentialId)}/pdf`;
}
