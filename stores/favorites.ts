// Favori ürünler (ürün kimlikleri)
export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<string[]>([])

  const count = computed(() => ids.value.length)
  const has = (id: string): boolean => ids.value.includes(id)

  /** Eklendiyse true, çıkarıldıysa false döner */
  function toggle(id: string): boolean {
    if (has(id)) {
      ids.value = ids.value.filter((item) => item !== id)
      return false
    }
    ids.value = [id, ...ids.value]
    return true
  }

  function merge(incoming: string[]): void {
    ids.value = [...new Set([...ids.value, ...incoming])]
  }

  function clear(): void {
    ids.value = []
  }

  return { ids, count, has, toggle, merge, clear }
})
