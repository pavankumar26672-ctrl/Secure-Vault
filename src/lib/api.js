/**
 * SecureVault API Client
 *
 * Centralised fetch wrapper for all backend communication.
 * Base URL: http://localhost:8000/api
 * Auth: Bearer token stored in localStorage under key `sv_access_token`.
 */

const BASE_URL = 'http://localhost:8000/api';
const TOKEN_KEY = 'sv_access_token';

// ── Token helpers ────────────────────────────────────────────────────────────

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ── Core fetch wrappers ─────────────────────────────────────────────────────

async function apiFetch(path, options = {}) {
  const token = getStoredToken();

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  let body = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    body = await response.json();
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (body?.detail) {
      if (typeof body.detail === 'string') {
        message = body.detail;
      } else if (Array.isArray(body.detail)) {
        message = body.detail.map((e) => e.msg).join(' · ');
      }
    }
    const error = new Error(message);
    error.status = response.status;
    error.body = body;
    throw error;
  }

  return body;
}

async function apiFetchBlob(path, options = {}) {
  const token = getStoredToken();

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Download failed (${response.status})`;
    try {
      const errorJson = await response.json();
      if (errorJson?.detail) {
        message = typeof errorJson.detail === 'string' ? errorJson.detail : errorJson.detail.map((e) => e.msg).join(' · ');
      }
    } catch {
      // Ignore non-JSON
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') || '';
  let filename = response.headers.get('x-original-filename') || 'file';

  const matches = /filename="([^"]*)"/.exec(disposition);
  if (matches && matches[1]) {
    filename = matches[1];
  }

  return { blob, filename, contentType: response.headers.get('content-type') };
}

// ── Auth Endpoints ───────────────────────────────────────────────────────────

export async function registerUser(data) {
  return apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) });
}

export async function loginUser(data) {
  const result = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) });
  if (result.access_token) {
    setStoredToken(result.access_token);
  }
  return result;
}

export async function loginMfaApi(mfaToken, code) {
  const formData = new FormData();
  formData.append('mfa_token', mfaToken);
  formData.append('code', code);

  const result = await apiFetch('/auth/login/mfa', { method: 'POST', body: formData });
  if (result.access_token) {
    setStoredToken(result.access_token);
  }
  return result;
}

export async function logoutUser() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } finally {
    clearStoredToken();
  }
}

export async function getCurrentUser() {
  return apiFetch('/auth/me');
}

// ── Encryption & Decryption Endpoints ────────────────────────────────────────

export async function encryptFileApi(file, password) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  return apiFetchBlob('/encryption/encrypt', { method: 'POST', body: formData });
}

export async function inspectSvaultHeaderApi(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch('/decryption/inspect', { method: 'POST', body: formData });
}

export async function decryptFileApi(file, password) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  return apiFetchBlob('/decryption/decrypt', { method: 'POST', body: formData });
}

// ── Quick Process Endpoints (Unauthenticated) ────────────────────────────────

export async function quickEncryptApi(file, password) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  return apiFetchBlob('/quick-process/encrypt', { method: 'POST', body: formData });
}

export async function quickDecryptApi(file, password) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  return apiFetchBlob('/quick-process/decrypt', { method: 'POST', body: formData });
}

export async function quickInspectApi(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch('/quick-process/inspect', { method: 'POST', body: formData });
}

// ── Vault Endpoints ──────────────────────────────────────────────────────────

export async function uploadToVaultApi(file, password, securityPolicy = 'PERSONAL') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  if (securityPolicy) formData.append('security_policy', securityPolicy);
  return apiFetch('/vault/upload', { method: 'POST', body: formData });
}

export async function getDashboardHealthApi() {
  return apiFetch('/dashboard/health');
}

export async function listVaultFilesApi(
  searchQuery = '',
  sortBy = 'date',
  order = 'desc',
  filters = {}
) {
  const params = new URLSearchParams();
  if (searchQuery) params.append('q', searchQuery);
  if (sortBy) params.append('sort_by', sortBy);
  if (order) params.append('order', order);
  if (filters.policy) params.append('policy', filters.policy);
  if (filters.signed) params.append('signed', filters.signed);
  if (filters.sensitive) params.append('sensitive', filters.sensitive);
  if (filters.shared) params.append('shared', filters.shared);
  if (filters.scoreBand) params.append('score_band', filters.scoreBand);
  if (filters.decoy) params.append('decoy', filters.decoy);

  return apiFetch(`/vault/files?${params.toString()}`);
}

export async function getVaultFileDetailsApi(fileId) {
  return apiFetch(`/vault/files/${fileId}/details`);
}

export async function downloadEncryptedVaultFileApi(fileId) {
  return apiFetchBlob(`/vault/files/${fileId}/download-encrypted`);
}

export async function decryptVaultFileApi(fileId, password) {
  const formData = new FormData();
  formData.append('password', password);
  return apiFetchBlob(`/vault/files/${fileId}/decrypt-download`, { method: 'POST', body: formData });
}

export async function deleteVaultFileApi(fileId) {
  return apiFetch(`/vault/files/${fileId}`, { method: 'DELETE' });
}

// ── Sharing Endpoints ────────────────────────────────────────────────────────

export async function shareFileApi(data) {
  return apiFetch('/sharing/share', { method: 'POST', body: JSON.stringify(data) });
}

export async function listMySharesApi() {
  return apiFetch('/sharing/my-shares');
}

export async function listSharedWithMeApi() {
  return apiFetch('/sharing/shared-with-me');
}

export async function getShareByTokenApi(accessToken) {
  return apiFetch(`/sharing/access/${accessToken}`);
}

export async function decryptSharedFileApi(accessToken, password) {
  const formData = new FormData();
  formData.append('password', password);
  return apiFetchBlob(`/sharing/access/${accessToken}/decrypt-download`, { method: 'POST', body: formData });
}

export async function revokeShareApi(shareId) {
  return apiFetch(`/sharing/shares/${shareId}`, { method: 'DELETE' });
}

// ── Digital Signature Endpoints ──────────────────────────────────────────────

export async function generateKeyPairApi() {
  return apiFetch('/signatures/keys/generate', { method: 'POST' });
}

export async function listMyPublicKeysApi() {
  return apiFetch('/signatures/keys/me');
}

export async function registerPublicKeyApi(keyName, publicKeyPem) {
  const formData = new FormData();
  formData.append('key_name', keyName);
  formData.append('public_key_pem', publicKeyPem);
  return apiFetch('/signatures/keys/register', { method: 'POST', body: formData });
}

export async function signDataApi(privateKeyPem, textContent, fileId = null) {
  return apiFetch('/signatures/sign', {
    method: 'POST',
    body: JSON.stringify({ private_key_pem: privateKeyPem, text_content: textContent, file_id: fileId }),
  });
}

export async function verifySignatureApi(publicKeyPem, signatureHex, textContent = null, file = null) {
  const formData = new FormData();
  formData.append('public_key_pem', publicKeyPem);
  formData.append('signature_hex', signatureHex);
  if (textContent) formData.append('text_content', textContent);
  if (file) formData.append('file', file);

  return apiFetch('/signatures/verify', { method: 'POST', body: formData });
}

// ── Scanner Endpoints ────────────────────────────────────────────────────────

export async function scanFileApi(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch('/scanner/scan', { method: 'POST', body: formData });
}

export async function redactFileApi(file, categoriesList) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('categories', categoriesList.join(','));
  return apiFetchBlob('/scanner/redact', { method: 'POST', body: formData });
}

export async function scanDataApi(textContent = null, file = null) {
  const formData = new FormData();
  if (textContent) formData.append('text', textContent);
  if (file) formData.append('file', file);

  return apiFetch('/scanner/scan', { method: 'POST', body: formData });
}

// ── Security & Audit Endpoints ───────────────────────────────────────────────

export async function getAuditLogsApi(limit = 50) {
  return apiFetch(`/audit/logs?limit=${limit}`);
}

export async function getSecuritySettingsApi() {
  return apiFetch('/security/settings');
}

export async function setupMfaApi() {
  return apiFetch('/security/mfa/setup', { method: 'POST' });
}

export async function enableMfaApi(code) {
  const formData = new FormData();
  formData.append('code', code);
  return apiFetch('/security/mfa/enable', { method: 'POST', body: formData });
}

export async function disableMfaApi() {
  return apiFetch('/security/mfa/disable', { method: 'POST' });
}

// ── Fingerprint Endpoints ───────────────────────────────────────────────────

export async function verifyVaultFileFingerprintApi(fileId, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch(`/vault/files/${fileId}/verify-fingerprint`, { method: 'POST', body: formData });
}

export async function getVaultFileFingerprintsHistoryApi(fileId) {
  return apiFetch(`/vault/files/${fileId}/fingerprints`);
}

export async function getVaultFileScoreApi(fileId) {
  return apiFetch(`/vault/files/${fileId}/score`);
}

export async function getDocumentTimelineApi(fileId) {
  return apiFetch(`/vault/files/${fileId}/timeline`);
}

export async function getDocumentPassportApi(fileId) {
  return apiFetch(`/vault/files/${fileId}/passport`);
}

export async function getDocumentReportApi(fileId) {
  return apiFetch(`/vault/files/${fileId}/report`);
}

export async function toggleDecoyStatusApi(fileId, isDecoy = null) {
  const query = isDecoy !== null ? `?is_decoy=${isDecoy}` : '';
  return apiFetch(`/vault/files/${fileId}/decoy${query}`, { method: 'PATCH' });
}

// ── Security Alerts Endpoints ────────────────────────────────────────────────

export async function getUserAlertsApi(statusFilter = 'ALL', severityFilter = 'ALL') {
  const query = new URLSearchParams();
  if (statusFilter && statusFilter !== 'ALL') query.append('status', statusFilter);
  if (severityFilter && severityFilter !== 'ALL') query.append('severity', severityFilter);
  const qStr = query.toString();
  return apiFetch(`/alerts${qStr ? `?${qStr}` : ''}`);
}

export async function updateAlertStatusApi(alertId, newStatus) {
  return apiFetch(`/alerts/${alertId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: newStatus }),
  });
}




