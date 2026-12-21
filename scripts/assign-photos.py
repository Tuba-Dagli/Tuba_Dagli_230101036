"""Fotoğraf kataloğunu (server-api/data/photos.json) ürün ve sahne verisine işler.

- Her ürüne türüne uygun bir fotoğraf seçilir; aynı modelin renk seçenekleri farklı fotoğraflar alır.
- Ürünün rengi seçilen fotoğraftaki renge göre güncellenir (ad, slug ve renk kodu tutarlı kalsın diye).
- Diğer veri dosyalarındaki /media/scenes/<anahtar>.svg yer tutucuları fotoğraf adresleriyle değiştirilir.

Fotoğraflar Unsplash Lisansı ile ücretsiz kullanılabilen görsellerdir; hedef sitenin görselleri kullanılmaz.
Aynı girdiyle her çalıştırmada aynı sonuç üretilir. Çalıştırma: python scripts/assign-photos.py
"""
import json
import re
from collections import defaultdict
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "server-api" / "data"
CDN = "https://images.unsplash.com/"
TR = str.maketrans({"ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "İ": "i", "Ç": "c", "Ğ": "g", "Ö": "o", "Ş": "s", "Ü": "u"})

COLOR_HEX = {
    "Siyah": "#1d1d1d", "Beyaz": "#f4f4f0", "Lacivert": "#1f2a44", "Kırmızı": "#b3262d", "Bej": "#d8c7a7",
    "Gri": "#8a8d91", "Mor": "#6b4c8a", "Pembe": "#e6a3b4", "Yeşil": "#3f5b3a", "Kahverengi": "#6b4a32",
    "Mavi": "#3a6ea5", "Turuncu": "#d9752b", "Sarı": "#e3c44a", "Siyah/Beyaz": "#3c3c3c",
}

# Ürün türü -> kullanılacak fotoğraf havuzları (ilk havuz öncelikli)
POOLS = {
    "ayakkabi-bileksiz": ["low"],
    "ayakkabi-bilekli": ["high"],
    "ayakkabi-slip-on": ["slip", "low"],
    "terlik-sandalet": ["sandal"],
    "tisort": ["tisort"],
    "sweatshirt": ["sweatshirt"],
    "pantolon": ["pantolon"],
    "ceket": ["ceket"],
    "sort": ["sort"],
    "canta": ["canta"],
    "bere": ["bere"],
    "sapka": ["sapka"],
    "corap": ["corap"],
    "kemer": ["kemer"],
}
SHOES = {"ayakkabi-bileksiz", "ayakkabi-bilekli", "ayakkabi-slip-on"}


def slugify(text: str) -> str:
    text = text.translate(TR).lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def photo_url(photo_id: str, w: int, h: int | None = None, focus: tuple[float, float, float] | None = None) -> str:
    params = f"auto=format&fit=crop&w={w}&q=75"
    if h:
        params += f"&h={h}"
    if focus:
        x, y, z = focus
        params += f"&crop=focalpoint&fp-x={x}&fp-y={y}&fp-z={z}"
    return f"{CDN}{photo_id}?{params}"


def product_images(main: str, extra: str | None) -> list[str]:
    """Galeri: ana fotoğraf, varsa aynı renkte ikinci bir fotoğraf ve iki yakın çekim kırpması."""
    images = [photo_url(main, 900, 1000)]
    images.append(photo_url(extra, 900, 1000) if extra else photo_url(main, 900, 1000, (0.5, 0.55, 1.6)))
    images.append(photo_url(main, 900, 1000, (0.35, 0.6, 2.2)))
    images.append(photo_url(main, 900, 1000, (0.65, 0.45, 2.2)))
    return images


def assign_products() -> None:
    catalog = json.loads((DATA / "photos.json").read_text(encoding="utf-8"))
    products = json.loads((DATA / "products.json").read_text(encoding="utf-8"))
    pools: dict[str, list[dict]] = defaultdict(list)
    for photo in catalog["products"]:
        pools[photo["type"]].append(photo)

    usage: dict[str, int] = defaultdict(int)
    group_colors: dict[str, set[str]] = defaultdict(set)

    for product in products:
        names = list(POOLS[product["type"]])
        if product["type"] in SHOES and product.get("ageGroup") in ("cocuk", "bebek"):
            names = ["kid"] + names
        candidates = [(rank, photo) for rank, name in enumerate(names) for photo in pools[name]]
        checker = product["palette"]["pattern"] == "checker"
        used_in_group = group_colors[product["colorGroup"]]

        def score(item: tuple[int, dict]) -> tuple:
            rank, photo = item
            color = "Siyah/Beyaz" if photo["color"] == "Dama" else photo["color"]
            return (
                color in used_in_group,                      # aynı modelin başka rengiyle çakışmasın
                usage[photo["id"]],                          # fotoğrafları dengeli dağıt
                (photo["color"] == "Dama") != checker,       # damalı ürünlere damalı fotoğraf
                color != product["color"]["name"],           # mümkünse ürünün kendi rengi
                rank,
                photo["id"],
            )

        rank, chosen = min(candidates, key=score)
        usage[chosen["id"]] += 1
        color = "Siyah/Beyaz" if chosen["color"] == "Dama" else chosen["color"]
        used_in_group.add(color)

        extra = next(
            (p["id"] for _, p in candidates if p["id"] != chosen["id"] and p["color"] == chosen["color"] and usage[p["id"]] == 0),
            None,
        )
        product["color"] = {"name": color, "hex": COLOR_HEX[color]}
        product["palette"]["primary"] = COLOR_HEX[color]
        product["slug"] = f"{slugify(product['name'])}-{slugify(color)}-{product['id']}"
        product["images"] = product_images(chosen["id"], extra)
        product["photoId"] = chosen["id"]

    (DATA / "products.json").write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    used = [count for count in usage.values() if count > 0]
    reused = sum(1 for count in used if count > 1)
    print(f"{len(products)} ürüne {len(used)} farklı fotoğraf atandı ({reused} fotoğraf birden çok üründe).")


SCENE_RE = re.compile(r"/media/scenes/([a-z0-9-]+)\.svg")


def scene_url(key: str, scenes: dict[str, str]) -> str:
    value = scenes.get(key)
    if not value:
        raise SystemExit(f"photos.json içinde '{key}' sahnesi yok")
    photo_id, _, mode = value.partition("#")
    if mode == "zoom":
        return photo_url(photo_id, 1200, 1500, (0.5, 0.45, 1.8))
    return photo_url(photo_id, 1600)


def assign_scenes() -> None:
    scenes = json.loads((DATA / "photos.json").read_text(encoding="utf-8"))["scenes"]
    for name in ("banners", "brands", "campaigns", "categories", "sports", "gift-guide"):
        path = DATA / f"{name}.json"
        text = path.read_text(encoding="utf-8")
        new_text, count = SCENE_RE.subn(lambda m: scene_url(m.group(1), scenes), text)
        path.write_text(new_text, encoding="utf-8")
        print(f"{name}.json: {count} görsel")


if __name__ == "__main__":
    assign_products()
    assign_scenes()
