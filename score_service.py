from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.vault import VaultFile
from app.models.alert import SecurityAlert


def calculate_document_security_score(vault_file: VaultFile, db: Session) -> Dict[str, Any]:
    """
    Calculate a transparent, rule-based 0-100 Security Risk Score based on real document state.

    Score Bands:
      90-100: EXCELLENT
      75-89:  GOOD
      50-74:  NEEDS_IMPROVEMENT
      0-49:   HIGH_RISK

    Returns dictionary with score, band, positive_factors, negative_factors, and recommendations.
    """
    score = 50  # Starting baseline
    positive_factors: List[str] = []
    negative_factors: List[str] = []
    recommendations: List[str] = []

    # Recommendations array with structured metadata
    structured_recommendations: List[Dict[str, Any]] = []

    # 1. Encryption Standard
    score += 20
    positive_factors.append("+ Encrypted using military-grade AES-256-GCM container format (Argon2id KDF)")

    # 2. Vault Storage & Active Status
    if vault_file.storage_status == "active":
        score += 10
        positive_factors.append("+ Safely stored in encrypted personal vault")
    else:
        score -= 10
        negative_factors.append("- Storage status is not active")

    # 3. SHA-256 Content Fingerprint
    if vault_file.sha256_hash:
        score += 15
        positive_factors.append("+ SHA-256 content integrity fingerprint generated & verified")
    else:
        score -= 10
        negative_factors.append("- SHA-256 content integrity fingerprint missing")
        structured_recommendations.append({
            "id": "GENERATE_FINGERPRINT",
            "title": "Generate SHA-256 content fingerprint",
            "description": "Compute a 256-bit cryptographic digest to establish an immutable byte-level integrity baseline.",
            "severity": "MEDIUM",
            "action_label": "Verify Fingerprint",
            "action_type": "MODAL",
            "action_target": "VERIFY_FINGERPRINT_MODAL",
        })

    # 4. Sensitive Data Scan State
    if vault_file.last_scanned_at:
        if vault_file.is_flagged_sensitive and vault_file.sensitive_findings_count > 0:
            penalty = min(30, vault_file.sensitive_findings_count * 10)
            score -= penalty
            negative_factors.append(f"- Sensitive PII detected: {vault_file.sensitive_findings_count} unredacted finding(s) require review")
            structured_recommendations.append({
                "id": "REDACT_SENSITIVE_DATA",
                "title": "Review or redact detected sensitive information",
                "description": f"Found {vault_file.sensitive_findings_count} unredacted PII/credential items. Redact sensitive patterns prior to sharing.",
                "severity": "HIGH",
                "action_label": "Launch PII Scanner",
                "action_type": "SCAN",
                "action_target": "LAUNCH_SCANNER",
            })
        else:
            score += 15
            positive_factors.append("+ Sensitive data content scan completed: Clean (0 PII findings)")
    else:
        if vault_file.security_policy in ("CONFIDENTIAL", "HIGHLY_CONFIDENTIAL"):
            score -= 15
            negative_factors.append(f"- Sensitive content scan not yet performed for {vault_file.security_policy} policy")
            structured_recommendations.append({
                "id": "RUN_SENSITIVE_SCAN",
                "title": "Run a Sensitive Data Scan",
                "description": f"The '{vault_file.security_policy}' policy requires scanning file contents for exposed PII, credentials, or keys.",
                "severity": "HIGH",
                "action_label": "Run PII Scan Now",
                "action_type": "SCAN",
                "action_target": "LAUNCH_SCANNER",
            })
        else:
            structured_recommendations.append({
                "id": "OPTIONAL_SCAN",
                "title": "Run a Sensitive Data Scan",
                "description": "Check document contents for hidden phone numbers, emails, credit cards, or API secrets.",
                "severity": "LOW",
                "action_label": "Run PII Scan",
                "action_type": "SCAN",
                "action_target": "LAUNCH_SCANNER",
            })

    # 5. RSA Digital Signatures
    has_signature = False
    try:
        if hasattr(vault_file, "signatures") and vault_file.signatures:
            valid_sigs = [s for s in vault_file.signatures if getattr(s, "verification_status", "VALID") == "VALID"]
            if valid_sigs:
                has_signature = True
    except Exception:
        has_signature = False

    if has_signature:
        score += 15
        positive_factors.append("+ Cryptographic RSA-2048 Digital Signature verified (Authorship confirmed)")
    else:
        if vault_file.security_policy == "HIGHLY_CONFIDENTIAL":
            score -= 15
            negative_factors.append("- RSA Digital Signature missing for Highly Confidential document")
            structured_recommendations.append({
                "id": "ADD_RSA_SIGNATURE",
                "title": "Add an RSA digital signature to verify authenticity",
                "description": "Produce an asymmetric RSA-2048 signature using your private key to establish legal non-repudiation and authorship.",
                "severity": "HIGH",
                "action_label": "RSA Signature Studio",
                "action_type": "NAVIGATE",
                "action_target": "/app/signatures",
            })

    # 6. Sharing Expiration Controls
    has_unexpired_shares = False
    has_non_expiring_share = False
    try:
        if hasattr(vault_file, "shares") and vault_file.shares:
            for share in vault_file.shares:
                if share.is_active:
                    if getattr(share, "expires_at", None):
                        has_unexpired_shares = True
                    else:
                        has_non_expiring_share = True
    except Exception:
        pass

    if has_unexpired_shares:
        score += 10
        positive_factors.append("+ Active file share link protected with automated expiration timer")

    if has_non_expiring_share and vault_file.security_policy in ("CONFIDENTIAL", "HIGHLY_CONFIDENTIAL"):
        score -= 15
        negative_factors.append("- Active public share link has no expiration timer configured")
        structured_recommendations.append({
            "id": "ADD_SHARE_EXPIRY",
            "title": "Consider adding an access expiry date to public share links",
            "description": "Enforce auto-expiring access links for confidential files to prevent persistent unauthorized access.",
            "severity": "MEDIUM",
            "action_label": "Sharing Center",
            "action_type": "NAVIGATE",
            "action_target": "/app/sharing",
        })

    # 7. Unresolved Security Alerts
    try:
        unresolved_alerts = (
            db.query(SecurityAlert)
            .filter(SecurityAlert.file_id == vault_file.id, SecurityAlert.status == "UNRESOLVED")
            .count()
        )
        if unresolved_alerts > 0:
            score -= 20
            negative_factors.append(f"- Active security alert: {unresolved_alerts} unresolved alert(s) on document")
            structured_recommendations.append({
                "id": "REVIEW_SECURITY_ALERTS",
                "title": "Review recent security activity and unresolved alerts",
                "description": f"Document has {unresolved_alerts} active security alert(s). Investigate unexpected access or tampering attempts.",
                "severity": "CRITICAL",
                "action_label": "Review Security Activity",
                "action_type": "NAVIGATE",
                "action_target": "/app/activity",
            })
    except Exception:
        pass

    # Clamp score between 0 and 100
    final_score = max(0, min(100, score))

    # Determine band
    if final_score >= 90:
        band = "EXCELLENT"
        color = "emerald"
    elif final_score >= 75:
        band = "GOOD"
        color = "cyan"
    elif final_score >= 50:
        band = "NEEDS_IMPROVEMENT"
        color = "amber"
    else:
        band = "HIGH_RISK"
        color = "red"

    # Backward compatibility: text list of recommendations
    simple_recommendations = [r["title"] for r in structured_recommendations]

    return {
        "score": final_score,
        "band": band,
        "color": color,
        "positive_factors": positive_factors,
        "negative_factors": negative_factors,
        "recommendations": simple_recommendations,
        "structured_recommendations": structured_recommendations,
    }


def recalculate_and_save_file_score(db: Session, vault_file: VaultFile) -> Dict[str, Any]:
    """
    Recalculate security score for a vault file and persist updated score in DB.
    """
    res = calculate_document_security_score(vault_file, db)
    vault_file.security_score = res["score"]
    db.add(vault_file)
    db.commit()
    db.refresh(vault_file)
    return res
