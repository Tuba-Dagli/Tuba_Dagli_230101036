<script setup lang="ts">
// Molecule: sayfa konum yolu
import type { BreadcrumbItem } from '~/types'

defineProps<{ items: BreadcrumbItem[] }>()
</script>

<template>
  <nav class="breadcrumb" aria-label="Sayfa konumu">
    <ol>
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`">
        <NuxtLink v-if="item.to && index < items.length - 1" :to="item.to">{{ item.label }}</NuxtLink>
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

li + li::before {
  content: '/';
  margin: 0 6px;
  color: var(--c-muted);
}

a {
  color: var(--c-text);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

span[aria-current] {
  color: var(--c-muted);
}
</style>
