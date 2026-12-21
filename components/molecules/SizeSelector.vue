<script setup lang="ts">
// Molecule: beden seçimi — hedef sitedeki gibi "Beden Seç" açılır listesi.
// Stokta olmayan bedenler listede görünür ama seçilemez; az kalanlar "Son N ürün" notuyla gösterilir.
import type { ProductSize, SelectOption } from '~/types'

const props = withDefaults(defineProps<{ sizes: ProductSize[]; invalid?: boolean; id?: string }>(), { invalid: false, id: undefined })
const selected = defineModel<string>({ default: '' })

const options = computed<SelectOption[]>(() =>
  props.sizes.map((size) => ({
    value: size.label,
    label: size.stock === 0 ? `${size.label} – Tükendi` : size.stock <= 3 ? `${size.label} – Son ${size.stock} ürün` : size.label,
    disabled: size.stock === 0
  }))
)
</script>

<template>
  <AppSelect :id="id" v-model="selected" :options="options" placeholder="Beden Seç" :invalid="invalid" />
</template>
