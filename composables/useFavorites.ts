// Favorilere ekle / çıkar (bildirimle)
export function useFavorites() {
  const favorites = useFavoritesStore()
  const toast = useToast()

  function toggleFavorite(productId: string, productName: string): void {
    const added = favorites.toggle(productId)
    if (added) toast.success(`${productName} favorilere eklendi.`, { label: 'Favoriler', to: '/favoriler' })
    else toast.info(`${productName} favorilerden çıkarıldı.`)
  }

  return {
    ids: computed(() => favorites.ids),
    count: computed(() => favorites.count),
    isFavorite: (id: string): boolean => favorites.has(id),
    toggleFavorite
  }
}
