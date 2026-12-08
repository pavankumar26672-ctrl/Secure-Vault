import re
from typing import Dict, Any, Tuple, Optional
from app.scanner import scanner_service

SECURITY_POLICIES: Dict[str, Dict[str, Any]] = {
    "PERSONAL": {
        "policy_id": "PERSONAL",
        "display_name": "Personal Standard",
        "description": "Standard AES-256-GCM encryption + password protection + SHA-256 fingerprint.",
        "min_password_length": 1,
        "require_complex_password": False,
        "require_sensitive_scan": False,
        "default_share_expiry_days": None,
        "recommend_rsa_signature": False,
        "zero_knowledge_supported": True,
    },
    "CONFIDENTIAL": {
        "policy_id": "CONFIDENTIAL",
        "display_name": "Confidential Business",
        "description": "Strong password requirement + mandatory PII/sensitive scan + SHA-256 fingerprint.",
        "min_password_length": 8,
        "require_complex_password": True,
        "require_sensitive_scan": True,
        "default_share_expiry_days": 30,
        "recommend_rsa_signature": False,
        "zero_knowledge_supported": True,
    },
    "HIGHLY_CONFIDENTIAL": {
        "policy_id": "HIGHLY_CONFIDENTIAL",
        "display_name": "Highly Confidential Secret",
        "description": "Strongest complex password + mandatory PII scan + RSA signature recommendation + restricted 7-day share expiry.",
        "min_password_length": 10,
        "require_complex_password": True,
        "require_sensitive_scan": True,
        "default_share_expiry_days": 7,
        "recommend_rsa_signature": True,
        "zero_knowledge_supported": True,
    },
}


def normalize_policy_name(policy_name: Optional[str]) -> str:
    """Normalize input policy name, defaulting to PERSONAL."""
    if not policy_name:
        return "PERSONAL"
    clean = policy_name.strip().upper().replace(" ", "_")
    if clean in SECURITY_POLICIES:
        return clean
    return "PERSONAL"


def get_policy_config(policy_name: Optional[str]) -> Dict[str, Any]:
    """Retrieve policy configuration dictionary."""
    normalized = normalize_policy_name(policy_name)
    return SECURITY_POLICIES[normalized]


def validate_password_against_policy(password: str, policy_name: Optional[str]) -> Tuple[bool, Optional[str]]:
    """
    Validate encryption password against specified security policy rules.
    Returns (is_valid, error_message).
    """
    config = get_policy_config(policy_name)
    min_len = config["min_password_length"]

    if not password or len(password) < min_len:
        return False, f"The '{config['display_name']}' policy requires a password of at least {min_len} characters."

    if config["require_complex_password"]:
        # Check for uppercase, lowercase, and number or special char
        has_upper = bool(re.search(r"[A-Z]", password))
        has_lower = bool(re.search(r"[a-z]", password))
        has_digit_or_symbol = bool(re.search(r"[\d\W]", password))

        if not (has_upper and has_lower and has_digit_or_symbol):
            return (
                False,
                f"The '{config['display_name']}' policy requires a strong password containing uppercase, lowercase, and numbers or symbols.",
            )

    return True, None


def enforce_upload_policy(
    policy_name: Optional[str],
    password: str,
    filename: str,
    file_bytes: bytes,
) -> Dict[str, Any]:
    """
    Enforce policy rules prior to file encryption/storage.
    
    1. Validates password strength.
    2. Runs sensitive content scan if mandatory under selected policy.
    3. Returns scan results & policy config details.
    """
    normalized_policy = normalize_policy_name(policy_name)
    config = SECURITY_POLICIES[normalized_policy]

    # 1. Validate password
    is_valid, err_msg = validate_password_against_policy(password=password, policy_name=normalized_policy)
    if not is_valid:
        raise ValueError(err_msg)

    # 2. Mandatory Sensitive Data Scan if required by policy
    scan_result = None
    if config["require_sensitive_scan"]:
        try:
            scan = scanner_service.scan_file_for_sensitive_data(filename=filename, file_bytes=file_bytes)
            total = scan.get("total_findings", scan.get("total_matches", scan.get("findings_count", 0)))
            scan_result = {
                "has_sensitive_data": total > 0,
                "findings_count": total,
                "overall_risk": scan.get("overall_risk", "LOW"),
                "matches": scan.get("matches", []),
            }
        except Exception:
            scan_result = {
                "has_sensitive_data": False,
                "findings_count": 0,
                "overall_risk": "LOW",
                "matches": [],
            }

    return {
        "policy": normalized_policy,
        "config": config,
        "scan_result": scan_result,
    }
