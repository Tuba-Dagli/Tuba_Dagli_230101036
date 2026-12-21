<script setup lang="ts">
// Hesap › Adreslerim (CSR): Firestore "addresses" — ekle (modal), düzenle, sil
import type { Address } from '~/types'

const auth = useAuthStore()
const ui = useUiStore()
const toast = useToast()

const addresses = ref<Address[]>([])
const loading = ref(true)
const errorMessage = ref('')
const removing = ref<string | null>(null)

async function load(): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) return
  loading.value = true
  errorMessage.value = ''
  try {
    addresses.value = await useServices().data.listAddresses(uid)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Adresler yüklenemedi.'
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(() => ui.addressesVersion, load)

async function remove(address: Address): Promise<void> {
  const uid = auth.user?.uid
  if (!uid || !window.confirm(`"${address.title}" adresini silmek istediğine emin misin?`)) return
  removing.value = address.id
  try {
    await useServices().data.deleteAddress(uid, address.id)
    addresses.value = addresses.value.filter((item) => item.id !== address.id)
    toast.info('Adres silindi.')
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Adres silinemedi.')
  } finally {
    removing.value = null
  }
}
useSeoMeta({ title: 'Adreslerim', robots: 'noindex' })
</script>

<template>
  <section>
    <header class="addresses__head">
      <AppHeading :level="1" variant="page">Adreslerim</AppHeading>
      <AppButton size="sm" @click="ui.openModal('address')"><AppIcon name="plus" :size="16" /> Yeni adres</AppButton>
    </header>
    <div v-if="loading" class="addresses__grid">
      <AppSkeleton v-for="index in 2" :key="index" height="170px" />
    </div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <EmptyState v-else-if="!addresses.length" icon="pin" title="Kayıtlı adresin yok." text="Adres eklersen ödeme adımında tek tıkla seçebilirsin.">
      <AppButton @click="ui.openModal('address')">Adres ekle</AppButton>
    </EmptyState>
    <div v-else class="addresses__grid">
      <AddressCard
        v-for="address in addresses"
        :key="address.id"
        :address="address"
        :class="{ 'is-removing': removing === address.id }"
        @edit="ui.openModal('address', address)"
        @remove="remove(address)"
      />
    </div>
  </section>
</template>

<style scoped>
.addresses__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.addresses__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.is-removing {
  opacity: 0.4;
}

@media (max-width: 767px) {
  .addresses__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
