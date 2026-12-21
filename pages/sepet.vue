<script setup lang="ts">
// Sepet (CSR): satırlar, adet değişikliği, tutarlar, ücretsiz kargo eşiği
import { FREE_SHIPPING_LIMIT } from '~/utils/checkout'

const cart = useCartStore()
const auth = useAuthStore()

const progress = computed(() => Math.min(100, (cart.totals.subtotal / FREE_SHIPPING_LIMIT) * 100))
const remainingText = computed(() => formatPrice(cart.remainingForFreeShipping))
const checkoutTo = computed(() => (auth.isLoggedIn ? '/odeme/adres' : '/giris?redirect=%2Fodeme%2Fadres'))

useSeoMeta({ title: 'Sepetim', robots: 'noindex' })
</script>

<template>
  <section class="page-section cart-page">
    <AppHeading :level="1" variant="page" class="cart-page__title">Sepet <span class="cart-page__count">({{ cart.count }} adet)</span></AppHeading>

    <div v-if="!cart.hydrated" class="state-center"><AppSpinner /></div>
    <EmptyState v-else-if="cart.isEmpty" icon="cart" title="Alışveriş sepetiniz boş!" text="Beğendiğin ürünleri sepete ekleyerek alışverişe başlayabilirsin.">
      <AppButton to="/">Alışverişe devam et</AppButton>
    </EmptyState>

    <div v-else class="cart-page__layout">
      <div>
        <div class="cart-page__shipping">
          <p v-if="cart.remainingForFreeShipping > 0">Ücretsiz kargo için <strong>{{ remainingText }}</strong> daha ekle.</p>
          <p v-else><AppIcon name="truck" :size="18" /> Siparişinde kargo bedava!</p>
          <div class="cart-page__bar"><span :style="{ width: `${progress}%` }"></span></div>
        </div>
        <ul class="cart-page__items">
          <li v-for="item in cart.items" :key="item.key">
            <CartItemRow :item="item" @quantity="cart.updateQuantity(item.key, $event)" @remove="cart.remove(item.key)" />
          </li>
        </ul>
        <NuxtLink to="/" class="cart-page__continue"><AppIcon name="chevron-left" :size="16" /> Alışverişe devam et</NuxtLink>
      </div>

      <aside class="cart-page__summary">
        <h2>Sipariş Özeti</h2>
        <OrderTotals
          :subtotal="cart.totals.subtotal"
          :discount="cart.totals.discount"
          :shipping-fee="cart.totals.shippingFee"
          :total="cart.totals.total"
          shipping-label="Kargo (standart)"
        />
        <AppButton :to="checkoutTo" block size="lg">Ödemeye Geç</AppButton>
        <p v-if="!auth.isLoggedIn" class="cart-page__hint">Siparişini tamamlamak için giriş yapman istenecek.</p>
        <ul class="cart-page__trust">
          <li><AppIcon name="lock" :size="16" /> Güvenli ödeme (demo)</li>
          <li><AppIcon name="return" :size="16" /> 14 gün içinde ücretsiz iade</li>
        </ul>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.cart-page__title {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line);
  font-weight: 600;
}

.cart-page__count {
  font-size: 16px;
  font-weight: 400;
}

.cart-page__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 40px;
  align-items: start;
  margin-top: 20px;
}

.cart-page__shipping {
  padding: 14px 16px;
  background: var(--c-surface);
  font-size: 14px;
}

.cart-page__shipping p {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.cart-page__bar {
  height: 4px;
  background: #fff;
}

.cart-page__bar span {
  display: block;
  height: 100%;
  background: var(--c-dark);
}

.cart-page__items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.cart-page__continue {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 20px;
  color: var(--c-text);
  font-size: 14px;
}

.cart-page__summary {
  position: sticky;
  top: calc(var(--header-offset, var(--header-h)) + 16px);
  display: grid;
  gap: 16px;
  padding: 24px;
  background: var(--c-surface);
}

.cart-page__summary h2 {
  font-size: 18px;
  font-weight: 600;
}

.cart-page__hint {
  color: var(--c-muted);
  font-size: 12px;
}

.cart-page__trust {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  font-size: 13px;
  list-style: none;
}

.cart-page__trust li {
  display: flex;
  align-items: center;
  gap: 6px;
}

@media (max-width: 1023px) {
  .cart-page__layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .cart-page__summary {
    position: static;
  }
}
</style>
