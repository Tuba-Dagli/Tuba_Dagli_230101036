<script setup lang="ts">
// Organism: sağdan açılan mini sepet
import { FREE_SHIPPING_LIMIT } from '~/utils/checkout'

const ui = useUiStore()
const cart = useCartStore()
const route = useRoute()

const open = computed(() => ui.activeDrawer === 'cart')
const progress = computed(() => Math.min(100, (cart.totals.subtotal / FREE_SHIPPING_LIMIT) * 100))
const title = computed(() => (cart.count ? `Alışveriş Sepetim (${cart.count})` : 'Alışveriş Sepetim'))
const subtotalText = computed(() => formatPrice(cart.totals.subtotal))
const remainingText = computed(() => formatPrice(cart.remainingForFreeShipping))

watch(() => route.fullPath, () => {
  if (open.value) ui.closeDrawer()
})
</script>

<template>
  <BaseDrawer :open="open" :title="title" width="418px" @close="ui.closeDrawer()">
    <EmptyState v-if="cart.isEmpty" icon="cart" title="Sepetinizde ürün bulunmamaktadır." text="Beğendiğin ürünleri sepetine ekleyerek alışverişe başlayabilirsin.">
      <AppButton @click="ui.closeDrawer()">Alışverişe Devam Et</AppButton>
    </EmptyState>

    <template v-else>
      <div class="mini-cart__shipping">
        <p v-if="cart.remainingForFreeShipping > 0">
          Ücretsiz kargo için <strong>{{ remainingText }}</strong> daha ekle.
        </p>
        <p v-else><AppIcon name="truck" :size="18" /> Kargo bedava!</p>
        <div class="mini-cart__bar" role="progressbar" :aria-valuenow="Math.round(progress)" aria-valuemin="0" aria-valuemax="100">
          <span :style="{ width: `${progress}%` }"></span>
        </div>
      </div>
      <ul class="mini-cart__items">
        <li v-for="item in cart.items" :key="item.key">
          <CartItemRow :item="item" compact @quantity="cart.updateQuantity(item.key, $event)" @remove="cart.remove(item.key)" />
        </li>
      </ul>
    </template>

    <template v-if="!cart.isEmpty" #footer>
      <div class="mini-cart__subtotal">
        <span>Ara Toplam</span>
        <strong>{{ subtotalText }}</strong>
      </div>
      <p class="mini-cart__note">Kargo ücreti ödeme aşamasında hesaplanır.</p>
      <div class="mini-cart__actions">
        <AppButton variant="outline" to="/sepet" block>Sepete Git</AppButton>
        <AppButton to="/odeme" block>Ödemeye Geç</AppButton>
      </div>
    </template>
  </BaseDrawer>
</template>

<style scoped>
.mini-cart__shipping {
  padding: 0 24px 16px;
  font-size: 13px;
}

.mini-cart__shipping p {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.mini-cart__bar {
  height: 4px;
  overflow: hidden;
  background: var(--c-surface-2);
}

.mini-cart__bar span {
  display: block;
  height: 100%;
  background: var(--c-dark);
  transition: width 0.3s ease;
}

.mini-cart__items {
  margin: 0;
  padding: 0 24px;
  list-style: none;
}

.mini-cart__subtotal {
  display: flex;
  justify-content: space-between;
  font-size: 16px;
}

.mini-cart__note {
  margin: 4px 0 16px;
  color: var(--c-muted);
  font-size: 12px;
}

.mini-cart__actions {
  display: grid;
  gap: 8px;
}
</style>
