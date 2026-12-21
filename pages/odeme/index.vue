<script setup lang="ts">
// /odeme → ilk adıma yönlendirir
definePageMeta({
  middleware: [() => navigateTo('/odeme/adres', { replace: true })]
})
</script>

<template>
  <div class="state-center"><AppSpinner /></div>
</template>
