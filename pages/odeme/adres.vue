<script setup lang="ts">
// Ödeme 1. adım (CSR): teslimat adresi — kayıtlı adreslerden seç ya da yeni adres gir.
// Misafir (üye olmadan) ödemede kayıtlı adres yoktur; e-posta ve adres formu doldurulur.
import type { Address, AddressInput } from '~/types'

const auth = useAuthStore()
const checkout = useCheckoutStore()
const ui = useUiStore()
const toast = useToast()

const addresses = ref<Address[]>([])
const loading = ref(true)
const errorMessage = ref('')
const selectedId = ref<string | null>(null)
const mode = ref<'saved' | 'new'>('saved')
const saveToAccount = ref(true)
const saving = ref(false)

// Misafir: üye girişi yapılmadan "Misafir olarak ödeme" seçildi
const isGuest = computed(() => !auth.isLoggedIn && checkout.state.guest)
const guestEmail = ref(checkout.state.email)
const guestEmailError = ref('')

async function load(): Promise<void> {
  const uid = auth.user?.uid
  if (!uid || isGuest.value) {
    loading.value = false
    mode.value = 'new'
    return
  }
  loading.value = true
  errorMessage.value = ''
  try {
    addresses.value = await useServices().data.listAddresses(uid)
    const preferred = addresses.value.find((address) => address.isDefault) ?? addresses.value[0]
    selectedId.value = preferred?.id ?? null
    if (!addresses.value.length) mode.value = 'new'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Adresler yüklenemedi.'
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(() => ui.addressesVersion, load)

const toInput = (address: Address): AddressInput => {
  const { id: _id, uid: _uid, ...rest } = address
  return rest
}

function proceed(input: AddressInput): void {
  checkout.setAddresses(isGuest.value ? guestEmail.value.trim() : (auth.user?.email ?? ''), input, null)
  void navigateTo('/odeme/kargo')
}

function checkGuestEmail(): boolean {
  const result = rules.email()(guestEmail.value)
  const required = guestEmail.value.trim() ? true : 'E-posta adresi zorunludur.'
  guestEmailError.value = required !== true ? required : result !== true ? result : ''
  return !guestEmailError.value
}

function continueWithSelected(): void {
  const address = addresses.value.find((item) => item.id === selectedId.value)
  if (!address) {
    toast.error('Lütfen bir teslimat adresi seç.')
    return
  }
  proceed(toInput(address))
}

async function submitNew(input: AddressInput): Promise<void> {
  if (isGuest.value && !checkGuestEmail()) return
  const uid = auth.user?.uid
  if (saveToAccount.value && uid && !isGuest.value) {
    saving.value = true
    try {
      await useServices().data.saveAddress(uid, input)
    } catch {
      toast.error('Adres hesabına kaydedilemedi; siparişe yine de eklendi.')
    } finally {
      saving.value = false
    }
  }
  proceed(input)
}

useSeoMeta({ title: 'Teslimat Adresi', robots: 'noindex' })
</script>

<template>
  <div class="step-layout">
    <section>
      <AppHeading :level="1" variant="page">Teslimat Adresi</AppHeading>
      <template v-if="isGuest">
        <p class="step__email">Misafir olarak devam ediyorsun. Sipariş bilgilendirmeleri aşağıdaki e-posta adresine gönderilir (demo). <NuxtLink to="/giris?redirect=%2Fodeme%2Fadres">Üye girişi yap</NuxtLink></p>
        <FormField label="E-Posta" for-id="guest-email" :error="guestEmailError" required class="step__guest-email">
          <AppInput id="guest-email" v-model="guestEmail" type="email" autocomplete="email" :invalid="Boolean(guestEmailError)" @blur="checkGuestEmail" />
        </FormField>
      </template>
      <p v-else class="step__email">Sipariş bilgilendirmeleri <strong>{{ auth.user?.email }}</strong> adresine gönderilecek (demo).</p>

      <div v-if="loading" class="state-center"><AppSpinner /></div>
      <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
      <template v-else>
        <div v-if="addresses.length" class="step__tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="mode === 'saved'" :class="{ 'is-active': mode === 'saved' }" @click="mode = 'saved'">
            Kayıtlı adreslerim ({{ addresses.length }})
          </button>
          <button type="button" role="tab" :aria-selected="mode === 'new'" :class="{ 'is-active': mode === 'new' }" @click="mode = 'new'">Yeni adres</button>
        </div>

        <div v-if="mode === 'saved' && addresses.length">
          <div class="step__addresses">
            <AddressCard
              v-for="address in addresses"
              :key="address.id"
              :address="address"
              selectable
              :selected="selectedId === address.id"
              :editable="false"
              @select="selectedId = address.id"
            />
          </div>
          <p class="step__note">Fatura adresi teslimat adresiyle aynı kabul edilir.</p>
          <AppButton size="lg" class="step__next" @click="continueWithSelected">Kargo Seçimine Geç</AppButton>
        </div>

        <div v-else class="step__form">
          <AddressForm id-prefix="checkout-address" submit-label="Kargo Seçimine Geç" :loading="saving" :show-default="false" @submit="submitNew" />
          <AppCheckbox v-if="!isGuest" v-model="saveToAccount" class="step__save">Bu adresi adreslerime kaydet</AppCheckbox>
        </div>
      </template>
    </section>
    <CheckoutSummary />
  </div>
</template>

<style scoped>
.step-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  gap: 40px;
  align-items: start;
}

.step__email {
  margin: 8px 0 20px;
  color: var(--c-muted-2);
  font-size: 14px;
}

.step__tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.step__tabs button {
  padding: 10px 16px;
  background: #fff;
  border: 0.8px solid var(--c-line);
  font-size: 14px;
}

.step__tabs button.is-active {
  color: #fff;
  background: var(--c-dark);
  border-color: var(--c-dark);
}

.step__addresses {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.step__note {
  margin: 12px 0 20px;
  color: var(--c-muted);
  font-size: 13px;
}

.step__save {
  margin-top: 12px;
}

.step__guest-email {
  max-width: 480px;
}

@media (max-width: 1023px) {
  .step-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .step-layout > :last-child {
    order: -1;
  }
}

@media (max-width: 575px) {
  .step__addresses {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
