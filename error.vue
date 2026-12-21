<script setup lang="ts">
// Genel hata sayfası: 404 (sayfa/ürün bulunamadı) ve diğer hatalar
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

// Hedef sitedeki gibi tam genişlik, kırmızı tonlu bir fotoğraf üzerinde büyük başlık (Unsplash Lisansı)
const BACKGROUND = 'https://images.unsplash.com/photo-1569135579442-d37b7a0ea74e?auto=format&fit=crop&w=1920&q=70'

const notFound = computed(() => props.error.statusCode === 404)
const title = computed(() => (notFound.value ? 'Sayfa bulunamadı' : 'Bir şeyler ters gitti'))
const message = computed(() =>
  notFound.value
    ? props.error.statusMessage && props.error.statusMessage !== 'Page Not Found'
      ? `${props.error.statusMessage}. Bağlantı eskimiş ya da ürün kaldırılmış olabilir.`
      : 'Aradığın sayfa ya da dosya mevcut değil veya başka bir yere taşınmış olabilir.'
    : 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar dene.'
)

// Hata sayfası app.vue yerine çizildiği için başlık şablonu ve ortak katmanlar burada da eklenir
useHead({ titleTemplate: (title?: string) => (title ? `${title} • ${SITE_NAME}` : SITE_NAME) })
useSeoMeta({ title: () => (notFound.value ? 'Sayfa bulunamadı' : 'Hata'), robots: 'noindex' })

const goHome = (): Promise<void> => clearError({ redirect: '/' })
const retry = (): void => {
  if (import.meta.client) window.location.reload()
}
</script>

<template>
  <NuxtLayout name="default">
    <section class="error-page">
      <img :src="BACKGROUND" alt="" class="error-page__bg" aria-hidden="true" />
      <div class="error-page__body">
        <p class="error-page__code">Hata {{ error.statusCode }}</p>
        <AppHeading :level="1" variant="display" class="error-page__title">{{ title }}</AppHeading>
        <p class="error-page__text">{{ message }}</p>
        <div class="error-page__actions">
          <AppButton variant="outline" class="error-page__btn" @click="goHome">Ana Sayfaya Dön</AppButton>
          <AppButton v-if="!notFound" variant="outline" class="error-page__btn" @click="retry">Tekrar dene</AppButton>
          <AppButton v-else variant="outline" class="error-page__btn" to="/kampanya/yeni-gelenler" @click="clearError()">Yeni gelenlere göz at</AppButton>
        </div>
      </div>
    </section>
  </NuxtLayout>
  <AppOverlays />
</template>

<style scoped>
.error-page {
  position: relative;
  display: grid;
  align-items: start;
  min-height: 75vh;
  overflow: hidden;
  color: #fff;
  background: #7a0b0b;
}

.error-page__bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.55;
  mix-blend-mode: luminosity;
}

.error-page::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(176, 18, 18, 0.55);
}

.error-page__body {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: start;
  gap: 16px;
  max-width: 720px;
  padding: 56px var(--page-pad);
}

.error-page__code {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.error-page__title {
  text-transform: uppercase;
}

.error-page__text {
  max-width: 520px;
  font-size: 16px;
  line-height: 24px;
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.error-page__actions .error-page__btn {
  color: #fff;
  background: transparent;
  border-color: #fff;
}

.error-page__actions .error-page__btn:hover {
  color: var(--c-text);
  background: #fff;
}
</style>
