<script setup lang="ts">
// Organism: koyu footer — açılır bağlantı bölümleri, e-bülten, sosyal bağlantılar, ülke seçimi
const groups = FOOTER_GROUPS
const legal = LEGAL_LINKS
const toast = useToast()
const open = ref<Record<string, boolean>>({})

// Orijinal sitenin footer'ındaki resmî hesaplar
const socials: Array<{ label: string; href: string; icon: 'facebook' | 'camera' | 'play' | 'chat' }> = [
  { label: 'Facebook', href: 'https://www.facebook.com/VansEurope', icon: 'facebook' },
  { label: 'Instagram', href: 'https://www.instagram.com/vans.turkiye/', icon: 'camera' },
  { label: 'X', href: 'https://x.com/vans_europe', icon: 'chat' },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCnJ0mt5Cgx4ER_LhTijG_4A', icon: 'play' }
]

// Demo: e-bülten kaydı hiçbir yere gönderilmez, yalnızca bildirim gösterilir.
function subscribe(email: string): void {
  toast.success(`${email} e-bültene kaydedildi (demo — e-posta gönderilmez).`)
}
</script>

<template>
  <footer class="footer">
    <div class="footer__main">
      <div class="footer__sections">
        <AccordionItem v-for="group in groups" :key="group.label" v-model:open="open[group.label]" :title="group.label" dark>
          <ul class="footer__links">
            <li v-for="link in group.children" :key="link.to">
              <NuxtLink :to="link.to" class="footer__link">{{ link.label }}</NuxtLink>
            </li>
          </ul>
        </AccordionItem>
      </div>
      <NewsletterForm dark class="footer__newsletter" @subscribe="subscribe" />
    </div>

    <div class="footer__bottom">
      <ul class="footer__social">
        <li v-for="social in socials" :key="social.label">
          <a :href="social.href" target="_blank" rel="noopener noreferrer" :aria-label="`${social.label} (yeni sekmede açılır)`">
            <AppIcon :name="social.icon" :size="22" />
          </a>
        </li>
      </ul>
      <NuxtLink to="/ulke-secimi" class="footer__location">Türkiye / Lokasyon Seç</NuxtLink>
      <NuxtLink to="/ulke-secimi" class="footer__country">
        <AppIcon name="globe" :size="18" />
        <span>TR</span>
        <span aria-hidden="true">|</span>
        <span>Ülke Seçimi</span>
      </NuxtLink>
      <ul class="footer__legal">
        <li v-for="link in legal" :key="link.to">
          <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
        </li>
      </ul>
    </div>
    <div class="footer__company">
      <p>VF Ege Giyim Sanayi ve Ticaret Ltd. Şti. Akdeniz Mahallesi, Halit Ziya Bulvarı No: 1, The Mercer Kat:6 Daire: 35, 35210 Konak / İzmir</p>
      <a href="https://www.rndecommerce.com" target="_blank" rel="noopener noreferrer">RND E-ticaret Fulfillment</a>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  color: #f3f3f3;
  background: var(--c-dark);
}

.footer__main {
  display: grid;
  grid-template-columns: minmax(0, 407px) minmax(0, 407px);
  justify-content: space-between;
  gap: 32px;
  padding: 24px var(--page-pad) 0;
}

.footer__links {
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer__link {
  display: inline-block;
  padding: 3px 0 4px;
  color: #f3f3f3;
  font-size: 16px;
  line-height: 21px;
  text-decoration: none;
}

.footer__link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.footer__newsletter {
  padding-top: 12px;
}

.footer__bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 32px;
  padding: 40px var(--page-pad) 24px;
}

.footer__social {
  display: flex;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer__social a {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  color: #f3f3f3;
  border: 1px solid rgba(243, 243, 243, 0.4);
  border-radius: 50%;
}

.footer__social a:hover {
  color: var(--c-dark);
  background: #f3f3f3;
}

.footer__country {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #f3f3f3;
  font-size: 14px;
  text-decoration: none;
}

.footer__location {
  color: #f3f3f3;
  font-size: 14px;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.footer__company {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  padding: 16px var(--page-pad) 24px;
  color: #cfcfcf;
  font-size: 12px;
  line-height: 18px;
  border-top: 1px solid rgba(243, 243, 243, 0.15);
}

.footer__company p {
  margin: 0;
}

.footer__company a {
  color: #cfcfcf;
}

.footer__legal {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer__legal a {
  color: #cfcfcf;
  font-size: 12px;
  text-decoration: none;
}

.footer__legal a:hover {
  color: #fff;
  text-decoration: underline;
}

@media (max-width: 1023px) {
  .footer__main {
    grid-template-columns: minmax(0, 1fr);
    max-width: 455px;
  }
}
</style>
