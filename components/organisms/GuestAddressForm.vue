<script setup lang="ts">
// Organism: orijinal sitedeki "Misafir olarak ödeme" adres formu.
// Alanlar: Adres Adı, İsim, Soyad, E-Posta, Ülke (Türkiye), Şehir, Adres, Telefon (+90), TC Kimlik, Kurumsal Fatura.
// "Fatura adresim teslimat adresim ile aynı olsun" işaretli değilse aynı alanlarla ayrı bir fatura adresi istenir.
import type { AddressInput, GuestAddressResult, InvoiceInfo, SelectOption } from '~/types'

const props = withDefaults(defineProps<{ initialEmail?: string; initial?: AddressInput | null }>(), { initialEmail: '', initial: null })
const emit = defineEmits<{ submit: [value: GuestAddressResult] }>()

interface PersonForm {
  title: string
  firstName: string
  lastName: string
  city: string
  line: string
  phone: string
}

const personRules = {
  firstName: [rules.required('İsim zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  city: [rules.required('Şehir seçmelisin.')],
  line: [rules.required('Adres zorunludur.'), rules.minLength(10, 'Adresi en az 10 karakter yaz.')],
  phone: [rules.required('Telefon numarası zorunludur.'), rules.phone('Telefon numarasını 5XX-XXX-XX-XX biçiminde girin.')]
}

/** "5321234567" → "532-123-45-67" (orijinaldeki 000-000-00-00 maskesi) */
function formatPhone(input: string): string {
  const digits = input.replace(/\D/g, '').replace(/^0/, '').slice(0, 10)
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)].filter(Boolean).join('-')
}

const fromInitial = (value: AddressInput | null): PersonForm => ({
  title: value?.title ?? '',
  firstName: value?.firstName ?? '',
  lastName: value?.lastName ?? '',
  city: value?.city ?? '',
  line: value?.line ?? '',
  phone: value?.phone ? formatPhone(value.phone) : ''
})

const shipping = reactive<PersonForm>(fromInitial(props.initial))
const billing = reactive<PersonForm>(fromInitial(null))
const extra = reactive({ email: props.initialEmail, tcKimlik: '', companyName: '', taxOffice: '', taxNumber: '' })
const sameBilling = ref(true)
const corporate = ref<'hayir' | 'evet'>('hayir')

const shippingCheck = useFormValidation(shipping, personRules)
const billingCheck = useFormValidation(billing, personRules)
const extraCheck = useFormValidation(extra, {
  email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
  tcKimlik: [(value) => corporate.value === 'evet' || rules.required('T.C. kimlik numarası zorunludur.')(value), (value) => corporate.value === 'evet' || rules.tcKimlik()(value)],
  companyName: [(value) => corporate.value === 'hayir' || rules.required('Firma adı zorunludur.')(value)],
  taxOffice: [(value) => corporate.value === 'hayir' || rules.required('Vergi dairesi zorunludur.')(value)],
  taxNumber: [(value) => corporate.value === 'hayir' || rules.taxNumber()(value)]
})

// Teslimat (ve işaret kaldırılırsa fatura) adresi bölümleri aynı alanlarla çizilir
const sections = computed(() => [
  { key: 'shipping', heading: 'Teslimat Adresi', form: shipping, check: shippingCheck },
  ...(sameBilling.value ? [] : [{ key: 'billing', heading: 'Fatura Adresi', form: billing, check: billingCheck }])
])

const cityOptions: SelectOption[] = CITIES.map((city) => ({ label: city, value: city }))

function onPhoneInput(form: PersonForm, value: string): void {
  form.phone = formatPhone(value)
}

const toAddress = (form: PersonForm): AddressInput => ({
  title: form.title.trim() || 'Adres',
  firstName: form.firstName.trim(),
  lastName: form.lastName.trim(),
  phone: form.phone.replace(/\D/g, ''),
  city: form.city,
  district: '',
  neighborhood: '',
  line: form.line.trim(),
  postalCode: '',
  isDefault: false
})

function submit(): void {
  const okShipping = shippingCheck.validate()
  const okExtra = extraCheck.validate()
  const okBilling = sameBilling.value || billingCheck.validate()
  if (!okShipping || !okExtra || !okBilling) return
  const invoice: InvoiceInfo =
    corporate.value === 'evet'
      ? { corporate: true, companyName: extra.companyName.trim(), taxOffice: extra.taxOffice.trim(), taxNumber: extra.taxNumber.trim() }
      : { corporate: false, tcKimlikMasked: maskTcKimlik(extra.tcKimlik.trim()) }
  emit('submit', {
    email: extra.email.trim(),
    shipping: toAddress(shipping),
    billing: sameBilling.value ? null : toAddress(billing),
    invoice
  })
}
</script>

<template>
  <form class="guest-form" novalidate @submit.prevent="submit">
    <AppCheckbox v-model="sameBilling" class="guest-form__full guest-form__same">Fatura adresim teslimat adresim ile aynı olsun</AppCheckbox>

    <template v-for="{ key: section, heading, form, check } in sections" :key="section">
      <h2 v-if="!sameBilling" class="guest-form__full guest-form__section">{{ heading }}</h2>
      <FormField label="Adres Adı" :for-id="`guest-${section}-title`" class="guest-form__full">
        <AppInput :id="`guest-${section}-title`" v-model="form.title" :maxlength="40" />
      </FormField>
      <FormField label="İsim" :for-id="`guest-${section}-first`" :error="check.errorOf('firstName')" required>
        <AppInput
          :id="`guest-${section}-first`"
          v-model="form.firstName"
          autocomplete="given-name"
          :invalid="!!check.errorOf('firstName')"
          @blur="check.touch('firstName')"
        />
      </FormField>
      <FormField label="Soyad" :for-id="`guest-${section}-last`" :error="check.errorOf('lastName')" required>
        <AppInput
          :id="`guest-${section}-last`"
          v-model="form.lastName"
          autocomplete="family-name"
          :invalid="!!check.errorOf('lastName')"
          @blur="check.touch('lastName')"
        />
      </FormField>
      <FormField v-if="section === 'shipping'" label="E-Posta" for-id="guest-email" :error="extraCheck.errorOf('email')" required class="guest-form__full">
        <AppInput id="guest-email" v-model="extra.email" type="email" autocomplete="email" :invalid="!!extraCheck.errorOf('email')" @blur="extraCheck.touch('email')" />
      </FormField>
      <FormField label="Ülke:" :for-id="`guest-${section}-country`" required>
        <AppSelect :id="`guest-${section}-country`" model-value="Türkiye" :options="[{ label: 'Türkiye', value: 'Türkiye' }]" disabled />
      </FormField>
      <FormField label="Şehir:" :for-id="`guest-${section}-city`" :error="check.errorOf('city')" required>
        <AppSelect
          :id="`guest-${section}-city`"
          v-model="form.city"
          :options="cityOptions"
          placeholder="Şehir seç"
          :invalid="!!check.errorOf('city')"
          @blur="check.touch('city')"
        />
      </FormField>
      <FormField label="Adres" :for-id="`guest-${section}-line`" :error="check.errorOf('line')" required class="guest-form__full">
        <AppInput
          :id="`guest-${section}-line`"
          v-model="form.line"
          autocomplete="street-address"
          :maxlength="250"
          :invalid="!!check.errorOf('line')"
          @blur="check.touch('line')"
        />
      </FormField>
      <FormField label="Telefon Numarası:" :for-id="`guest-${section}-phone`" :error="check.errorOf('phone')" required>
        <div class="guest-form__phone">
          <span class="guest-form__prefix"><span class="guest-form__flag" aria-hidden="true"></span>+90</span>
          <AppInput
            :id="`guest-${section}-phone`"
            :model-value="form.phone"
            type="tel"
            inputmode="tel"
            autocomplete="tel-national"
            placeholder="000-000-00-00"
            :maxlength="13"
            :invalid="!!check.errorOf('phone')"
            @update:model-value="onPhoneInput(form, $event)"
            @blur="check.touch('phone')"
          />
        </div>
      </FormField>
      <FormField v-if="section === 'shipping' && corporate === 'hayir'" label="TC Kimlik" for-id="guest-tc" :error="extraCheck.errorOf('tcKimlik')" required>
        <AppInput
          id="guest-tc"
          v-model="extra.tcKimlik"
          inputmode="numeric"
          :maxlength="11"
          :invalid="!!extraCheck.errorOf('tcKimlik')"
          @blur="extraCheck.touch('tcKimlik')"
        />
      </FormField>
      <div v-else-if="section === 'shipping'"></div>
    </template>

    <fieldset class="guest-form__full guest-form__corporate">
      <legend>Kurumsal Fatura:</legend>
      <AppRadio v-model="corporate" name="guest-corporate" value="hayir" label="Hayır" />
      <AppRadio v-model="corporate" name="guest-corporate" value="evet" label="Evet" />
    </fieldset>

    <template v-if="corporate === 'evet'">
      <FormField label="Firma Adı" for-id="guest-company" :error="extraCheck.errorOf('companyName')" required class="guest-form__full">
        <AppInput id="guest-company" v-model="extra.companyName" autocomplete="organization" :invalid="!!extraCheck.errorOf('companyName')" @blur="extraCheck.touch('companyName')" />
      </FormField>
      <FormField label="Vergi Dairesi" for-id="guest-tax-office" :error="extraCheck.errorOf('taxOffice')" required>
        <AppInput id="guest-tax-office" v-model="extra.taxOffice" :invalid="!!extraCheck.errorOf('taxOffice')" @blur="extraCheck.touch('taxOffice')" />
      </FormField>
      <FormField label="Vergi Numarası" for-id="guest-tax-number" :error="extraCheck.errorOf('taxNumber')" required>
        <AppInput
          id="guest-tax-number"
          v-model="extra.taxNumber"
          inputmode="numeric"
          :maxlength="10"
          :invalid="!!extraCheck.errorOf('taxNumber')"
          @blur="extraCheck.touch('taxNumber')"
        />
      </FormField>
    </template>

    <div class="guest-form__full">
      <AppButton type="submit" size="lg">Devam et</AppButton>
    </div>
  </form>
</template>

<style scoped>
.guest-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 38px;
}

.guest-form__full {
  grid-column: 1 / -1;
}

.guest-form__same {
  margin-bottom: 16px;
}

.guest-form__section {
  margin: 8px 0 12px;
  font-size: 18px;
  font-weight: 600;
}

.guest-form :deep(.field__label) {
  color: var(--c-text);
  font-size: 16px;
}

.guest-form :deep(.field__label span) {
  margin-left: 2px;
  color: var(--c-sale);
}

.guest-form__phone {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  gap: 3px;
}

.guest-form__prefix {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 44px;
  border: 0.8px solid var(--c-input);
  font-size: 14px;
  font-weight: 600;
}

.guest-form__flag {
  width: 20px;
  height: 13px;
  background: #e30a17 radial-gradient(circle at 42% 50%, #fff 0 3px, transparent 3.2px);
}

.guest-form__corporate {
  display: grid;
  gap: 12px;
  margin: 4px 0 40px;
  padding: 0;
  border: 0;
}

.guest-form__corporate legend {
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 500;
}

@media (max-width: 575px) {
  .guest-form {
    grid-template-columns: minmax(0, 1fr);
  }

  .guest-form > div:empty {
    display: none;
  }
}
</style>
