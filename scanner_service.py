import re
import io
from typing import List, Dict, Any, Tuple


# Regex patterns for sensitive data detection
PATTERNS = {
    "email": r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
    "phone": r"(?:\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b",
    "id_number": r"\b(?:\d{3}-\d{2}-\d{4}|\d{4}\s?\d{4}\s?\d{4})\b",  # SSN or Aadhaar format
    "credit_card": r"\b(?:\d[ -]*?){13,19}\b",
    "api_key": r"\b(?:sk-[a-zA-Z0-9_-]{20,}|AKIA[0-9A-Z]{16}|ghp_[a-zA-Z0-9]{36}|[a-zA-Z0-9_-]{32,64})\b",
    "secret": r"(?i)\b(?:password|passwd|secret|api_secret|access_token|private_key)\s*[:=]\s*['\"]?([^\s'\";]+)['\"]?",
}

TEXT_EXTENSIONS = {".txt", ".md", ".json", ".csv", ".xml", ".html", ".log", ".yaml", ".yml", ".py", ".js", ".css"}


def luhn_check(card_number_str: str) -> bool:
    """Validate credit card number using Luhn algorithm."""
    digits = [int(c) for c in card_number_str if c.isdigit()]
    if len(digits) < 13 or len(digits) > 19:
        return False
    checksum = 0
    reverse_digits = digits[::-1]
    for i, digit in enumerate(reverse_digits):
        if i % 2 == 1:
            doubled = digit * 2
            checksum += doubled - 9 if doubled > 9 else doubled
        else:
            checksum += digit
    return checksum % 10 == 0


def mask_sensitive_string(val: str, category: str) -> str:
    """Generate safe masked preview (e.g. sk-****3a9)."""
    val = val.strip()
    if len(val) <= 4:
        return "****"
    if category == "email":
        parts = val.split("@")
        if len(parts) == 2:
            name, domain = parts
            masked_name = name[0] + "****" if len(name) > 1 else "*"
            return f"{masked_name}@{domain}"
    return val[:2] + "*" * (len(val) - 4) + val[-2:]


def extract_text_from_bytes(filename: str, file_bytes: bytes) -> Tuple[bool, str, str]:
    """
    Extract readable text from file bytes.
    Returns: (is_supported: bool, text_content: str, message: str)
    """
    lower_name = filename.lower()
    ext = "." + lower_name.split(".")[-1] if "." in lower_name else ""

    if ext in TEXT_EXTENSIONS or ext == "":
        try:
            text = file_bytes.decode("utf-8", errors="replace")
            return True, text, "File text extracted successfully."
        except Exception as exc:
            return False, "", f"Failed to parse text: {str(exc)}"

    if ext == ".pdf":
        try:
            import pypdf
            pdf_reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            extracted_text = []
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    extracted_text.append(page_text)
            text = "\n".join(extracted_text)
            return True, text, "PDF text extracted successfully."
        except Exception:
            # Fallback simple string extraction for PDF
            text = file_bytes.decode("latin-1", errors="ignore")
            return True, text, "PDF text extracted using fallback parser."

    return False, "", f"File format '{ext or 'binary'}' is unsupported for content scanning, but your file can still be encrypted normally."


def scan_file_for_sensitive_data(filename: str, file_bytes: bytes) -> Dict[str, Any]:
    """
    Scan file contents for sensitive data patterns.

    Returns dict with:
    - supported: bool
    - category_counts: Dict[str, int]
    - matches: List[Dict[str, Any]]
    - total_matches: int
    - total_findings: int (alias)
    - overall_risk: str ("LOW" | "MEDIUM" | "HIGH")
    - message: str
    - disclaimer: str
    """
    is_supported, text_content, message = extract_text_from_bytes(filename, file_bytes)

    disclaimer = "Pattern-based detection uses regex heuristics and may produce false positives or false negatives."

    if not is_supported:
        return {
            "supported": False,
            "category_counts": {cat: 0 for cat in PATTERNS.keys()},
            "matches": [],
            "total_matches": 0,
            "total_findings": 0,
            "overall_risk": "LOW",
            "message": message,
            "disclaimer": disclaimer,
        }

    category_counts = {cat: 0 for cat in PATTERNS.keys()}
    matches = []

    for category, pattern in PATTERNS.items():
        regex = re.compile(pattern)
        for match in regex.finditer(text_content):
            matched_str = match.group(0)

            # Additional verification for credit cards
            if category == "credit_card" and not luhn_check(matched_str):
                continue

            category_counts[category] += 1
            matches.append({
                "category": category,
                "matched_value": matched_str,
                "masked_preview": mask_sensitive_string(matched_str, category),
                "start": match.start(),
                "end": match.end(),
            })

    total_matches = sum(category_counts.values())

    if total_matches == 0:
        overall_risk = "LOW"
    elif total_matches <= 2:
        overall_risk = "MEDIUM"
    else:
        overall_risk = "HIGH"

    return {
        "supported": True,
        "category_counts": category_counts,
        "matches": matches,
        "total_matches": total_matches,
        "total_findings": total_matches,
        "overall_risk": overall_risk,
        "message": f"Scan completed: found {total_matches} potential sensitive item(s).",
        "disclaimer": disclaimer,
    }


def scan_text_content(text_content: str) -> Dict[str, Any]:
    """Helper wrapper for raw text content string scanning."""
    return scan_file_for_sensitive_data("input.txt", text_content.encode("utf-8"))


def redact_sensitive_data_bytes(
    filename: str,
    file_bytes: bytes,
    redact_categories: List[str],
) -> Tuple[bytes, int]:
    """
    Redact selected sensitive categories from file text content.
    Returns: (redacted_bytes: bytes, redactions_count: int)
    """
    is_supported, text_content, _ = extract_text_from_bytes(filename, file_bytes)
    if not is_supported or not text_content:
        return file_bytes, 0

    redacted_text = text_content
    total_redactions = 0

    for category in redact_categories:
        if category in PATTERNS:
            pattern = PATTERNS[category]
            regex = re.compile(pattern)

            def replace_func(m):
                nonlocal total_redactions
                matched_val = m.group(0)
                if category == "credit_card" and not luhn_check(matched_val):
                    return matched_val
                total_redactions += 1
                return f"[REDACTED: {category.upper()}]"

            redacted_text = regex.sub(replace_func, redacted_text)

    return redacted_text.encode("utf-8"), total_redactions
