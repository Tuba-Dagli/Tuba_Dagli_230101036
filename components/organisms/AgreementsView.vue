<script setup lang="ts">
// Organism: Kullanıcı Sözleşmeleri: solda menü (aktif sayfa siyah kutu), sağda metin.
// Metin blokları: başlıklar, paragraf, girintili satırlar, maddeler, etiketli satırlar, tablo ve sayfa içi bağlantılar.
import { AGREEMENTS } from '~/content/agreements'

const props = defineProps<{ slug: string }>()

const nav = AGREEMENTS.nav
const page = computed(() => AGREEMENTS.pages[props.slug] ?? AGREEMENTS.pages[nav[0]?.slug ?? ''])
const navLabel = computed(() => nav.find((item) => item.slug === props.slug)?.label)

function scrollTo(target: string): void {
  document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="legal">
    <aside class="legal__side" aria-label="Kullanıcı Sözleşmeleri menüsü">
      <p class="legal__side-title">Kullanıcı Sözleşmeleri</p>
      <ul class="legal__nav">
        <li v-for="item in nav" :key="item.slug">
          <NuxtLink
            :to="`/sozlesmeler/${item.slug}`"
            class="legal__nav-link"
            :class="{ 'is-active': item.slug === slug }"
            :aria-current="item.slug === slug ? 'page' : undefined"
          >{{ item.label }}</NuxtLink>
        </li>
      </ul>
    </aside>

    <article v-if="page" class="legal__content" :class="{ 'is-compact': page.compact }" :aria-label="navLabel">
      <h1 v-if="page.title" class="legal__title" :class="{ 'is-plain': page.plainTitle }">{{ page.title }}</h1>

      <template v-for="(block, bi) in page.blocks" :key="bi">
        <h2 v-if="block.h2" :id="block.id" class="legal__h2">{{ block.h2 }}</h2>
        <h3 v-else-if="block.h3" :id="block.id" class="legal__h3"><RichText :line="block.h3" link-class="legal__link legal__link--plain" /></h3>
        <h4 v-else-if="block.h4" :id="block.id" class="legal__h4">{{ block.h4 }}</h4>
        <h4 v-else-if="block.h4u" class="legal__h4 legal__h4--underline">{{ block.h4u }}</h4>
        <h4 v-else-if="block.h5" class="legal__h5">{{ block.h5 }}</h4>
        <hr v-else-if="block.hr" class="legal__hr" />

        <ul v-else-if="block.links" class="legal__jump">
          <li v-for="link in block.links" :key="link.target ?? link.text">
            <a :href="`#${link.target}`" class="legal__jump-link" @click.prevent="link.target && scrollTo(link.target)">{{ link.text }}</a>
          </li>
        </ul>

        <p v-else-if="block.p" class="legal__p" :class="{ 'is-indent': block.indent, 'is-numbered': block.numbered }">
          <RichText :line="block.p" link-class="legal__link" />
        </p>

        <div v-else-if="block.lines" class="legal__lines" :class="{ 'is-deep': block.deep, 'is-flat': block.flat }">
          <p v-for="(line, li) in block.lines" :key="li"><RichText :line="line" link-class="legal__link" /></p>
        </div>

        <ul v-else-if="block.bullets" class="legal__bullets">
          <li v-for="item in block.bullets" :key="item">{{ item }}</li>
        </ul>

        <dl v-else-if="block.kv" class="legal__kv" :class="{ 'is-plain': block.plain }">
          <div v-for="[label, value] in block.kv" :key="label" class="legal__kv-row">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>

        <div v-else-if="block.table" class="legal__table-wrap" :class="{ 'is-narrow': block.table.narrow }">
          <table class="legal__table" :class="{ 'is-centered': block.table.centered }">
            <thead>
              <tr>
                <th v-for="head in block.table.head" :key="head" scope="col">{{ head }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, ri) in block.table.rows" :key="ri">
                <td v-for="(cell, ci) in row" :key="ci">
                  <template v-if="Array.isArray(cell)">
                    <p v-for="item in cell" :key="item" class="legal__cell-item">• {{ item }}</p>
                  </template>
                  <template v-else>{{ cell }}</template>
                </td>
              </tr>
              <tr v-for="line in block.table.footer ?? []" :key="line">
                <td :colspan="block.table.head.length">{{ line }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-else-if="block.pending" class="legal__pending">{{ block.pending }}</p>
      </template>
    </article>
  </div>
</template>

<style scoped>

.legal {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 40px;
  padding: 32px 80px 64px;
  color: var(--c-text);
  background: var(--c-bg);
}

/* Sol menü */
.legal__side-title {
  margin: 0 0 24px;
  font-size: 16.6px;
  font-weight: 800;
}

.legal__nav {
  margin: 0;
  padding: 0;
  list-style: none;
}

.legal__nav li + li {
  margin-top: 6.4px;
}

.legal__nav-link {
  display: block;
  padding: 6.4px 10.4px;
  color: var(--c-text);
  font-size: 16px;
  line-height: 1.15;
  text-decoration: none;
}

.legal__nav-link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.legal__nav-link.is-active {
  color: #fff;
  background: var(--c-black);
  font-weight: 500;
  text-decoration: none;
}

/* Metin */
.legal__content {
  min-width: 0;
  font-size: 13px;
  color: var(--c-text);
  line-height: 1.5;
}

.legal__title {
  margin: 0 0 24px;
  color: var(--c-text);
  font-size: clamp(24px, 1.5vw + 8px, 30px);
  font-weight: 500;
}

.legal__title.is-plain {
  font-weight: 400;
}

.legal__h2 {
  margin: 24px 0 11.2px;
  font-size: 13px;
  font-weight: 700;
}

.legal__h2:first-child {
  margin-top: 0;
}

.legal__h3 {
  margin: 19.2px 0 8px;
  font-size: 16px;
  font-weight: 600;
}

.legal__h4 {
  margin: 17.6px 0 8px;
  font-size: 12.8px;
  font-weight: 600;
}

.legal__h4--underline {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.legal__h5 {
  margin: 17.6px 0 6.4px;
  font-size: 12.8px;
  font-weight: 800;
}

.legal__p {
  margin: 0 0 14.4px;
}

.legal__p.is-indent {
  padding-left: 36px;
  margin-bottom: 3.2px;
}

.is-compact .legal__p {
  margin-bottom: 11.2px;
  font-size: 12.5px;
}

.legal__lines {
  margin: 0 0 14.4px;
  padding-left: 36px;
}

.legal__lines p {
  margin: 0 0 11.2px;
}

.legal__lines.is-deep {
  padding-left: 72px;
}

.legal__lines.is-flat {
  padding-left: 0;
  font-size: 12.5px;
}

.legal__lines.is-flat p {
  margin: 0;
}

.legal__bullets {
  margin: 0 0 14.4px;
  padding-left: 36px;
}

.legal__bullets li {
  margin-bottom: 6.4px;
}

.legal__kv {
  margin: 0 0 17.6px;
}

.legal__kv-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4.8px;
  margin-bottom: 3.2px;
}

.legal__kv dt {
  font-weight: 700;
}

.legal__kv dd {
  margin: 0;
}

.legal__kv.is-plain .legal__kv-row {
  margin-bottom: 8px;
}

:deep(.legal__link) {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

:deep(.legal__link--plain) {
  text-decoration: none;
}

:deep(.legal__link--plain:hover) {
  text-decoration: underline;
}

.legal__jump {
  margin: 24px 0 8px;
  padding: 0;
  list-style: none;
}

.legal__jump-link {
  display: block;
  margin-bottom: 8px;
  color: var(--c-ink);
  font-size: 18.6px;
  font-weight: 600;
  text-decoration: none;
}

.legal__jump-link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.legal__hr {
  margin: 16px 0;
  border: 0;
  border-top: 1px solid var(--c-line);
}

/* Tablolar */
.legal__table-wrap {
  margin: 8px 0 19.2px;
  overflow-x: auto;
}

.legal__table-wrap.is-narrow {
  max-width: 649.6px;
}

.legal__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.8px;
}

.legal__table th,
.legal__table td {
  padding: 11.2px 9.6px;
  border: 1px solid var(--c-muted-2);
  text-align: left;
  vertical-align: middle;
}

.legal__table-wrap.is-narrow th,
.legal__table-wrap.is-narrow td {
  border-color: var(--c-line);
}

.legal__table th {
  font-weight: 700;
}

.legal__table.is-centered {
  max-width: 832px;
  font-size: 12.2px;
  line-height: 1.9;
}

.legal__table.is-centered th,
.legal__table.is-centered td {
  text-align: center;
}

.legal__cell-item {
  margin: 0 0 16px;
}

.legal__cell-item:last-child {
  margin-bottom: 0;
}

.legal__pending {
  padding: 9.6px 11.2px;
  color: var(--c-muted-2);
  background: var(--c-surface-2);
}

.legal__nav-link:focus-visible,
:deep(.legal__link:focus-visible),
.legal__jump-link:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 2px;
}

@media (max-width: 1000px) {
  .legal {
    grid-template-columns: 1fr;
    gap: 24px;
    padding: 24px 16px 48px;
  }

  .legal__lines,
  .legal__bullets {
    padding-left: 16px;
  }

  .legal__lines.is-deep {
    padding-left: 32px;
  }
}
</style>
