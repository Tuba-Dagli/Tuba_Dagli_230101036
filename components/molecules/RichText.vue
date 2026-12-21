<script setup lang="ts">
// Molecule: zengin metin satırı — düz yazı, kalın yazı, site içi bağlantı (NuxtLink) ve sayfa içi başlığa kaydıran bağlantı.
// Bilgi tabanı ve Kullanıcı Sözleşmeleri metinlerinde kullanılır.
import type { RichLine, RichPart } from '~/types'

const props = withDefaults(defineProps<{ line: RichLine; linkClass?: string }>(), { linkClass: '' })

const parts = computed<RichPart[]>(() => (Array.isArray(props.line) ? props.line : [props.line]))

function scrollTo(target: string): void {
  document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <template v-if="typeof part === 'string'">{{ part }}</template>
    <NuxtLink v-else-if="part.to" :to="part.to" :class="[linkClass, { 'is-bold': part.bold }]">{{ part.text }}</NuxtLink>
    <a v-else-if="part.target" :href="`#${part.target}`" :class="linkClass" @click.prevent="scrollTo(part.target)">{{ part.text }}</a>
    <strong v-else>{{ part.text }}</strong>
  </template>
</template>
