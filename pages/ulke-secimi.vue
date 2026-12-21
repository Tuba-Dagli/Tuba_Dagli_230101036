<script setup lang="ts">
// Ülke seçimi (SSG): bu klon yalnızca Türkiye mağazasını içerir
const toast = useToast()
const regions = [
  { name: 'Avrupa', countries: ['Almanya', 'Fransa', 'Hollanda', 'İspanya', 'İtalya', 'Birleşik Krallık'] },
  { name: 'Amerika', countries: ['ABD', 'Kanada', 'Meksika', 'Brezilya'] },
  { name: 'Asya Pasifik', countries: ['Japonya', 'Güney Kore', 'Avustralya', 'Singapur'] }
]

function choose(country: string): void {
  toast.info(`${country} mağazası bu eğitim projesinde yer almıyor.`)
}

usePageSeo({ title: 'Ülke Seçimi', description: 'Alışveriş yapmak istediğin ülkeyi seç.' })
</script>

<template>
  <section class="countries">
    <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Ülke Seçimi' }]" />
    <AppHeading :level="1" variant="page" class="countries__title">Ülke Seçimi</AppHeading>
    <div class="countries__current">
      <AppIcon name="globe" :size="22" />
      <p>Şu an <strong>Türkiye (TR)</strong> mağazasındasın · Para birimi: TL</p>
      <AppButton to="/" size="sm">Alışverişe devam et</AppButton>
    </div>
    <div class="countries__grid">
      <div v-for="region in regions" :key="region.name">
        <h2>{{ region.name }}</h2>
        <ul>
          <li v-for="country in region.countries" :key="country">
            <button type="button" @click="choose(country)">{{ country }}</button>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.countries {
  padding: 16px var(--page-pad) 64px;
}

.countries__title {
  margin: 8px 0 20px;
}

.countries__current {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  padding: 16px;
  background: var(--c-surface);
}

.countries__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.countries__grid h2 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
}

.countries__grid ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.countries__grid button {
  padding: 6px 0;
  background: none;
  border: 0;
  font-size: 15px;
}

.countries__grid button:hover {
  text-decoration: underline;
}

@media (max-width: 767px) {
  .countries__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
