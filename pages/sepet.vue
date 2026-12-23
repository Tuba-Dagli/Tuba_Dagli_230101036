<script setup lang="ts">
// Sepet (CSR): satırlar, adet değişikliği, tutarlar, ücretsiz kargo eşiği.
// Orijinal sitedeki gibi sade başlıklı şablon (checkout layout) ve iki ödeme seçeneği:
// "Üye Girişi ve Ödeme" ya da "Misafir olarak ödeme" (üye olmadan sipariş).
import { FREE_SHIPPING_LIMIT } from '~/utils/checkout'

definePageMeta({ layout: 'checkout' })

const cart = useCartStore()
const auth = useAuthStore()
const checkout = useCheckoutStore()

const progress = computed(() => Math.min(100, (cart.totals.subtotal / FREE_SHIPPING_LIMIT) * 100))
const remainingText = computed(() => formatPrice(cart.remainingForFreeShipping))
const memberCheckoutTo = computed(() => (auth.isLoggedIn ? '/odeme/adres' : '/giris?redirect=%2Fodeme%2Fadres'))

function payAsGuest(): void {
  checkout.startGuest()
  void navigateTo('/odeme/adres')
}

useSeoMeta({ title: 'Sepetim', robots: 'noindex' })
</script>

<template>
  <div v-if="!auth.isLoggedIn" class="cart-promo">
    <p><strong>Sepetindekileri kaybetme!</strong> Şimdi hesap oluştur ve e-bültene kayıt ol, yeni üyelere özel <strong>%15 indirimden</strong> yararlan.</p>
    <AppButton to="/kayit?redirect=%2Fsepet" variant="light" class="cart-promo__btn">Üye ol</AppButton>
  </div>
  <section class="page-section cart-page">
    <AppHeading :level="1" variant="page" class="cart-page__title">Sepet <span class="cart-page__count">({{ cart.count }} adet)</span></AppHeading>

    <div v-if="!cart.hydrated" class="state-center"><AppSpinner /></div>
    <div v-else-if="cart.isEmpty" class="cart-empty">
      <p>Alışveriş sepetiniz boş!</p>
      <AppButton to="/" size="lg" class="cart-empty__btn">Alışverişe devam et</AppButton>
    </div>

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
        <div class="cart-page__actions">
          <NuxtLink to="/" class="cart-page__continue"><AppIcon name="chevron-left" :size="16" /> Alışverişe devam</NuxtLink>
          <button type="button" class="cart-page__clear" @click="cart.clear()">Sepeti Temizle</button>
        </div>
      </div>

      <aside class="cart-page__summary">
        <h2>Sipariş özeti</h2>
        <OrderTotals
          :subtotal="cart.totals.subtotal"
          :discount="cart.totals.discount"
          :shipping-fee="cart.totals.shippingFee"
          :total="cart.totals.total"
          shipping-label="Kargo (standart)"
        />
        <AppButton :to="memberCheckoutTo" block size="lg">{{ auth.isLoggedIn ? 'Ödemeye Geç' : 'Üye Girişi ve Ödeme' }}</AppButton>
        <AppButton v-if="!auth.isLoggedIn" variant="secondary" block size="lg" class="cart-page__guest" @click="payAsGuest">Misafir olarak ödeme</AppButton>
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

.cart-empty {
  display: grid;
  justify-items: center;
  gap: 40px;
  padding: 112px 0 88px;
}

.cart-empty p {
  font-size: 22px;
  font-weight: 500;
}

.cart-empty__btn {
  min-width: 275px;
  text-transform: none;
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
  background: var(--c-bg);
}

.cart-page__bar span {
  display: block;
  height: 100%;
  background: var(--c-text);
}

.cart-page__items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.cart-promo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 48px;
  padding: 16px var(--page-pad);
  color: #fff;
  background: var(--c-black);
  font-size: 14px;
  line-height: 20px;
}

.cart-promo p {
  max-width: 520px;
}

.cart-promo strong {
  text-transform: uppercase;
}

.cart-promo__btn {
  min-width: 132px;
}

.cart-page__actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
}

.cart-page__continue,
.cart-page__clear {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  color: var(--c-text);
  background: var(--c-bg);
  border: 1px solid var(--c-text);
  font-size: 14px;
  text-decoration: none;
  cursor: pointer;
}

.cart-page__guest {
  text-transform: uppercase;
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
