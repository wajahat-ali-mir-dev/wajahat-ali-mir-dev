#!/usr/bin/env python3
"""Verify profile SVG assets are valid and contain no unsafe embedded resources."""
from pathlib import Path
import base64
import re
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
readme = (ROOT / "README.md").read_text(encoding="utf-8")
paths = sorted(set(re.findall(r'(?:srcset="|src=")\./(profile/[^"]+\.svg)', readme)))
# Include known profile assets even if README formatting changes.
for name in [
    "header.svg", "technology-stack.svg", "arcade-launch.svg", "stats.svg", "streak.svg", "top-languages.svg", "contribution-graph.svg", "trophies.svg",
    "github-snake.svg", "github-snake-dark.svg",
    "pacman-contribution-graph.svg", "pacman-contribution-graph-dark.svg",
    "breakout-contribution-graph.svg", "breakout-contribution-graph-dark.svg",
    "galaga-contribution-graph.svg", "galaga-contribution-graph-dark.svg",
]:
    paths.append(f"profile/{name}")


def safe_anchor_href(value: str) -> bool:
    """Allow fragment, same-repository relative links, and GitHub web links on <a> only."""
    value = value.strip()
    if not value or value.startswith("#"):
        return True
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        return parsed.scheme == "https" and parsed.hostname in {"github.com", "www.github.com"} and not parsed.username and not parsed.password
    # Relative links must not escape the repository or use protocol-relative syntax.
    if value.startswith("/") or chr(92) in value:
        return False
    parts = Path(parsed.path).parts
    return bool(parts) and all(part not in {"", ".", ".."} for part in parts)

def safe_profile_resource(value: str) -> bool:
    """Allow only existing, repository-local profile assets as SVG resources."""
    value = value.strip()
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc or parsed.query or value.startswith("/") or chr(92) in value:
        return False
    parts = Path(parsed.path).parts
    if len(parts) < 2 or parts[0] != "profile" or any(part in {"", ".", ".."} for part in parts):
        return False
    target = (ROOT / Path(*parts)).resolve()
    return target.is_relative_to(ROOT.resolve()) and target.is_file()

def safe_embedded_png(value: str) -> bool:
    """Allow small, valid PNG data URIs only on SVG image elements."""
    prefix = "data:image/png;base64,"
    if not value.startswith(prefix):
        return False
    encoded = value[len(prefix):]
    if len(encoded) > 350_000 or not re.fullmatch(r"[A-Za-z0-9+/]+={0,2}", encoded):
        return False
    try:
        decoded = base64.b64decode(encoded, validate=True)
    except (ValueError, base64.binascii.Error):
        return False
    return len(decoded) <= 262_144 and decoded.startswith(b"\\x89PNG\\r\\n\\x1a\\n")


errors = []
for rel in sorted(set(paths)):
    path = ROOT / rel
    if not path.is_file() or path.stat().st_size == 0:
        errors.append(f"missing/empty: {rel}")
        continue
    if path.stat().st_size > 2_000_000:
        errors.append(f"too large (>2 MB): {rel}")
        continue
    try:
        root = ET.parse(path).getroot()
        if not root.tag.endswith("svg"):
            errors.append(f"root element is not SVG: {rel}")
            continue
        for node in root.iter():
            tag = node.tag.rsplit("}", 1)[-1].lower()
            if tag in {"script", "foreignobject", "iframe", "object", "embed"}:
                errors.append(f"unsafe element <{tag}>: {rel}")
                break
            for attr, value in node.attrib.items():
                attr_name = attr.rsplit("}", 1)[-1].lower()
                value_lower = value.strip().lower()
                if attr_name.startswith("on") or "javascript:" in value_lower or "data:text/html" in value_lower:
                    errors.append(f"unsafe attribute {attr_name}: {rel}")
                    break
                if attr_name in {"href", "src"} and value_lower:
                    if attr_name == "href" and tag == "a":
                        if not safe_anchor_href(value):
                            errors.append(f"unsafe anchor link in href: {rel}")
                            break
                    elif not value_lower.startswith("#"):
                        allowed_embedded_image = tag == "image" and attr_name == "href" and safe_embedded_png(value)
                        if not allowed_embedded_image and not safe_profile_resource(value):
                            errors.append(f"external or unsafe embedded resource reference in {attr_name}: {rel}")
                            break
    except ET.ParseError as exc:
        errors.append(f"invalid XML: {rel}: {exc}")
if errors:
    raise SystemExit("SVG validation failed:\n" + "\n".join(errors))
print(f"Validated {len(set(paths))} profile SVG files.")
