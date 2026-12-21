<script setup lang="ts">
// Organism: adres formu (ödeme adımı, adres modalı). Doğrulanmış AddressInput olayı yayar.
import type { AddressInput, SelectOption } from '~/types'

const props = withDefaults(
  defineProps<{
    initial?: AddressInput | null
    idPrefix?: string
    submitLabel?: string
    loading?: boolean
    showDefault?: boolean
    showCancel?: boolean
  }>(),
  { initial: null, idPrefix: 'address', submitLabel: 'Kaydet', loading: false, showDefault: true, showCancel: false }
)
const emit = defineEmits<{ submit: [value: AddressInput]; cancel: [] }>()

const empty = (): AddressInput => ({
  title: 'Ev',
  firstName: '',
  lastName: '',
  phone: '',
  city: '',
  district: '',
  neighborhood: '',
  line: '',
  postalCode: '',
  isDefault: false
})

const form = reactive<AddressInput>({ ...empty(), ...(props.initial ?? {}) })
watch(
  () => props.initial,
  (value) => Object.assign(form, empty(), value ?? {})
)

const { validate, touch, errorOf } = useFormValidation(form, {
  title: [rules.required('Adres başlığı zorunludur.')],
  firstName: [rules.required('Ad zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  phone: [rules.required('Telefon zorunludur.'), rules.phone()],
  city: [rules.required('İl seçmelisin.')],
  district: [rules.required('İlçe zorunludur.')],
  neighborhood: [rules.required('Mahalle zorunludur.')],
  line: [rules.required('Açık adres zorunludur.'), rules.minLength(10, 'Açık adresi en az 10 karakter yaz.')],
  postalCode: [rules.postalCode()]
})

const cityOptions: SelectOption[] = CITIES.map((city) => ({ label: city, value: city }))
const id = (field: string): string => `${props.idPrefix}-${field}`

function submit(): void {
  if (!validate()) return
  emit('submit', { ...form, phone: form.phone.replace(/\D/g, '').replace(/^0/, '') })
}
</script>

<template>
  <form class="address-form" novalidate @submit.prevent="submit">
    <FormField label="Adres başlığı" :for-id="id('title')" :error="errorOf('title')" required class="address-form__full">
      <AppInput :id="id('title')" v-model="form.title" placeholder="Ev, İş …" :invalid="!!errorOf('title')" @blur="touch('title')" />
    </FormField>
    <FormField label="Ad" :for-id="id('firstName')" :error="errorOf('firstName')" required>
      <AppInput :id="id('firstName')" v-model="form.firstName" autocomplete="given-name" :invalid="!!errorOf('firstName')" @blur="touch('firstName')" />
    </FormField>
    <FormField label="Soyad" :for-id="id('lastName')" :error="errorOf('lastName')" required>
      <AppInput :id="id('lastName')" v-model="form.lastName" autocomplete="family-name" :invalid="!!errorOf('lastName')" @blur="touch('lastName')" />
    </FormField>
    <FormField label="Cep telefonu" :for-id="id('phone')" :error="errorOf('phone')" hint="5XX XXX XX XX" required>
      <AppInput
        :id="id('phone')"
        v-model="form.phone"
        type="tel"
        inputmode="tel"
        autocomplete="tel-national"
        :maxlength="14"
        :invalid="!!errorOf('phone')"
        @blur="touch('phone')"
      />
    </FormField>
    <FormField label="İl" :for-id="id('city')" :error="errorOf('city')" required>
      <AppSelect :id="id('city')" v-model="form.city" :options="cityOptions" placeholder="İl seçin" :invalid="!!errorOf('city')" @blur="touch('city')" />
    </FormField>
    <FormField label="İlçe" :for-id="id('district')" :error="errorOf('district')" required>
      <AppInput :id="id('district')" v-model="form.district" :invalid="!!errorOf('district')" @blur="touch('district')" />
    </FormField>
    <FormField label="Mahalle" :for-id="id('neighborhood')" :error="errorOf('neighborhood')" required>
      <AppInput :id="id('neighborhood')" v-model="form.neighborhood" :invalid="!!errorOf('neighborhood')" @blur="touch('neighborhood')" />
    </FormField>
    <FormField label="Açık adres" :for-id="id('line')" :error="errorOf('line')" required class="address-form__full">
      <AppTextarea :id="id('line')" v-model="form.line" :rows="3" :maxlength="250" :invalid="!!errorOf('line')" @blur="touch('line')" />
    </FormField>
    <FormField label="Posta kodu" :for-id="id('postalCode')" :error="errorOf('postalCode')">
      <AppInput
        :id="id('postalCode')"
        v-model="form.postalCode"
        inputmode="numeric"
        autocomplete="postal-code"
        :maxlength="5"
        :invalid="!!errorOf('postalCode')"
        @blur="touch('postalCode')"
      />
    </FormField>
    <AppCheckbox v-if="showDefault" v-model="form.isDefault" class="address-form__full">Varsayılan adresim olarak kaydet</AppCheckbox>

    <div class="address-form__actions address-form__full">
      <AppButton v-if="showCancel" variant="outline" @click="emit('cancel')">Vazgeç</AppButton>
      <AppButton type="submit" :loading="loading">{{ submitLabel }}</AppButton>
    </div>
  </form>
</template>

<style scoped>
.address-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.address-form__full {
  grid-column: 1 / -1;
}

.address-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 575px) {
  .address-form {
    grid-template-columns: minmax(0, 1fr);
  }

  .address-form__actions > * {
    flex: 1;
  }
}
</style>
