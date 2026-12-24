<script setup lang="ts">
// Organism: Bilgi tabanı (orijinal Vans TR yardım sayfaları düzeni).
// Solda menü, sağda içerik: iletisim → iletişim kartları, kampanya → kampanya koşulları (açılır bölümler),
// *-beden-tablosu → beden tabloları (in/cm), sss → konu listesi, SSS alt sayfaları → soru-cevap,
// islem-rehberi → İşlem Rehberi ve bilgi bankasında arama.
import type { HelpAnswerLine, HelpNavItem, RichLine, SizeTable } from '~/types'
import { HELP_CENTER, labelOf, parentOf, searchHelp } from '~/content/help-center'

const props = defineProps<{ slug: string }>()

const nav = HELP_CENTER.nav
const linkComponent = resolveComponent('NuxtLink')
const parent = computed(() => parentOf(props.slug))
const pageTitle = computed(() => labelOf(props.slug) ?? '')
const helpLink = (slug: string): string => `/bilgi/${slug}`

// Sol menüde açık olan üst başlıklar (aktif sayfanın üst başlığı hep açılır)
const expanded = ref<Set<string>>(new Set())
watch(
  () => parent.value ?? nav.find((item) => item.slug === props.slug && item.children),
  (item) => {
    if (item) expanded.value = new Set([...expanded.value, item.slug])
  },
  { immediate: true }
)
function toggleParent(item: HelpNavItem): void {
  const next = new Set(expanded.value)
  if (next.has(item.slug)) next.delete(item.slug)
  else next.add(item.slug)
  expanded.value = next
}

// Sayfa yolu: Bilgi tabanı > (üst başlık) > sayfa
const crumbs = computed(() => {
  const list = [{ label: 'Bilgi tabanı', slug: HELP_CENTER.home }]
  if (props.slug === 'iletisim') return [...list, { label: 'İletişim', slug: 'iletisim' }]
  if (parent.value) list.push({ label: parent.value.label, slug: parent.value.slug })
  list.push({ label: pageTitle.value, slug: props.slug })
  return list
})

const isActive = (slug: string): boolean => slug === props.slug
const isParentActive = (item: HelpNavItem): boolean => parent.value?.slug === item.slug || item.slug === props.slug

// Açılır bölümler (her sayfada kapalı başlar)
const openKeys = ref<Set<string>>(new Set())
const inchKeys = ref<Set<string>>(new Set())
const isOpen = (key: string): boolean => openKeys.value.has(key)
const isInch = (key: string): boolean => inchKeys.value.has(key)
function toggleKey(set: 'open' | 'inch', key: string): void {
  const source = set === 'open' ? openKeys : inchKeys
  const next = new Set(source.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  source.value = next
}

const chart = computed(() => HELP_CENTER.sizeCharts[props.slug] ?? null)
const faq = computed(() => HELP_CENTER.faqPages[props.slug] ?? null)
const sssChildren = computed(() => nav.find((item) => item.slug === 'sss')?.children ?? [])

// cm → inç ("66–69", "21,5" gibi değerler); sayı olmayan hücreler aynen kalır
function toInch(value: string): string {
  return String(value).replace(/\d+(?:,\d+)?/g, (num) => {
    const inch = parseFloat(num.replace(',', '.')) / 2.54
    return (Math.round(inch * 10) / 10).toString().replace('.', ',')
  })
}
const headerOf = (column: SizeTable['columns'][number], inch: boolean): string =>
  column.cm ? `${column.label} (${inch ? 'in' : 'cm'})` : column.label
const cellOf = (table: SizeTable, colIndex: number, value: string, inch: boolean): string =>
  inch && table.columns[colIndex]?.cm ? toInch(value) : value

function scrollToMeasure(index: number): void {
  document.getElementById(`help-measure-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// SSS cevabındaki satır türleri
const headingOf = (line: HelpAnswerLine): string | null =>
  typeof line === 'object' && !Array.isArray(line) && 'heading' in line ? line.heading : null
const listOf = (line: HelpAnswerLine): string[] | null =>
  typeof line === 'object' && !Array.isArray(line) && 'list' in line ? line.list : null
const richOf = (line: HelpAnswerLine): RichLine => (headingOf(line) !== null || listOf(line) !== null ? '' : (line as RichLine))

// İşlem Rehberi: bilgi bankasında arama
const kbQuery = ref('')
const kbSearched = ref('')
const kbResults = computed(() => (kbSearched.value ? searchHelp(kbSearched.value) : []))
const runSearch = (): void => {
  kbSearched.value = kbQuery.value.trim()
}

watch(
  () => props.slug,
  () => {
    openKeys.value = new Set()
    inchKeys.value = new Set()
    kbQuery.value = ''
    kbSearched.value = ''
  }
)
</script>

<template>
  <div class="help">
    <nav class="help__crumbs" aria-label="Sayfa yolu">
      <template v-for="(crumb, index) in crumbs" :key="crumb.label">
        <span v-if="index" class="help__crumb-sep" aria-hidden="true">&gt;</span>
        <NuxtLink :to="helpLink(crumb.slug)" class="help__crumb">{{ crumb.label }}</NuxtLink>
      </template>
    </nav>

    <div class="help__layout">
      <!-- Sol menü -->
      <aside class="help__side" aria-label="Bilgi tabanı menüsü">
        <p class="help__side-title">Bilgi tabanı</p>
        <ul class="help__nav">
          <li v-for="item in nav" :key="item.slug">
            <template v-if="item.children">
              <button
                type="button"
                class="help__nav-link help__nav-link--parent"
                :class="{ 'is-active': isParentActive(item) }"
                :aria-expanded="expanded.has(item.slug)"
                @click="toggleParent(item)"
              >
                <span class="help__nav-text">{{ item.label }}</span>
                <svg class="help__chev" :class="{ 'is-open': expanded.has(item.slug) }" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 10l5 5 5-5" />
                </svg>
              </button>
              <ul v-show="expanded.has(item.slug)" class="help__subnav">
                <li v-for="child in item.children" :key="child.slug">
                  <NuxtLink
                    :to="helpLink(child.slug)"
                    class="help__nav-link"
                    :class="{ 'is-active': isActive(child.slug) }"
                    :aria-current="isActive(child.slug) ? 'page' : undefined"
                  ><span class="help__nav-text">{{ child.label }}</span></NuxtLink>
                </li>
              </ul>
            </template>
            <NuxtLink
              v-else
              :to="helpLink(item.slug)"
              class="help__nav-link"
              :class="{ 'is-active': isActive(item.slug) }"
              :aria-current="isActive(item.slug) ? 'page' : undefined"
            ><span class="help__nav-text">{{ item.label }}</span></NuxtLink>
          </li>
        </ul>
      </aside>

      <!-- İçerik -->
      <section class="help__content">
        <!-- Bizimle iletişime geçin -->
        <template v-if="slug === 'iletisim'">
          <h1 class="help__lead">Bizimle iletişime geçin</h1>
          <p class="help__para">
            Müşteri Hizmetleri ekibimiz şu anda yüksek sayıda talep almaktadır, bu nedenle yanıt süremiz normalden biraz
            daha uzun olabilir. Gecikme için özür dileriz.
          </p>
          <h2 class="help__h2">İletişim</h2>
          <div class="help__cards">
            <component
              :is="card.slug ? linkComponent : 'div'"
              v-for="card in HELP_CENTER.contactCards"
              :key="card.title"
              class="help__card"
              :class="{ 'is-link': card.slug }"
              :to="card.slug ? helpLink(card.slug) : undefined"
            >
              <svg class="help__card-icon" viewBox="0 0 24 24" aria-hidden="true">
                <template v-if="card.icon === 'question'">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.3 9.2a2.8 2.8 0 015.4 1c0 1.9-2.7 2.4-2.7 4.1M12 17.6v.1" />
                </template>
                <template v-else-if="card.icon === 'mail'">
                  <rect x="3" y="6" width="18" height="12" rx="1" />
                  <path d="M3.5 6.5L12 13l8.5-6.5" />
                </template>
                <template v-else>
                  <rect x="7" y="2.5" width="10" height="19" rx="1.5" />
                  <path d="M11 18.5h2" />
                </template>
              </svg>
              <span class="help__card-title">{{ card.title }}</span>
              <span class="help__card-text">{{ card.text }}</span>
            </component>
          </div>
          <slot name="contact" />
        </template>

        <!-- Kampanya -->
        <template v-else-if="slug === 'kampanya'">
          <h1 class="help__title">Kampanya</h1>
          <div v-for="(group, gi) in HELP_CENTER.campaigns" :key="group.title" class="help__acc">
            <button type="button" class="help__acc-head" :aria-expanded="isOpen(`c${gi}`)" @click="toggleKey('open', `c${gi}`)">
              <span>{{ group.title }}</span>
              <svg class="help__chev" :class="{ 'is-open': isOpen(`c${gi}`) }" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
            </button>
            <div v-show="isOpen(`c${gi}`)" class="help__acc-body">
              <article v-for="item in group.items" :key="item.title" class="help__campaign">
                <h3 class="help__campaign-title">{{ item.title }}</h3>
                <ul class="help__campaign-lines">
                  <li v-for="(line, li) in item.lines" :key="li"><RichText :line="line" link-class="help__inline-link" /></li>
                </ul>
              </article>
            </div>
          </div>
        </template>

        <!-- Beden tabloları -->
        <template v-else-if="chart">
          <h1 class="help__title help__title--chart">{{ chart.title }}</h1>
          <div v-for="(sec, si) in chart.sections" :key="sec.title" class="help__acc">
            <button type="button" class="help__acc-head" :aria-expanded="isOpen(`s${si}`)" @click="toggleKey('open', `s${si}`)">
              <span>{{ sec.title }}</span>
              <svg class="help__chev" :class="{ 'is-open': isOpen(`s${si}`) }" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
            </button>

            <div v-show="isOpen(`s${si}`)" class="help__acc-body">
              <div class="help__unit-row">
                <label class="help__unit">
                  <span>in</span>
                  <input
                    type="checkbox"
                    class="help__switch"
                    :checked="isInch(`s${si}`)"
                    :aria-label="`${sec.title} ölçü birimi: inç`"
                    @change="toggleKey('inch', `s${si}`)"
                  />
                  <span>cm</span>
                </label>
                <a :href="`#help-measure-${si}`" class="help__measure-link" @click.prevent="scrollToMeasure(si)">Kendini nasıl ölçersin?</a>
              </div>

              <div v-for="(table, ti) in sec.tables" :key="table.title || ti" class="help__table-block">
                <h3 v-if="table.title" class="help__table-title">{{ table.title }}</h3>
                <div class="help__table-wrap">
                  <table class="help__table">
                    <thead>
                      <tr>
                        <th v-for="column in table.columns" :key="column.label" scope="col">{{ headerOf(column, isInch(`s${si}`)) }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, ri) in table.rows" :key="ri">
                        <td v-for="(value, ci) in row" :key="ci">{{ cellOf(table, ci, value, isInch(`s${si}`)) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-if="table.note" class="help__table-note">{{ table.note }}</p>
              </div>

              <div v-if="sec.faq" class="help__size-faq">
                <h2 class="help__size-faq-title">SIK SORULAN SORULAR</h2>
                <template v-for="item in sec.faq" :key="item.q">
                  <h3 class="help__size-faq-q">{{ item.q }}</h3>
                  <p class="help__size-faq-a">{{ item.a }}</p>
                </template>
              </div>

              <div :id="`help-measure-${si}`" class="help__measure">
                <h2 class="help__measure-title">Doğru Beden İçin Kendinizi Nasıl Ölçersiniz?</h2>
                <h3 class="help__measure-sub">Ayak Uzunluğu:</h3>
                <p class="help__measure-text">
                  Topuğunuz bir duvara ya da düz bir kenara dayalı olacak şekilde ayağınızı düz bir zemine koyun. Bir cetvelle
                  en uzun parmağınızın ucundan topuğunuza kadar olan mesafeyi milimetre cinsinden ölçün. En uzun parmağın her
                  zaman başparmak olmadığını unutmayın!
                </p>
                <h3 class="help__measure-sub">14 Gün İçinde Ücretsiz İade</h3>
                <p class="help__measure-text">
                  Farklı bir beden, kalıp ya da model istersen online siparişlerini gönderimden sonraki 14 gün içinde iade
                  edebilirsin. Ürünlerin giyilmemiş, yıkanmamış ve değiştirilmemiş olması yeterli. Ayrıntılar için
                  <NuxtLink to="/bilgi/iade-politikasi" class="help__inline-link">iade sayfamıza</NuxtLink>
                  göz atabilirsin.
                </p>
              </div>
            </div>
          </div>
        </template>

        <!-- SSS konu listesi -->
        <template v-else-if="slug === 'sss'">
          <h1 class="help__title">SSS</h1>
          <ul class="help__topics">
            <li v-for="child in sssChildren" :key="child.slug">
              <NuxtLink :to="helpLink(child.slug)" class="help__topic">
                <span>{{ child.label }}</span>
                <svg class="help__chev help__chev--right" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
              </NuxtLink>
            </li>
          </ul>
        </template>

        <!-- SSS soru-cevap -->
        <template v-else-if="faq">
          <h1 class="help__title">{{ pageTitle }}</h1>
          <div v-for="(item, qi) in faq" :key="item.q" class="help__acc help__acc--faq">
            <button type="button" class="help__acc-head" :aria-expanded="isOpen(`q${qi}`)" @click="toggleKey('open', `q${qi}`)">
              <span>{{ item.q }}</span>
              <svg class="help__chev" :class="{ 'is-open': isOpen(`q${qi}`) }" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
            </button>
            <div v-show="isOpen(`q${qi}`)" class="help__acc-body help__answer">
              <template v-for="(line, li) in item.a" :key="li">
                <h3 v-if="headingOf(line) !== null" class="help__answer-heading">{{ headingOf(line) }}</h3>
                <ul v-else-if="listOf(line)" class="help__answer-list">
                  <li v-for="entry in listOf(line)" :key="entry">{{ entry }}</li>
                </ul>
                <p v-else><RichText :line="richOf(line)" link-class="help__inline-link" /></p>
              </template>
            </div>
          </div>
        </template>

        <!-- İşlem Rehberi + bilgi bankasında arama -->
        <template v-else-if="slug === 'islem-rehberi'">
          <h1 class="help__title help__title--guide">İşlem Rehberi</h1>
          <section v-for="sec in HELP_CENTER.guideSections" :key="sec.title" class="help__guide">
            <h2 class="help__guide-title">{{ sec.title }}</h2>
            <p v-for="(para, pi) in sec.paras" :key="pi" class="help__guide-text"><RichText :line="para" link-class="help__inline-link" /></p>
          </section>

          <div class="help__kb">
            <template v-if="kbSearched">
              <p v-if="!kbResults.length" class="help__kb-empty">Kriterlerinize uyan yazı bulunamadı</p>
              <ul v-else class="help__kb-results">
                <li v-for="(result, ri) in kbResults" :key="ri">
                  <NuxtLink :to="helpLink(result.slug)" class="help__kb-result">
                    <span class="help__kb-page">{{ result.page }}</span>
                    <span class="help__kb-title">{{ result.title }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </template>
            <form class="help__kb-form" role="search" @submit.prevent="runSearch">
              <input v-model="kbQuery" type="search" class="help__kb-input" placeholder="Bilgi bankasında ara ..." aria-label="Bilgi bankasında ara" />
              <button type="submit" class="help__kb-btn" aria-label="Ara">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></svg>
              </button>
            </form>
          </div>
        </template>

        <!-- İçeriği henüz eklenmemiş sayfalar -->
        <template v-else>
          <h1 class="help__title">{{ pageTitle }}</h1>
          <p class="help__para help__para--muted">
            Bu bölümün içeriği henüz eklenmedi. Sorularınız için
            <NuxtLink to="/bilgi/iletisim" class="help__inline-link">bizimle iletişime geçebilirsiniz</NuxtLink>.
          </p>
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>

.help {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 24px 72px;
  color: var(--c-text);
  background: var(--c-bg);
}

/* Breadcrumb */
.help__crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  line-height: 15px;
}

.help__crumb {
  color: var(--c-text);
  text-decoration: none;
}

.help__crumb:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.help__crumb-sep {
  color: var(--c-muted-2);
}

.help__layout {
  display: grid;
  grid-template-columns: 367px minmax(0, 1026px);
  margin-top: 61px;
}

/* Sol menü */
.help__side-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
}

.help__nav,
.help__subnav {
  margin: 0;
  padding: 0;
  list-style: none;
}

.help__subnav {
  padding-left: 12px;
}

.help__nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6.4px;
  padding: 6px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  font: inherit;
  font-size: 16px;
  line-height: 24px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.help__nav-text {
  padding-bottom: 2px;
  border-bottom: 2px solid transparent;
}

.help__nav-link:hover .help__nav-text {
  border-bottom-color: var(--c-text);
}

.help__nav-link.is-active .help__nav-text {
  font-weight: 800;
  border-bottom-color: var(--c-text);
}

.help__chev {
  flex: none;
  width: 12.8px;
  height: 12.8px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.2s ease;
}

.help__chev.is-open {
  transform: rotate(180deg);
}

.help__chev--right {
  transform: rotate(180deg);
}

/* İçerik ortak */
.help__content {
  min-width: 0;
}

.help__title {
  margin: 0 0 25px;
  font-size: 32px;
  font-weight: 500;
  line-height: 38px;
}

.help__title--chart {
  margin-bottom: 32px;
}

.help__lead {
  margin: 0 0 11.2px;
  font-size: 16px;
  font-weight: 800;
}

.help__para {
  margin: 0 0 16px;
  font-size: 16px;
  line-height: 1.65;
}

.help__para--muted {
  color: var(--c-muted-2);
}

.help__h2 {
  margin: 8px 0 17.6px;
  font-size: 24.3px;
  font-weight: 400;
}

:deep(.help__inline-link) {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* İletişim kartları */
.help__cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.help__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-height: 180.8px;
  padding: 25.6px 19.2px;
  color: var(--c-text);
  background: var(--c-surface-2);
  text-align: center;
  text-decoration: none;
}

.help__card.is-link:hover .help__card-title {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.help__card-icon {
  width: 32px;
  height: 32px;
  fill: none;
  stroke: var(--c-ink);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.help__card-title {
  font-size: 16px;
  font-weight: 800;
}

.help__card-text {
  font-size: 12.8px;
  line-height: 1.55;
}

/* Açılır bölümler */
.help__acc {
  border-bottom: 1px solid var(--c-line);
}

.help__acc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 20.8px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.help__acc-head:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 2px;
}

.help__acc-body {
  padding-bottom: 24px;
}

/* Kampanyalar */
.help__campaign + .help__campaign {
  margin-top: 48px;
}

.help__campaign-title {
  margin: 0 0 11.2px;
  font-size: 16px;
  font-weight: 700;
}

.help__campaign-lines {
  margin: 0;
  padding-left: 20px;
  list-style: none;
  font-size: 16px;
  line-height: 1.65;
}

/* SSS */
.help__answer p {
  margin: 0 0 14.4px;
  font-size: 16px;
  line-height: 1.65;
}

.help__answer-heading {
  margin: 0 0 14.4px;
  font-size: 16px;
  font-weight: 800;
}

.help__answer-list {
  margin: 0 0 14.4px;
  padding-left: 20px;
  list-style: none;
  font-size: 16px;
  line-height: 1.65;
}

.help__title--guide {
  margin-bottom: 24px;
}

.help__guide {
  margin-bottom: 40px;
}

.help__guide-title {
  margin: 0 0 9.6px;
  font-size: clamp(20.5px, 1vw + 15.4px, 29.4px);
  font-weight: 700;
}

.help__guide-text {
  margin: 0 0 16px;
  font-size: 14.1px;
  line-height: 1.7;
}

.help__guide-text strong,
:deep(.help__inline-link.is-bold) {
  font-weight: 800;
}

.help__kb-empty {
  margin: 0 0 24px;
  font-size: 14.1px;
}

.help__kb-results {
  margin: 0 0 24px;
  padding: 0;
  list-style: none;
}

.help__kb-result {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9.6px 0;
  color: var(--c-text);
  border-bottom: 1px solid var(--c-line);
  text-decoration: none;
}

.help__kb-page {
  color: var(--c-muted);
  font-size: 10.9px;
}

.help__kb-title {
  font-size: 14.1px;
  font-weight: 700;
}

.help__kb-result:hover .help__kb-title {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.help__kb-form {
  display: flex;
  max-width: 1026.4px;
}

.help__kb-input {
  flex: 1;
  min-width: 0;
  height: 48px;
  padding: 0 16px;
  color: var(--c-text);
  border: 1px solid var(--c-line-strong);
  border-right: 0;
  border-radius: 3px 0 0 3px;
  font: inherit;
  font-size: 14.1px;
}

.help__kb-input::placeholder {
  color: var(--c-disabled-text);
}

.help__kb-input:focus {
  border-color: var(--c-ink);
  outline: none;
}

.help__kb-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 53.6px;
  height: 48px;
  color: #fff;
  background: var(--c-dark);
  border: 0;
  border-radius: 0 3px 3px 0;
  cursor: pointer;
}

.help__kb-btn:hover {
  background: var(--c-black);
}

.help__kb-btn svg {
  width: 14.4px;
  height: 14.4px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
}

.help__topics {
  margin: 0;
  padding: 0;
  list-style: none;
}

.help__topic {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 66px;
  padding: 0;
  color: var(--c-text);
  border-bottom: 1px solid var(--c-line);
  font-size: 16px;
  font-weight: 400;
  text-decoration: none;
}

.help__topic:hover span {
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* Beden tabloları */
.help__unit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 993.6px;
  margin-bottom: 24px;
}

.help__unit {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  cursor: pointer;
}

/* Gri anahtar: düğme solda = cm, sağda = in */
.help__switch {
  position: relative;
  width: 56px;
  height: 30.4px;
  margin: 0;
  background: #6b6b6b;
  border-radius: 19px;
  appearance: none;
  cursor: pointer;
}

.help__switch::after {
  content: '';
  position: absolute;
  top: 3.2px;
  left: 3.2px;
  width: 24px;
  height: 24px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s ease;
}

.help__switch:checked::after {
  transform: translateX(32px);
}

.help__switch:focus-visible {
  outline: 2px solid #111;
  outline-offset: 2px;
}

.help__measure-link {
  color: var(--c-text);
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.help__table-block + .help__table-block {
  margin-top: 24px;
}

.help__table-title {
  margin: 0 0 9.6px;
  font-size: 13.4px;
  font-weight: 700;
}

.help__table-wrap {
  max-width: 993.6px;
  overflow-x: auto;
}

.help__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
  text-align: center;
}

.help__table th {
  height: 56px;
  padding: 6.4px 9.6px;
  color: #fff;
  background: var(--c-black);
  border: 1px solid var(--c-muted-2);
  font-weight: 700;
}

.help__table td {
  height: 56px;
  padding: 6.4px 9.6px;
  border: 1px solid var(--c-line);
}

.help__table tbody tr:nth-child(even) td {
  background: var(--c-surface-2);
}

.help__table-note {
  margin: 9.6px 0 0;
  color: var(--c-muted-2);
  font-size: 12.2px;
}

.help__size-faq,
.help__measure {
  max-width: 993.6px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--c-line);
}

.help__size-faq-title {
  margin: 0 0 9.6px;
  font-size: 20.5px;
  font-weight: 700;
}

.help__size-faq-q {
  margin: 0 0 4.8px;
  font-size: 16px;
  font-weight: 700;
  text-transform: uppercase;
}

.help__size-faq-a {
  margin: 0 0 16px;
  font-size: 16px;
  line-height: 1.5;
}

.help__measure-title {
  margin: 0 0 11.2px;
  font-size: 19.2px;
  font-weight: 700;
}

.help__measure-sub {
  margin: 0 0 4.8px;
  font-size: 16px;
  font-weight: 700;
}

.help__measure-text {
  margin: 0 0 24px;
  font-size: 16px;
  line-height: 1.5;
}

.help__nav-link:focus-visible,
.help__crumb:focus-visible,
.help__card:focus-visible,
.help__topic:focus-visible,
:deep(.help__inline-link:focus-visible),
.help__measure-link:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 2px;
}

@media (max-width: 1100px) {
  .help {
    padding: 11.2px 16px 56px;
  }

  .help__layout {
    grid-template-columns: 1fr;
    gap: 32px;
    margin-top: 32px;
  }

  .help__title {
    margin-bottom: 32px;
  }

  .help__cards {
    grid-template-columns: 1fr;
  }
}
</style>
