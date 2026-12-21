<script setup lang="ts">
// Molecule: ürün kartı yüklenirken iskelet
</script>

<template>
  <div class="card-skeleton" aria-hidden="true">
    <AppSkeleton ratio="4 / 5" />
    <div class="card-skeleton__body">
      <AppSkeleton variant="text" width="30%" />
      <AppSkeleton variant="text" width="80%" height="20px" />
      <AppSkeleton variant="text" width="50%" />
      <AppSkeleton variant="text" width="35%" />
    </div>
  </div>
</template>

<style scoped>
.card-skeleton__body {
  padding: 20px 8px 8px;
}
</style>
