<script setup lang="ts">
// Molecule: tek ürün yorumu
import type { Review } from '~/types'

const props = withDefaults(defineProps<{ review: Review; removable?: boolean; showProduct?: boolean }>(), { removable: false, showProduct: false })
const date = computed(() => formatDate(props.review.createdAt))
defineEmits<{ remove: [] }>()
</script>

<template>
  <article class="review">
    <header class="review__head">
      <AppRating :value="review.rating" />
      <span class="review__date">{{ date }}</span>
    </header>
    <p v-if="showProduct" class="review__product">{{ review.productName }}</p>
    <h4 class="review__title">{{ review.title }}</h4>
    <p class="review__comment">{{ review.comment }}</p>
    <footer class="review__foot">
      <span>{{ review.authorName }}</span>
      <button v-if="removable" type="button" @click="$emit('remove')">Yorumu sil</button>
    </footer>
  </article>
</template>

<style scoped>
.review {
  padding: 20px 0;
  border-bottom: 1px solid var(--c-line);
}

.review__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.review__date,
.review__foot {
  color: var(--c-muted);
  font-size: 12px;
}

.review__product {
  margin-top: 8px;
  font-size: 12px;
  font-weight: 600;
}

.review__title {
  margin: 8px 0 4px;
  font-size: 16px;
}

.review__comment {
  font-size: 14px;
  line-height: 20px;
}

.review__foot {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.review__foot button {
  padding: 0;
  background: none;
  border: 0;
  font-size: 12px;
  text-decoration: underline;
}
</style>
