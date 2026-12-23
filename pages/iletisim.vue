<script setup lang="ts">
// İletişim (SSG): orijinal sitedeki "Bilgi tabanı > Bizimle iletişime geçin" düzeni (sol menü, üç iletişim kartı)
// ve altında doğrulanmış e-posta formu. Demo: form hiçbir yere gönderilmez.
import type { SelectOption } from '~/types'

const toast = useToast()
const form = reactive({ name: '', email: '', topic: '', orderNo: '', message: '', consent: false })
const sent = ref(false)
const { validate, touch, errorOf, reset } = useFormValidation(form, {
  name: [rules.required('Ad soyad zorunludur.'), rules.minLength(3)],
  email: [rules.required('E-posta zorunludur.'), rules.email()],
  topic: [rules.required('Konu seçmelisin.')],
  orderNo: [(value) => !value || /^VK\d{6}$/i.test(String(value).trim()) || 'Sipariş numarası VK ve 6 rakamdan oluşur.'],
  message: [rules.required('Mesaj zorunludur.'), rules.minLength(20, 'Mesajın en az 20 karakter olmalı.')],
  consent: [rules.checked('KVKK metnini onaylamalısın.')]
})

const topics: SelectOption[] = [
  { label: 'Sipariş', value: 'siparis' },
  { label: 'İade ve değişim', value: 'iade' },
  { label: 'Ürün bilgisi', value: 'urun' },
  { label: 'Üyelik', value: 'uyelik' },
  { label: 'Diğer', value: 'diger' }
]

function submit(): void {
  if (!validate()) return
  sent.value = true
  toast.success('Mesajın alındı (demo — hiçbir yere gönderilmedi).')
  Object.assign(form, { name: '', email: '', topic: '', orderNo: '', message: '', consent: false })
  reset()
}

usePageSeo({ title: 'İletişim', description: 'Sorularını ve taleplerini iletişim formu üzerinden bize ilet.' })
</script>

<template>
  <HelpCenterView slug="iletisim">
    <template #contact>
      <section id="iletisim-formu" class="contact__section" aria-labelledby="contact-form-title">
        <h2 id="contact-form-title" class="contact__subtitle">Bize yazın</h2>
        <form class="contact__form" novalidate @submit.prevent="submit">
          <p v-if="sent" class="contact__sent" role="status">Teşekkürler! Mesajın alındı. (Demo: form verisi gönderilmez.)</p>
          <FormField label="Ad soyad" for-id="contact-name" :error="errorOf('name')" required>
            <AppInput id="contact-name" v-model="form.name" autocomplete="name" :invalid="!!errorOf('name')" @blur="touch('name')" />
          </FormField>
          <FormField label="E-posta" for-id="contact-email" :error="errorOf('email')" required>
            <AppInput id="contact-email" v-model="form.email" type="email" autocomplete="email" :invalid="!!errorOf('email')" @blur="touch('email')" />
          </FormField>
          <FormField label="Konu" for-id="contact-topic" :error="errorOf('topic')" required>
            <AppSelect id="contact-topic" v-model="form.topic" :options="topics" placeholder="Konu seç" :invalid="!!errorOf('topic')" @blur="touch('topic')" />
          </FormField>
          <FormField label="Sipariş numarası" for-id="contact-order" :error="errorOf('orderNo')" hint="İsteğe bağlı, ör. VK100245">
            <AppInput id="contact-order" v-model="form.orderNo" :invalid="!!errorOf('orderNo')" @blur="touch('orderNo')" />
          </FormField>
          <FormField label="Mesajın" for-id="contact-message" :error="errorOf('message')" required>
            <AppTextarea id="contact-message" v-model="form.message" :rows="5" :invalid="!!errorOf('message')" @blur="touch('message')" />
          </FormField>
          <div>
            <AppCheckbox v-model="form.consent" :invalid="!!errorOf('consent')">
              <NuxtLink to="/sozlesmeler/kvkk-aydinlatma-metni">KVKK Aydınlatma Metni</NuxtLink>'ni okudum.
            </AppCheckbox>
            <p v-if="errorOf('consent')" class="contact__error" role="alert">{{ errorOf('consent') }}</p>
          </div>
          <AppButton type="submit">Gönder</AppButton>
        </form>
      </section>
    </template>
  </HelpCenterView>
</template>

<style scoped>
.contact__section {
  margin-top: 40px;
  scroll-margin-top: calc(var(--header-h) + 16px);
}

.contact__subtitle {
  margin-bottom: 16px;
  font-size: 20px;
  font-weight: 500;
}

.contact__form {
  display: grid;
  gap: 16px;
  max-width: 640px;
}

.contact__form a {
  color: var(--c-text);
}

.contact__sent {
  padding: 12px;
  color: var(--c-success);
  background: var(--c-success-bg);
  font-size: 14px;
}

.contact__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}

</style>
