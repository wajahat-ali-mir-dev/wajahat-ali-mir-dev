#!/usr/bin/env python3
"""Verify that all SVG assets referenced by the profile are well-formed XML."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
readme = (ROOT / "README.md").read_text(encoding="utf-8")
paths = sorted(set(re.findall(r'(?:srcset="|src=")\./(profile/[^"]+\.svg)', readme)))
# Include assets referenced from HTML picture tags even if a markdown parser changes whitespace.
for name in [
    "header.svg", "technology-stack.svg", "arcade-launch.svg", "stats.svg", "streak.svg", "top-languages.svg", "contribution-graph.svg", "trophies.svg",
    "github-snake.svg", "github-snake-dark.svg",
    "pacman-contribution-graph.svg", "pacman-contribution-graph-dark.svg",
    "breakout-contribution-graph.svg", "breakout-contribution-graph-dark.svg",
    "galaga-contribution-graph.svg", "galaga-contribution-graph-dark.svg",
]:
    paths.append(f"profile/{name}")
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
                if attr_name in {"href", "src"} and value_lower and not value_lower.startswith("#"):
                    errors.append(f"external or embedded resource reference in {attr_name}: {rel}")
                    break
    except ET.ParseError as exc:
        errors.append(f"invalid XML: {rel}: {exc}")
if errors:
    raise SystemExit("SVG validation failed:\n" + "\n".join(errors))
print(f"Validated {len(set(paths))} profile SVG files.")
