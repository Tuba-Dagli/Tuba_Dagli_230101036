<script setup lang="ts">
// Molecule: sayfa konum yolu
import type { BreadcrumbItem } from '~/types'

withDefaults(defineProps<{ items: BreadcrumbItem[]; linkLast?: boolean }>(), { linkLast: false })
</script>

<template>
  <nav class="breadcrumb" aria-label="Sayfa konumu">
    <ol>
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`">
        <NuxtLink v-if="item.to && (linkLast || index < items.length - 1)" :to="item.to">{{ item.label }}</NuxtLink>
        <span v-else aria-current="page">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
ol {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  font-size: 12px;
  line-height: 16px;
}

/* Orijinaldeki gibi öğeler arasında küçük ">" oku */
li + li::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 5px;
  margin: 0 9px 1px 6px;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  transform: rotate(45deg);
  vertical-align: middle;
  color: var(--c-text);
}

a {
  color: var(--c-text);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

span[aria-current] {
  color: var(--c-text);
}
</style>
