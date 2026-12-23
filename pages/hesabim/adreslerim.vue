<script setup lang="ts">
// Hesap › Adreslerim (CSR): Firestore "addresses" — ekle (sayfadaki form), düzenle (pencere), sil
import type { Address, AddressInput } from '~/types'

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

// Orijinaldeki gibi önce liste gelir; "Yeni ekle" formu açar (?ekle=1: geri tuşu ve menü bağlantısı listeye döner)
const route = useRoute()
const adding = computed(() => route.query.ekle === '1')
const closeForm = () => navigateTo('/hesabim/adreslerim', { replace: true })
const saving = ref(false)

async function add(input: AddressInput): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) return
  saving.value = true
  try {
    // İlk adres kendiliğinden varsayılan olur
    await useServices().data.saveAddress(uid, { ...input, isDefault: !addresses.value.length })
    toast.success('Adres eklendi.')
    await closeForm()
    await load()
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Adres kaydedilemedi.')
  } finally {
    saving.value = false
  }
}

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
    <div v-if="loading" class="addresses__grid">
      <AppSkeleton v-for="index in 2" :key="index" height="170px" />
    </div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <template v-else-if="adding">
      <h1 class="account-title">Yeni adres ekleyin</h1>
      <AddressForm id-prefix="account-address" :loading="saving" show-cancel @submit="add" @cancel="closeForm" />
    </template>
    <template v-else>
      <header class="addresses__head">
        <h1 class="account-title">Adreslerim</h1>
        <AppButton to="/hesabim/adreslerim?ekle=1" variant="secondary" class="addresses__add"><AppIcon name="clipboard-plus" :size="18" />Yeni ekle</AppButton>
      </header>
      <p v-if="!addresses.length" class="addresses__empty">Adres bulunmamaktadır</p>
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
    </template>
  </section>
</template>

<style scoped>
.addresses__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.addresses__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
}

.addresses__head .account-title {
  margin-bottom: 0;
}

.addresses__add {
  gap: 0;
  font-size: 15px;
  font-weight: 600;
}

.addresses__empty {
  padding: 13px 21px;
  color: #fff;
  background: var(--c-black);
  border-radius: 4px;
  font-size: 15px;
  font-weight: 700;
  line-height: 20px;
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
