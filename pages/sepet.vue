<script setup lang="ts">
// Sepet (CSR): gri kutulu satırlar, adet değişikliği, silme onayı, kupon alanı ve tutarlar.
// Orijinal sitedeki gibi sade başlıklı şablon (checkout layout) ve iki ödeme seçeneği:
// "Üye Girişi ve Ödeme" ya da "Misafir olarak ödeme" (üye olmadan sipariş).
definePageMeta({ layout: 'checkout' })

const cart = useCartStore()
const auth = useAuthStore()
const checkout = useCheckoutStore()

const memberCheckoutTo = computed(() => (auth.isLoggedIn ? '/odeme/adres' : '/giris?redirect=%2Fodeme%2Fadres'))

function payAsGuest(): void {
  checkout.startGuest()
  void navigateTo('/odeme/adres')
}

// Orijinaldeki gibi ürün silinmeden önce sorulur
const removing = ref<string | null>(null)
function confirmRemove(): void {
  if (removing.value) cart.remove(removing.value)
  removing.value = null
}

// Kupon alanı: bu klonda tanımlı kupon olmadığı için her kod "geçersiz" yanıtı alır
const couponOpen = ref(false)
const coupon = ref('')
const couponMessage = ref('')
function applyCoupon(): void {
  couponMessage.value = coupon.value.trim() ? 'Bu kupon kodu geçerli değil.' : 'Lütfen bir kupon kodu gir.'
}

useSeoMeta({ title: 'Alışveriş Sepetim', robots: 'noindex' })
</script>

<template>
  <div>
    <div v-if="!auth.isLoggedIn" class="cart-promo">
      <p><strong>Sepetindekileri kaybetme!</strong> Şimdi hesap oluştur ve e-bültene kayıt ol, yeni üyelere özel <strong>%15 indirimden</strong> yararlan.</p>
      <AppButton to="/kayit?redirect=%2Fsepet" variant="light" class="cart-promo__btn">Üye ol</AppButton>
    </div>
    <section class="cart-page">
      <AppHeading :level="1" variant="page" class="cart-page__title" :class="{ 'is-lined': cart.isEmpty }">Sepet <span class="cart-page__count">({{ cart.count }} adet)</span></AppHeading>

      <div v-if="!cart.hydrated" class="state-center"><AppSpinner /></div>
      <div v-else-if="cart.isEmpty" class="cart-empty">
        <p>Alışveriş sepetiniz boş!</p>
        <AppButton to="/" size="lg" class="cart-empty__btn">Alışverişe devam et</AppButton>
      </div>

      <div v-else class="cart-page__layout">
        <div>
          <ul class="cart-page__items">
            <li v-for="item in cart.items" :key="item.key">
              <CartLine :item="item" @quantity="cart.updateQuantity(item.key, $event)" @remove="removing = item.key" />
            </li>
          </ul>
          <div class="cart-page__actions">
            <NuxtLink to="/" class="cart-page__action"><AppIcon name="chevron-left" :size="16" /> Alışverişe devam</NuxtLink>
            <button type="button" class="cart-page__action" @click="cart.clear()">Sepeti Temizle</button>
          </div>
        </div>

        <aside class="cart-page__summary" aria-label="Sipariş özeti">
          <button type="button" class="cart-page__coupon" :aria-expanded="couponOpen" @click="couponOpen = !couponOpen">
            Kupon Kodu Kullan
            <AppIcon :name="couponOpen ? 'minus' : 'plus'" :size="16" />
          </button>
          <form v-if="couponOpen" class="cart-page__coupon-form" novalidate @submit.prevent="applyCoupon">
            <AppInput v-model="coupon" placeholder="Kupon kodu" aria-label="Kupon kodu" :maxlength="24" />
            <AppButton type="submit">Uygula</AppButton>
            <p v-if="couponMessage" role="status">{{ couponMessage }}</p>
          </form>
          <div class="cart-page__totals">
            <h2>Sipariş özeti</h2>
            <OrderTotals :subtotal="cart.totals.subtotal" :discount="0" :shipping-fee="cart.totals.shippingFee" :total="cart.totals.total" />
            <AppButton :to="memberCheckoutTo" block size="lg" class="cart-page__pay">{{ auth.isLoggedIn ? 'Ödemeye Geç' : 'Üye Girişi ve Ödeme' }}</AppButton>
            <AppButton v-if="!auth.isLoggedIn" variant="secondary" block size="lg" class="cart-page__guest" @click="payAsGuest">Misafir olarak ödeme</AppButton>
          </div>
        </aside>
      </div>
    </section>

    <BaseModal :open="removing !== null" title="Ürün Çıkar" width="500px" @close="removing = null">
      <p>Ürünü sepetinizden çıkarmak istediğinize emin misiniz?</p>
      <div class="cart-confirm">
        <button type="button" class="cart-confirm__cancel" @click="removing = null">İptal</button>
        <button type="button" @click="confirmRemove">Onay</button>
      </div>
    </BaseModal>
  </div>
</template>

<style scoped>
.cart-page {
  max-width: 1292px;
  margin: 0 auto;
  padding: 32px 24px 56px;
}

.cart-page__title {
  margin-bottom: 20px;
  font-weight: 600;
}

.cart-page__title.is-lined {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line);
}

.cart-page__count {
  font-size: 18px;
  font-weight: 400;
}

.cart-empty {
  display: grid;
  justify-items: center;
  gap: 40px;
  padding: 72px 0 56px;
}

.cart-empty p {
  font-size: 22px;
  font-weight: 500;
}

.cart-empty__btn {
  min-width: 275px;
  text-transform: none;
}

.cart-page__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 390px;
  gap: 40px;
  align-items: start;
}

.cart-page__items {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cart-page__actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
}

.cart-page__action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 50px;
  padding: 0 26px;
  color: var(--c-text);
  background: var(--c-bg);
  border: 1px solid var(--c-text);
  font-size: 16px;
  text-decoration: none;
  cursor: pointer;
}

.cart-page__summary {
  border: 2px solid var(--c-line);
}

.cart-page__coupon {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 66px;
  padding: 0 16px;
  color: var(--c-text);
  background: none;
  border: 0;
  border-bottom: 1px solid var(--c-line);
  font-size: 14px;
}

.cart-page__coupon-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  padding: 16px;
  border-bottom: 1px solid var(--c-line);
}

.cart-page__coupon-form p {
  grid-column: 1 / -1;
  color: var(--c-sale);
  font-size: 13px;
}

.cart-page__totals {
  display: grid;
  gap: 8px;
  padding: 16px;
}

.cart-page__totals h2 {
  font-size: 18px;
  font-weight: 700;
}

.cart-page__pay {
  margin-top: 8px;
  text-transform: none;
}

.cart-page__guest {
  text-transform: uppercase;
}

.cart-confirm {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 28px;
}

.cart-confirm button {
  padding: 8px 12px;
  color: var(--c-text);
  background: none;
  border: 0;
  font-size: 15px;
}

.cart-confirm button:hover {
  text-decoration: underline;
}

.cart-promo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 160px;
  padding: 16px 24px;
  color: #fff;
  background: var(--c-black);
  font-size: 16px;
  line-height: 24px;
}

.cart-promo p {
  max-width: 460px;
}

.cart-promo strong {
  text-transform: uppercase;
}

.cart-promo__btn {
  min-width: 112px;
  text-transform: uppercase;
}

@media (max-width: 1023px) {
  .cart-page__layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 575px) {
  .cart-page__action {
    padding: 0 14px;
    font-size: 14px;
  }
}
</style>
