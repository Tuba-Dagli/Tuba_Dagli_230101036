<script setup lang="ts">
// Organism: koyu footer — açılır bağlantı bölümleri, e-bülten, sosyal bağlantılar, ülke seçimi
const groups = FOOTER_GROUPS
const legal = LEGAL_LINKS
const toast = useToast()
const open = ref<Record<string, boolean>>({})

// Orijinal sitenin footer'ındaki resmî hesaplar
const socials: Array<{ label: string; href: string; icon: 'facebook' | 'instagram' | 'x' | 'youtube' }> = [
  { label: 'Facebook', href: 'https://www.facebook.com/VansEurope', icon: 'facebook' },
  { label: 'Instagram', href: 'https://www.instagram.com/vans.turkiye/', icon: 'instagram' },
  { label: 'X', href: 'https://x.com/vans_europe', icon: 'x' },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCnJ0mt5Cgx4ER_LhTijG_4A', icon: 'youtube' }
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

    <!-- Alt satır: orijinaldeki gibi solda sosyal simgeler ve bayraklı ülke seçimi, sağda şirket adresi -->
    <div class="footer__bottom">
      <div class="footer__meta">
        <ul class="footer__social">
          <li v-for="social in socials" :key="social.label">
            <a :href="social.href" target="_blank" rel="noopener noreferrer" :aria-label="`${social.label} (yeni sekmede açılır)`">
              <AppIcon :name="social.icon" :size="18" />
            </a>
          </li>
        </ul>
        <NuxtLink to="/ulke-secimi" class="visually-hidden">Türkiye / Lokasyon Seç</NuxtLink>
        <NuxtLink to="/ulke-secimi" class="footer__country">
          <svg class="footer__flag" viewBox="0 0 30 20" aria-hidden="true">
            <rect width="30" height="20" rx="2" fill="#e30a17" />
            <circle cx="11" cy="10" r="5" fill="#fff" />
            <circle cx="12.3" cy="10" r="4" fill="#e30a17" />
            <path d="M16.6 10l4.1-1.3-2.5 3.5V7.8l2.5 3.5z" fill="#fff" />
          </svg>
          <span>TR</span>
          <span aria-hidden="true">|</span>
          <span>Ülke Seçimi</span>
        </NuxtLink>
      </div>
      <p class="footer__address">VF Ege Giyim Sanayi ve Ticaret Ltd. Şti. Akdeniz Mahallesi, Halit Ziya Bulvarı No: 1, The Mercer Kat:6 Daire: 35, 35210 Konak / İzmir</p>
      <a class="footer__rnd" href="https://www.rndecommerce.com" target="_blank" rel="noopener noreferrer">RND E-ticaret Fulfillment</a>
    </div>
    <!-- Yasal bağlantılar orijinalde yalnızca mobil görünümde footer'ın altında yer alır -->
    <ul class="footer__legal">
      <li v-for="link in legal" :key="link.to">
        <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
      </li>
    </ul>
  </footer>
</template>

<style scoped>
.footer {
  color: #f3f3f3;
  background: var(--c-footer);
}

.footer__main {
  display: grid;
  /* Orijinaldeki gibi e-bülten, bağlantı bölümlerinin altında aynı sütundadır */
  grid-template-columns: clamp(340px, 26.6vw, 408px);
  gap: 24px;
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
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: end;
  gap: 16px 40px;
  padding: 40px var(--page-pad) 32px;
}

.footer__meta {
  display: grid;
  gap: 14px;
}

.footer__social {
  display: flex;
  gap: 22px;
  margin: 0;
  padding: 0 0 0 4px;
  list-style: none;
}

.footer__social a {
  display: grid;
  place-items: center;
  color: #f3f3f3;
}

.footer__social a:hover {
  opacity: 0.7;
}

.footer__country {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #f3f3f3;
  font-size: 14px;
  text-decoration: none;
}

.footer__flag {
  width: 30px;
  height: 20px;
  margin-right: 4px;
}

.footer__address {
  margin: 0;
  padding-right: 80px;
  color: #f3f3f3;
  font-size: 15px;
  line-height: 20px;
  text-align: right;
}

.footer__rnd {
  color: #f3f3f3;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.footer__legal {
  display: none;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
  padding: 0 var(--page-pad) 24px;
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

  .footer__bottom {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
  }

  .footer__address {
    padding-right: 0;
    font-size: 13px;
    text-align: left;
  }

  .footer__legal {
    display: flex;
  }
}
</style>
