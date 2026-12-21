"""Örnek katalog verisi üreticisi (server-api/data/*.json).

Tüm ürün adları, açıklamalar ve fiyatlar bu betik tarafından üretilen ÖRNEK verilerdir;
hedef siteden kopyalanmış içerik yoktur. Aynı tohum (seed) ile her çalıştırmada aynı veri üretilir.
Çalıştırma: python scripts/generate-data.py && python scripts/assign-photos.py
(İkinci betik yer tutucu görsel adreslerini Unsplash fotoğraflarıyla değiştirir.)
"""
import json
import random
import re
from datetime import datetime, timedelta
from pathlib import Path

random.seed(20261218)
OUT = Path(__file__).resolve().parent.parent / "server-api" / "data"
OUT.mkdir(parents=True, exist_ok=True)
TODAY = datetime(2026, 12, 18)

TR = str.maketrans({"ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "İ": "i", "Ç": "c", "Ğ": "g", "Ö": "o", "Ş": "s", "Ü": "u"})


def slugify(text: str) -> str:
    text = text.translate(TR).lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def dump(name: str, data) -> None:
    (OUT / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def video(clip_id: int, quality: int = 720) -> str:
    """Mixkit Ücretsiz Lisansı (Stock Video Free License) ile kullanılabilen kısa video adresi."""
    return f"https://assets.mixkit.co/videos/{clip_id}/{clip_id}-{quality}.mp4"


# ---------------------------------------------------------------- kategoriler
CATEGORIES = []
order = 0
for gender, label in (("kadin", "Kadın"), ("erkek", "Erkek"), ("cocuk", "Çocuk")):
    order += 1
    CATEGORIES.append({
        "slug": gender, "name": label, "parentSlug": None, "gender": gender,
        "description": f"{label} için ayakkabı, giyim ve aksesuar seçkisi.",
        "image": f"/media/scenes/cat-{gender}.svg", "order": order,
    })
    for kind, kind_label in (("ayakkabi", "Ayakkabı"), ("giyim", "Giyim"), ("aksesuar", "Aksesuar")):
        order += 1
        CATEGORIES.append({
            "slug": f"{gender}-{kind}", "name": f"{label} {kind_label}", "parentSlug": gender, "gender": gender,
            "description": f"{label} {kind_label.lower()} ürünleri: günlük kullanım ve sokak stili için örnek seçki.",
            "image": f"/media/scenes/cat-{gender}-{kind}.svg", "order": order,
        })
dump("categories", CATEGORIES)

# ---------------------------------------------------------------- seriler (markalar)
BRANDS = [
    ("classics", "Classics", "Her gün giyilecek temel modeller", "#262424"),
    ("premium", "Premium", "Seçkin malzemeler, rafine dikiş", "#6b4a32"),
    ("skate-pro", "Skate Pro", "Rampada ve sokakta dayanıklılık", "#b3262d"),
    ("her-hava", "Her Hava", "Yağmura ve soğuğa hazır", "#3f5b3a"),
    ("kareli", "Kareli Seri", "Damalı desenin modern yorumu", "#111111"),
    ("arsiv", "Arşiv", "Eski kataloglardan esinlenen tasarımlar", "#d9752b"),
    ("kids-club", "Kids Club", "Küçük ayaklar için büyük konfor", "#3a6ea5"),
    ("studio", "Studio", "Sanatçılarla birlikte tasarlanan sınırlı seri", "#6b4c8a"),
]
dump("brands", [
    {
        "slug": slug, "name": name, "tagline": tagline,
        "description": f"{name} serisi, {tagline.lower()} arayanlar için hazırlanmış örnek bir ürün grubudur. "
                       "Seri sayfasında bu gruba ait tüm ayakkabı, giyim ve aksesuarları filtreleyerek inceleyebilirsin.",
        "heroImage": f"/media/scenes/brand-{slug}.svg", "accent": accent,
    }
    for slug, name, tagline, accent in BRANDS
])

# ---------------------------------------------------------------- renkler
COLORS = {
    "Siyah": "#1d1d1d", "Beyaz": "#f4f4f0", "Lacivert": "#1f2a44", "Kırmızı": "#b3262d", "Yeşil": "#3f5b3a",
    "Bej": "#d8c7a7", "Gri": "#8a8d91", "Mavi": "#3a6ea5", "Pembe": "#e6a3b4", "Mor": "#6b4c8a",
    "Kahverengi": "#6b4a32", "Turuncu": "#d9752b", "Sarı": "#e3c44a",
}
LIGHT = {"Beyaz", "Bej", "Sarı", "Pembe"}

TYPES = {
    "ayakkabi-bileksiz": "Bileksiz Ayakkabı", "ayakkabi-bilekli": "Bilekli Ayakkabı", "ayakkabi-slip-on": "Slip-On Ayakkabı",
    "terlik-sandalet": "Sandalet ve Terlik", "tisort": "Tişört", "sweatshirt": "Sweatshirt ve Kapüşonlu",
    "pantolon": "Pantolon", "sort": "Şort", "ceket": "Ceket ve Mont", "canta": "Çanta", "sapka": "Şapka",
    "bere": "Bere", "corap": "Çorap", "kemer": "Kemer",
}

# (ad, tip, biçim, seri, cinsiyet, yaş grubu, malzeme, fiyat aralığı, renkler, etiketler, desen)
MODELS = [
    ("Ledge Low", "ayakkabi-bileksiz", "low", "classics", "unisex", None, "Kanvas", (2999, 3999), ["Siyah", "Beyaz", "Lacivert", "Kırmızı"], ["kaykay"], "plain"),
    ("Ramp Hi", "ayakkabi-bilekli", "high", "classics", "unisex", None, "Kanvas ve süet", (3499, 4499), ["Siyah", "Beyaz", "Bej"], ["kaykay", "bmx"], "plain"),
    ("Drift Slip-On", "ayakkabi-slip-on", "slip", "classics", "unisex", None, "Kanvas", (2799, 3499), ["Siyah", "Beyaz", "Gri"], ["sorf"], "plain"),
    ("Kareli Drift Slip-On", "ayakkabi-slip-on", "slip", "kareli", "unisex", None, "Kanvas", (2999, 3699), ["Siyah", "Kırmızı", "Mor"], ["kareli", "vegan"], "checker"),
    ("Pier Platform", "ayakkabi-bileksiz", "low", "studio", "kadin", None, "Kanvas", (3799, 4699), ["Beyaz", "Pembe", "Siyah"], ["vegan"], "plain"),
    ("Bowl Pro Low", "ayakkabi-bileksiz", "low", "skate-pro", "erkek", None, "Süet", (4499, 5499), ["Siyah", "Yeşil", "Kahverengi"], ["kaykay"], "plain"),
    ("Grind Pro Hi", "ayakkabi-bilekli", "high", "skate-pro", "erkek", None, "Süet ve kanvas", (4999, 5999), ["Siyah", "Lacivert"], ["kaykay", "bmx"], "plain"),
    ("Trail Hi Su Geçirmez", "ayakkabi-bilekli", "high", "her-hava", "unisex", None, "Su itici süet", (5499, 6499), ["Kahverengi", "Siyah", "Yeşil"], ["kis", "kar"], "plain"),
    ("Harbor Mule", "terlik-sandalet", "mule", "premium", "kadin", None, "Süet", (3299, 4199), ["Bej", "Siyah"], ["sorf"], "plain"),
    ("Tide Sandalet", "terlik-sandalet", "sandal", "arsiv", "unisex", None, "Sentetik", (1599, 2299), ["Siyah", "Mavi", "Turuncu"], ["sorf", "vegan"], "plain"),
    ("Premium Ledge Süet", "ayakkabi-bileksiz", "low", "premium", "kadin", None, "Süet", (4999, 5999), ["Bej", "Gri", "Mor"], [], "plain"),
    ("Arşiv Ramp Hi", "ayakkabi-bilekli", "high", "arsiv", "erkek", None, "Kanvas", (3999, 4799), ["Turuncu", "Mavi"], ["bmx"], "stripe"),
    ("Bebek Drift Slip-On (1-4 Yaş)", "ayakkabi-slip-on", "slip", "kids-club", "cocuk", "bebek", "Kanvas", (1599, 1999), ["Pembe", "Mavi", "Siyah"], [], "plain"),
    ("Çocuk Ledge Low (4-8 Yaş)", "ayakkabi-bileksiz", "low", "kids-club", "cocuk", "cocuk", "Kanvas", (1999, 2599), ["Siyah", "Kırmızı", "Mor"], ["kaykay"], "plain"),
    ("Çocuk Kareli Slip-On (4-8 Yaş)", "ayakkabi-slip-on", "slip", "kareli", "cocuk", "cocuk", "Kanvas", (1999, 2499), ["Siyah", "Pembe"], ["kareli"], "checker"),
    ("Genç Ramp Hi (8-14 Yaş)", "ayakkabi-bilekli", "high", "kids-club", "cocuk", "genc", "Kanvas", (2499, 3299), ["Siyah", "Beyaz", "Lacivert"], ["kis"], "plain"),
    ("Genç Bowl Low (8-14 Yaş)", "ayakkabi-bileksiz", "low", "skate-pro", "cocuk", "genc", "Süet", (2799, 3299), ["Gri", "Yeşil"], ["kaykay"], "plain"),
    ("Box Logo Tişört", "tisort", "tee", "classics", "unisex", None, "%100 pamuk", (899, 1199), ["Siyah", "Beyaz", "Kırmızı"], [], "plain"),
    ("Gradient Dalga Tişört", "tisort", "tee", "arsiv", "erkek", None, "%100 pamuk", (1099, 1399), ["Mavi", "Turuncu"], ["sorf"], "stripe"),
    ("Kareli Cep Tişört", "tisort", "tee", "kareli", "kadin", None, "%100 pamuk", (999, 1299), ["Beyaz", "Pembe", "Siyah"], ["kareli"], "checker"),
    ("Oversize Arka Baskılı Tişört", "tisort", "tee", "studio", "unisex", None, "Organik pamuk", (1299, 1799), ["Bej", "Siyah"], ["vegan"], "plain"),
    ("Fleece Kapüşonlu Sweatshirt", "sweatshirt", "hoodie", "classics", "unisex", None, "Pamuk ve polyester", (2299, 2999), ["Gri", "Siyah", "Yeşil"], ["kis"], "plain"),
    ("Kareli Fermuarlı Sweatshirt", "sweatshirt", "hoodie", "kareli", "kadin", None, "Pamuk karışımı", (2799, 3499), ["Siyah", "Mor"], ["kareli", "kis"], "checker"),
    ("Bisiklet Yaka Sweatshirt", "sweatshirt", "hoodie", "premium", "erkek", None, "Ağır pamuk", (2599, 3299), ["Lacivert", "Bej"], ["kis"], "plain"),
    ("Chino Pantolon", "pantolon", "pants", "classics", "erkek", None, "Pamuklu twill", (1999, 2799), ["Bej", "Siyah", "Yeşil"], ["bmx"], "plain"),
    ("Kargo Pantolon", "pantolon", "pants", "her-hava", "unisex", None, "Ripstop naylon", (2499, 3299), ["Siyah", "Kahverengi"], ["kar", "kis"], "plain"),
    ("Geniş Paça Denim", "pantolon", "pants", "studio", "kadin", None, "Denim", (2799, 3499), ["Mavi", "Siyah"], [], "plain"),
    ("Sörf Şortu", "sort", "shorts", "arsiv", "erkek", None, "Hızlı kuruyan polyester", (1299, 1699), ["Mavi", "Turuncu", "Siyah"], ["sorf"], "stripe"),
    ("Kanvas Şort", "sort", "shorts", "classics", "kadin", None, "Kanvas", (1199, 1599), ["Bej", "Siyah"], [], "plain"),
    ("Koç Ceket", "ceket", "jacket", "skate-pro", "erkek", None, "Naylon", (2999, 3799), ["Siyah", "Lacivert"], ["kaykay"], "plain"),
    ("Şişme Mont", "ceket", "jacket", "her-hava", "unisex", None, "Geri dönüştürülmüş polyester", (4999, 7499), ["Siyah", "Yeşil", "Turuncu"], ["kis", "kar", "vegan"], "plain"),
    ("Denim Ceket", "ceket", "jacket", "premium", "kadin", None, "Denim", (3499, 4299), ["Mavi"], [], "plain"),
    ("Çocuk Logo Tişört", "tisort", "tee", "kids-club", "cocuk", "cocuk", "%100 pamuk", (599, 899), ["Kırmızı", "Mavi", "Sarı"], [], "plain"),
    ("Çocuk Kapüşonlu Sweatshirt", "sweatshirt", "hoodie", "kids-club", "cocuk", "genc", "Pamuk ve polyester", (1499, 1999), ["Gri", "Pembe"], ["kis"], "plain"),
    ("Çocuk Jogger Pantolon", "pantolon", "pants", "kids-club", "cocuk", "cocuk", "Pamuk", (1199, 1599), ["Siyah", "Lacivert"], [], "plain"),
    ("Kareli Sırt Çantası", "canta", "backpack", "kareli", "unisex", None, "Polyester", (1999, 2799), ["Siyah", "Pembe", "Yeşil"], ["kareli"], "checker"),
    ("Gezgin Sırt Çantası", "canta", "backpack", "her-hava", "unisex", None, "Su itici naylon", (2799, 3499), ["Siyah", "Gri"], ["kis"], "plain"),
    ("Bel Çantası", "canta", "bag", "classics", "unisex", None, "Polyester", (899, 1299), ["Siyah", "Bej", "Mor"], [], "plain"),
    ("Tote Çanta", "canta", "bag", "studio", "kadin", None, "Kanvas", (1199, 1599), ["Beyaz", "Siyah"], ["vegan"], "plain"),
    ("Snapback Şapka", "sapka", "cap", "classics", "unisex", None, "Pamuk", (699, 999), ["Siyah", "Lacivert", "Kırmızı"], ["kaykay"], "plain"),
    ("Kova Şapka", "sapka", "cap", "arsiv", "unisex", None, "Pamuklu twill", (799, 1099), ["Bej", "Yeşil"], ["sorf"], "plain"),
    ("Kıvrık Bere", "bere", "beanie", "classics", "unisex", None, "Akrilik", (599, 899), ["Siyah", "Gri", "Turuncu", "Kırmızı"], ["kis", "kar"], "plain"),
    ("Ponponlu Bere", "bere", "beanie", "her-hava", "kadin", None, "Yün karışımı", (799, 999), ["Bej", "Pembe"], ["kis", "kar"], "plain"),
    ("Crew Çorap (3'lü)", "corap", "socks", "classics", "unisex", None, "Pamuk karışımı", (399, 499), ["Beyaz", "Siyah"], [], "stripe"),
    ("Kareli Çorap (2'li)", "corap", "socks", "kareli", "unisex", None, "Pamuk karışımı", (299, 449), ["Siyah", "Kırmızı"], ["kareli"], "checker"),
    ("Dokuma Kemer", "kemer", "belt", "classics", "unisex", None, "Dokuma polyester", (499, 699), ["Siyah", "Kırmızı"], [], "stripe"),
    ("Deri Kemer", "kemer", "belt", "premium", "erkek", None, "Deri", (899, 1299), ["Kahverengi", "Siyah"], [], "plain"),
    ("Çocuk Sırt Çantası", "canta", "backpack", "kids-club", "cocuk", "cocuk", "Polyester", (1299, 1699), ["Pembe", "Mavi"], [], "plain"),
    ("Çocuk Bere", "bere", "beanie", "kids-club", "cocuk", "cocuk", "Akrilik", (449, 599), ["Kırmızı", "Lacivert"], ["kis"], "plain"),
    ("Çocuk Çorap (3'lü)", "corap", "socks", "kids-club", "cocuk", "cocuk", "Pamuk", (249, 349), ["Beyaz", "Pembe"], [], "stripe"),
]

SHOE_SIZES = {
    "kadin": ["35", "36", "36.5", "37", "38", "38.5", "39", "40", "41"],
    "erkek": ["39", "40", "40.5", "41", "42", "42.5", "43", "44", "45", "46"],
    "unisex": ["36", "37", "38", "38.5", "39", "40", "40.5", "41", "42", "42.5", "43", "44", "45"],
    "bebek": ["18", "19", "20", "21", "22", "23", "24", "25", "26"],
    "cocuk": ["27", "28", "29", "30", "31", "32", "33", "34"],
    "genc": ["34", "35", "36", "36.5", "37", "38", "38.5", "39"],
}
APPAREL_SIZES = {"adult": ["XS", "S", "M", "L", "XL", "XXL"], "cocuk": ["4-5 Yaş", "6-7 Yaş", "8-9 Yaş"], "genc": ["8-9 Yaş", "10-11 Yaş", "12-13 Yaş", "14-15 Yaş"]}

DESCRIPTIONS = {
    "low": "{name}, gün boyu rahat kullanım için tasarlanmış alçak bilekli bir modeldir. {material} üst yüzeyi, dolgulu bilek kısmı ve tırtıklı kauçuk tabanı hem sokakta hem rampada sağlam bir tutuş sağlar.",
    "high": "{name}, bileği saran yüksek yapısıyla ekstra destek sunar. {material} üst yüzey, güçlendirilmiş burun ve esnek kauçuk taban uzun günlerde konforu korur.",
    "slip": "{name}, bağcıksız yapısıyla saniyeler içinde giyilir. Yanlardaki elastik paneller ayağı sarar, {material} üst yüzey ve yastıklı iç taban gün boyu rahatlık sağlar.",
    "mule": "{name}, arkası açık tasarımıyla kolayca giyilip çıkarılır. Yumuşak {material} üst yüzey ve kaymaz taban şehir içi kullanım için idealdir.",
    "sandal": "{name}, sıcak günler için hafif ve hızlı kuruyan bir modeldir. Ayarlanabilir bantları ve şekillendirilmiş tabanı plajda ve şehirde rahat eder.",
    "tee": "{name}, {material} kumaşıyla yumuşak bir dokuya sahiptir. Rahat kesimi ve dayanıklı baskısıyla her kombine uyum sağlar.",
    "hoodie": "{name}, serin günler için sıcak tutan bir üst giyimdir. {material} iç yüzeyi yumuşaktır; ribanalı manşetler ve etek ucu formunu korur.",
    "pants": "{name}, {material} kumaşıyla günlük kullanıma dayanıklıdır. Rahat kesimi hareket özgürlüğü sağlar, çok cepli yapısı işini kolaylaştırır.",
    "shorts": "{name}, {material} kumaşıyla hafif ve rahattır. Elastik beli ve cepleriyle yaz aylarının vazgeçilmezidir.",
    "jacket": "{name}, {material} dış yüzeyiyle rüzgara ve hafif yağmura karşı korur. Fermuarlı cepleri ve ayarlanabilir manşetleri vardır.",
    "backpack": "{name}, dizüstü bilgisayar bölmesi ve çok sayıda cebiyle okul, iş ve seyahat için uygundur. Dolgulu askılar yükü dengeli taşır.",
    "bag": "{name}, günlük eşyaların için pratik bir çözümdür. {material} gövdesi dayanıklıdır, ayarlanabilir askısıyla farklı şekillerde taşınabilir.",
    "cap": "{name}, ayarlanabilir arka kapamasıyla her baş ölçüsüne uyar. Önde işlemeli örnek logo detayı bulunur.",
    "beanie": "{name}, soğuk havalarda sıcak tutan yumuşak örgü bir beredir. Kıvrılabilir kenarı sayesinde farklı şekillerde kullanılabilir.",
    "socks": "{name}, ribanalı yapısıyla ayağı sarar ve gün boyu kaymaz. Takviyeli topuk ve burun bölgesi uzun ömür sağlar.",
    "belt": "{name}, metal tokası ve {material} gövdesiyle günlük kombinlerini tamamlar.",
}

def sentence_case(text):
    """Noktadan sonra küçük harfle başlayan cümlelerin ilk harfini büyütür (Türkçe i → İ)."""
    def up(match):
        ch = match.group(2)
        return match.group(1) + ("İ" if ch == "i" else ch.upper())
    return re.sub(r"(\. )([a-zçğıöşü])", up, text)


FEATURES = {
    "low": ["Tırtıklı kauçuk dış taban", "Dolgulu bilek yakası", "Güçlendirilmiş dikişler", "Çıkarılabilir iç taban"],
    "high": ["Yüksek bilek desteği", "Güçlendirilmiş burun", "Tırtıklı kauçuk taban", "Dolgulu iç astar"],
    "slip": ["Elastik yan paneller", "Yastıklı iç taban", "Kauçuk dış taban", "Kolay giyilir yapı"],
    "mule": ["Arkası açık tasarım", "Yumuşak iç astar", "Kaymaz taban"],
    "sandal": ["Hızlı kurur", "Ayarlanabilir bantlar", "Şekillendirilmiş taban"],
    "tee": ["Bisiklet yaka", "Rahat kesim", "Ön baskı detayı"],
    "hoodie": ["Ayarlanabilir kapüşon", "Kanguru cep", "Ribanalı manşetler"],
    "pants": ["Beş cepli yapı", "Fermuarlı kapama", "Rahat kesim"],
    "shorts": ["Elastik bel", "Yan cepler", "Hafif kumaş"],
    "jacket": ["Su itici yüzey", "Fermuarlı cepler", "Ayarlanabilir manşet"],
    "backpack": ["Dizüstü bilgisayar bölmesi", "Dolgulu askılar", "Yan şişe cepleri", "Kapasite: 22 litre"],
    "bag": ["Ayarlanabilir askı", "Fermuarlı ana bölme", "İç cep"],
    "cap": ["Ayarlanabilir arka kapama", "Ön işleme detayı", "Tek beden"],
    "beanie": ["Kıvrılabilir kenar", "Yumuşak örgü", "Tek beden"],
    "socks": ["Takviyeli topuk ve burun", "Ribanalı bilek", "Paket içeriği birden fazla çift"],
    "belt": ["Metal toka", "Ayarlanabilir uzunluk"],
}


def nice_price(low: int, high: int) -> int:
    value = random.randint(low // 100, high // 100) * 100 - 1
    return max(low, min(high, value))


def secondary_for(color: str) -> str:
    return "#1d1d1d" if color in LIGHT else "#f4f4f0"


PRODUCTS = []
counter = 0
for (name, ptype, shape, brand, gender, age, material, price_range, colors, tags, pattern) in MODELS:
    group = slugify(name)
    for color_name in colors:
        counter += 1
        pid = f"p{counter:03d}"
        hex_color = COLORS[color_name]
        is_shoe = ptype.startswith("ayakkabi") or ptype == "terlik-sandalet"
        if is_shoe:
            size_labels = SHOE_SIZES[age] if age else SHOE_SIZES[gender]
        elif ptype in ("tisort", "sweatshirt", "pantolon", "sort", "ceket"):
            size_labels = APPAREL_SIZES[age] if age in ("cocuk", "genc") else (APPAREL_SIZES["cocuk"] if age == "bebek" else APPAREL_SIZES["adult"])
        elif ptype == "corap":
            size_labels = ["31-34", "35-38"] if gender == "cocuk" else ["35-38", "39-42", "43-46"]
        elif ptype == "kemer":
            size_labels = ["S", "M", "L"]
        else:
            size_labels = ["STD"]
        sizes = []
        for label in size_labels:
            roll = random.random()
            stock = 0 if roll < 0.14 else (random.randint(1, 3) if roll < 0.32 else random.randint(4, 15))
            sizes.append({"label": label, "stock": stock})
        total_stock = sum(s["stock"] for s in sizes)

        old_price = nice_price(*price_range)
        on_sale = random.random() < 0.34
        if on_sale:
            rate = random.choice([0.2, 0.25, 0.3, 0.3, 0.4, 0.5])
            price = round(old_price * (1 - rate), 2)
            discount = round(rate * 100)
        else:
            price, discount = old_price, 0
        is_new = random.random() < 0.28
        best = random.random() < 0.22
        created = TODAY - timedelta(days=random.randint(3, 60) if is_new else random.randint(61, 400))

        if total_stock == 0:
            badge = "Tükendi"
        elif total_stock <= 5:
            badge = "Düşük Stok"
        elif is_new:
            badge = "Yeni"
        elif best:
            badge = "Çok Satan"
        elif random.random() < 0.06:
            badge = "Online Özel"
        else:
            badge = None

        if gender == "unisex":
            kind = "ayakkabi" if is_shoe else ("giyim" if ptype in ("tisort", "sweatshirt", "pantolon", "sort", "ceket") else "aksesuar")
            cats = [f"kadin-{kind}", f"erkek-{kind}"]
        else:
            kind = "ayakkabi" if is_shoe else ("giyim" if ptype in ("tisort", "sweatshirt", "pantolon", "sort", "ceket") else "aksesuar")
            cats = [f"{gender}-{kind}"]

        full_name = name
        PRODUCTS.append({
            "id": pid,
            "slug": f"{slugify(full_name)}-{slugify(color_name)}-{pid}",
            "name": full_name,
            "brandSlug": brand,
            "categorySlugs": cats,
            "type": ptype,
            "typeLabel": TYPES[ptype],
            "gender": gender,
            "ageGroup": age,
            "price": price,
            "oldPrice": old_price if on_sale else None,
            "discountRate": discount,
            "color": {"name": color_name, "hex": hex_color},
            "colorGroup": group,
            "variantCount": len(colors),
            "sizes": sizes,
            "images": [f"/media/products/{pid}/{view}.svg" for view in (1, 2, 3, 4)],
            "shape": shape,
            "palette": {
                "primary": hex_color,
                "secondary": secondary_for(color_name),
                "sole": "#c68a4e" if (shape in ("low", "high") and random.random() < 0.25) else "#f1ede4",
                "pattern": pattern,
            },
            "badge": badge,
            "description": sentence_case(DESCRIPTIONS[shape].format(name=full_name, material=material.lower())),
            "features": FEATURES[shape],
            "material": material,
            "rating": round(random.uniform(3.6, 5.0), 1),
            "reviewCount": random.randint(0, 180),
            "isNew": is_new,
            "isBestSeller": best,
            "tags": tags,
            "createdAt": created.strftime("%Y-%m-%dT10:00:00.000Z"),
        })

dump("products", PRODUCTS)
print("ürün:", len(PRODUCTS), "kategori:", len(CATEGORIES), "seri:", len(BRANDS))

# ---------------------------------------------------------------- kampanyalar ve bannerlar
dump("campaigns", [
    {"slug": "outlet", "title": "Outlet", "subtitle": "%50'ye varan indirim", "badge": "İndirim",
     "description": "Sezon sonu seçkisindeki indirimli ürünler. Stoklar sınırlıdır.",
     "banner": "/media/scenes/camp-outlet.svg", "filter": {"onSale": True}, "startsAt": "2026-11-01", "endsAt": "2027-01-31"},
    {"slug": "yeni-gelenler", "title": "Yeni Gelenler", "subtitle": "Sezonun ilk modelleri", "badge": "Yeni",
     "description": "Son eklenen ayakkabı, giyim ve aksesuarlar.",
     "banner": "/media/scenes/camp-yeni.svg", "filter": {"isNew": True}, "startsAt": "2026-10-01", "endsAt": "2027-03-31"},
    {"slug": "cok-satanlar", "title": "Çok Satanlar", "subtitle": "En sevilen modeller", "badge": "Popüler",
     "description": "Müşterilerimizin en çok tercih ettiği ürünler.",
     "banner": "/media/scenes/camp-cok-satan.svg", "filter": {"bestSeller": True}, "startsAt": "2026-01-01", "endsAt": "2027-12-31"},
    {"slug": "kisa-hazir", "title": "Kışa Hazır", "subtitle": "Soğuk günler için seçki", "badge": "Sezon",
     "description": "Su itici ayakkabılar, montlar, sweatshirtler ve bereler.",
     "banner": "/media/scenes/camp-kis.svg", "filter": {"tag": "kis"}, "startsAt": "2026-11-15", "endsAt": "2027-02-28"},
    {"slug": "kareli-koleksiyon", "title": "Kareli Koleksiyon", "subtitle": "Damalı desen her yerde", "badge": "Koleksiyon",
     "description": "Kareli desenli ayakkabı, giyim ve aksesuar seçkisi.",
     "banner": "/media/scenes/camp-kareli.svg", "filter": {"tag": "kareli"}, "startsAt": "2026-09-01", "endsAt": "2027-06-30"},
    {"slug": "vegan-secki", "title": "Vegan Seçki", "subtitle": "Hayvansal içerik kullanılmadan üretildi", "badge": "Vegan",
     "description": "Hayvansal malzeme içermeyen ürünlerden oluşan seçki.",
     "banner": "/media/scenes/camp-vegan.svg", "filter": {"tag": "vegan"}, "startsAt": "2026-01-01", "endsAt": "2027-12-31"},
])

dump("banners", [
    # Ana sayfa slaytı: orijinal sitedeki gibi kısa başlık + "Alışverişe Başla" bağlantısı
    {"id": "promo-hediye", "placement": "home-hero", "title": "Yılbaşı Hediye Rehberi", "subtitle": "Herkese uygun bir hediye var",
     "ctaLabel": "Alışverişe Başla", "ctaLink": "/hediye-rehberi", "image": "/media/scenes/promo-hediye.svg", "theme": "dark", "video": video(46810)},
    {"id": "hero-kis", "placement": "home-hero", "title": "Kışa Hazır Ol", "subtitle": "Her Hava serisiyle yağmurda da, karda da rahat adımlar",
     "ctaLabel": "Alışverişe Başla", "ctaLink": "/kampanya/kisa-hazir", "image": "/media/scenes/hero-kis.svg", "theme": "dark", "video": video(17280)},
    {"id": "hero-yeni", "placement": "home-hero", "title": "Yeni Sezon Geldi", "subtitle": "Klasik modellerin yeni renkleri",
     "ctaLabel": "Alışverişe Başla", "ctaLink": "/kampanya/yeni-gelenler", "image": "/media/scenes/hero-yeni.svg", "theme": "dark", "video": video(21420)},
    {"id": "hero-kaykay", "placement": "home-hero", "title": "Rampaya Hazır", "subtitle": "Skate Pro serisi: dayanıklı süet, güçlü tutuş",
     "ctaLabel": "Alışverişe Başla", "ctaLink": "/spor/kaykay", "image": "/media/scenes/hero-kaykay.svg", "theme": "dark", "video": video(1366)},
    {"id": "hero-outlet", "placement": "home-hero", "title": "%50'ye Varan İndirim", "subtitle": "Outlet seçkisinde sezon sonu fırsatları",
     "ctaLabel": "Alışverişe Başla", "ctaLink": "/kampanya/outlet", "image": "/media/scenes/hero-outlet.svg", "theme": "dark"},
    {"id": "promo-kids", "placement": "home-promo", "title": "Kids Club", "subtitle": "Küçükler için büyük konfor",
     "ctaLabel": "Çocuk ürünleri", "ctaLink": "/kategori/cocuk", "image": "/media/scenes/promo-kids.svg", "theme": "light"},
    {"id": "promo-kareli", "placement": "home-promo", "title": "Kareli Koleksiyon", "subtitle": "Damalı desenin yeni yorumu",
     "ctaLabel": "Koleksiyona git", "ctaLink": "/kampanya/kareli-koleksiyon", "image": "/media/scenes/promo-kareli.svg", "theme": "dark"},
])

# ---------------------------------------------------------------- mağazalar (örnek)
SHOPS = [
    ("Beyoğlu Mağazası", "store", "İstanbul", "Beyoğlu", "Örnek Cad. No:12", 41.0336, 28.9778),
    ("Kadıköy Mağazası", "store", "İstanbul", "Kadıköy", "Moda Örnek Sok. No:4", 40.9903, 29.0277),
    ("Üsküdar AVM Mağazası", "store", "İstanbul", "Üsküdar", "Örnek AVM Zemin Kat", 41.0026, 29.0696),
    ("Ataşehir Outlet", "outlet", "İstanbul", "Ataşehir", "Örnek Outlet AVM 1. Kat", 40.9887, 29.0857),
    ("Bakırköy Mağazası", "store", "İstanbul", "Bakırköy", "Sahil Örnek Cad. No:7", 40.9770, 28.8719),
    ("Sarıyer AVM Mağazası", "store", "İstanbul", "Sarıyer", "Örnek AVM 2. Kat", 41.1074, 28.9867),
    ("Ümraniye AVM Mağazası", "store", "İstanbul", "Ümraniye", "Örnek AVM -1. Kat", 41.0266, 29.1275),
    ("Pendik Outlet", "outlet", "İstanbul", "Pendik", "Örnek Outlet Çarşısı No:19", 40.9378, 29.3265),
    ("Çankaya Mağazası", "store", "Ankara", "Çankaya", "Örnek Bulvarı No:164", 39.9099, 32.7762),
    ("Yenimahalle AVM Mağazası", "store", "Ankara", "Yenimahalle", "Örnek AVM 2. Kat", 39.9507, 32.8306),
    ("Konak Mağazası", "store", "İzmir", "Konak", "Kordon Örnek Sok. No:3", 38.4237, 27.1428),
    ("Bornova AVM Mağazası", "store", "İzmir", "Bornova", "Örnek AVM Zemin Kat", 38.4622, 27.2180),
    ("Tepebaşı AVM Mağazası", "store", "Eskişehir", "Tepebaşı", "Örnek AVM 1. Kat", 39.7828, 30.5108),
    ("Nilüfer AVM Mağazası", "store", "Bursa", "Nilüfer", "Örnek AVM 1. Kat", 40.2140, 28.9740),
    ("Muratpaşa Mağazası", "store", "Antalya", "Muratpaşa", "Örnek Cad. No:21", 36.8848, 30.7040),
    ("Ortahisar AVM Mağazası", "store", "Trabzon", "Ortahisar", "Örnek AVM Zemin Kat", 40.9996, 39.7600),
]
SERVICES = ["Online sipariş teslim noktası", "İade ve değişim", "Kaykay bakım köşesi", "Ayakkabı kişiselleştirme"]
shops_out = []
for index, (name, stype, city, district, line, lat, lng) in enumerate(SHOPS, start=1):
    shops_out.append({
        "slug": slugify(name), "name": name, "type": stype, "city": city, "district": district,
        "address": f"{line}, {district} / {city}", "phone": f"0 (850) 555 {index // 100:02d} {index % 100:02d}",
        "email": "magaza@vansklon.dev", "lat": lat, "lng": lng,
        "hours": [{"day": d, "open": "10:00", "close": "22:00"} for d in ("Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar")],
        "services": random.sample(SERVICES, k=random.randint(2, 4)),
    })
dump("shops", shops_out)

# ---------------------------------------------------------------- kargo seçenekleri
dump("shipping", [
    {"id": "standart", "name": "Standart Teslimat", "description": "Siparişin 2-4 iş günü içinde kargoda.", "price": 89.9, "eta": "2-4 iş günü"},
    {"id": "hizli", "name": "Hızlı Teslimat", "description": "Saat 14:00'e kadar verilen siparişler aynı gün kargoda.", "price": 149.9, "eta": "1-2 iş günü"},
    {"id": "magazadan", "name": "Mağazadan Teslim Al", "description": "Siparişini seçtiğin mağazadan ücretsiz teslim al.", "price": 0, "eta": "3-5 iş günü"},
])

# ---------------------------------------------------------------- SSS
FAQ = [
    ("Sipariş", "Siparişimi nasıl takip ederim?", "Hesabım > Siparişlerim sayfasından veya Sipariş Takibi sayfasından sipariş numaranla durumunu görebilirsin."),
    ("Sipariş", "Siparişimi iptal edebilir miyim?", "Siparişin kargoya verilmeden önce Müşteri Hizmetleri ile iletişime geçerek iptal talebinde bulunabilirsin."),
    ("Sipariş", "Sepetime eklediğim ürünler ne kadar süre saklanır?", "Giriş yaptıysan sepetin hesabına kaydedilir; misafir olarak eklediğin ürünler bu tarayıcıda saklanır."),
    ("Ödeme", "Hangi ödeme yöntemlerini kullanabilirim?", "Bu proje bir eğitim çalışmasıdır; ödeme adımı simüle edilir ve gerçek bir ödeme alınmaz."),
    ("Ödeme", "Taksit seçenekleri var mı?", "Ödeme adımında kart bilgilerini girdikten sonra örnek taksit seçenekleri gösterilir."),
    ("Ödeme", "Fatura bilgilerimi nasıl değiştiririm?", "Ödeme adımında 'Fatura adresim teslimat adresimle aynı' seçeneğini kaldırarak farklı bir fatura adresi girebilirsin."),
    ("Kargo", "Kargo ücreti ne kadar?", "1.500 TL ve üzeri siparişlerde standart kargo ücretsizdir; altındaki siparişlerde seçtiğin kargo seçeneğinin ücreti uygulanır."),
    ("Kargo", "Siparişim ne zaman elime ulaşır?", "Standart teslimatta 2-4 iş günü, hızlı teslimatta 1-2 iş günü içinde kargoya verilir."),
    ("Kargo", "Mağazadan teslim alabilir miyim?", "Evet, kargo adımında 'Mağazadan Teslim Al' seçeneğini seçebilirsin."),
    ("İade", "İade süresi ne kadar?", "Teslim aldığın tarihten itibaren 30 gün içinde kullanılmamış ürünleri iade edebilirsin."),
    ("İade", "İade kargo ücretini kim öder?", "Anlaşmalı kargo firmasıyla gönderilen iadelerde kargo ücreti alınmaz."),
    ("İade", "İndirimli ürünleri iade edebilir miyim?", "Evet, indirimli ürünler de aynı iade koşullarına tabidir."),
    ("Üyelik", "Nasıl üye olurum?", "Sağ üstteki kullanıcı simgesine tıklayıp 'Kayıt ol' bağlantısından birkaç adımda üye olabilirsin."),
    ("Üyelik", "Parolamı unuttum, ne yapmalıyım?", "Giriş sayfasındaki 'Parolanı mı unuttun?' bağlantısından e-posta adresine sıfırlama bağlantısı isteyebilirsin."),
    ("Üyelik", "Hesabımı nasıl silerim?", "Hesap silme talebini İletişim sayfasındaki form üzerinden iletebilirsin."),
    ("Ürün", "Beden tablosuna nereden ulaşırım?", "Ürün sayfasında beden seçiminin yanındaki 'Beden Tablosu' bağlantısına tıklayabilirsin."),
    ("Ürün", "Ürün yorumlarını kimler yazabilir?", "Giriş yapan tüm üyeler ürün sayfasından yorum ve puan bırakabilir."),
    ("Ürün", "Tükenen ürünler tekrar gelir mi?", "Popüler modeller düzenli olarak yeniden stoklanır; ürün sayfasını favorilerine ekleyerek takip edebilirsin."),
]
dump("faq", [{"id": f"sss-{i:02d}", "category": c, "question": q, "answer": a} for i, (c, q, a) in enumerate(FAQ, start=1)])

# ---------------------------------------------------------------- spor sayfaları
FIRST = ["Deniz", "Ece", "Mert", "Zeynep", "Kaan", "Elif", "Arda", "Selin", "Baran", "Nehir", "Efe", "Lara", "Kuzey", "Defne", "Ozan", "İpek"]
LAST = ["Aksoy", "Yılmaz", "Kara", "Demir", "Çelik", "Şahin", "Öztürk", "Aydın", "Arslan", "Doğan", "Kurt", "Koç"]
# Orijinal spor sayfalarındaki tam genişlik video şeridi için klipler: (başlık, klip)
SPORT_VIDEOS = {
    "kaykay": [("Kaykay Klasikleri", 1529), ("Sokaktan Parka", 21420)],
    "bmx": [("Toprakta Hız", 44330)],
    "kar": [("Karda İz Bırak", 7353), ("Zirveden İniş", 24669)],
    "sorf": [("Dalga Zamanı", 15845), ("Kıyıya Dönüş", 1128)],
}
SPORTS = [
    ("kaykay", "Kaykay", "Rampada iz bırak", "Skate Pro serisi, dayanıklı süet ve güçlü tutuşla tasarlandı.", "kaykay"),
    ("bmx", "BMX", "Pedallara hakim ol", "Sert inişler için güçlendirilmiş bilekli modeller ve rahat giyim.", "bmx"),
    ("kar", "Kar", "Dağa çık, soğuğa aldırma", "Her Hava serisi su itici malzemeleriyle karda da yanında.", "kar"),
    ("sorf", "Sörf", "Dalgaya hazır", "Hızlı kuruyan şortlar, sandaletler ve hafif üst giyim.", "sorf"),
]
sports_out = []
for slug, title, hero_title, hero_text, tag in SPORTS:
    athletes = []
    for i in range(6):
        athletes.append({"name": f"{random.choice(FIRST)} {random.choice(LAST)}", "discipline": title,
                         "image": f"/media/scenes/athlete-{slug}-{i + 1}.svg"})
    sports_out.append({
        "slug": slug, "title": title, "heroTitle": hero_title, "heroText": hero_text,
        "heroImage": f"/media/scenes/sport-{slug}.svg",
        "intro": f"{title} topluluğu için seçtiğimiz ürünler, sporcularımız ve etkinlikler. Bu sayfadaki sporcular kurgusal örneklerdir.",
        "links": [{"label": "Yeni Gelenler", "to": "/kampanya/yeni-gelenler"}, {"label": f"Tüm {title} Ürünleri", "to": f"/arama?q=&etiket={tag}"}],
        "athletes": athletes, "productQuery": {"tag": tag},
        "videoSlides": [
            {"id": f"{slug}-video-{i + 1}", "placement": "sport", "title": v_title, "subtitle": "", "ctaLabel": "Alışverişe Başla",
             "ctaLink": f"/arama?q=&etiket={tag}", "image": f"/media/scenes/sport-{slug}.svg", "theme": "dark", "video": video(clip)}
            for i, (v_title, clip) in enumerate(SPORT_VIDEOS[slug])
        ],
    })
dump("sports", sports_out)

# ---------------------------------------------------------------- hediye rehberi
def pick(gender_filter, count=3):
    pool = [p for p in PRODUCTS if gender_filter(p) and p["badge"] != "Tükendi"]
    return [p["id"] for p in random.sample(pool, k=count)]


kids = lambda p: p["gender"] == "cocuk"
women = lambda p: p["gender"] in ("kadin", "unisex")
men = lambda p: p["gender"] in ("erkek", "unisex")
PERSONAS = [
    ("kaykayci-kuzen", "Kaykaycı kuzen", "Bütün gün parkta, akşam yemeğine dizleri yara bere içinde gelir. Ona dayanıklı bir çift lazım.", "cocuk", kids, "#b3262d"),
    ("enerjik-kardes", "Enerjisi bitmeyen kardeş", "Bir dakika yerinde durmaz; rahat ve kolay giyilen parçalar onun için birebir.", "cocuk", kids, "#e3c44a"),
    ("minik-kasif", "Minik kaşif", "Her taşı çevirip altına bakan en küçük üyemiz için yumuşak ve hafif ayakkabılar.", "cocuk", kids, "#3a6ea5"),
    ("sehirli-anne", "Şehirli anne", "Toplantıdan pazara, pazardan konsere; gün boyu şık ve rahat kalmak istiyor.", "kadin", women, "#6b4c8a"),
    ("espri-ustasi-baba", "Espri ustası baba", "Esprileri eski ama zevki yerinde. Klasik bir model onu çok mutlu eder.", "erkek", men, "#3f5b3a"),
    ("kitap-kurdu-teyze", "Kitap kurdu teyze", "Kütüphaneye yürüyerek gider, kafede saatlerce okur. Sıcak tutan parçaları sever.", "kadin", women, "#6b4a32"),
    ("sorfcu-dayi", "Sörfçü dayı", "Kışın bile dalga raporunu takip eder. Yaz parçalarını şimdiden hazırlayın.", "erkek", men, "#d9752b"),
    ("stil-ikonu-abla", "Stil ikonu abla", "Trendleri herkesten önce yakalar; kareli desenler favorisi.", "kadin", women, "#111111"),
    ("oyuncu-kardes", "Oyuncu kardeş", "Ekran başında saatler geçirir ama kapıdan çıkarken de havalı görünmek ister.", "cocuk", kids, "#1f2a44"),
    ("sporcu-sevgili", "Sporcu sevgili", "Sabah koşusu, akşam antrenmanı. Dayanıklı ve hafif seçimler onun için.", "erkek", men, "#3a6ea5"),
    ("sanatci-arkadas", "Sanatçı arkadaş", "Ayakkabısına bile çizim yapar; Studio serisi tam ona göre.", "kadin", women, "#e6a3b4"),
    ("surpriz-misafir", "Sürpriz misafir", "Kim olduğunu bilmiyorsan bile tek beden aksesuarlar her zaman işe yarar.", "kadin", women, "#8a8d91"),
]
# Hediye rehberindeki kartlarda oynayan kısa videolar (olmayanlarda fotoğraf görünür)
GIFT_VIDEOS = {"kaykayci-kuzen": 34382, "enerjik-kardes": 34388, "sehirli-anne": 49661, "espri-ustasi-baba": 4893,
               "sorfcu-dayi": 1044, "sporcu-sevgili": 345, "surpriz-misafir": 2721}
shelf_titles = {"cocuk": "Çocuklar için mükemmel hediyeler", "kadin": "Kadınlar için mükemmel hediyeler", "erkek": "Erkekler için mükemmel hediyeler"}
dump("gift-guide", [
    {"slug": slug, "title": title, "shelfTitle": shelf_titles[gender], "description": desc,
     "image": f"/media/scenes/gift-{slug}.svg", "accent": accent, "productIds": pick(filt), "shelfGender": gender,
     **({"video": video(GIFT_VIDEOS[slug], 360)} if slug in GIFT_VIDEOS else {})}
    for slug, title, desc, gender, filt, accent in PERSONAS
])
print("tamam")
