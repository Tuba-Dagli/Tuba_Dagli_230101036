<script setup lang="ts">
// Kayıt (CSR): orijinal sitedeki "Hesap Oluştur" formu → Firebase Auth + Firestore "users" profili
// Alan sırası: İsim, Soyad, Doğum tarihi (Gün/Ay/Yıl), E-Posta, Telefon (+90), Parola, Yeni Parolayı Onayla,
// e-posta ve SMS izinleri (isteğe bağlı), Üyelik Sözleşmesi + KVKK onayı (zorunlu), "Kayıt ol".
definePageMeta({ layout: 'auth', middleware: ['guest'] })

const route = useRoute()
const auth = useAuth()

const form = reactive({
  firstName: '',
  lastName: '',
  birthDate: '',
  email: '',
  phone: '',
  password: '',
  passwordAgain: '',
  newsletter: false,
  smsConsent: false,
  terms: false
})
const { validate, touch, errorOf } = useFormValidation(form, {
  firstName: [rules.required('İsim zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  birthDate: [rules.required('Doğum tarihinizi seçin.'), rules.birthDate()],
  email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
  phone: [rules.required('Telefon numarası zorunludur.'), rules.phone('Telefon numarasını 5XX-XXX-XX-XX biçiminde girin.')],
  password: [rules.required('Parola zorunludur.'), rules.password()],
  passwordAgain: [rules.required('Parolanızı tekrar girin.'), rules.sameAs(() => form.password)],
  terms: [rules.checked('Üyelik Sözleşmesi ve KVKK Aydınlatma Metni\'ni onaylamalısınız.')]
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
    phone: form.phone.replace(/\D/g, ''),
    birthDate: form.birthDate,
    password: form.password,
    newsletter: form.newsletter,
    smsConsent: form.smsConsent
  })
  if (user) await navigateTo(redirect.value, { replace: true })
}

useSeoMeta({ title: 'Hesap Oluştur', description: 'Ücretsiz üye ol, siparişlerini ve favorilerini tek yerden yönet.' })
</script>

<template>
  <div class="register-page">
    <h1 class="register-page__title">Hesap Oluştur</h1>
    <h2 class="register-page__subtitle">Kişisel Bilgileriniz</h2>
    <form class="register" novalidate @submit.prevent="submit">
      <FormField label="İsim" for-id="reg-first" :error="errorOf('firstName')" required>
        <AppInput id="reg-first" v-model="form.firstName" autocomplete="given-name" :invalid="!!errorOf('firstName')" @blur="touch('firstName')" />
      </FormField>
      <FormField label="Soyad" for-id="reg-last" :error="errorOf('lastName')" required>
        <AppInput id="reg-last" v-model="form.lastName" autocomplete="family-name" :invalid="!!errorOf('lastName')" @blur="touch('lastName')" />
      </FormField>
      <FormField label="Doğum tarihi" for-id="reg-birth" :error="errorOf('birthDate')" required>
        <BirthDateSelect id="reg-birth" v-model="form.birthDate" :invalid="!!errorOf('birthDate')" @blur="touch('birthDate')" />
      </FormField>
      <FormField label="E-Posta" for-id="reg-email" :error="errorOf('email')" required>
        <AppInput id="reg-email" v-model="form.email" type="email" autocomplete="email" inputmode="email" :invalid="!!errorOf('email')" @blur="touch('email')" />
      </FormField>
      <FormField label="Telefon" for-id="reg-phone" :error="errorOf('phone')" required>
        <PhoneInput id="reg-phone" v-model="form.phone" :invalid="!!errorOf('phone')" @blur="touch('phone')" />
      </FormField>
      <FormField label="Parola" for-id="reg-password" :error="errorOf('password')" hint="En az 8 karakter; harf ve rakam içermeli." required>
        <PasswordInput id="reg-password" v-model="form.password" autocomplete="new-password" :invalid="!!errorOf('password')" @blur="touch('password')" />
      </FormField>
      <FormField label="Yeni Parolayı Onayla" for-id="reg-password2" :error="errorOf('passwordAgain')" required>
        <PasswordInput
          id="reg-password2"
          v-model="form.passwordAgain"
          autocomplete="new-password"
          :invalid="!!errorOf('passwordAgain')"
          @blur="touch('passwordAgain')"
        />
      </FormField>

      <div class="register__consents">
        <AppCheckbox v-model="form.newsletter">
          VF Ege Giyim Sanayi ve Ticaret Limited Şirketi’nin Vans markası için e-posta aracılığıyla tarafıma ticari elektronik ileti göndermesine izin veriyorum.
        </AppCheckbox>
        <AppCheckbox v-model="form.smsConsent">
          VF Ege Giyim Sanayi ve Ticaret Limited Şirketi’nin Vans markası için sms aracılığıyla tarafıma ticari elektronik ileti göndermesine izin veriyorum.
        </AppCheckbox>
        <div>
          <AppCheckbox v-model="form.terms" :invalid="!!errorOf('terms')">
            <NuxtLink to="/uyelik-sozlesmesi" target="_blank">Üyelik Sözleşmesi</NuxtLink> ve
            <NuxtLink to="/kvkk-aydinlatma" target="_blank">KVKK Aydınlatma Metni</NuxtLink>’ni okuduğumu ve anladığımı ve Üyelik Sözleşmesi’ndeki
            hükümleri kabul ettiğimi beyan ederim.
          </AppCheckbox>
          <p v-if="errorOf('terms')" class="register__error" role="alert">{{ errorOf('terms') }}</p>
        </div>
      </div>

      <p v-if="auth.errorMessage.value" class="register__alert" role="alert">{{ auth.errorMessage.value }}</p>
      <AppButton type="submit" block size="lg" :loading="auth.loading.value">Kayıt ol</AppButton>
    </form>
    <p class="register-page__alt">Zaten üye misiniz? <NuxtLink :to="loginTo">Giriş yap</NuxtLink></p>
  </div>
</template>

<style scoped>
.register-page {
  width: min(525px, 100%);
  padding: 24px 0 56px;
  background: #fff;
}

.register-page__title,
.register-page__subtitle {
  font-family: var(--font-heading);
  font-weight: 700;
  text-align: center;
}

.register-page__title {
  margin-bottom: 36px;
  font-size: 28px;
}

.register-page__subtitle {
  margin-bottom: 20px;
  font-size: 24px;
}

.register :deep(.field__label) {
  font-weight: 600;
}

.register :deep(.field__label span) {
  margin-left: 1px;
  color: var(--c-sale);
}

.register :deep(.input) {
  height: 55px;
  border-radius: 4px;
}

.register :deep(select) {
  height: 55px;
}

.register :deep(.phone__prefix) {
  height: 55px;
}

.register__consents {
  display: grid;
  gap: 24px;
  margin: 24px 0 48px;
  font-size: 16px;
  line-height: 1.6;
}

.register a {
  color: var(--c-text);
  text-decoration: underline;
}

.register__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}

.register__alert {
  margin-bottom: 16px;
  padding: 10px 12px;
  color: var(--c-sale);
  background: #fdecec;
  font-size: 14px;
}

.register-page__alt {
  margin-top: 24px;
  font-size: 14px;
  text-align: center;
}

.register-page__alt a {
  color: var(--c-text);
  font-weight: 600;
}

@media (max-width: 575px) {
  .register-page {
    padding: 16px;
  }
}
</style>
