<script setup lang="ts">
// Organism: adres ekleme/düzenleme penceresi (Firestore "addresses" koleksiyonuna yazar)
import type { AddressInput } from '~/types'

const ui = useUiStore()
const auth = useAuthStore()
const toast = useToast()

const open = computed(() => ui.activeModal === 'address')
const editing = computed(() => ui.editingAddress)
const saving = ref(false)
const errorMessage = ref('')

const initial = computed<AddressInput | null>(() => {
  const address = editing.value
  if (!address) return null
  const { id: _id, uid: _uid, ...rest } = address
  return rest
})

async function save(input: AddressInput): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) {
    ui.openModal('login')
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await useServices().data.saveAddress(uid, input, editing.value?.id)
    toast.success(editing.value ? 'Adres güncellendi.' : 'Adres eklendi.')
    ui.bumpAddresses()
    ui.closeModal()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Adres kaydedilemedi.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseModal :open="open" :title="editing ? 'Adresi Düzenle' : 'Yeni Adres Ekle'" width="640px" @close="ui.closeModal()">
    <p v-if="errorMessage" class="address-modal__error" role="alert">{{ errorMessage }}</p>
    <AddressForm id-prefix="address-modal" :initial="initial" :loading="saving" show-default show-cancel @submit="save" @cancel="ui.closeModal()" />
  </BaseModal>
</template>

<style scoped>
.address-modal__error {
  margin-bottom: 12px;
  padding: 10px 12px;
  color: var(--c-sale);
  background: var(--c-error-bg);
  font-size: 14px;
}
</style>
