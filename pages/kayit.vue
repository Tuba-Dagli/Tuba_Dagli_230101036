<script setup lang="ts">
// Kayıt (CSR): doğrulanmış kayıt formu → Firebase Auth + Firestore "users" profili
definePageMeta({ layout: 'auth', middleware: ['guest'] })

const route = useRoute()
const auth = useAuth()

const form = reactive({ firstName: '', lastName: '', email: '', password: '', passwordAgain: '', terms: false, newsletter: false })
const showPassword = ref(false)
const { validate, touch, errorOf } = useFormValidation(form, {
  firstName: [rules.required('Ad zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
  password: [rules.required('Parola zorunludur.'), rules.password()],
  passwordAgain: [rules.required('Parolanı tekrar gir.'), rules.sameAs(() => form.password)],
  terms: [rules.checked('Üyelik Sözleşmesi\'ni onaylamalısın.')]
})

const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/hesabim'
})
const loginTo = computed(() => (route.query.redirect ? `/giris?redirect=${encodeURIComponent(redirect.value)}` : '/giris'))

async function submit(): Promise<void> {
  if (!validate()) return
  const user = await auth.register({
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    email: form.email,
    password: form.password,
    newsletter: form.newsletter
  })
  if (user) await navigateTo(redirect.value, { replace: true })
}

useSeoMeta({ title: 'Hesap Oluştur', description: 'Ücretsiz üye ol, siparişlerini ve favorilerini tek yerden yönet.' })
</script>

<template>
  <div class="auth-card">
    <AppHeading :level="1" variant="page">Hesap Oluştur</AppHeading>
    <p class="auth-card__lead">Üye ol, siparişlerini takip et ve favorilerini her cihazda gör.</p>
    <form class="register" novalidate @submit.prevent="submit">
      <div class="register__row">
        <FormField label="Ad" for-id="reg-first" :error="errorOf('firstName')" required>
          <AppInput id="reg-first" v-model="form.firstName" autocomplete="given-name" :invalid="!!errorOf('firstName')" @blur="touch('firstName')" />
        </FormField>
        <FormField label="Soyad" for-id="reg-last" :error="errorOf('lastName')" required>
          <AppInput id="reg-last" v-model="form.lastName" autocomplete="family-name" :invalid="!!errorOf('lastName')" @blur="touch('lastName')" />
        </FormField>
      </div>
      <FormField label="E-posta" for-id="reg-email" :error="errorOf('email')" required>
        <AppInput id="reg-email" v-model="form.email" type="email" autocomplete="email" inputmode="email" :invalid="!!errorOf('email')" @blur="touch('email')" />
      </FormField>
      <FormField label="Parola" for-id="reg-password" :error="errorOf('password')" hint="En az 8 karakter; harf ve rakam içermeli." required>
        <AppInput
          id="reg-password"
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          :invalid="!!errorOf('password')"
          @blur="touch('password')"
        />
      </FormField>
      <FormField label="Parola (tekrar)" for-id="reg-password2" :error="errorOf('passwordAgain')" required>
        <AppInput
          id="reg-password2"
          v-model="form.passwordAgain"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          :invalid="!!errorOf('passwordAgain')"
          @blur="touch('passwordAgain')"
        />
      </FormField>
      <AppCheckbox v-model="showPassword">Parolayı göster</AppCheckbox>
      <div>
        <AppCheckbox v-model="form.terms" :invalid="!!errorOf('terms')">
          <NuxtLink to="/uyelik-sozlesmesi" target="_blank">Üyelik Sözleşmesi</NuxtLink>'ni ve
          <NuxtLink to="/kvkk-aydinlatma" target="_blank">KVKK Aydınlatma Metni</NuxtLink>'ni okudum, kabul ediyorum.
        </AppCheckbox>
        <p v-if="errorOf('terms')" class="register__error" role="alert">{{ errorOf('terms') }}</p>
      </div>
      <AppCheckbox v-model="form.newsletter">Kampanyalardan e-posta ile haberdar olmak istiyorum.</AppCheckbox>

      <p v-if="auth.errorMessage.value" class="register__alert" role="alert">{{ auth.errorMessage.value }}</p>
      <AppButton type="submit" block size="lg" :loading="auth.loading.value">Hesap Oluştur</AppButton>
    </form>
    <p class="auth-card__alt">Zaten üye misin? <NuxtLink :to="loginTo">Giriş yap</NuxtLink></p>
  </div>
</template>

<style scoped>
.auth-card {
  width: min(520px, 100%);
  padding: 32px;
  background: #fff;
}

.auth-card__lead {
  margin: 8px 0 24px;
  color: var(--c-muted-2);
  font-size: 14px;
}

.register {
  display: grid;
  gap: 16px;
}

.register__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.register a {
  color: var(--c-text);
}

.register__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}

.register__alert {
  padding: 10px 12px;
  color: var(--c-sale);
  background: #fdecec;
  font-size: 14px;
}

.auth-card__alt {
  margin-top: 24px;
  font-size: 14px;
  text-align: center;
}

.auth-card__alt a {
  color: var(--c-text);
  font-weight: 600;
}

@media (max-width: 575px) {
  .auth-card {
    padding: 24px 16px;
  }

  .register__row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
