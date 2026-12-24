<script setup lang="ts">
// Organism: sağdan açılan mini sepet. Ürün eklenince başlık orijinaldeki gibi "Ürün başarıyla sepete eklendi." olur.
const ui = useUiStore()
const cart = useCartStore()
const route = useRoute()

const open = computed(() => ui.activeDrawer === 'cart')
const title = computed(() => {
  if (ui.cartJustAdded && !cart.isEmpty) return 'Ürün başarıyla sepete eklendi.'
  return cart.count ? `Alışveriş Sepetim (${cart.count})` : 'Alışveriş Sepetim'
})
const subtotalText = computed(() => formatPrice(cart.totals.subtotal))

watch(() => route.fullPath, () => {
  if (open.value) ui.closeDrawer()
})
</script>

<template>
  <BaseDrawer :open="open" :title="title" width="418px" @close="ui.closeDrawer()">
    <EmptyState v-if="cart.isEmpty" icon="cart" title="Sepetinizde ürün bulunmamaktadır." text="Beğendiğin ürünleri sepetine ekleyerek alışverişe başlayabilirsin.">
      <AppButton @click="ui.closeDrawer()">Alışverişe Devam Et</AppButton>
    </EmptyState>
    <ul v-else class="mini-cart__items">
      <li v-for="item in cart.items" :key="item.key">
        <CartLine :item="item" mini @quantity="cart.updateQuantity(item.key, $event)" @remove="cart.remove(item.key)" />
      </li>
    </ul>

    <template v-if="!cart.isEmpty" #footer>
      <p class="mini-cart__subtotal">Ara Toplam <strong>{{ subtotalText }}</strong></p>
      <p class="mini-cart__note">Kargo ücreti ödeme aşamasında hesaplanır.</p>
      <AppButton to="/sepet" block class="mini-cart__btn">Sepete git</AppButton>
    </template>
  </BaseDrawer>
</template>

<style scoped>
.mini-cart__items {
  margin: 0;
  padding: 0 24px;
  border-top: 1px solid var(--c-line);
  list-style: none;
}

.mini-cart__subtotal {
  font-size: 16px;
  text-align: right;
}

.mini-cart__subtotal strong {
  margin-left: 8px;
}

.mini-cart__note {
  margin: 4px 0 16px;
  color: var(--c-muted-2);
  font-size: 12px;
  text-align: right;
}

.mini-cart__btn {
  text-transform: none;
}
</style>
