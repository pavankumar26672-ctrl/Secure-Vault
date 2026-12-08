/**
 * SecureVault Zero-Knowledge Client-Side Cryptographic Engine
 *
 * Implements browser-native zero-knowledge encryption/decryption using the Web Crypto API.
 * Password & raw plaintext NEVER leave the browser memory in Zero-Knowledge mode.
 *
 * Specs:
 * - KDF: PBKDF2-HMAC-SHA256 (600,000 iterations, 16-byte salt, 256-bit derived key)
 * - Cipher: AES-256-GCM (12-byte IV/nonce, 128-bit authentication tag)
 * - Container: Binary layout matching .svault v1 specification
 */

const MAGIC = new Uint8Array([0x53, 0x56, 0x41, 0x55, 0x4c, 0x54]); // "SVAULT"
const VERSION = 1;
const KDF_ID_PBKDF2_WEB = 1;

/**
 * Derive a 256-bit AES-GCM key from password and salt using Web Crypto API
 */
async function deriveKeyClientSide(password, salt) {
  const encoder = new TextEncoder();
  const passwordBytes = encoder.encode(password);

  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    passwordBytes,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 600000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt a file entirely in the browser using Web Crypto API.
 */
export async function encryptFileClientSide(file, password) {
  if (!file) throw new Error('No file provided for client-side encryption.');
  if (!password) throw new Error('Encryption password is required.');

  // 1. Read file bytes
  const fileBytes = new Uint8Array(await file.arrayBuffer());

  // 2. Generate random 16-byte salt and 12-byte nonce
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const nonce = window.crypto.getRandomValues(new Uint8Array(12));

  // 3. Derive key
  const cryptoKey = await deriveKeyClientSide(password, salt);

  // 4. Encrypt with AES-256-GCM
  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce },
    cryptoKey,
    fileBytes
  );
  const ciphertextBytes = new Uint8Array(ciphertextBuffer);

  // 5. Pack .svault Container Header
  const encoder = new TextEncoder();
  const filenameBytes = encoder.encode(file.name || 'file.bin');
  const mimeBytes = encoder.encode(file.type || 'application/octet-stream');

  // Calculate header length
  // 6 (magic) + 1 (ver) + 1 (kdf) + 1 (salt_len) + 16 (salt) + 1 (nonce_len) + 12 (nonce)
  // + 2 (fn_len) + fn_bytes + 2 (mime_len) + mime_bytes + 4 (time) + 4 (mem) + 2 (para) + 2 (key_len)
  const headerLength = 6 + 1 + 1 + 1 + 16 + 1 + 12 + 2 + filenameBytes.length + 2 + mimeBytes.length + 4 + 4 + 2 + 2;

  const containerBytes = new Uint8Array(headerLength + ciphertextBytes.length);
  let offset = 0;

  // Magic
  containerBytes.set(MAGIC, offset);
  offset += 6;

  // Version & KDF ID
  containerBytes[offset++] = VERSION;
  containerBytes[offset++] = KDF_ID_PBKDF2_WEB;

  // Salt
  containerBytes[offset++] = salt.length;
  containerBytes.set(salt, offset);
  offset += salt.length;

  // Nonce
  containerBytes[offset++] = nonce.length;
  containerBytes.set(nonce, offset);
  offset += nonce.length;

  // Filename
  const view = new DataView(containerBytes.buffer);
  view.setUint16(offset, filenameBytes.length, false); // Big endian
  offset += 2;
  containerBytes.set(filenameBytes, offset);
  offset += filenameBytes.length;

  // MIME
  view.setUint16(offset, mimeBytes.length, false);
  offset += 2;
  containerBytes.set(mimeBytes, offset);
  offset += mimeBytes.length;

  // Dummy Argon2id params layout for container compatibility
  view.setUint32(offset, 3, false); // time cost
  offset += 4;
  view.setUint32(offset, 65536, false); // memory cost
  offset += 4;
  view.setUint16(offset, 4, false); // parallelism
  offset += 2;
  view.setUint16(offset, 32, false); // key len
  offset += 2;

  // Ciphertext + Tag
  containerBytes.set(ciphertextBytes, offset);

  const blob = new Blob([containerBytes], { type: 'application/octet-stream' });
  return {
    blob,
    filename: `${file.name}.svault`,
    fileSize: containerBytes.length,
  };
}

/**
 * Decrypt an .svault file entirely in the browser using Web Crypto API.
 */
export async function decryptFileClientSide(fileOrBlob, password) {
  if (!fileOrBlob) throw new Error('No .svault container file provided.');
  if (!password) throw new Error('File password is required for decryption.');

  const arrayBuffer = await fileOrBlob.arrayBuffer();
  const containerBytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);

  if (containerBytes.length < 40) {
    throw new Error('File is too small to be a valid .svault container.');
  }

  // Verify Magic Header
  for (let i = 0; i < 6; i++) {
    if (containerBytes[i] !== MAGIC[i]) {
      throw new Error('Invalid container format: Missing SVAULT magic header.');
    }
  }

  let offset = 6;
  const version = containerBytes[offset++];
  const kdfId = containerBytes[offset++];

  // Salt
  const saltLen = containerBytes[offset++];
  const salt = containerBytes.subarray(offset, offset + saltLen);
  offset += saltLen;

  // Nonce
  const nonceLen = containerBytes[offset++];
  const nonce = containerBytes.subarray(offset, offset + nonceLen);
  offset += nonceLen;

  // Filename
  const fnLen = view.getUint16(offset, false);
  offset += 2;
  const decoder = new TextDecoder();
  const originalFilename = decoder.decode(containerBytes.subarray(offset, offset + fnLen));
  offset += fnLen;

  // MIME
  const mimeLen = view.getUint16(offset, false);
  offset += 2;
  const mimeType = decoder.decode(containerBytes.subarray(offset, offset + mimeLen));
  offset += mimeLen;

  // Skip params (12 bytes)
  offset += 12;

  const ciphertextBytes = containerBytes.subarray(offset);

  // Derive key & decrypt
  const cryptoKey = await deriveKeyClientSide(password, salt);

  try {
    const plaintextBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: nonce },
      cryptoKey,
      ciphertextBytes
    );

    const blob = new Blob([plaintextBuffer], { type: mimeType || 'application/octet-stream' });
    return {
      blob,
      filename: originalFilename,
      mimeType,
    };
  } catch {
    throw new Error('Decryption failed: Incorrect password or tampered container file.');
  }
}
