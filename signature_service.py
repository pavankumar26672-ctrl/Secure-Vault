import hashlib
from typing import Tuple
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding


def generate_rsa_keypair(key_size: int = 2048) -> Tuple[str, str, str]:
    """
    Generate an RSA keypair for digital signatures & key wrapping.

    Returns:
        (private_key_pem: str, public_key_pem: str, fingerprint_hex: str)
    """
    private_key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=key_size,
    )
    public_key = private_key.public_key()

    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    ).decode("utf-8")

    public_pem = public_key.public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    ).decode("utf-8")

    fingerprint = hashlib.sha256(public_pem.encode("utf-8")).hexdigest().upper()

    return private_pem, public_pem, fingerprint


def sign_payload(private_key_pem: str, data_bytes: bytes) -> str:
    """
    Digitally sign a payload using RSA-PSS with SHA-256.

    Returns:
        signature_hex: Hex-encoded digital signature string.
    """
    if not private_key_pem or not data_bytes:
        raise ValueError("Private key PEM and data bytes are required for signing.")

    private_key = serialization.load_pem_private_key(
        private_key_pem.encode("utf-8"),
        password=None,
    )

    signature = private_key.sign(
        data_bytes,
        padding.PSS(
            mgf=padding.MGF1(hashes.SHA256()),
            salt_length=padding.PSS.MAX_LENGTH,
        ),
        hashes.SHA256(),
    )
    return signature.hex()


def verify_payload_signature(public_key_pem: str, data_bytes: bytes, signature_hex: str) -> bool:
    """
    Verify an RSA-PSS SHA-256 digital signature against data bytes.

    Returns:
        True if signature is authentic and valid.
        False if payload was modified/tampered or signature is invalid.
    """
    if not public_key_pem or not data_bytes or not signature_hex:
        return False

    try:
        public_key = serialization.load_pem_public_key(public_key_pem.encode("utf-8"))
        signature_bytes = bytes.fromhex(signature_hex.strip())

        public_key.verify(
            signature_bytes,
            data_bytes,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH,
            ),
            hashes.SHA256(),
        )
        return True
    except Exception:
        return False


# Backward compatibility alias functions
def sign_data(private_key_pem: str, data: bytes) -> str:
    return sign_payload(private_key_pem=private_key_pem, data_bytes=data)


def verify_data_signature(public_key_pem: str, data: bytes, signature_hex: str) -> bool:
    return verify_payload_signature(public_key_pem=public_key_pem, data_bytes=data, signature_hex=signature_hex)
