"""Builds the rajcreation.info static site into website/public/.

    python build.py            # full build (re-renders catalogue images only if missing)
    python build.py --images   # force re-rendering every catalogue image

Inputs:
    ../../*.pdf                               the three catalogue PDFs (see catalogue_pages.py)
    ../photos/, ../New items*/                item photos, file name = item code (D-01.jpg, RC-610 (2).jpg)
    ../Website Rates (for Google Sheet).xlsx  fallback prices, used until the Google Sheet is connected
    config.py                                 secret price-page token, Google Sheet CSV link, phone numbers
"""
import hashlib
import html
import io
import json
import urllib.parse
import re
import shutil
import subprocess
import sys
from pathlib import Path

import openpyxl
import pymupdf
from PIL import Image

import config
from catalogue_pages import CATEGORIES, NEW_ITEMS, PAGES

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
ROOT = SITE.parent
SRC = SITE / "src"
OUT = SITE / "public"
RATES_XLSX = SITE / "Website Rates (for Google Sheet).xlsx"

THUMB_W = 480


def norm(s):
    return re.sub(r"[^A-Z0-9]", "", str(s).upper())


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")


PHOTO_W, PHOTO_H = 1200, 1200  # every item photo, catalogue page or folder photo: the same square frame
THUMB_H = round(THUMB_W * PHOTO_H / PHOTO_W)


def photo_rect(page):
    """The product photo on a catalogue page: the big pictures on it, below the page header (logo, "Catalogue",
    phone number, item code and colour line). The header text is shown on the card already, so it is left out."""
    R = page.rect
    big = [pymupdf.Rect(i["bbox"]) & R for i in page.get_image_info()]
    big = [b for b in big if b.width > R.width * 0.3 and b.height > R.height * 0.2]
    if not big:
        return R
    u = big[0]
    for b in big[1:]:
        u |= b
    head = [b[3] for b in page.get_text("blocks") if b[1] < R.height * 0.3]
    head += [i["bbox"][3] for i in page.get_image_info() if i["bbox"][3] < R.height * 0.2]
    return pymupdf.Rect(u.x0, max([u.y0] + [h + 4 for h in head]), u.x1, u.y1)


CANVAS = (0xFA, 0xF6, 0xF1)  # the site's card background (--bg), so every photo sits on the same colour
FRAME_PAD = 0.045           # margin around each photo, as a share of the frame


def standard_frame(im):
    """Any product photo -> the standard 1200 x 1200 frame, never cutting into the product.
    Plain borders around the product are trimmed first (keeping a little of the photo's own background), then the whole
    photo is scaled to fit inside an even margin and placed on the site's card colour with softly rounded corners and a
    faint shadow, so photos with white, grey or dark backgrounds all look alike on the site."""
    import numpy as np
    from PIL import ImageDraw, ImageFilter
    a = np.asarray(im).astype(int)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    busy = np.abs(a - bg).max(axis=2) > 18
    rows, cols = np.where(busy.mean(axis=1) > 0.01)[0], np.where(busy.mean(axis=0) > 0.01)[0]
    if len(rows) > 10 and len(cols) > 10:
        m = round(0.03 * max(im.width, im.height))  # keep some of the photo's own background around the product
        im = im.crop((max(0, cols[0] - m), max(0, rows[0] - m), min(im.width, cols[-1] + 1 + m), min(im.height, rows[-1] + 1 + m)))
    box_w, box_h = PHOTO_W * (1 - 2 * FRAME_PAD), PHOTO_H * (1 - 2 * FRAME_PAD)
    s = min(box_w / im.width, box_h / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    x, y = (PHOTO_W - im.width) // 2, (PHOTO_H - im.height) // 2
    r = round(0.022 * PHOTO_W)
    canvas = Image.new("RGB", (PHOTO_W, PHOTO_H), CANVAS)
    shadow = Image.new("L", (PHOTO_W, PHOTO_H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle((x, y + 8, x + im.width, y + im.height + 8), r, fill=46)
    canvas.paste((60, 44, 52), (0, 0), shadow.filter(ImageFilter.GaussianBlur(14)))
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    canvas.paste(im, (x, y), mask)
    return canvas


def save_photo(im, full, thumb):
    im.save(full, "WEBP", quality=74, method=6)
    im.resize((THUMB_W, THUMB_H), Image.LANCZOS).save(thumb, "WEBP", quality=70, method=6)


def render_images(force):
    """Catalogue PDF page -> its product photo in the standard frame: img/<cat>/<page>-t.webp (thumbnail) and
    -f.webp (full). Drawn again when this way of cutting changes (img/.pages-sig)."""
    sizes = {}
    sig_file = OUT / "img" / ".pages-sig"
    sig = hashlib.md5(b"product-photo-square-v1").hexdigest()
    if not sig_file.exists() or sig_file.read_text().strip() != sig:
        force = True
    for cat in CATEGORIES:
        doc = pymupdf.open(ROOT / cat["pdf"])
        out_dir = OUT / "img" / cat["id"]
        out_dir.mkdir(parents=True, exist_ok=True)
        for page_no, _, _ in PAGES[cat["id"]]:
            full, thumb = out_dir / f"{page_no}-f.webp", out_dir / f"{page_no}-t.webp"
            sizes[(cat["id"], page_no)] = (PHOTO_W, PHOTO_H)
            if full.exists() and thumb.exists() and not force:
                continue
            page = doc[page_no - 1]
            r = photo_rect(page)
            z = 1600 / max(r.width, r.height)
            pix = page.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=r)
            im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
            save_photo(standard_frame(im), full, thumb)
            print(f"  rendered {cat['id']} p{page_no}")
    sig_file.write_text(sig)
    return sizes


LOGO_SRC = SRC / "brand" / "raj-creations-logo.png"   # the master logo: cream artwork on black (Dec 2026)
INK = (0x24, 0x1c, 0x22)                                  # the site's ink colour, for the logo on light backgrounds
CREAM = (0xEC, 0xE8, 0xD8)                                # the logo's own cream, on black


def brand_logo(part="all", color=INK):
    """The new Raj Creations logo as a transparent RGBA image in one colour: part "all" (RC mark + "RAJ CREATIONS")
    or "mark" (the RC mark only). Made from the master file's brightness, so the edges stay smooth."""
    import numpy as np
    a = np.asarray(Image.open(LOGO_SRC).convert("L")).astype(float)
    alpha = np.clip((a - 18) / (225 - 18), 0, 1)
    rows = np.where((alpha > 0.25).sum(axis=1) > 0)[0]
    if part == "mark":  # the mark ends at the empty rows above the lettering
        prof = (alpha > 0.25).sum(axis=1)
        empty = [y for y in range(rows.min(), rows.max()) if prof[y] == 0]
        alpha = alpha[: empty[0]] if empty else alpha
    ys, xs = np.where(alpha > 0.05)
    alpha = alpha[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]
    rgba = np.zeros(alpha.shape + (4,), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = color
    rgba[..., 3] = (alpha * 255).round().astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


def on_background(img, size, bg, fill):
    """img centred on a size x size square of colour bg, taking up `fill` of the square."""
    sq = Image.new("RGB", (size, size), bg)
    m = img.copy()
    m.thumbnail((round(size * fill), round(size * fill)), Image.LANCZOS)
    sq.paste(m, ((size - m.width) // 2, (size - m.height) // 2), m)
    return sq


def render_logo():
    """assets/logo.webp: the full new logo in ink on a transparent background."""
    out = OUT / "assets" / "logo.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    img = brand_logo("all")
    img.thumbnail((360, 220), Image.LANCZOS)
    img.save(out, "WEBP", quality=90)


def render_logo_mark():
    """assets/logo-mark.webp: the RC mark of the new logo in ink, transparent, for the site header
    (the name is set as text next to it). 104 x 85 canvas, shown at about 52 x 42 px."""
    out = OUT / "assets" / "logo-mark.webp"
    mark = brand_logo("mark")
    mark.thumbnail((104, 85), Image.LANCZOS)
    canvas = Image.new("RGBA", (104, 85), (0, 0, 0, 0))
    canvas.paste(mark, ((104 - mark.width) // 2, (85 - mark.height) // 2), mark)
    canvas.save(out, "WEBP", quality=82, method=6)


def render_logo_pdf():
    """Logo for the bot's PDF order confirmation (PDFs need JPEG): the full new logo in ink on white."""
    out = OUT / "assets" / "logo-pdf.jpg"
    logo = brand_logo("all")
    logo.thumbnail((560, 340), Image.LANCZOS)
    pad = 24
    im = Image.new("RGB", (logo.width + 2 * pad, logo.height + 2 * pad), (255, 255, 255))
    im.paste(logo, (pad, pad), logo)
    im.save(out, "JPEG", quality=90)
    return out


def render_app_icons():
    """Icons and manifest for installing the site as an app from Chrome ("Install app" / "Add to Home screen"):
    the RC mark of the new logo, cream on black. "maskable" icons keep the mark inside the central safe zone,
    because Android crops them to a circle or rounded square."""
    mark = brand_logo("mark", CREAM)  # the new logo's own colours: cream on black
    def icon(size, fill, name, fmt="PNG"):
        out = OUT / "assets" / name
        on_background(mark, size, (0, 0, 0), fill).save(out, fmt)
        return f"/assets/{name}?v={ver(out)}"
    icons = [
        {"src": icon(192, 0.74, "icon-192.png"), "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": icon(512, 0.74, "icon-512.png"), "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": icon(512, 0.56, "icon-maskable-512.png"), "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ]
    apple = icon(180, 0.7, "apple-touch-icon.png")
    favicon = icon(64, 0.8, "favicon.png")
    manifest = {
        "id": "/",
        "name": "Raj Creation – Wholesale Hair Accessories",
        "short_name": "Raj Creation",
        "description": "Wholesale hair accessories catalogue and rate list – order on WhatsApp.",
        "lang": "en",
        "start_url": "/",
        "scope": "/",
        "display": "standalone",
        "orientation": "portrait",
        "background_color": "#FFF8F7",
        "theme_color": "#FFF8F7",
        "icons": icons,
        "shortcuts": [
            {"name": c["name"], "short_name": c["name"].split(",")[0], "url": f"/{c['id']}/"} for c in CATEGORIES
        ],
    }
    (OUT / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf8")
    # Installed from the rate list: the app opens on the rate list, with prices. (An app added to an iPhone home screen
    # has its own storage, so it would not know the secret rate-list link if it opened on the catalogue.)
    rates_dir = OUT / "p" / config.PRICE_TOKEN
    rates_dir.mkdir(parents=True, exist_ok=True)
    rates_url = f"/p/{config.PRICE_TOKEN}/"
    rates_manifest = dict(manifest, id=rates_url, start_url=rates_url, name="Raj Creation – Rate List",
                          description="Raj Creation wholesale rate list – order on WhatsApp.")
    (rates_dir / "app.webmanifest").write_text(json.dumps(rates_manifest, ensure_ascii=False, indent=1), encoding="utf8")
    shutil.copy(SRC / "offline.html", OUT / "offline.html")
    return {"manifest": f"/manifest.webmanifest?v={ver(OUT / 'manifest.webmanifest')}", "apple_icon": apple, "favicon": favicon,
            "manifest_rates": f"{rates_url}app.webmanifest?v={ver(rates_dir / 'app.webmanifest')}"}


def write_service_worker(catalogue, fill, nav, extra_photos=()):
    """sw.js at the site root (so it covers every page), with the files to save for offline use:
    CORE = pages, scripts, fonts, data (saved at once); PHOTOS = catalogue photos at phone size (the installed app
    saves them once). The secret rate-list page is never listed here: sw.js can be read by anyone."""
    core = ["/", *[f"/{c['id']}/" for c in catalogue["categories"]], "/offline.html", "/data/catalogue.json",
            f"/assets/app.js?v={fill['v_app']}", f"/assets/i18n.js?v={fill['v_i18n']}", f"/assets/logo-mark.webp?v={fill['v_logo']}",
            f"/assets/fonts/inter-latin.woff2?v={fill['v_inter']}", f"/assets/fonts/inter-rupee.woff2?v={fill['v_rupee']}",
            f"/assets/fonts/playfair-latin.woff2?v={fill['v_playfair']}", fill["manifest"], fill["apple_icon"],
            *["/" + v for v in nav.values()]]
    photos = list(dict.fromkeys([*("/" + im[k] for c in catalogue["categories"] for it in c["items"] for im in it["imgs"] for k in ("s", "t")), *extra_photos]))
    lists = json.dumps(core) + json.dumps(photos)
    version = hashlib.md5((lists + (SRC / "sw.js").read_text(encoding="utf8")).encode()).hexdigest()[:8]
    js = (SRC / "sw.js").read_text(encoding="utf8").replace("'__VERSION__'", json.dumps(version)) \
        .replace("__CORE__", json.dumps(core)).replace("__PHOTOS__", json.dumps(photos))
    assert "__" not in js.split("// The secret")[1].replace("'/__photos-saved'", ""), "sw.js placeholders left"
    assert config.PRICE_TOKEN not in js, "the secret rate-list link must not be in sw.js"
    (OUT / "sw.js").write_text(js, encoding="utf8")
    return len(core), len(photos)


PHOTO_EXT = {".jpg", ".jpeg", ".png", ".webp"}
SHEET_CAT = {"clutch": "clutchers", "bow": "tie-bow", "scrunch": "scrunchies", "rubber": "scrunchies", "band": "scrunchies", "donut": "scrunchies"}


def photo_dirs():
    """Folders of item photos: website/photos/ and any website/New items …/ folder. The file name is the item code
    (D-01.jpg, RC-610.jpg, 430.jpeg); more photos of the same item: "D-01 (2).jpg" or "D-01_2.jpg"."""
    return [d for d in [SITE / "photos", *sorted(SITE.glob("New items*"))] if d.is_dir()]


def code_keys(code):
    """Ways an item code can be written: D-01 = D01 = D1, RC-610 = 610."""
    n = norm(code)
    c = re.sub(r"^(RC|RJ|RAJ|RT|TESLA|T)(?=\d)", "", n)
    z = lambda s: re.sub(r"(^|[A-Z])0+(?=\d)", r"\1", s)
    return [k for k in dict.fromkeys([n, z(n), c, z(c)]) if k]


def render_photos():
    """Item photos from the photo folders -> img/<cat>/x-<code>[-n]-t.webp / -f.webp, matched to the rate sheet by code.
    Returns {(cat, rate code): [img, …]} and the files that did not match any item code."""
    rows = [r for r in build_rates() if str(r.get("Code", "")).strip()]
    exact = {}
    loose = {}
    for r in rows:
        exact.setdefault(norm(r["Code"]), r)
        for k in code_keys(r["Code"]):
            loose.setdefault(k, []).append(r)
    found, unmatched, seen = {}, [], {}
    files = sorted((f for d in photo_dirs() for f in d.rglob("*") if f.suffix.lower() in PHOTO_EXT),
                   key=lambda f: (f.stem.lower(), str(f)))
    def find(code):
        row = exact.get(norm(code))
        if not row:
            cands = {id(r): r for k in code_keys(code) for r in loose.get(k, [])}
            row = next(iter(cands.values())) if len(cands) == 1 else None  # only when it can mean one item
        return row
    extra = {norm(k): (k, v) for k, v in NEW_ITEMS.items()}
    for f in files:
        # "D-01.jpg", "D-01 (2).jpg" / "D-01_2.jpg" (2nd photo), "CH-01 ( T-900).jpeg" (other code of the same item)
        m = re.match(r"^(.*?)(?:\s*\(\s*([^)]*?)\s*\))?(?:_(\d+))?$", f.stem.strip())
        stem, inner = m.group(1).strip(), (m.group(2) or "").strip()
        alt = "" if inner.isdigit() else inner
        row = find(stem) or (alt and find(alt))
        if row:
            k = str(row.get("Category", "")).lower()
            cat, code = next((v for key, v in SHEET_CAT.items() if key in k), None), str(row["Code"]).strip()
        elif norm(stem) in extra or (alt and norm(alt) in extra):
            code, (cat, _) = extra.get(norm(stem)) or extra[norm(alt)]
        else:
            unmatched.append(f.name)
            continue
        if cat not in {c["id"] for c in CATEGORIES}:
            unmatched.append(f.name)
            continue
        key = (cat, code)
        digest = hashlib.md5(f.read_bytes()).hexdigest()
        if digest in seen.setdefault(key, set()):
            continue  # the same picture twice ("1105.jpeg" and "1105 (2).jpeg")
        seen[key].add(digest)
        n = len(found.get(key, [])) + 1
        name = f"x-{slug(key[1])}" + (f"-{n}" if n > 1 else "")
        out_dir = OUT / "img" / cat
        out_dir.mkdir(parents=True, exist_ok=True)
        full, thumb = out_dir / f"{name}-f.webp", out_dir / f"{name}-t.webp"
        save_photo(standard_photo(f), full, thumb)
        found.setdefault(key, []).append({"t": f"img/{cat}/{name}-t.webp", "f": f"img/{cat}/{name}-f.webp", "w": PHOTO_W, "h": PHOTO_H})
    print(f"  {sum(len(v) for v in found.values())} folder photos for {len(found)} items")
    return found, unmatched


def standard_photo(path):
    """A folder photo in the standard frame (see standard_frame)."""
    from PIL import ImageOps
    return standard_frame(ImageOps.exif_transpose(Image.open(path)).convert("RGB"))


def add_photos(catalogue, found):
    """Put the folder photos on the catalogue: first, before the catalogue page, on an item that already has a catalogue
    page (the real product photo is what customers see first), or as a new item at the end of its category."""
    links = {(str(r.get("Code", "")).strip()): norm(r.get("Catalogue item", "")) for r in build_rates()}
    for (cat, code), imgs in found.items():
        c = next(x for x in catalogue["categories"] if x["id"] == cat)
        want = {links.get(code) or "", norm(code)} - {""}
        it = next((i for i in c["items"] if want & {norm(x) for x in i["codes"]}), None)
        if it:
            it["imgs"][:0] = imgs
        else:
            desc = next((str(r.get("Description") or "") for r in build_rates() if str(r.get("Code", "")).strip() == code), "")
            desc = desc or NEW_ITEMS.get(code, ("", ""))[1]
            c["items"].append({"id": slug(cat + "-" + code), "cat": cat, "codes": [code], "note": desc, "imgs": imgs})


def clean_images(catalogue):
    """Remove item images that are no longer used (pages taken off the catalogue, photos removed from the folder)."""
    stem = lambda name: re.sub(r"-(t|f|s|m|p)\.(webp|jpg)$", "", name)
    used = {(im[k].split("/")[1], stem(im[k].split("/")[-1])) for c in catalogue["categories"] for it in c["items"] for im in it["imgs"] for k in ("t", "f")}
    for cat in CATEGORIES:
        for f in (OUT / "img" / cat["id"]).glob("*"):
            if (cat["id"], stem(f.name)) not in used:
                f.unlink()


def build_catalogue(sizes):
    cats = []
    for cat in CATEGORIES:
        items = []
        for page_no, codes, note in PAGES[cat["id"]]:
            img = {
                "t": f"img/{cat['id']}/{page_no}-t.webp",
                "f": f"img/{cat['id']}/{page_no}-f.webp",
                "w": sizes[(cat["id"], page_no)][0],
                "h": sizes[(cat["id"], page_no)][1],
                "page": page_no,
            }
            if items and items[-1]["codes"] == codes:
                items[-1]["imgs"].append(img)
                continue
            items.append({
                "id": slug(cat["id"] + "-" + "-".join(codes)),
                "cat": cat["id"],
                "codes": codes,
                "note": note,
                "imgs": [img],
            })
        cats.append({k: cat[k] for k in ("id", "name", "tagline")} | {"items": items, "cover": items[0]["imgs"][0]["t"]})
    return {"categories": cats}


def ver(path):
    """Short content hash for links (?v=...): files can be cached for a year and still update when they change."""
    return hashlib.md5(Path(path).read_bytes()).hexdigest()[:8]


SMALL = {"s": 240, "m": 360}  # smaller copies of each thumbnail: s = rate list / search / home cards, m = category grid on phones


def version_images(catalogue):
    for c in catalogue["categories"]:
        for it in c["items"]:
            for im in it["imgs"]:
                thumb = OUT / im["t"].split("?")[0]
                for k, w in SMALL.items():
                    dst = thumb.with_name(thumb.stem[:-2] + f"-{k}.webp")
                    if not dst.exists() or dst.stat().st_mtime < thumb.stat().st_mtime:
                        t = Image.open(thumb)
                        t.resize((w, round(w * t.height / t.width)), Image.LANCZOS).save(dst, "WEBP", quality=70, method=6)
                    im[k] = dst.relative_to(OUT).as_posix()
                for k in ("t", "f", *SMALL):
                    path = im[k].split("?")[0]
                    im[k] = f"{path}?v={ver(OUT / path)}"
        c["cover"] = c["items"][0]["imgs"][0]["t"]
        c["coverS"] = c["items"][0]["imgs"][0]["s"]


def render_pdf_photos(catalogue):
    """img/<cat>/<page>-p.jpg (200 px JPEG) + data/photos.json: item code -> photo, for the bot's PDF order confirmation
    (PDF files can show JPEG, not WebP). Rate-sheet codes are linked through the sheet's \"Catalogue item\" column."""
    def keys(code):
        n = norm(code)
        c = re.sub(r"^(RC|RJ|RAJ|RT|TESLA|T)(?=\d)", "", n)
        z = lambda s: re.sub(r"(^|[A-Z])0+(?=\d)", r"\1", s)
        return [k for k in dict.fromkeys([n, c, z(n), z(c)]) if k]
    photos = {}
    for c in catalogue["categories"]:
        for it in c["items"]:
            thumb = OUT / it["imgs"][0]["t"].split("?")[0]
            dst = thumb.with_name(thumb.stem[:-2] + "-p.jpg")
            if not dst.exists() or dst.stat().st_mtime < thumb.stat().st_mtime:
                t = Image.open(thumb).convert("RGB")
                t.resize((200, round(200 * t.height / t.width)), Image.LANCZOS).save(dst, "JPEG", quality=72, optimize=True)
            path = dst.relative_to(OUT).as_posix() + f"?v={ver(dst)}"
            for code in it["codes"]:
                for k in keys(code):
                    photos.setdefault(k, path)
    for r in build_rates():
        link = norm(r.get("Catalogue item", ""))
        if link and link in photos:
            for k in keys(r.get("Code", "")):
                photos.setdefault(k, photos[link])
    logo = render_logo_pdf()
    return {"logo": f"assets/logo-pdf.jpg?v={ver(logo)}", "photos": photos}


def render_nav_icons(catalogue):
    """Small round photos for the category buttons in the header (52 px, shown at 26 px)."""
    icons = {}
    for c in catalogue["categories"]:
        im = Image.open(OUT / c["items"][0]["imgs"][0]["t"].split("?")[0]).convert("RGB")
        s = im.width
        top = round((im.height - s) * 0.6)
        dst = OUT / "assets" / f"nav-{c['id']}.webp"
        im.crop((0, top, s, top + s)).resize((52, 52), Image.LANCZOS).save(dst, "WEBP", quality=80, method=6)
        icons[c["id"]] = f"assets/nav-{c['id']}.webp?v={ver(dst)}"
    return icons


def minify(src, dst):
    """Minified copy made with bun (https://bun.sh) when it is installed, a plain copy otherwise."""
    try:
        subprocess.run(["bun", "build", str(src), "--minify", "--outfile", str(dst)], check=True, capture_output=True)
    except (OSError, subprocess.CalledProcessError):
        shutil.copy(src, dst)


def i18n_en():
    """The English texts from i18n.js (read with node), used to fill pages in before the script runs."""
    js = ("global.window={};require(process.argv[1]);const I=window.RC_I18N,t={},c={};"
          "for(const[k,v]of Object.entries(I.text))t[k]=v.en;for(const[k,v]of Object.entries(I.categories))c[k]=v.en;"
          "console.log(JSON.stringify({t,c}))")
    try:
        r = subprocess.run(["node", "-e", js, str(SRC / "assets" / "i18n.js")], capture_output=True, check=True)
        return json.loads(r.stdout.decode("utf8"))
    except (OSError, subprocess.CalledProcessError, ValueError):
        print("  node not found: pages will be filled in by the script")
        return None


HERO_PICKS = ["RC 200", "970", "RC 266", "322", "TESLA 703", "940"]  # home banner photos (same as the poster), in order


POSTER_DIR = ROOT / "marketing" / "poster"  # the printed poster (made from marketing/poster/poster.html)


def poster_assets():
    """The poster for the home page: a 480 px preview, plus the share JPG and the A4 PDF to download."""
    jpg, pdf = POSTER_DIR / "Raj Creation poster (WhatsApp, Instagram).jpg", POSTER_DIR / "Raj Creation poster (A4 print).pdf"
    dst = OUT / "assets"
    shutil.copy(jpg, dst / "raj-creation-poster.jpg")
    shutil.copy(pdf, dst / "raj-creation-poster.pdf")
    im = Image.open(jpg).convert("RGB")
    im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS).save(dst / "poster-480.webp", "WEBP", quality=78, method=6)
    return {k: f"assets/{n}?v={ver(dst / n)}" for k, n in
            (("poster_jpg", "raj-creation-poster.jpg"), ("poster_pdf", "raj-creation-poster.pdf"), ("poster_img", "poster-480.webp"))}


MOOD_DIR = SRC / "images"  # mood pictures for the banners (made with an image generator; not catalogue items)


def mood_assets():
    """Banner pictures: a portrait crop of the lifestyle photo for the home banner, and the flat lay used behind
    the page headers and the rate-list call-out."""
    dst = OUT / "assets"
    im = Image.open(MOOD_DIR / "mood-lifestyle.jpg").convert("RGB")
    w = round(im.height * 4 / 5)
    left = min(max(round(im.width * 0.545) - w // 2, 0), im.width - w)  # centred on the hair and clip
    im.crop((left, 0, left + w, im.height)).save(dst / "hero-mood.webp", "WEBP", quality=82, method=6)
    Image.open(MOOD_DIR / "flatlay.jpg").convert("RGB").save(dst / "flatlay.webp", "WEBP", quality=78, method=6)
    return {"hero_photo": f"assets/hero-mood.webp?v={ver(dst / 'hero-mood.webp')}"}


def render_hero_tiles(catalogue):
    """Six square product photos for the home banner: img/hero/<item id>.webp (480 px), cut from each item's first
    photo without the standard frame's margin, so the banner shows the products edge to edge. Items in HERO_PICKS
    first; if one is gone from the catalogue, another item whose photo is close to square takes its place."""
    import numpy as np
    items = {code: it for c in catalogue["categories"] for it in c["items"] for code in it["codes"]}
    def inner(it):
        im = Image.open(OUT / it["imgs"][0]["f"].split("?")[0]).convert("RGB")
        a = np.asarray(im).astype(int)
        m = np.abs(a - np.array(CANVAS)).max(axis=2) > 40
        r, c = np.where(m.mean(axis=1) > 0.05)[0], np.where(m.mean(axis=0) > 0.05)[0]
        if len(r) < 10 or len(c) < 10:
            return None
        pad = round(0.025 * im.width)  # skip the rounded corners
        return im.crop((c[0] + pad, r[0] + pad, c[-1] - pad, r[-1] - pad))
    picks, seen = [], set()
    pool = [items[k] for k in HERO_PICKS if k in items] + [it for c in catalogue["categories"] for it in c["items"]]
    out_dir = OUT / "img" / "hero"
    out_dir.mkdir(parents=True, exist_ok=True)
    for it in pool:
        if len(picks) == 6:
            break
        if it["id"] in seen:
            continue
        seen.add(it["id"])
        im = inner(it)
        if im is None or not 0.8 <= im.width / im.height <= 1.25:
            continue
        side = min(im.width, im.height)
        x, y = (im.width - side) // 2, (im.height - side) // 2
        dst = out_dir / f"{it['id']}.webp"
        im.crop((x, y, x + side, y + side)).resize((480, 480), Image.LANCZOS).save(dst, "WEBP", quality=74, method=6)
        rel = dst.relative_to(OUT).as_posix()
        picks.append({"item": it, "src": f"{rel}?v={ver(dst)}"})
    for old in out_dir.glob("*.webp"):
        if old.stem not in {p["item"]["id"] for p in picks}:
            old.unlink()
    return picks


def prerender(catalogue, en, nav, hero=()):
    """HTML for the parts app.js would otherwise add after loading, so nothing jumps around (CLS)."""
    e = lambda v: html.escape(str(v), quote=True)
    out = {f"nav_{k.replace('-', '')}": v for k, v in nav.items()}
    out.update(promo="", catcards="", heroart="")
    if not en:
        return out
    t, cats = en["t"], en["c"]
    def tr(key, **v):
        s = t.get(key, key)
        for k, x in v.items():
            s = s.replace("{" + k + "}", str(x))
        return s
    open_mov = next(x["mov"] for x in config.BUSINESS_TYPES if x.get("open") and not x.get("carton"))
    out["promo"] = f"<b>{e(tr('promo.title'))}</b> " + e(tr("promo.text", x=f"₹{open_mov:,}", b=config.CARTON["box"]["min"], p=config.CARTON["packet"]["min"]))
    FIRST, LAZY = 'fetchpriority="high"', 'loading="lazy"'
    out["catcards"] = "".join(
        f'<a class="cat-card" data-cat="{c["id"]}" href="{{{{base}}}}{c["id"]}/"><img src="{{{{base}}}}{c["cover"]}" '
        f'srcset="{{{{base}}}}{c["coverS"]} 240w, {{{{base}}}}{c["cover"]} 480w" sizes="(min-width: 720px) 400px, 112px" alt="{e(cats[c["id"]][0])}" '
        f'{FIRST if i == 0 else LAZY} width="480" height="480">'
        f'<div><h3>{e(cats[c["id"]][0])}</h3><p>{e(cats[c["id"]][1])}</p><span class="count">{e(tr("items", n=len(c["items"])))}</span></div></a>'
        for i, c in enumerate(catalogue["categories"]))
    # home banner: six product photos (four on phones), each opens its item
    out["heroart"] = "".join(
        f'<a href="{{{{base}}}}{h["item"]["cat"]}/#{h["item"]["id"]}" tabindex="-1"><img src="{{{{base}}}}{h["src"]}" alt="" width="240" height="240" '
        f'{LAZY + " " if i > 3 else ""}decoding="async"></a>'
        for i, h in enumerate(hero))
    for c in catalogue["categories"]:
        name = cats[c["id"]][0]
        cards = []
        for i, it in enumerate(c["items"]):
            img, title = it["imgs"][0], " / ".join(it["codes"])
            load = FIRST if i == 0 else 'loading="eager"' if i < 4 else LAZY
            cards.append(
                f'<article class="card" id="{it["id"]}"><button class="card-img" type="button" data-open="{it["id"]}" aria-label="{e(title)}">'
                f'<img src="{{{{base}}}}{img["t"]}" srcset="{{{{base}}}}{img["m"]} 360w, {{{{base}}}}{img["t"]} 480w" sizes="(min-width: 980px) 260px, (min-width: 640px) 31vw, 48vw" '
                f'alt="{e(title)} – {e(name)}" width="480" height="{round(480 * img["h"] / img["w"])}" {load} decoding="async">'
                + (f'<span class="more">{e(tr("photos", n=len(it["imgs"])))}</span>' if len(it["imgs"]) > 1 else "")
                + f'</button><div class="card-body"><div class="card-code">{e(title)}</div>'
                + (f'<div class="card-note">{e(it["note"])}</div>' if it["note"] else "") + "</div></article>")
        out["grid_" + c["id"]] = "".join(cards)
    return out


def build_rates():
    """Fallback copy of the rate sheet (the live site reads the Google Sheet when configured)."""
    ws = openpyxl.load_workbook(RATES_XLSX, data_only=True)["Rates"]
    head = [str(c.value).strip() for c in ws[1]]
    rows = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        d = dict(zip(head, r))
        d.pop("Note", None)
        rows.append({k: ("" if v is None else v) for k, v in d.items()})
    return rows


def render_pages(catalogue, fill):
    shared = (SRC / "partials" / "head.html").read_text(encoding="utf8")
    header = (SRC / "partials" / "header.html").read_text(encoding="utf8")
    footer = (SRC / "partials" / "footer.html").read_text(encoding="utf8")
    cfg = {
        "whatsapp": config.BOT_WHATSAPP,
        "phoneDisplay": config.PHONE_DISPLAY,
        "types": config.BUSINESS_TYPES,
        "carton": config.CARTON,
        "gst": config.GST_PCT,
        "itemMin": config.ITEM_MIN,
    }

    def page(template, out_path, **vars):
        html = (SRC / template).read_text(encoding="utf8")
        depth = len(out_path.relative_to(OUT).parts) - 1
        base = "../" * depth if depth else "./"
        vars = {"head": shared, "header": header, "footer": footer, **fill,
                "item_n": config.ITEM_MIN["packets"], "item_below": f"₹{config.ITEM_MIN['below']:,}", **vars}
        for _ in range(2):  # partials may contain placeholders too
            for k, v in vars.items():
                html = html.replace("{{" + k + "}}", str(v))
        html = html.replace("{{base}}", base).replace("{{config}}", json.dumps(cfg, ensure_ascii=False))
        html = html.replace("{{site}}", config.SITE_URL).replace("{{phone}}", config.PHONE_DISPLAY)
        left = re.findall(r"\{\{?[a-z_]+\}?\}", html.split("<style>")[0] + html.split("</style>")[-1])
        if left:
            raise SystemExit(f"{out_path}: placeholders not filled in: {sorted(set(left))}")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(html, encoding="utf8")

    page("index.html", OUT / "index.html",
         title="Raj Creation – Wholesale Hair Accessories",
         description="Manufacturer & wholesaler of claw clips, scrunchies, rubber bands, bun donuts and hair tie bows. Browse the catalogue and search any item code.",
         ogimage=catalogue["categories"][1]["items"][2]["imgs"][0]["f"], page="home", cat="", robots="index,follow")
    for c in catalogue["categories"]:
        page("category.html", OUT / c["id"] / "index.html",
             title=f"{c['name']} – Raj Creation Catalogue",
             description=f"{c['tagline']}. Wholesale catalogue with item codes – Raj Creation.",
             ogimage=c["items"][0]["imgs"][0]["f"], page="category", cat=c["id"], catname=c["name"], tagline=c["tagline"],
             grid=fill.get("grid_" + c["id"], ""),
             robots="index,follow")
    page("orders.html", OUT / "orders" / "index.html", portal_api=config.PORTAL_API, price_token=config.PRICE_TOKEN,
         types=json.dumps(config.BUSINESS_TYPES), gst=config.GST_PCT)
    page("desk.html", OUT / "desk" / "index.html", desk_api=config.DESK_API, price_token=config.PRICE_TOKEN)
    page("rates.html", OUT / "p" / config.PRICE_TOKEN / "index.html", manifest=fill["manifest_rates"],
         title="Rate List – Raj Creation", description="Raj Creation wholesale rate list.",
         ogimage=catalogue["categories"][0]["items"][0]["imgs"][0]["f"], page="rates", cat="", robots="noindex,nofollow")


def main():
    force = "--images" in sys.argv
    OUT.mkdir(exist_ok=True)
    print("images…")
    sizes = render_images(force)
    render_logo()
    render_logo_mark()
    catalogue = build_catalogue(sizes)
    found, unmatched = render_photos()
    add_photos(catalogue, found)
    clean_images(catalogue)
    if unmatched:
        print(f"  photos not matching any item code on the rate sheet (skipped): {', '.join(unmatched)}")
    version_images(catalogue)
    nav = render_nav_icons(catalogue)
    (OUT / "data").mkdir(exist_ok=True)
    (OUT / "data" / "catalogue.json").write_text(json.dumps(catalogue, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    (OUT / "data" / "photos.json").write_text(json.dumps(render_pdf_photos(catalogue), separators=(",", ":")), encoding="utf8")

    price_dir = OUT / "p" / config.PRICE_TOKEN
    price_dir.mkdir(parents=True, exist_ok=True)
    (price_dir / "rates.json").write_text(json.dumps(build_rates(), ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    (price_dir / "source.json").write_text(json.dumps({"csv": config.RATES_CSV_URL}), encoding="utf8")
    for old in (OUT / "p").iterdir():  # remove price pages for old tokens
        if old.is_dir() and old.name != config.PRICE_TOKEN:
            shutil.rmtree(old)

    (OUT / "assets" / "style.css").unlink(missing_ok=True)  # now inside each page
    minify(SRC / "assets" / "style.css", HERE / "_style.min.css")
    css = (HERE / "_style.min.css").read_text(encoding="utf8").strip()
    (HERE / "_style.min.css").unlink()
    for name in ("app.js", "i18n.js", "orders.js", "desk.js"):
        minify(SRC / "assets" / name, OUT / "assets" / name)
    shutil.copytree(SRC / "assets" / "fonts", OUT / "assets" / "fonts", dirs_exist_ok=True)
    hero = render_hero_tiles(catalogue)
    n_items = sum(len(c["items"]) for c in catalogue["categories"])
    min_order = min(x["mov"] for x in config.BUSINESS_TYPES if x.get("mov"))  # the smallest order anyone can place
    home_vars = {**poster_assets(), **mood_assets(), "designs": n_items // 10 * 10, "mov": f"₹{min_order:,}",
                 "share_text": urllib.parse.quote(f"Raj Creation – wholesale hair accessories. Catalogue and rates: {config.SITE_URL}")}
    fill = prerender(catalogue, i18n_en(), nav, hero)
    fill["css"] = css
    fill.update(home_vars)
    fill.update(render_app_icons())
    for key, path in (("v_app", "assets/app.js"), ("v_i18n", "assets/i18n.js"), ("v_logo", "assets/logo-mark.webp"),
                      ("v_inter", "assets/fonts/inter-latin.woff2"), ("v_rupee", "assets/fonts/inter-rupee.woff2"),
                      ("v_playfair", "assets/fonts/playfair-latin.woff2"), ("v_orders", "assets/orders.js"),
                      ("v_desk", "assets/desk.js")):
        fill[key] = ver(OUT / path)
    n_core, n_photos = write_service_worker(catalogue, fill, nav, ["/" + h["src"] for h in hero] + ["/" + home_vars["poster_img"], "/" + home_vars["hero_photo"], "/assets/flatlay.webp"])
    for name in (".htaccess", "robots.txt", "404.html"):
        if (SRC / name).exists():
            shutil.copy(SRC / name, OUT / name)
    # Android app (Google Play, package info.rajcreation.twa): proves the app and the website belong together,
    # so the app opens full screen. Holds only public certificate fingerprints, never the signing key.
    if (SRC / ".well-known").is_dir():
        shutil.copytree(SRC / ".well-known", OUT / ".well-known", dirs_exist_ok=True)
    (OUT / "chat").mkdir(exist_ok=True)  # /chat/?n=<number> forwards to WhatsApp (button in Mahek's alert template)
    shutil.copy(SRC / "chat" / "index.html", OUT / "chat" / "index.html")
    render_pages(catalogue, fill)

    n_items = sum(len(c["items"]) for c in catalogue["categories"])
    size_mb = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file()) / 1e6
    print(f"done: {n_items} catalogue items, site size {size_mb:.1f} MB -> {OUT}")
    print(f"price page: {config.SITE_URL}/p/{config.PRICE_TOKEN}/")
    print(f"offline app: {n_core} core files, {n_photos} photos for the installed app")


if __name__ == "__main__":
    main()
