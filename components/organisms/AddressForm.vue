<script setup lang="ts">
// Organism: orijinal sitedeki "Yeni adres ekleyin" formu (Adreslerim, adres penceresi, üye ödemesi).
// Alanlar: Adres Adı, İsim, Soyad, E-Posta (kilitli), Türkiye, Şehir, Adres, Telefon (+90), TC Kimlik, Kurumsal Fatura.
// T.C. kimlik numarası açık hâliyle saklanmaz; yalnızca maskeli biçimi kaydedilir.
import type { AddressInput, InvoiceInfo, SelectOption } from '~/types'

const props = withDefaults(
  defineProps<{
    initial?: AddressInput | null
    idPrefix?: string
    submitLabel?: string
    loading?: boolean
    showDefault?: boolean
    showCancel?: boolean
  }>(),
  { initial: null, idPrefix: 'address', submitLabel: 'Kaydet', loading: false, showDefault: false, showCancel: false }
)
const emit = defineEmits<{ submit: [value: AddressInput]; cancel: [] }>()

const auth = useAuthStore()
const email = computed(() => auth.user?.email ?? '')

// Yeni adreste isim ve telefon profilden gelir. Eski kayıtlardaki mahalle/ilçe tek adres satırına katılır.
const fromInitial = (value: AddressInput | null) => ({
  title: value?.title ?? '',
  firstName: value?.firstName ?? auth.profile?.firstName ?? '',
  lastName: value?.lastName ?? auth.profile?.lastName ?? '',
  city: value?.city ?? '',
  line: value ? [value.line, value.neighborhood, value.district].filter(Boolean).join(', ') : '',
  phone: formatPhone(value?.phone ?? auth.profile?.phone ?? ''),
  isDefault: value?.isDefault ?? false,
  corporate: value?.invoice?.corporate ? 'evet' : 'hayir',
  tcKimlik: '',
  companyName: value?.invoice?.companyName ?? '',
  taxOffice: value?.invoice?.taxOffice ?? '',
  taxNumber: value?.invoice?.taxNumber ?? ''
})

const form = reactive(fromInitial(props.initial))
const savedTc = computed(() => props.initial?.invoice?.tcKimlikMasked ?? '')
const isCorporate = computed(() => form.corporate === 'evet')

const { validate, touch, errorOf, reset } = useFormValidation(form, {
  firstName: [rules.required('İsim zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  city: [rules.required('Şehir seçmelisin.')],
  line: [rules.required('Adres zorunludur.'), rules.minLength(10, 'Adresi en az 10 karakter yaz.')],
  phone: [rules.required('Telefon numarası zorunludur.'), rules.phone('Telefon numarasını 5XX-XXX-XX-XX biçiminde girin.')],
  tcKimlik: [
    (value) => {
      if (isCorporate.value || (!value && savedTc.value)) return true
      const filled = rules.required('T.C. kimlik numarası zorunludur.')(value)
      return filled === true ? rules.tcKimlik()(value) : filled
    }
  ],
  companyName: [(value) => !isCorporate.value || rules.required('Firma adı zorunludur.')(value)],
  taxOffice: [(value) => !isCorporate.value || rules.required('Vergi dairesi zorunludur.')(value)],
  taxNumber: [(value) => !isCorporate.value || rules.taxNumber()(value)]
})

function restore(): void {
  Object.assign(form, fromInitial(props.initial))
  reset()
}
watch(() => props.initial, restore)

const cityOptions: SelectOption[] = CITIES.map((city) => ({ label: city, value: city }))
const countryOptions: SelectOption[] = [{ label: 'Türkiye', value: 'Türkiye' }]
const id = (field: string): string => `${props.idPrefix}-${field}`

function submit(): void {
  if (!validate()) return
  const invoice: InvoiceInfo = isCorporate.value
    ? { corporate: true, companyName: form.companyName.trim(), taxOffice: form.taxOffice.trim(), taxNumber: form.taxNumber.trim() }
    : { corporate: false, tcKimlikMasked: form.tcKimlik ? maskTcKimlik(form.tcKimlik.trim()) : savedTc.value }
  emit('submit', {
    title: form.title.trim() || 'Adres',
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phone: form.phone.replace(/\D/g, ''),
    city: form.city,
    district: '',
    neighborhood: '',
    line: form.line.trim(),
    postalCode: props.initial?.postalCode ?? '',
    isDefault: form.isDefault,
    invoice
  })
}

function cancel(): void {
  restore()
  emit('cancel')
}
</script>

<template>
  <form class="address-form" novalidate @submit.prevent="submit">
    <FormField label="Adres Adı" :for-id="id('title')">
      <AppInput :id="id('title')" v-model="form.title" :maxlength="40" />
    </FormField>
    <FormField label="İsim" :for-id="id('firstName')" :error="errorOf('firstName')" required>
      <AppInput :id="id('firstName')" v-model="form.firstName" autocomplete="given-name" :invalid="!!errorOf('firstName')" @blur="touch('firstName')" />
    </FormField>
    <FormField label="Soyad" :for-id="id('lastName')" :error="errorOf('lastName')" required>
      <AppInput :id="id('lastName')" v-model="form.lastName" autocomplete="family-name" :invalid="!!errorOf('lastName')" @blur="touch('lastName')" />
    </FormField>
    <FormField label="E-Posta" :for-id="id('email')" required>
      <AppInput :id="id('email')" :model-value="email" type="email" disabled />
    </FormField>
    <AppSelect :id="id('country')" class="address-form__select" model-value="Türkiye" :options="countryOptions" aria-label="Ülke" disabled />
    <div class="address-form__select">
      <AppSelect
        :id="id('city')"
        v-model="form.city"
        :options="cityOptions"
        placeholder="Şehir seç"
        aria-label="Şehir"
        :invalid="!!errorOf('city')"
        @blur="touch('city')"
      />
      <p v-if="errorOf('city')" class="address-form__error" role="alert">{{ errorOf('city') }}</p>
    </div>
    <FormField label="Adres" :for-id="id('line')" :error="errorOf('line')" required>
      <AppInput :id="id('line')" v-model="form.line" autocomplete="street-address" :maxlength="250" :invalid="!!errorOf('line')" @blur="touch('line')" />
    </FormField>
    <FormField label="Telefon Numarası" :for-id="id('phone')" :error="errorOf('phone')" required>
      <PhoneInput :id="id('phone')" v-model="form.phone" :invalid="!!errorOf('phone')" @blur="touch('phone')" />
    </FormField>
    <FormField v-if="!isCorporate" class="address-form__half" label="TC Kimlik" :for-id="id('tcKimlik')" :error="errorOf('tcKimlik')" required>
      <AppInput
        :id="id('tcKimlik')"
        v-model="form.tcKimlik"
        inputmode="numeric"
        :placeholder="savedTc"
        :maxlength="11"
        :invalid="!!errorOf('tcKimlik')"
        @blur="touch('tcKimlik')"
      />
    </FormField>

    <fieldset class="address-form__corporate">
      <legend>Kurumsal Fatura:</legend>
      <AppRadio v-model="form.corporate" :name="id('corporate')" value="hayir" label="Hayır" />
      <AppRadio v-model="form.corporate" :name="id('corporate')" value="evet" label="Evet" />
    </fieldset>

    <template v-if="isCorporate">
      <FormField label="Firma Adı" :for-id="id('companyName')" :error="errorOf('companyName')" required>
        <AppInput :id="id('companyName')" v-model="form.companyName" autocomplete="organization" :invalid="!!errorOf('companyName')" @blur="touch('companyName')" />
      </FormField>
      <FormField label="Vergi Dairesi" :for-id="id('taxOffice')" :error="errorOf('taxOffice')" required>
        <AppInput :id="id('taxOffice')" v-model="form.taxOffice" :invalid="!!errorOf('taxOffice')" @blur="touch('taxOffice')" />
      </FormField>
      <FormField label="Vergi Numarası" :for-id="id('taxNumber')" :error="errorOf('taxNumber')" required>
        <AppInput :id="id('taxNumber')" v-model="form.taxNumber" inputmode="numeric" :maxlength="10" :invalid="!!errorOf('taxNumber')" @blur="touch('taxNumber')" />
      </FormField>
    </template>

    <AppCheckbox v-if="showDefault" v-model="form.isDefault">Varsayılan adresim olarak kaydet</AppCheckbox>

    <div class="address-form__actions">
      <AppButton type="submit" :loading="loading">{{ submitLabel }}</AppButton>
      <AppButton v-if="showCancel" variant="secondary" @click="cancel">İptal et</AppButton>
    </div>
  </form>
</template>

<style scoped>
.address-form {
  max-width: 617px;
}

.address-form :deep(.field) {
  margin-bottom: 12px;
}

.address-form :deep(.field__label) {
  margin-bottom: 2px;
  color: var(--c-text);
  font-size: 15px;
  font-weight: 400;
}

.address-form :deep(.field__label span) {
  color: var(--c-sale);
}

.address-form :deep(.input),
.address-form :deep(select) {
  color: var(--c-muted-2);
  border-radius: 4px;
  font-size: 15px;
}

.address-form :deep(.input:disabled) {
  background: var(--c-disabled);
}

.address-form :deep(select:disabled) {
  color: var(--c-disabled-text);
  background: var(--c-disabled);
  opacity: 1;
}

.address-form__select {
  margin-bottom: 10px;
}

/* Hatalı seçimde ok yerine kırmızı ünlem (orijinaldeki gibi) */
.address-form__select :deep(.is-invalid svg) {
  display: none;
}

.address-form__select :deep(.is-invalid)::after {
  position: absolute;
  top: 11px;
  right: 13px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  color: #a51c1c;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  content: '!';
  font-size: 14px;
  pointer-events: none;
}

.address-form__error {
  margin-top: 4px;
  color: var(--c-sale);
  font-size: 12px;
}

.address-form__half {
  max-width: 293px;
}

.address-form__corporate {
  display: grid;
  gap: 12px;
  margin: 22px 0 24px;
  padding: 0;
  border: 0;
  font-weight: 600;
}

.address-form__corporate legend {
  margin-bottom: 10px;
  font-size: 15px;
}

.address-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.address-form__actions > * {
  min-width: 200px;
  border-radius: 2px;
}

@media (max-width: 575px) {
  .address-form__actions > * {
    flex: 1;
    min-width: 0;
  }
}
</style>
