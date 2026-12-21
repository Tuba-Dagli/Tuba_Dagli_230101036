<script setup lang="ts">
// Molecule: e-bülten formu (doğrulama saf kural fonksiyonlarıyla; gönderim olay olarak bildirilir)
withDefaults(defineProps<{ dark?: boolean }>(), { dark: false })
const emit = defineEmits<{ subscribe: [email: string] }>()

const email = ref('')
const consent = ref(false)
const error = ref('')

function submit(): void {
  const emailResult = rules.email()(email.value)
  const consentResult = rules.checked('Bülten için açık rıza vermelisin.')(consent.value)
  error.value = emailResult !== true ? emailResult : consentResult !== true ? consentResult : ''
  if (error.value) return
  emit('subscribe', email.value.trim())
  email.value = ''
  consent.value = false
}
</script>

<template>
  <form class="newsletter" :class="{ 'newsletter--dark': dark }" novalidate @submit.prevent="submit">
    <label class="newsletter__title" for="newsletter-email">En güncel haberler ve özel teklifler için e-bültene kaydolun</label>
    <div class="newsletter__row">
      <input id="newsletter-email" v-model="email" type="email" placeholder="E-posta adresiniz..." autocomplete="email" />
      <button type="submit" aria-label="Kaydol"><AppIcon name="arrow-right" :size="20" /></button>
    </div>
    <AppCheckbox v-model="consent" class="newsletter__consent">
      Tarafıma pazarlama ve tanıtım amaçlı e-posta gönderilmesine izin veriyorum. Ticari elektronik ileti gönderimine ilişkin
      <NuxtLink to="/kvkk-aydinlatma" class="newsletter__kvkk">KVKK Aydınlatma Metnine</NuxtLink> ulaşabilirsiniz.
    </AppCheckbox>
    <p v-if="error" class="newsletter__error" role="alert">{{ error }}</p>
  </form>
</template>

<style scoped>
.newsletter__kvkk {
  color: inherit;
  text-decoration: underline;
}

.newsletter__title {
  display: block;
  margin-bottom: 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  text-transform: uppercase;
}

.newsletter__row {
  display: flex;
  height: 39px;
  background: #fff;
  border: 0.8px solid var(--c-line);
}

.newsletter__row:focus-within {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

input {
  flex: 1;
  min-width: 0;
  padding: 0 16px;
  color: #000;
  background: transparent;
  border: 0;
  font-size: 14px;
  font-weight: 500;
  outline: none;
}

input::placeholder {
  color: #555;
}

button {
  display: grid;
  place-items: center;
  width: 48px;
  padding: 0;
  color: #000;
  background: none;
  border: 0;
}

.newsletter__consent {
  margin-top: 12px;
  font-size: 14px;
  font-weight: 500;
}

.newsletter__error {
  margin-top: 8px;
  color: #ff8a8a;
  font-size: 12px;
}

.newsletter--dark {
  color: #f3f3f3;
}

</style>
