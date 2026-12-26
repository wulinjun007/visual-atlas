#!/usr/bin/env python3
"""Build the image set for VISUAL ATLAS.

Priority for every entry:
  1. Keep an already-built asset from data/assets.json (unless FORCE_ASSETS=1).
  2. Fresh Playwright capture in /tmp/visual-atlas-captures (scripts/capture_shots.mjs).
  3. Exact-URL real screenshot reused from sibling project wulinjun007/ai-atlas.
  4. The website's own og:image / twitter:image / official preview.
  5. An original VISUAL ATLAS SVG poster in the category accent.

Every raster asset is center-cropped to 16:10 and exported as 800x500 + 400x250 WebP.
Outputs: assets/shots/<slug>.webp(+.400.webp), assets/covers/<slug>.svg, data/assets.json.
"""
from __future__ import annotations

import hashlib
import html
import json
import math
import os
import random
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CAPTURE_ROOT = Path(os.environ.get("CAPTURE_ROOT", "/tmp/visual-atlas-captures"))
PRIOR_ROOT = Path("/tmp/ai-atlas-ref")
OG_CACHE = Path("/tmp/visual-og-cache")
SHOTS = ROOT / "assets" / "shots"
COVERS = ROOT / "assets" / "covers"
SHOTS.mkdir(parents=True, exist_ok=True)
COVERS.mkdir(parents=True, exist_ok=True)
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

BAD_TITLE = re.compile(
    r"just a moment|attention required|access denied|security checkpoint|checking your browser|"
    r"verify you are human|robot check|ddos-guard|please wait|deployment paused|deployment not found|"
    r"page not found|404 not found|not found\b|error 403|forbidden|site not found|domain (is )?for sale|"
    r"account suspended|default web site page|welcome to nginx|index of /|parked domain|"
    r"this site can.t be reached|service unavailable|502 bad gateway|503 service|under construction|"
    r"coming soon|maintenance|read\.cv|deployment has been disabled",
    re.I,
)

# Manual visual-QA decisions (paths are local working captures, not committed).
def _shot(path, img_type="capture", credit="真实首页截图 · 2026.12 采集", source=None, crop_top=0):
    return {"path": path, "imgType": img_type, "credit": credit, "source": source, "crop_top": crop_top}


_WB = "Web Archive 历史快照"
IMAGE_OVERRIDES = {
    "figma": _shot("/tmp/visual-qa/figma-og-fit.png", "og", "官网社交预览图", "https://www.figma.com/"),
    # Longer-wait recaptures (2026-12)
    "cuberto": _shot("/tmp/visual-recaptures/cuberto.png"),
    "zajno": _shot("/tmp/visual-recaptures/zajno.png"),
    "shadergradient": _shot("/tmp/visual-recaptures/shadergradient.png"),
    "grainient": _shot("/tmp/visual-recaptures/grainient.png"),
    "coolors": _shot("/tmp/visual-recaptures/coolors.png"),
    "adobe-color": _shot("/tmp/visual-recaptures2/adobe-color.png"),
    "basement-studio": _shot("/tmp/visual-recaptures2/basement-studio.png"),
    "dogstudio": _shot("/tmp/visual-recaptures2/dogstudio.png"),
    "hello-monday": _shot("/tmp/visual-recaptures2/hello-monday.png"),
    "manvsmachine": _shot("/tmp/visual-recaptures2/manvsmachine.png"),
    "porto-rocha": _shot("/tmp/visual-recaptures2/porto-rocha.png"),
    "sketchfab": _shot("/tmp/visual-recaptures2/sketchfab.png"),
    "the-browser-company": _shot("/tmp/visual-recaptures2/the-browser-company.png"),
    "work-co": _shot("/tmp/visual-recaptures2/work-co.png"),
    "cargo": _shot("/tmp/visual-recaptures2/cargo.png"),
    "mucho": _shot("/tmp/visual-recaptures3/mucho.png", source="https://wearemucho.com/"),
    "internet-archive": _shot("/tmp/visual-recaptures4/internet-archive.png"),
    # Web Archive snapshots for sites behind Cloudflare or since redesigned / retired
    "aesop": _shot("/tmp/visual-wayback/aesop.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250902182742/https://www.aesop.com/"),
    "shadertoy": _shot("/tmp/visual-wayback/shadertoy.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250601161103/https://www.shadertoy.com/", crop_top=44),
    "pexels": _shot("/tmp/visual-wayback/pexels.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250531052155/https://www.pexels.com/"),
    "awwwards": _shot("/tmp/visual-wayback/awwwards.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250602130911/https://www.awwwards.com/"),
    "awwwards-collections": _shot("/tmp/visual-wayback/awwwards-collections.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250605145125/https://www.awwwards.com/collections/"),
    "awwwards-academy": _shot("/tmp/visual-wayback/awwwards-academy.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250610223540/https://www.awwwards.com/academy/"),
    "haikei": _shot("/tmp/visual-wayback/haikei.png", "archive", f"{_WB} · 2024", "https://web.archive.org/web/20240529170721/https://haikei.app/", crop_top=72),
    "persona": _shot("/tmp/visual-wayback/persona.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250529033214/https://withpersona.com/"),
    "maxibestof": _shot("/tmp/visual-wayback/maxibestof.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250609114508/https://maxibestof.one/"),
    "rawpixel": _shot("/tmp/visual-wayback/rawpixel.png", "archive", f"{_WB} · 2025", "https://web.archive.org/web/20250601000358/https://www.rawpixel.com/"),
    "nicely-done": _shot("/tmp/visual-wayback/nicely-done.png", "archive", f"{_WB} · 2024", "https://web.archive.org/web/20240601063551/https://nicelydone.club/"),
}

# Use the website's official social preview image.
FORCE_OG = {
    "its-nice-that", "bang-olufsen", "oatly", "neri-oxman", "lusion", "basic-dept",
    "locomotive", "obys-agency", "fantasy", "active-theory", "koto", "figma",
    "resn", "resn-archive", "immersive-garden", "studio-freight",
}

# Generate an original VISUAL ATLAS SVG poster (site unreachable, retired, or no usable image).
FORCE_POSTER = {
    "read-cv", "cereal-magazine", "ui-garage", "haikei-blog", "blobmaker", "blob-animation",
    "design-spells", "texturelabs", "allbirds", "coolors-gradient-maker", "turbulence",
    "japanese-typography", "builders-club", "futuredeluxe", "studio-dumbar",
    "css-design-awards", "css-design-awards-wotd", "awwwards-texture", "awwwards-honorable-mentions",
    "glassmorphism", "gradienta", "3dtextures", "codepen", "replit", "midjourney",
    "perplexity", "dezeen", "artstation", "smithsonian-open-access", "pexels-textures",
}

# Captures rejected during visual QA (kept so later pipeline runs never reuse them).
BAD_CAPTURES = {
    "read-cv", "cereal-magazine", "its-nice-that", "ui-garage", "grainient", "shadergradient",
    "haikei", "haikei-blog", "coolors", "adobe-color", "coolors-gradient-maker", "blobmaker",
    "bang-olufsen", "oatly", "allbirds", "texturelabs", "neri-oxman", "internet-archive",
    "lusion", "awwwards", "awwwards-collections", "awwwards-texture", "awwwards-academy",
    "awwwards-honorable-mentions", "design-spells", "blob-animation", "basic-dept",
    "obys-agency", "fantasy", "koto", "porto-rocha", "mucho", "basement-studio",
    "the-browser-company", "figma", "studio-dumbar", "resn", "resn-archive",
    "immersive-garden", "dogstudio", "studio-freight", "manvsmachine", "builders-club",
    "futuredeluxe", "japanese-typography", "css-design-awards", "css-design-awards-wotd",
    "work-co", "active-theory", "turbulence", "glassmorphism", "gradienta", "3dtextures",
    "codepen", "dezeen", "maxibestof", "midjourney", "nicely-done", "perplexity",
    "persona", "pexels", "pexels-textures", "rawpixel", "replit", "shadertoy",
    "smithsonian-open-access", "aesop", "locomotive", "sketchfab", "resn", "cargo",
    "hello-monday", "zajno", "cuberto",
}


def norm_url(u: str) -> str:
    u = (u or "").lower().strip()
    u = re.sub(r"^https?://", "", u)
    u = re.sub(r"^www\.", "", u)
    return u.rstrip("/")


def host(u: str) -> str:
    try:
        return urlparse(u).netloc.lower().replace("www.", "")
    except Exception:
        return ""


def export_raster(src: Image.Image, slug: str, crop_top: int = 0) -> tuple[str, str]:
    """Center-crop any image to 16:10 and save 800x500 + 400x250 WebP."""
    src = src.convert("RGB")
    if crop_top:
        w0, h0 = src.size
        src = src.crop((0, min(crop_top, h0 - 10), w0, h0))
    w, h = src.size
    target = 16 / 10
    if w / h > target:
        nw = int(h * target)
        left = (w - nw) // 2
        box = (left, 0, left + nw, h)
    else:
        nh = int(w / target)
        top = (h - nh) // 2
        box = (0, top, w, top + nh)
    crop = src.crop(box)
    big = crop.resize((800, 500), Image.LANCZOS)
    small = crop.resize((400, 250), Image.LANCZOS)
    big_path = SHOTS / f"{slug}.webp"
    small_path = SHOTS / f"{slug}.400.webp"
    big.save(big_path, "WEBP", quality=84, method=6)
    small.save(small_path, "WEBP", quality=78, method=6)
    return f"assets/shots/{big_path.name}", f"assets/shots/{small_path.name}"


def raster_stats(img: Image.Image) -> tuple[float, int]:
    """Return (stddev of luminance, number of distinct coarse colors) to reject blank shots."""
    g = img.convert("L").resize((64, 40))
    px = list(g.getdata())
    mean = sum(px) / len(px)
    var = sum((p - mean) ** 2 for p in px) / len(px)
    coarse = img.convert("RGB").resize((32, 20)).getcolors(maxcolors=100000)
    return math.sqrt(var), len(coarse or [])


def download(url: str, dest: Path, timeout=20) -> bool:
    dest.parent.mkdir(parents=True, exist_ok=True)
    p = subprocess.run(
        ["curl", "-sL", "--compressed", "--max-time", str(timeout), "-A", UA, "-o", str(dest), "-w", "%{http_code}", url],
        capture_output=True, text=True,
    )
    code = (p.stdout or "").strip()
    return code == "200" and dest.exists() and dest.stat().st_size > 1500


def fetch_og_image(url: str, slug: str) -> tuple[Image.Image, str] | None:
    dest = OG_CACHE / f"og-{slug}.html"
    if not download(url, dest):
        return None
    raw = dest.read_bytes().decode("utf-8", "ignore")
    patterns = [
        r'<meta[^>]+property=["\']og:image(?::secure_url)?["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image',
        r'<meta[^>]+name=["\']twitter:image(?::src)?["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image',
    ]
    og = None
    for pat in patterns:
        m = re.search(pat, raw, re.I)
        if m:
            og = html.unescape(m.group(1))
            break
    if not og:
        return None
    if og.startswith("//"):
        og = "https:" + og
    elif og.startswith("/"):
        parsed = urlparse(url)
        og = f"{parsed.scheme}://{parsed.netloc}{og}"
    elif not re.match(r"https?://", og):
        return None
    ext = Path(urlparse(og).path).suffix.lower()
    if ext not in (".png", ".jpg", ".jpeg", ".webp", ".gif"):
        ext = ".img"
    img_dest = OG_CACHE / f"og-{slug}{ext}"
    if not download(og, img_dest):
        return None
    try:
        img = Image.open(img_dest)
        img.load()
        if min(img.size) < 300:
            return None
        return img, og
    except Exception:
        return None


def load_prior_map(items):
    """Exact-URL mapping to sibling ai-atlas screenshots / official previews (no posters)."""
    items_path = PRIOR_ROOT / "data" / "items.json"
    if not items_path.exists():
        return {}
    try:
        prior_items = json.loads(items_path.read_text(encoding="utf-8"))["items"]
    except Exception:
        return {}
    by_url = {}
    for p in prior_items:
        if p.get("imgType") not in ("screenshot", "capture", "og"):
            continue
        by_url.setdefault(norm_url(p["url"]), p)
    out = {}
    for it in items:
        p = by_url.get(norm_url(it["url"]))
        if p:
            out[it["slug"]] = p
    return out


# ---------------------------------------------------------------------------
# Original SVG poster
# ---------------------------------------------------------------------------
def poster_svg(it: dict, total: int) -> str:
    slug = it["slug"]
    accent = it["accent"]
    seed = int(hashlib.sha1(slug.encode()).hexdigest()[:8], 16)
    rng = random.Random(seed)
    W, H = 800, 500
    e = html.escape
    name = it["name"]
    weight = sum(1.9 if ord(c) > 127 else 1.0 for c in name)
    title_size = max(28, min(56, int(510 / max(weight, 1) * 1.55)))
    tokens = re.findall(r"[A-Za-z0-9]+|[\u4e00-\u9fff]", name)
    mono = "".join(w[0] for w in tokens[:2]).upper() or "V"
    if re.search(r"[\u4e00-\u9fff]", mono):
        mono = name[:1]

    def hex_to_rgb(h):
        h = h.lstrip("#")
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

    ar, ag, ab = hex_to_rgb(accent)
    style_short = (it.get("style") or it.get("sub") or "").split("·")[0].strip()[:16]
    dom = it["domain"][:40]
    short = it["desc"].split("，")[0].split("。")[0][:24]
    sub_en = re.sub(r"[^A-Za-z0-9 &]", "", it["catEn"]).strip()

    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{e(name)}">']
    parts.append(f'''<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05070e"/><stop offset=".52" stop-color="#0a1024"/><stop offset="1" stop-color="#0d1738"/></linearGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{accent}" stop-opacity=".68"/><stop offset=".52" stop-color="{accent}" stop-opacity=".18"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient>
<linearGradient id="acc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".4" stop-color="{accent}"/><stop offset="1" stop-color="{accent}" stop-opacity=".3"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".32"/></linearGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#ffffff" fill-opacity=".12"/></pattern>
<pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="1"/></pattern>
<filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
</defs>''')
    parts.append(f'<rect width="{W}" height="{H}" fill="url(#bg)"/>')
    parts.append(f'<rect width="{W}" height="{H}" fill="url(#grid)"/>')
    gx, gy = rng.choice([(610, 170), (640, 300), (560, 120), (690, 220)])
    parts.append(f'<circle cx="{gx}" cy="{gy}" r="310" fill="url(#glow)" opacity=".92"/>')
    parts.append(f'<circle cx="{rng.randint(40, 170)}" cy="{rng.randint(340, 470)}" r="190" fill="{accent}" opacity=".11" filter="url(#blur)"/>')

    # frame rules
    parts.append('<g fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="1"><line x1="48" y1="76" x2="752" y2="76"/><line x1="48" y1="420" x2="752" y2="420"/></g>')

    # right-side motif: frame stack / lens / orbit — deterministic per category
    cx, cy = rng.randint(575, 640), rng.randint(165, 235)
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="154" fill="none" stroke="#ffffff" stroke-opacity=".10" stroke-width="1" stroke-dasharray="2 7"/>')
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="112" fill="none" stroke="{accent}" stroke-opacity=".28" stroke-width="1.2"/>')
    # stacked image frames (a small "wall" motif)
    for i, (ox, oy, sc) in enumerate([(0, 0, 1.0), (20, -18, 0.72), (-22, 20, 0.58)]):
        w_, h_ = 150 * sc, 94 * sc
        parts.append(f'<g transform="translate({cx - w_ / 2 + ox} {cy - h_ / 2 + oy}) rotate({(-8 if i == 0 else 6 if i == 1 else -3)})">')
        parts.append(f'<rect width="{w_:.1f}" height="{h_:.1f}" rx="12" fill="#0b1226" fill-opacity="{.86 if i == 0 else .55}" stroke="{accent if i == 0 else "#ffffff"}" stroke-opacity="{.62 if i == 0 else .22}" stroke-width="1.25"/>')
        if i == 0:
            parts.append(f'<rect x="10" y="10" width="{w_ - 20:.1f}" height="{h_ * .56:.1f}" rx="6" fill="url(#glow)" opacity=".65"/>')
            parts.append(f'<circle cx="{w_ - 28:.1f}" cy="18" r="4" fill="{accent}"/>')
            parts.append(f'<rect x="12" y="{h_ - 23:.1f}" width="{w_ * .5:.1f}" height="5" rx="2.5" fill="#ffffff" fill-opacity=".55"/>')
        parts.append("</g>")
    # crosshair + star points
    for ang, rad in [(0.5, 186), (2.2, 172), (4.0, 192)]:
        x, y = cx + math.cos(ang) * rad, cy + math.sin(ang) * rad * 0.8
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="{accent}" opacity=".12"/>')
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.2" fill="{accent}" opacity=".9"/>')

    # giant faded index bottom-right
    parts.append(f'<text x="752" y="398" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="146" fill="url(#acc)" opacity=".15">{int(it["id"]):03d}</text>')
    # monogram tile
    parts.append(f'<g transform="translate(48 102)"><rect width="74" height="74" rx="20" fill="#0b1124" stroke="{accent}" stroke-opacity=".55" stroke-width="1.3"/><rect x="1" y="1" width="72" height="72" rx="19" fill="url(#glow)" opacity=".32"/><text x="37" y="49" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="{34 if len(mono) <= 1 else 26}" fill="#ffffff">{e(mono)}</text></g>')
    # labels
    parts.append('<text x="48" y="58" font-family="Helvetica, Arial, sans-serif" font-size="12.5" font-weight="700" letter-spacing="3.2" fill="#e7eeff" opacity=".88">VISUAL ATLAS · 2026</text>')
    parts.append(f'<text x="752" y="58" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="#9fb2d8" opacity=".9">NO. {int(it["id"]):03d} / {total} · {e(sub_en[:22])}</text>')
    kicker = f'{it["sub"]} · {style_short}' if style_short and style_short != it["sub"] else it["sub"]
    parts.append(f'<text x="50" y="164" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Helvetica, Arial, sans-serif" font-size="12.5" font-weight="700" letter-spacing="2" fill="{accent}">{e(kicker)}</text>')
    parts.append(f'<text x="46" y="276" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Helvetica, Arial, sans-serif" font-weight="800" font-size="{title_size}" letter-spacing="-1" fill="url(#fade)">{e(name)}</text>')
    parts.append(f'<g transform="translate(48 320)"><rect width="{min(370, 26 + len(dom) * 7.9):.0f}" height="32" rx="16" fill="#ffffff" fill-opacity=".07" stroke="#ffffff" stroke-opacity=".16"/><circle cx="17" cy="16" r="4" fill="{accent}"/><text x="29" y="21" font-family="SF Mono, Menlo, Consolas, monospace" font-size="12.5" fill="#dfe8fb" opacity=".92">{e(dom)}</text></g>')
    parts.append(f'<text x="48" y="458" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Helvetica, Arial, sans-serif" font-size="15.5" fill="#a9b8d6">{e(short)}</text>')
    parts.append('<text x="752" y="458" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="2" fill="#7d90b6">CURATED BY VISUAL ATLAS</text>')
    parts.append('<rect width="800" height="500" fill="url(#dots)" opacity=".7"/>')
    parts.append('<rect x=".75" y=".75" width="798.5" height="498.5" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-width="1.5"/>')
    parts.append("</svg>")
    return "\n".join(parts)


def main() -> None:
    data = json.loads((ROOT / "data" / "items.json").read_text(encoding="utf-8"))
    items = data["items"]
    total = len(items)
    prior_map = load_prior_map(items)
    capture_report = {}
    if (CAPTURE_ROOT / "report.json").exists():
        capture_report = json.loads((CAPTURE_ROOT / "report.json").read_text())

    existing = {}
    manifest_path = ROOT / "data" / "assets.json"
    if manifest_path.exists() and os.environ.get("FORCE_ASSETS") != "1":
        try:
            existing = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            existing = {}

    assets = {}
    source_count = Counter()
    fallback_list = []
    bad_captures = []

    for it in items:
        slug = it["slug"]
        done = False

        prev = existing.get(slug)
        if prev and slug not in IMAGE_OVERRIDES and os.environ.get("FORCE_ASSETS") != "1":
            if (ROOT / prev.get("img", "")).is_file() and (ROOT / prev.get("imgSmall", "")).is_file():
                assets[slug] = prev
                source_count["existing"] += 1
                continue

        # 0) manual visual-QA override
        ov = IMAGE_OVERRIDES.get(slug)
        if ov and Path(ov["path"]).exists():
            try:
                img = Image.open(ov["path"])
                img.load()
                sd, colors = raster_stats(img)
                if sd >= 4.0 and colors >= 12:
                    big, small = export_raster(img, slug, ov.get("crop_top", 0))
                    assets[slug] = {
                        "img": big, "imgSmall": small,
                        "imgType": ov["imgType"], "credit": ov["credit"],
                        "source": ov.get("source") or it["url"],
                    }
                    source_count["override_" + ov["imgType"]] += 1
                    done = True
                else:
                    print(f"override rejected (low variance): {slug} sd={sd:.1f} colors={colors}")
            except Exception as exc:
                print(f"override failed: {slug}: {exc}")

        force_og = slug in FORCE_OG
        prior = None if (done or force_og or slug in FORCE_POSTER) else prior_map.get(slug)

        # 1) fresh Playwright capture
        if not done and not force_og and slug not in FORCE_POSTER and slug not in BAD_CAPTURES:
            info = capture_report.get(slug)
            png = CAPTURE_ROOT / f"{slug}.png"
            if info and info.get("ok") and png.exists():
                title = info.get("title", "")
                if BAD_TITLE.search(title):
                    bad_captures.append((slug, title[:70]))
                else:
                    try:
                        img = Image.open(png)
                        img.load()
                        sd, colors = raster_stats(img)
                        if sd >= 4.5 and colors >= 12:
                            big, small = export_raster(img, slug)
                            assets[slug] = {"img": big, "imgSmall": small, "imgType": "capture", "credit": "真实首页截图 · 2026.12 采集", "source": info.get("url", it["url"])}
                            source_count["capture"] += 1
                            done = True
                        else:
                            bad_captures.append((slug, f"low-variance sd={sd:.1f} colors={colors}"))
                    except Exception as exc:
                        bad_captures.append((slug, f"open failed: {exc}"))

        # 2) reuse exact-URL real shot from sibling ai-atlas
        if not done and prior is not None:
            for key in ("img", "imgSmall"):
                cand = PRIOR_ROOT / prior.get(key, "")
                if cand.is_file():
                    try:
                        img = Image.open(cand)
                        img.load()
                        if min(img.size) >= 300:
                            big, small = export_raster(img, slug)
                            is_og = prior.get("imgType") == "og"
                            assets[slug] = {
                                "img": big, "imgSmall": small,
                                "imgType": "og" if is_og else "capture",
                                "credit": "官网社交预览图 · 沿用并复核" if is_og else "真实首页截图 · 2026.12 采集（沿用同作者 ai-atlas 实拍）",
                                "source": prior.get("url", it["url"]),
                            }
                            source_count["prior_og" if is_og else "prior_shot"] += 1
                            done = True
                            break
                    except Exception:
                        continue

        # 3) official OG / Twitter image
        if not done and slug not in FORCE_POSTER and not host(it["url"]).endswith("github.com"):
            got = fetch_og_image(it["url"], slug)
            if got is not None:
                img, og_url = got
                big, small = export_raster(img, slug)
                assets[slug] = {"img": big, "imgSmall": small, "imgType": "og", "credit": "官网社交预览图", "source": og_url}
                source_count["og"] += 1
                done = True

        # 4) original poster
        if not done:
            svg = poster_svg(it, total)
            path = COVERS / f"{slug}.svg"
            path.write_text(svg, encoding="utf-8")
            assets[slug] = {"img": f"assets/covers/{slug}.svg", "imgSmall": f"assets/covers/{slug}.svg", "imgType": "poster", "credit": "VISUAL ATLAS 原创封面", "source": "generated"}
            source_count["poster"] += 1
            fallback_list.append(slug)

    manifest_path.write_text(json.dumps(assets, ensure_ascii=False, indent=1), encoding="utf-8")
    print("assets:", dict(source_count), "total", len(assets))
    print("fallback posters:", len(fallback_list))
    if fallback_list:
        print("  " + ", ".join(fallback_list))
    if bad_captures:
        print("rejected captures:", len(bad_captures))
        for slug, why in bad_captures:
            print(f"  {slug}: {why}")


if __name__ == "__main__":
    main()
