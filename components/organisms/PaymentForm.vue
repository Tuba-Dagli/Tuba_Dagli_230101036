<script setup lang="ts">
// Organism: kart bilgileri formu (demo — kart bilgisi saklanmaz, yalnızca son 4 hane siparişe yazılır)
import type { CardInput, SelectOption } from '~/types'

const props = withDefaults(defineProps<{ total: number; loading?: boolean }>(), { loading: false })
const totalText = computed(() => formatPrice(props.total))
const emit = defineEmits<{ submit: [card: CardInput] }>()

const form = reactive({ holder: '', number: '', expiry: '', cvc: '', installments: '1', terms: false })
const { validate, touch, errorOf } = useFormValidation(form, {
  holder: [rules.required('Kart üzerindeki isim zorunludur.'), rules.minLength(3)],
  number: [rules.required('Kart numarası zorunludur.'), rules.cardNumber()],
  expiry: [rules.required('Son kullanma tarihi zorunludur.'), rules.expiry()],
  cvc: [rules.required('CVC zorunludur.'), rules.cvc()],
  terms: [rules.checked('Mesafeli Satış Sözleşmesi\'ni onaylamalısın.')]
})

watch(
  () => form.number,
  (value) => {
    const formatted = formatCardNumber(value)
    if (formatted !== value) form.number = formatted
  }
)
watch(
  () => form.expiry,
  (value) => {
    const formatted = formatExpiry(value)
    if (formatted !== value) form.expiry = formatted
  }
)

const installmentOptions: SelectOption[] = [
  { label: 'Tek çekim', value: '1' },
  { label: '3 taksit (vade farksız)', value: '3' },
  { label: '6 taksit (vade farksız)', value: '6' }
]

function submit(): void {
  if (!validate()) return
  emit('submit', {
    holder: form.holder.trim(),
    number: form.number.replace(/\s/g, ''),
    expiry: form.expiry,
    cvc: form.cvc,
    installments: Number(form.installments)
  })
}

function fillTestCard(): void {
  const next = new Date()
  const year = String((next.getFullYear() + 3) % 100).padStart(2, '0')
  Object.assign(form, { holder: 'Demo Kullanıcı', number: '4111 1111 1111 1111', expiry: `12/${year}`, cvc: '123' })
}
</script>

<template>
  <form class="payment" novalidate @submit.prevent="submit">
    <p class="payment__notice">
      <AppIcon name="lock" :size="18" />
      Bu bir demo ödeme formudur; gerçek ödeme alınmaz ve kart bilgisi hiçbir yere gönderilmez.
      <button type="button" @click="fillTestCard">Test kartını doldur</button>
    </p>

    <FormField label="Kart üzerindeki isim" for-id="card-holder" :error="errorOf('holder')" required class="payment__full">
      <AppInput id="card-holder" v-model="form.holder" autocomplete="cc-name" :invalid="!!errorOf('holder')" @blur="touch('holder')" />
    </FormField>
    <FormField label="Kart numarası" for-id="card-number" :error="errorOf('number')" required class="payment__full">
      <AppInput
        id="card-number"
        v-model="form.number"
        inputmode="numeric"
        autocomplete="cc-number"
        placeholder="0000 0000 0000 0000"
        :maxlength="19"
        :invalid="!!errorOf('number')"
        @blur="touch('number')"
      />
    </FormField>
    <FormField label="Son kullanma (AA/YY)" for-id="card-expiry" :error="errorOf('expiry')" required>
      <AppInput
        id="card-expiry"
        v-model="form.expiry"
        inputmode="numeric"
        autocomplete="cc-exp"
        placeholder="AA/YY"
        :maxlength="5"
        :invalid="!!errorOf('expiry')"
        @blur="touch('expiry')"
      />
    </FormField>
    <FormField label="CVC" for-id="card-cvc" :error="errorOf('cvc')" required>
      <AppInput
        id="card-cvc"
        v-model="form.cvc"
        inputmode="numeric"
        autocomplete="cc-csc"
        placeholder="123"
        :maxlength="3"
        :invalid="!!errorOf('cvc')"
        @blur="touch('cvc')"
      />
    </FormField>
    <FormField label="Taksit" for-id="card-installments" class="payment__full">
      <AppSelect id="card-installments" v-model="form.installments" :options="installmentOptions" />
    </FormField>

    <div class="payment__full">
      <AppCheckbox v-model="form.terms" :invalid="!!errorOf('terms')">
        <NuxtLink to="/mesafeli-satis-sozlesmesi" target="_blank">Mesafeli Satış Sözleşmesi</NuxtLink>'ni ve
        <NuxtLink to="/iade-ve-degisim" target="_blank">İade Koşulları</NuxtLink>'nı okudum, onaylıyorum.
      </AppCheckbox>
      <p v-if="errorOf('terms')" class="payment__error" role="alert">{{ errorOf('terms') }}</p>
    </div>

    <AppButton type="submit" block size="lg" :loading="loading" class="payment__full">Siparişi Tamamla · {{ totalText }}</AppButton>
  </form>
</template>

<style scoped>
.payment {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.payment__full {
  grid-column: 1 / -1;
}

.payment__notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  grid-column: 1 / -1;
  padding: 12px;
  background: var(--c-surface);
  font-size: 13px;
  line-height: 18px;
}

.payment__notice button {
  padding: 0;
  color: var(--c-link);
  background: none;
  border: 0;
  font-size: 13px;
  text-decoration: underline;
}

.payment__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}

.payment a {
  color: var(--c-text);
}
</style>
