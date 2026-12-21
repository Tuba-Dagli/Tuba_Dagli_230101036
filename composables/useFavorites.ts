// Favorilere ekle / çıkar (bildirimle). Bildirim metni orijinal sitedeki gibidir: "Ürün favorilere eklendi" + "Favoriler" bağlantısı.
// productName, ekran okuyucu için bildirimin sonuna eklenir.
export function useFavorites() {
  const favorites = useFavoritesStore()
  const toast = useToast()

  function toggleFavorite(productId: string, productName: string): void {
    const added = favorites.toggle(productId)
    if (added) toast.success('Ürün favorilere eklendi', { label: 'Favoriler', to: '/favoriler' }, productName)
    else toast.info('Ürün favorilerden çıkarıldı', productName)
  }

  return {
    ids: computed(() => favorites.ids),
    count: computed(() => favorites.count),
    isFavorite: (id: string): boolean => favorites.has(id),
    toggleFavorite
  }
}
