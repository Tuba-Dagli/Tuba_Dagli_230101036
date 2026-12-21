<script setup lang="ts">

// Organism: Footer › Markamız › Sürdürülebilirlik (ilk ödevdeki SustainabilityPage). Orijinal Vans TR sayfa düzeni:
//  Hero ("Gelecek bugün başlıyor") → UltraRange NeoVR3 kolajı + "Asla yerinde durma" (#lp-sustain-shop)
//  → Checkerboard Globe materyalleri → Teknolojiyi keşfet (#lp-sustain-tech) → Hedeflerimiz (#lp-sustain-goals)
//  Altta sabit yeşil şerit: Alışverişe Başla / Teknoloji / Hedef → sayfadaki ilgili bölüme kaydırır.
//  "Koleksiyonu Keşfet" → UltraRange ürün listesi.
// Görseller kullanıcının göndereceği dosyalardır (public/images/surdurulebilirlik/); yüklenemeyen görsel gizlenir.

const IMG = (name: string): string => `/images/surdurulebilirlik/${name}`


const MATERIALS = [
  {
    title: 'YENİLENEBİLİR',
    text: 'Bir insan ömrü içinde yenilenebilen; bitkilerden, hayvanlardan ve mikroplardan elde edilen ve gezegen üzerindeki olası etkileri azaltmayı amaçlayan kaynaklardan üretilen materyaller.'
  },
  {
    title: 'REJENERATİF',
    text: 'Biyolojik çeşitliliği desteklemeye yardımcı olan, su döngülerini geliştiren, toprak sağlığını iyileştiren ve/veya karbonu ayıran tarım uygulamalarıyla üretilen materyaller.'
  },
  {
    title: 'GERİ DÖNÜŞTÜRÜLMÜŞ',
    text: 'Atıklardan kurtarılmış veya dönüştürülmüş ürünlerle yeniden işlenen materyaller.'
  }
]

const TECH = [
  {
    title: 'BİYOBAZLI KÖPÜKLER',
    image: IMG('teknoloji-kopuk.avif'),
    alt: 'Vans EcoCush iç taban',
    text: 'Vans’in tüm biyobazlı köpükleri, kısmen bitkisel kaynaklı en az %25 malzeme içerir ve USDA Biyobazlı Ürün sertifikasına sahiptir.'
  },
  {
    title: 'KAUÇUK (DOĞAL VE REJENERATİF YÖNTEMLE YETİŞTİRİLMİŞ DOĞAL KAUÇUK)',
    image: IMG('teknoloji-kaucuk.avif'),
    alt: 'Vans Waffle taban',
    text: 'Vans’in kullandığı doğal kauçuk canlı ağaçlardan elde edilir; yenilenebilir bir kaynaktır ve ormansızlaşmaya yol açmaz. Vans’in temin ettiği Ethos™ Onaylı Rejeneratif Kauçuk, rejeneratif uygulamalara bağlı çiftliklerden gelir. Bu uygulamalar ekosistemlere fayda sağlar, yerel toplulukları güçlendirir ve ürünün ötesine geçen olumlu bir etki yaratır.'
  },
  {
    title: 'GERİ DÖNÜŞTÜRÜLMÜŞ, YENİLENEBİLİR VE REJENERATİF KUMAŞLAR',
    image: IMG('teknoloji-kumas.avif'),
    alt: 'Giyim kumaşı',
    text: 'İç sürdürülebilir tasarım standartlarımızı karşılamak için Vans giyim ve aksesuar ürünleri; insan yapımı selülozik lifler, organik pamuk, geri dönüştürülmüş naylon ve/veya geri dönüştürülmüş polyesterden birini ya da bunların karışımını içerir.'
  }
]

interface GoalDetail {
  p?: string
  list?: string[]
}

const GOALS: Array<{ icon: string; image: string; title: string; detail: GoalDetail[] }> = [
  {
    icon: 'shoe',
    image: IMG('ikon-ayakkabi.avif'),
    title: '2030’a kadar en yüksek CO₂ etkisine sahip 4 malzememizin %100’ü rejeneratif, yenilenebilir veya geri dönüştürülmüş olacak',
    detail: [{ p: 'Vans’in en yüksek CO₂ etkisine sahip dört malzemesi: pamuk, polyester, kauçuk ve deri.' }]
  },
  {
    icon: 'bag',
    image: IMG('ikon-ambalaj.avif'),
    title: '2025’e kadar temel ürün ambalajlarında %100 geri dönüştürülmüş içerik, 2030’a kadar sıfır plastik ambalaj atığı',
    detail: [
      { p: 'Tüm temel ürün ambalajları 2025’e kadar %100 geri dönüştürülmüş içerikten üretilecek ya da tamamen kaldırılacak.' },
      { p: '*Ürün ambalajları:' },
      {
        list: [
          'Kâğıt: ayakkabı kutuları, ambalaj kâğıtları, etiketler, sandalet askıları, iç dolgular',
          'Plastik: poşetler (mağaza ve numune), bağcık poşetleri, sandalet poşetleri'
        ]
      },
      { p: 'Tüm plastik ürün ambalajları geri dönüştürülecek; yani 2030’a kadar çöp sahasına hiçbir şey gitmeyecek.' }
    ]
  },
  {
    icon: 'cycle',
    image: IMG('ikon-dongu.avif'),
    title: '2030’a kadar döngüsel ürünler geliştirip yaygınlaştırmak',
    detail: [
      { p: 'Bu şu anlama gelir:' },
      {
        list: [
          'Seçili ürünleri sökülebilir, yeniden kullanılabilir ve geri dönüştürülebilir şekilde tasarlamak',
          'Kullanılmış ürünleri toplayıp tüm malzemeler için geri dönüşüm, yeniden satış veya bağış yolları oluşturmak',
          'Geri dönüştürülmüş malzemelerden yeni ürünler üretmek'
        ]
      }
    ]
  }
]

const NAV = [
  { label: 'ALIŞVERİŞE BAŞLA', target: 'lp-sustain-shop' },
  { label: 'TEKNOLOJİ', target: 'lp-sustain-tech' },
  { label: 'HEDEF', target: 'lp-sustain-goals' }
]

function scrollToSection(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Görsel yoksa (henüz eklenmediyse) kırık ikon yerine boş alan kalır
const failed = ref<Set<string>>(new Set())
const onError = (src: string): void => {
  failed.value = new Set(failed.value).add(src)
}
</script>

<template>
  <div class="eco">
    <!-- Hero -->
    <section id="lp-sustain-shop" class="eco__hero">
      <img v-if="!failed.has(IMG('hero.avif'))" class="eco__hero-img" :src="IMG('hero.avif')" alt="Elinde sörf tahtasıyla kayalıklarda yürüyen kişi" @error="onError(IMG('hero.avif'))" />
      <div class="eco__hero-text">
        <img class="eco__logo eco__logo--hero" :src="IMG('globe-logo.avif')" alt="" width="130" height="130" />
        <h1 class="eco__hero-title">GELECEK<br />BUGÜN BAŞLIYOR</h1>
      </div>
    </section>

    <!-- UltraRange NeoVR3 -->
    <section class="eco__shop eco__topo">
      <img class="eco__collage" :src="IMG('ultrarange-neovr3.avif')" alt="UltraRange™ Neo VR3" loading="lazy" />
      <h2 class="eco__h2">ASLA YERİNDE DURMA</h2>
      <p class="eco__lead">UltraRange™ NeoVR3. Her yere, her yoldan.</p>
      <NuxtLink to="/koleksiyon/sorf-ultrarange" class="eco__btn">Koleksiyonu Keşfet</NuxtLink>
    </section>

    <!-- Checkerboard Globe materyalleri + teknoloji -->
    <section class="eco__green">
      <div class="eco__rule">
        <img class="eco__logo eco__logo--rule" :src="IMG('globe-logo.avif')" alt="" width="130" height="130" />
        <h2 class="eco__rule-title">
          CHECKERBOARD GLOBE LOGOSUNU KAZANMAK İÇİN ÜRÜNÜN EN AZ %30’UNUN AŞAĞIDAKİ MATERYALLERİN BİRİ VEYA DAHA
          FAZLASINDAN ÜRETİLMESİ GEREKİR:
        </h2>
      </div>

      <div class="eco__materials">
        <article v-for="item in MATERIALS" :key="item.title" class="eco__material">
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </article>
      </div>
      <p class="eco__footnote">
        *Vans Checkerboard Globe Materyaller tabiri şirket içi ekipler, üçüncü taraf sertifikalar veya varsa LCA verileri ile
        desteklenen veriler için kullanılmaktadır. VF Sorumlu Kaynak Yaratma ekipleri tüm materyal seçimlerinin geçerli
        standartlara ve ilkelere uygunluğunu onaylar.
      </p>

      <div id="lp-sustain-tech" class="eco__tech">
        <h2 class="eco__badge-title">TEKNOLOJİYİ KEŞFET</h2>
        <div class="eco__tech-grid">
          <article v-for="item in TECH" :key="item.title" class="eco__tech-card">
            <h3>{{ item.title }}</h3>
            <img v-if="!failed.has(item.image)" :src="item.image" :alt="item.alt" loading="lazy" @error="onError(item.image)" />
            <span v-else class="eco__tech-empty" aria-hidden="true"></span>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Hedefler -->
    <section id="lp-sustain-goals" class="eco__goals eco__topo">
      <h2 class="eco__badge-title">HEDEFLERİMİZ</h2>
      <p class="eco__goals-text">
        Gezegenimizin geleceği, bugün verdiğimiz her kararla şekilleniyor. Gençlik kültüründen beslenen bir marka olarak,
        çevreyi gelecek nesiller için koruma sorumluluğumuzun farkındayız.
      </p>
      <p class="eco__goals-text">
        Yapılacak daha çok şey olsa da çevremiz, topluluklarımız ve gezegenimiz için daha parlak bir gelecek yaratma
        yolunda verdiğimiz taahhütler şunlar:
      </p>

      <div class="eco__goal-grid">
        <article v-for="goal in GOALS" :key="goal.icon" class="eco__goal">
          <div class="eco__goal-top">
            <img class="eco__goal-icon" :src="goal.image" alt="" width="144" height="146" />
            <p class="eco__goal-title">{{ goal.title }}</p>
          </div>
          <div class="eco__goal-detail">
            <template v-for="(block, bi) in goal.detail" :key="bi">
              <ul v-if="block.list">
                <li v-for="entry in block.list" :key="entry">{{ entry }}</li>
              </ul>
              <p v-else>{{ block.p }}</p>
            </template>
          </div>
        </article>
      </div>
    </section>

    <!-- Sabit alt şerit -->
    <nav class="eco__bar" aria-label="Sürdürülebilirlik bölümleri">
      <img class="eco__logo eco__logo--bar" :src="IMG('globe-logo.avif')" alt="" width="130" height="130" />
      <a v-for="item in NAV" :key="item.target" :href="`#${item.target}`" class="eco__bar-link" @click.prevent="scrollToSection(item.target)">{{ item.label }}</a>
    </nav>
  </div>
</template>

<style scoped>
.eco {
  --eco-green: #bfe03a;
  --eco-dark: #262626;
  --eco-cream: #f7f4ef;
  padding-bottom: 56px;
  color: #262626;
  background: var(--eco-cream);
}

/* Krem zemin üzerinde açık yeşil eş yükselti çizgileri */
.eco__topo {
  background-color: var(--eco-cream);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Cg fill='none' stroke='%23dfe6a6' stroke-width='3'%3E%3Cpath d='M-20 60c80-40 160 30 240 0s160-60 240-10 140 40 160 10'/%3E%3Cpath d='M-20 140c100-30 170 40 260 10s150-70 250-20 110 30 130 0'/%3E%3Cpath d='M60 260c40-50 140-40 160 10s-60 90-120 70-80-40-40-80z'/%3E%3Cpath d='M360 230c60-40 170-20 180 40s-90 80-150 60-80-60-30-100z'/%3E%3Cpath d='M-20 360c120-20 200 30 320 0s200-50 320-10'/%3E%3C/g%3E%3C/svg%3E");
  background-size: 600px 400px;
}

.eco__globe {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
}

.eco__globe--dark {
  stroke: #111;
}

/* Hero */
.eco__hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 65.6px);
  min-height: 416px;
  max-height: 624px;
  overflow: hidden;
  background: #4b5a3c;
}

.eco__hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.eco__hero-text {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #fff;
  text-align: center;
}

.eco__globe--hero {
  width: 120px;
  height: 120px;
}

.eco__hero-title {
  margin: 0;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: clamp(38.4px, 7vw, 102.4px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.25);
}

/* UltraRange */
.eco__shop {
  padding: 56px 24px 80px;
  text-align: center;
}

.eco__collage {
  display: block;
  width: 100%;
  max-width: 1312px;
  height: auto;
  margin: 0 auto 48px;
}

/* Checkerboard Globe logosu (siyah dosya; hero'da beyaza çevrilir) */
.eco__logo {
  display: block;
  object-fit: contain;
}

.eco__logo--hero {
  width: 120px;
  height: 120px;
  filter: invert(1);
}

.eco__logo--rule {
  flex: none;
  width: 60.8px;
  height: 60.8px;
}

.eco__logo--bar {
  width: 40px;
  height: 40px;
}

.eco__collage img,
.eco__collage-empty {
  display: block;
  width: 100%;
  aspect-ratio: 546 / 655;
  object-fit: cover;
  background: #ddd;
}

.eco__collage-label {
  position: absolute;
  top: 46%;
  left: 50%;
  margin: 0;
  color: #fff;
  font-family: 'Segoe Print', 'Comic Sans MS', cursive;
  font-size: clamp(17.9px, 3.4vw, 51.2px);
  letter-spacing: 0.12em;
  white-space: nowrap;
  transform: translate(-50%, -50%);
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.2);
}

.eco__h2 {
  margin: 0 0 17.6px;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: clamp(30.7px, 4vw, 56.3px);
  font-weight: 700;
}

.eco__lead {
  margin: 0 0 27.2px;
  font-size: 21.8px;
}

.eco__btn {
  display: inline-block;
  padding: 14.4px 25.6px;
  color: #fff;
  background: var(--eco-dark);
  font-weight: 700;
  text-decoration: none;
}

.eco__btn:hover {
  background: #000;
}

/* Yeşil bölüm */
.eco__green {
  padding: 56px 24px 80px;
  background: linear-gradient(180deg, #fbfcf8 0%, #e7f1df 40%, #b9d9a7 100%);
}

.eco__rule {
  display: flex;
  align-items: center;
  gap: 32px;
  max-width: 904px;
  margin: 0 auto 48px;
}

.eco__rule .eco__globe {
  flex: none;
  width: 60.8px;
  height: 60.8px;
}

.eco__rule-title {
  margin: 0;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: clamp(17.9px, 2vw, 30.7px);
  font-weight: 700;
  line-height: 1.1;
}

.eco__materials {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  max-width: 1300px;
  margin: 0 auto;
}

.eco__material {
  padding: 32px 32px 36.8px;
  color: #fff;
  background: var(--eco-dark);
}

.eco__material h3 {
  margin: 0 0 20.8px;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: 29.4px;
  font-weight: 700;
}

.eco__material p {
  margin: 0;
  font-size: 16px;
  line-height: 1.65;
}

.eco__footnote {
  max-width: 1300px;
  margin: 32px auto 0;
  font-size: 16px;
  font-style: italic;
  line-height: 1.65;
}

.eco__tech {
  margin-top: 88px;
  text-align: center;
}

.eco__badge-title {
  display: inline-block;
  margin: 0 0 32px;
  padding: 0 22.4px;
  background: var(--eco-green);
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: clamp(33.3px, 5vw, 69.1px);
  font-weight: 700;
  line-height: 1.15;
}

.eco__tech-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  max-width: 1340px;
  margin: 0 auto;
}

.eco__tech-card {
  padding: 28.8px 32px 48px;
  background: #efefed;
}

.eco__tech-card h3 {
  margin: 0 0 19.2px;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: clamp(23px, 2.4vw, 35.8px);
  font-weight: 700;
  line-height: 1.1;
}

.eco__tech-card img,
.eco__tech-empty {
  display: block;
  width: 100%;
  aspect-ratio: 452 / 536;
  margin-bottom: 28.8px;
  object-fit: contain;
  background: #e2e2e0;
}

.eco__tech-card p {
  margin: 0;
  font-size: 16px;
  line-height: 1.65;
}

/* Hedefler */
.eco__goals {
  padding: 56px 24px 80px;
  text-align: center;
}

.eco__goals-text {
  max-width: 864px;
  margin: 0 auto 24px;
  font-size: 16px;
  line-height: 1.6;
}

.eco__goal-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  max-width: 1340px;
  margin: 56px auto 0;
  align-items: start;
}

.eco__goal-top {
  padding: 56px 40px 40px;
  background: var(--eco-green);
}

.eco__goal-icon {
  display: block;
  width: 144px;
  height: 145.6px;
  margin: 0 auto;
  object-fit: contain;
}

.eco__goal-title {
  margin: 32px 0 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.6;
}

.eco__goal-detail {
  padding: 32px;
  color: #fff;
  background: var(--eco-dark);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.6;
  text-align: left;
}

.eco__goal-detail p {
  margin: 0 0 12.8px;
}

.eco__goal-detail p:last-child {
  margin-bottom: 0;
}

.eco__goal-detail ul {
  margin: 0 0 12.8px;
  padding-left: 20px;
  font-weight: 500;
}

/* Sabit alt şerit */
.eco__bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 48px;
  height: 54.4px;
  background: var(--eco-green);
}

.eco__globe--bar {
  width: 40px;
  height: 40px;
}

.eco__bar-link {
  color: #111;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: 18.6px;
  font-weight: 700;
  text-decoration: none;
}

.eco__bar-link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.eco__btn:focus-visible,
.eco__bar-link:focus-visible {
  outline: 2px solid #111;
  outline-offset: 3px;
}

@media (max-width: 1000px) {
  .eco__materials,
  .eco__tech-grid,
  .eco__goal-grid {
    grid-template-columns: 1fr;
  }

  .eco__rule {
    flex-direction: column;
    text-align: center;
  }

  .eco__bar {
    gap: 17.6px;
  }

  .eco__bar-link {
    font-size: 13.4px;
  }
}
</style>
