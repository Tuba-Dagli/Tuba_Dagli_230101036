<script setup lang="ts">
// Organism: beyaz zeminde ortalanmış e-bülten kayıt bölümü (Snow sayfasının son bölümü).
// Yalnızca arayüzdür: e-posta hiçbir yere gönderilmez ve saklanmaz. E-posta biçimi ve izin kutusu kontrol edilir,
// sonuç formun altında yazılır. "KVKK Aydınlatma Metni" sitenin kendi KVKK sayfasını açar.
import type { NewsletterSection } from '~/types'

const props = defineProps<{ section: NewsletterSection }>()

const uid = computed(() => `nl-${props.section.id}`)
const email = ref('')
const consent = ref(false)
const status = ref<'' | 'error' | 'success'>('')
const message = ref('')
const emailError = ref(false)
const consentError = ref(false)

function submit(): void {
  const emailResult = rules.email()(email.value)
  emailError.value = emailResult !== true
  consentError.value = !consent.value
  if (emailResult !== true) {
    status.value = 'error'
    message.value = emailResult
    return
  }
  if (!consent.value) {
    status.value = 'error'
    message.value = 'Devam etmek için e-posta iznini onaylaman gerekiyor.'
    return
  }
  status.value = 'success'
  message.value = 'Teşekkürler! E-posta listemize kaydın alındı.'
  email.value = ''
  consent.value = false
}

watch(email, (value) => {
  if (emailError.value && rules.email()(value) === true) emailError.value = false
  if (status.value === 'success' && value) {
    status.value = ''
    message.value = ''
  }
})
watch(consent, (value) => {
  if (value) consentError.value = false
})
</script>

<template>
  <section class="nl" :aria-labelledby="`${uid}-title`">
    <h2 :id="`${uid}-title`" class="nl__title">{{ section.title }}</h2>
    <p v-if="section.subtitle.length" class="nl__subtitle">
      <span v-for="line in section.subtitle" :key="line">{{ line }}</span>
    </p>

    <form class="nl__form" novalidate @submit.prevent="submit">
      <h3 v-if="section.formTitle" class="nl__form-title">{{ section.formTitle }}</h3>
      <p v-if="section.formText" class="nl__form-text">{{ section.formText }}</p>

      <label :for="`${uid}-email`" class="visually-hidden">E-posta adresi (zorunlu)</label>
      <input
        :id="`${uid}-email`"
        v-model="email"
        class="nl__input"
        :class="{ 'has-error': emailError }"
        type="email"
        inputmode="email"
        autocomplete="email"
        :placeholder="section.placeholder"
        :aria-invalid="emailError ? 'true' : undefined"
        :aria-describedby="message ? `${uid}-msg` : undefined"
        required
      />

      <div class="nl__consent" :class="{ 'has-error': consentError }">
        <input :id="`${uid}-consent`" v-model="consent" type="checkbox" class="nl__checkbox" :aria-invalid="consentError ? 'true' : undefined" />
        <label :for="`${uid}-consent`" class="nl__consent-text">
          {{ section.consentBefore }}<NuxtLink to="/kvkk-aydinlatma" class="nl__kvkk">{{ section.consentLink }}</NuxtLink>{{ section.consentAfter }}
        </label>
      </div>

      <p v-if="message" :id="`${uid}-msg`" class="nl__message" :class="`is-${status}`" role="status" aria-live="polite">{{ message }}</p>

      <button type="submit" class="nl__button">{{ section.button }}</button>
    </form>
  </section>
</template>

<style scoped>
.nl {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: clamp(38.4px, 4.2vw, 62.4px) 16px clamp(32px, 2.8vw, 40px);
  color: var(--c-text);
  text-align: center;
  background: var(--c-bg);
}

.nl__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(24.3px, 2.6vw, 38.4px);
  font-weight: 700;
  line-height: 1.15;
}

.nl__subtitle {
  display: flex;
  flex-direction: column;
  max-width: 896px;
  margin: 8px 0 0;
  font-size: clamp(16.6px, 2vw, 30.1px);
  font-weight: 600;
  line-height: 1.3;
}

.nl__form {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(744px, 100%);
  margin-top: clamp(22.4px, 2.4vw, 33.6px);
}

.nl__form-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(17.9px, 1.6vw, 23.7px);
  font-weight: 700;
}

.nl__form-text {
  margin: 8px 0 0;
  font-size: clamp(12.2px, 1vw, 14.1px);
}

.nl__input {
  width: 100%;
  height: 44px;
  margin-top: 19.2px;
  padding: 0 12px;
  color: var(--c-text);
  background: var(--c-bg);
  border: 1px solid var(--c-line-strong);
  border-radius: 0;
  font: inherit;
  font-size: 13.4px;
}

.nl__input::placeholder {
  color: var(--c-muted);
}

.nl__input:focus {
  border-color: var(--c-text);
  outline: none;
  box-shadow: 0 0 0 1px var(--c-text);
}

.nl__input.has-error {
  border-color: var(--c-sale);
}

.nl__consent {
  display: flex;
  align-items: flex-start;
  gap: 9.6px;
  width: 100%;
  margin-top: 16px;
  text-align: left;
}

.nl__checkbox {
  flex: none;
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--c-text);
}

.nl__consent.has-error .nl__checkbox {
  outline: 2px solid var(--c-sale);
  outline-offset: 1px;
}

.nl__consent-text {
  font-size: 10.9px;
  line-height: 1.45;
}

.nl__kvkk {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.nl__message {
  margin: 11.2px 0 0;
  font-size: 11.5px;
}

.nl__message.is-error {
  color: var(--c-sale);
}

.nl__message.is-success {
  color: var(--c-success);
  font-weight: 600;
}

.nl__button {
  min-width: 108px;
  height: 48px;
  margin-top: 22.4px;
  padding: 0 24px;
  color: #fff;
  background: var(--c-dark);
  border: 0;
  border-radius: 2px;
  font: inherit;
  font-size: 13.4px;
  font-weight: 700;
  transition: background-color 0.2s ease;
}

.nl__button:hover {
  background: var(--c-black);
}

.nl__button:focus-visible,
.nl__kvkk:focus-visible,
.nl__checkbox:focus-visible {
  outline: 2px solid var(--c-text);
  outline-offset: 3px;
}
</style>
