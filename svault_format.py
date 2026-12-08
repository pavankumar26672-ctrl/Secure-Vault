"""
.svault Binary Format — Pack / Unpack
======================================
Implements serialisation and deserialisation of the SecureVault encrypted
file container format. See FORMAT.md in the repository root for the complete
byte-layout specification.

Quick reference (big-endian throughout):

  Offset  Size  Field
  ──────  ────  ──────────────────────────────────────────────
  0       4     MAGIC        b"SV01"
  4       1     VERSION      0x01
  5       1     FLAGS        0x00 (reserved)
  6       1     KDF_ID       0x01 = Argon2id
  7       1     SALT_LEN     32 (always)
  8       32    SALT         random bytes
  40      4     ARGON2_T     time_cost  (uint32 big-endian)
  44      4     ARGON2_M     memory_cost (uint32 big-endian)
  48      1     ARGON2_P     parallelism (uint8)
  49      2     KEY_LEN      32 (uint16 big-endian)
  51      1     NONCE_LEN    12 (always)
  52      12    NONCE        random bytes
  64      2     FNAME_LEN    uint16 big-endian
  66      N     FNAME        UTF-8 original filename
  66+N    2     MIME_LEN     uint16 big-endian
  68+N    M     MIME         UTF-8 MIME type
  68+N+M  8     CT_LEN       uint64 big-endian
  76+N+M  K     CIPHERTEXT   AES-256-GCM ciphertext + 16-byte GCM tag
"""

import struct
from dataclasses import dataclass

# ── Constants ────────────────────────────────────────────────────────────────
MAGIC: bytes = b"SV01"
FORMAT_VERSION: int = 0x01
_FLAGS: int = 0x00

# Struct format strings (all big-endian)
_HEADER_PART1_FMT = ">4sBBBB"   # magic(4), version, flags, kdf_id, salt_len
_HEADER_PART1_SIZE = struct.calcsize(_HEADER_PART1_FMT)  # 8

_KDF_PARAMS_FMT = ">IIBH"       # time_cost, mem_cost, parallelism, key_len
_KDF_PARAMS_SIZE = struct.calcsize(_KDF_PARAMS_FMT)      # 11

_NONCE_HDR_FMT = ">B"           # nonce_len (1 byte)
_NONCE_HDR_SIZE = 1

_META_LEN_FMT = ">H"            # fname_len or mime_len (2 bytes each)
_CT_LEN_FMT = ">Q"              # ciphertext length (8 bytes, uint64)


# ── Header dataclass ─────────────────────────────────────────────────────────
@dataclass
class SvaultHeader:
    """Parsed representation of a .svault file header."""
    version: int
    kdf_id: int
    salt: bytes
    time_cost: int
    memory_cost: int
    parallelism: int
    key_len: int
    nonce: bytes
    original_filename: str
    mime_type: str


# ── Serialisation ────────────────────────────────────────────────────────────
def pack_svault(header: SvaultHeader, ciphertext_with_tag: bytes) -> bytes:
    """
    Serialise a SvaultHeader and ciphertext into a raw .svault byte string.

    Args:
        header: Fully populated SvaultHeader (salt, nonce, params, metadata).
        ciphertext_with_tag: AES-256-GCM ciphertext with 16-byte auth tag
                             appended (as returned by AESGCM.encrypt()).

    Returns:
        Complete .svault file contents as bytes.
    """
    fname_bytes = header.original_filename.encode("utf-8")
    mime_bytes = header.mime_type.encode("utf-8")

    parts = [
        # Part 1: magic + version + flags + kdf_id + salt_len
        struct.pack(
            _HEADER_PART1_FMT,
            MAGIC,
            FORMAT_VERSION,
            _FLAGS,
            header.kdf_id,
            len(header.salt),
        ),
        # Salt (32 bytes)
        header.salt,
        # KDF parameters
        struct.pack(
            _KDF_PARAMS_FMT,
            header.time_cost,
            header.memory_cost,
            header.parallelism,
            header.key_len,
        ),
        # Nonce length + nonce
        struct.pack(_NONCE_HDR_FMT, len(header.nonce)),
        header.nonce,
        # Original filename
        struct.pack(_META_LEN_FMT, len(fname_bytes)),
        fname_bytes,
        # MIME type
        struct.pack(_META_LEN_FMT, len(mime_bytes)),
        mime_bytes,
        # Ciphertext length + ciphertext+tag
        struct.pack(_CT_LEN_FMT, len(ciphertext_with_tag)),
        ciphertext_with_tag,
    ]
    return b"".join(parts)


# ── Deserialisation ──────────────────────────────────────────────────────────
def unpack_svault(data: bytes) -> tuple[SvaultHeader, bytes]:
    """
    Deserialise .svault bytes into a (SvaultHeader, ciphertext_with_tag) tuple.

    Raises:
        ValueError: If the magic bytes do not match b"SV01".
        ValueError: If the format version is not supported (currently only 0x01).
        ValueError: If the file appears truncated or structurally invalid.

    Returns:
        (header, ciphertext_with_tag) where ciphertext_with_tag includes the
        16-byte GCM authentication tag at the end.
    """
    offset = 0

    def _read(size: int) -> bytes:
        nonlocal offset
        chunk = data[offset: offset + size]
        if len(chunk) < size:
            raise ValueError(
                f"Invalid or corrupted .svault file: truncated at offset {offset} "
                f"(expected {size} bytes, got {len(chunk)})"
            )
        offset += size
        return chunk

    def _unpack(fmt: str) -> tuple:
        size = struct.calcsize(fmt)
        return struct.unpack(fmt, _read(size))

    # ── Part 1: magic, version, flags, kdf_id, salt_len ──────────────────
    magic, version, _flags, kdf_id, salt_len = _unpack(_HEADER_PART1_FMT)

    if magic != MAGIC:
        raise ValueError(
            f"Invalid .svault file: unrecognised format magic "
            f"(expected b'SV01', got {magic!r})"
        )
    if version != FORMAT_VERSION:
        raise ValueError(
            f"Unsupported .svault format version: {version} "
            f"(this build supports version {FORMAT_VERSION})"
        )

    # ── Salt ──────────────────────────────────────────────────────────────
    salt = _read(salt_len)

    # ── KDF parameters ────────────────────────────────────────────────────
    time_cost, memory_cost, parallelism, key_len = _unpack(_KDF_PARAMS_FMT)

    # ── Nonce ─────────────────────────────────────────────────────────────
    (nonce_len,) = _unpack(_NONCE_HDR_FMT)
    nonce = _read(nonce_len)

    # ── Original filename ─────────────────────────────────────────────────
    (fname_len,) = _unpack(_META_LEN_FMT)
    original_filename = _read(fname_len).decode("utf-8")

    # ── MIME type ─────────────────────────────────────────────────────────
    (mime_len,) = _unpack(_META_LEN_FMT)
    mime_type = _read(mime_len).decode("utf-8")

    # ── Ciphertext + tag ──────────────────────────────────────────────────
    (ct_len,) = _unpack(_CT_LEN_FMT)
    ciphertext_with_tag = _read(ct_len)

    header = SvaultHeader(
        version=version,
        kdf_id=kdf_id,
        salt=salt,
        time_cost=time_cost,
        memory_cost=memory_cost,
        parallelism=parallelism,
        key_len=key_len,
        nonce=nonce,
        original_filename=original_filename,
        mime_type=mime_type,
    )

    return header, ciphertext_with_tag
