// Herkese açık sayfalar için başlık, açıklama ve Open Graph etiketleri
import type { MaybeRefOrGetter } from 'vue'

// Paylaşım görseli verilmeyen sayfalar için varsayılan Open Graph görseli (Unsplash Lisansı)
const DEFAULT_OG_IMAGE = 'https://images.unsplash.com/photo-1553247407-23251ce81f59?auto=format&fit=crop&w=1200&h=630&q=75'

interface PageSeoInput {
  title: string
  description: string
  image?: string
  type?: 'website' | 'product' | 'article'
}

export function usePageSeo(input: MaybeRefOrGetter<PageSeoInput>) {
  const config = useRuntimeConfig()
  const route = useRoute()
  const value = computed(() => toValue(input))

  useSeoMeta({
    title: () => value.value.title,
    description: () => value.value.description,
    ogTitle: () => `${value.value.title} • ${SITE_NAME}`,
    ogDescription: () => value.value.description,
    ogType: () => (value.value.type === 'product' ? 'website' : (value.value.type ?? 'website')),
    ogImage: () => toAbsoluteUrl(value.value.image ?? DEFAULT_OG_IMAGE, config.public.siteUrl),
    ogUrl: () => `${config.public.siteUrl}${route.path}`,
    twitterCard: 'summary_large_image'
  })

  const canonical = computed(() => `${config.public.siteUrl}${route.path}`)
  useHead({ link: [{ rel: 'canonical', href: canonical }] })
}
