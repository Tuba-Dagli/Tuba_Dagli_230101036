<script setup lang="ts">
// Ülke seçimi (SSG): orijinaldeki gibi bayraklı ülke listesi; bu klon yalnızca Türkiye mağazasını içerir
import { COUNTRIES } from '~/content/countries'

// Bayraklar flag-icons paketinden (MIT); yalnızca listedeki ülkelerin dosyaları siteye girer
const flags = import.meta.glob<string>(
  '/node_modules/flag-icons/flags/4x3/{al,au,at,br,be,ca,cz,cn,dk,fi,fr,de,hk,ie,it,lv,lt,lu,my,mx,nl,pl,pt,gb,sg,es,se,ch,tr,us}.svg',
  { eager: true, query: '?url', import: 'default' }
)
const countries = COUNTRIES.map((country) => ({
  ...country,
  flag: flags[`/node_modules/flag-icons/flags/4x3/${country.code}.svg`] ?? '',
  languageText: country.languages.join('  ')
}))

const toast = useToast()

function choose(code: string, name: string): void {
  if (code === 'tr') void navigateTo('/')
  else toast.info(`${name} mağazası bu eğitim projesinde yer almıyor.`)
}

usePageSeo({ title: 'Ülke ve Dil Seçimi', description: 'Alışveriş yapmak istediğin ülkeyi ve dili seç.' })
</script>

<template>
  <section class="countries">
    <AppHeading :level="1" variant="page">Ülkenizi seçin</AppHeading>
    <p class="countries__lead">
      Aşağıdaki etiketleri kullanarak ülkenizi ve dilinizi seçin. Bu, yerel para biriminizde doğru fiyatları, teslimat sürelerini ve varış
      noktanıza gönderim maliyetlerini görmenizi sağlayacaktır.
    </p>
    <ul class="countries__grid">
      <li v-for="country in countries" :key="country.code">
        <button type="button" class="countries__item" @click="choose(country.code, country.name)">
          <img :src="country.flag" alt="" width="16" height="12" loading="lazy" />
          <span class="countries__name">{{ country.name }}</span>
          <span class="countries__lang">{{ country.languageText }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.countries {
  padding: 40px var(--page-pad) 24px;
}

.countries__lead {
  max-width: 860px;
  margin: 8px 0 12px;
  font-size: 13px;
  line-height: 18px;
}

.countries__grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 20px 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.countries__item {
  display: grid;
  grid-template-columns: 16px auto;
  gap: 0 16px;
  align-items: center;
  padding: 0;
  color: var(--c-text);
  background: none;
  border: 0;
  text-align: left;
}

.countries__item:hover .countries__name {
  text-decoration: underline;
}

.countries__item img {
  grid-row: 1 / 3;
}

.countries__name {
  font-size: 16px;
  line-height: 22px;
}

.countries__lang {
  font-size: 13px;
  line-height: 18px;
  white-space: pre-wrap;
}

@media (max-width: 1023px) {
  .countries__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 575px) {
  .countries__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
