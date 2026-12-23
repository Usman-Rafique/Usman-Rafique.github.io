#!/usr/bin/env python3
"""Static site verification for urafique.com revamp."""

from __future__ import annotations

import argparse
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urldefrag

BANNED_PHRASES = [
    "from research to real-world systems",
    "research meets deployment",
    "research-to-production experience",
    "beyond the models",
    "passionate about",
    "cutting-edge",
    "real-world impact",
]

LEAK_PATTERNS = [
    "REVIEW DRAFT",
    "[end pending]",
    "2016 - 2021 (expected)",
    "/home/",
    "/Users/",
    "file:///",
]

MAINTAINED_ROUTES = [
    "index.html",
    "portfolio/index.html",
    "publications/index.html",
    "year-archive/index.html",
    "experience/index.html",
    "cv/index.html",
    "teaching/index.html",
    "news/index.html",
    "scaling_llm/index.html",
    "llm-forge/index.html",
    "revisiting_nrs/index.html",
    "gaf/index.html",
    "cloud20/index.html",
    "posts/ac_experience/index.html",
    "posts/cv_review/index.html",
]

EXPECTED_NAV = ["Publications", "Projects", "Writing", "Experience", "CV"]


class PageInspector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[str] = []
        self.assets: list[str] = []
        self.ids: set[str] = set()
        self.img_missing_alt: list[str] = []
        self.h1_count = 0
        self.html_lang: str | None = None
        self.canonical: str | None = None
        self.in_nav = False
        self.in_nav_link = False
        self.nav_texts: list[str] = []
        self._buf: list[str] = []
        self.visible_text_parts: list[str] = []
        self._skip_text = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        if tag == "html":
            self.html_lang = attr_map.get("lang")
        if "id" in attr_map and attr_map["id"]:
            self.ids.add(attr_map["id"])
        if tag == "h1":
            self.h1_count += 1
        if tag in ("script", "style"):
            self._skip_text += 1
        if tag == "nav" and attr_map.get("aria-label") == "Primary":
            self.in_nav = True
        if self.in_nav and tag == "a":
            self.in_nav_link = True
            self._buf = []
        if tag == "a" and attr_map.get("href"):
            self.links.append(attr_map["href"])  # type: ignore[arg-type]
        if tag == "link":
            rel = (attr_map.get("rel") or "").lower()
            href = attr_map.get("href") or ""
            if "canonical" in rel:
                self.canonical = href
            if "stylesheet" in rel and href:
                self.assets.append(href)
        if tag in ("img", "script", "iframe") and attr_map.get("src"):
            self.assets.append(attr_map["src"])  # type: ignore[arg-type]
        if tag == "img":
            alt = attr_map.get("alt")
            if alt is None:
                self.img_missing_alt.append(attr_map.get("src") or "<unknown>")

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style") and self._skip_text > 0:
            self._skip_text -= 1
        if tag == "nav" and self.in_nav:
            self.in_nav = False
        if tag == "a" and self.in_nav_link:
            self.in_nav_link = False
            text = " ".join("".join(self._buf).split())
            if text:
                self.nav_texts.append(text)

    def handle_data(self, data: str) -> None:
        if self.in_nav_link:
            self._buf.append(data)
        if self._skip_text == 0:
            self.visible_text_parts.append(data)


def resolve_local_target(site_dir: Path, current_file: Path, raw_url: str) -> tuple[Path | None, str]:
    url = raw_url.strip()
    if not url or url.startswith(("http://", "https://", "mailto:", "tel:", "javascript:", "data:", "//")):
        return None, ""
    path_part, fragment = urldefrag(url)
    path_part = path_part.split("?", 1)[0]
    path_part = unquote(path_part)
    if not path_part:
        return current_file, fragment
    if path_part.startswith("/"):
        candidate = site_dir / path_part.lstrip("/")
    else:
        candidate = (current_file.parent / path_part).resolve()
    if candidate.is_dir():
        idx = candidate / "index.html"
        if idx.exists():
            return idx, fragment
    if candidate.exists():
        return candidate, fragment
    if not candidate.suffix:
        if (candidate.with_suffix(".html")).exists():
            return candidate.with_suffix(".html"), fragment
        if (candidate / "index.html").exists():
            return candidate / "index.html", fragment
    return candidate, fragment


def collect_inventory(root: Path) -> tuple[set[str], set[str]]:
    html_files = {
        str(p.relative_to(root))
        for p in root.rglob("*.html")
        if str(p.relative_to(root)) != "revamp_plan/index.html"
    }
    downloads = {
        str(p.relative_to(root))
        for p in (root / "files").rglob("*")
        if p.is_file()
    } if (root / "files").exists() else set()
    return html_files, downloads


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--site", default="_site", help="Path to built site directory")
    parser.add_argument("--baseline", default=None, help="Optional baseline built site directory")
    args = parser.parse_args()

    site_dir = Path(args.site).resolve()
    if not site_dir.exists():
        print(f"ERROR: site directory {site_dir} does not exist")
        return 1

    errors: list[str] = []
    warnings: list[str] = []

    # 1. Unintended files check
    for forbidden in ["revamp_plan/index.html", "revamp_plan.md", "home-1440.png", "scripts", "docs"]:
        if (site_dir / forbidden).exists():
            errors.append(f"Unintended artifact in _site: {forbidden}")

    # 2. Baseline route & download preservation
    site_html, site_downloads = collect_inventory(site_dir)
    if args.baseline:
        base_dir = Path(args.baseline).resolve()
        base_html, base_downloads = collect_inventory(base_dir)
        missing_html = sorted(base_html - site_html)
        missing_downloads = sorted(base_downloads - site_downloads)
        if missing_html:
            errors.append(f"Missing baseline HTML routes ({len(missing_html)}): {missing_html}")
        if missing_downloads:
            errors.append(f"Missing baseline downloads ({len(missing_downloads)}): {missing_downloads}")
        print(f"Baseline check: {len(base_html)} baseline HTML routes preserved ({len(site_html)} total), {len(base_downloads)} downloads preserved.")

    # 3. Parse all HTML pages for IDs first
    page_ids: dict[Path, set[str]] = {}
    parsed: dict[Path, PageInspector] = {}
    for rel in sorted(site_html):
        p = site_dir / rel
        html_text = p.read_text(encoding="utf-8", errors="replace")
        inspector = PageInspector()
        inspector.feed(html_text)
        parsed[p] = inspector
        page_ids[p] = inspector.ids

    # 4. Validate internal links, assets, fragments across maintained pages & all site pages
    for rel in sorted(site_html):
        p = site_dir / rel
        if rel.startswith(("un_guided/", "talkmap/", "markdown_generator/")):
            continue
        inspector = parsed[p]
        for ref in inspector.links + inspector.assets:
            target, frag = resolve_local_target(site_dir, p, ref)
            if target is None:
                continue
            if not target.exists():
                errors.append(f"Broken internal ref in {rel}: {ref} -> {target}")
            elif frag and target.suffix == ".html":
                target_ids = page_ids.get(target)
                if target_ids is None:
                    tmp = PageInspector()
                    tmp.feed(target.read_text(encoding="utf-8", errors="replace"))
                    target_ids = tmp.ids
                    page_ids[target] = target_ids
                if frag not in target_ids:
                    errors.append(f"Missing fragment #{frag} in {rel} -> {ref}")

    # 5. Strict checks on maintained pages
    for rel in MAINTAINED_ROUTES:
        p = site_dir / rel
        if not p.exists():
            errors.append(f"Missing maintained route: {rel}")
            continue
        raw = p.read_text(encoding="utf-8", errors="replace")
        inspector = parsed[p]
        visible_text = " ".join(inspector.visible_text_parts)
        lower_text = visible_text.lower()

        if inspector.html_lang != "en":
            errors.append(f"{rel}: expected html lang='en', got {inspector.html_lang!r}")
        if inspector.h1_count != 1:
            errors.append(f"{rel}: expected exactly 1 <h1>, found {inspector.h1_count}")
        if inspector.img_missing_alt:
            errors.append(f"{rel}: images missing alt attribute: {inspector.img_missing_alt}")
        if inspector.nav_texts != EXPECTED_NAV:
            errors.append(f"{rel}: nav links {inspector.nav_texts} != expected {EXPECTED_NAV}")
        if not inspector.canonical or not inspector.canonical.startswith("https://urafique.com/"):
            errors.append(f"{rel}: invalid canonical URL {inspector.canonical!r}")
        if "\u00a0<link" in raw or "\u00a0 <link" in raw:
            errors.append(f"{rel}: non-breaking space artifact before <link>")

        for phrase in BANNED_PHRASES:
            if phrase in lower_text:
                errors.append(f"{rel}: banned phrase found: {phrase!r}")
        for pat in LEAK_PATTERNS:
            if pat in raw:
                errors.append(f"{rel}: leak/draft pattern found: {pat!r}")

    # 6. Check homepage anchors & verbatim bio/personal snippets
    home_file = site_dir / "index.html"
    if home_file.exists():
        home_raw = home_file.read_text(encoding="utf-8", errors="replace")
        home_ids = page_ids[home_file]
        for anchor in ("about-usman", "research-projects", "professional-experience"):
            if anchor not in home_ids:
                errors.append(f"index.html: missing legacy anchor #{anchor}")
        required_snippets = [
            "I work on large-scale ML systems with a focus on data scaling, reinforcement learning, and evaluations",
            "My work centers on ML data flywheels",
            "Previously, I worked on applied computer vision and robotics at Toyota Automated Logistics and Kitware.",
            "Outside of work, I enjoy playing soccer, though since 2026 I have been much more into running.",
            "Geometry-aware attention linking ground-level and overhead imagery for dense scene understanding across five segmentation tasks.",
        ]
        for snippet in required_snippets:
            if snippet not in home_raw:
                errors.append(f"index.html: missing verbatim snippet: {snippet[:60]!r}")

    # 7. Check sitemap, feed, robots, CNAME
    for meta_file in ["sitemap.xml", "feed.xml", "robots.txt", "CNAME"]:
        if not (site_dir / meta_file).exists():
            errors.append(f"Missing required root file in _site: {meta_file}")

    if warnings:
        print("WARNINGS:")
        for w in warnings:
            print(f"  - {w}")

    if errors:
        print(f"FAILED with {len(errors)} error(s):")
        for e in errors:
            print(f"  - {e}")
        return 1

    print("ALL STATIC CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
