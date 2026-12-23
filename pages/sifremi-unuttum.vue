<script setup lang="ts">
// Parola sıfırlama (CSR): e-posta doğrulanır, Firebase sıfırlama bağlantısı gönderir (demo modunda yalnızca bilgi verilir)
definePageMeta({ layout: 'auth', middleware: ['guest'] })

const auth = useAuth()
const authStore = useAuthStore()
const form = reactive({ email: '' })
const sent = ref(false)
const { validate, touch, errorOf } = useFormValidation(form, {
  email: [rules.required('E-posta adresi zorunludur.'), rules.email()]
})

async function submit(): Promise<void> {
  if (!validate()) return
  const result = await auth.resetPassword(form.email)
  if (result !== null) sent.value = true
}

useSeoMeta({ title: 'Şifremi Unuttum', description: 'Parolanı sıfırlamak için e-posta adresini gir.' })
</script>

<template>
  <div class="auth-card">
    <AppHeading :level="1" variant="page">Şifremi Unuttum</AppHeading>
    <template v-if="!sent">
      <p class="auth-card__lead">Hesabına kayıtlı e-posta adresini gir; parolanı sıfırlaman için bir bağlantı gönderelim.</p>
      <form class="reset" novalidate @submit.prevent="submit">
        <FormField label="E-posta" for-id="reset-email" :error="errorOf('email')" required>
          <AppInput id="reset-email" v-model="form.email" type="email" autocomplete="email" :invalid="!!errorOf('email')" @blur="touch('email')" />
        </FormField>
        <p v-if="auth.errorMessage.value" class="reset__alert" role="alert">{{ auth.errorMessage.value }}</p>
        <AppButton type="submit" block size="lg" :loading="auth.loading.value">Sıfırlama Bağlantısı Gönder</AppButton>
      </form>
    </template>
    <div v-else class="reset__done" role="status">
      <AppIcon name="mail" :size="36" />
      <p>
        <strong>{{ form.email }}</strong> adresi kayıtlıysa sıfırlama bağlantısı gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et.
      </p>
      <p v-if="authStore.mode === 'demo'" class="reset__demo">Demo modunda gerçek e-posta gönderilmez.</p>
    </div>
    <p class="auth-card__alt"><NuxtLink to="/giris">Giriş sayfasına dön</NuxtLink></p>
  </div>
</template>

<style scoped>
.auth-card {
  width: min(440px, 100%);
  padding: 32px;
  background: var(--c-bg);
}

.auth-card__lead {
  margin: 8px 0 24px;
  color: var(--c-muted-2);
  font-size: 14px;
}

.reset {
  display: grid;
  gap: 16px;
}

.reset__alert {
  padding: 10px 12px;
  color: var(--c-sale);
  background: var(--c-error-bg);
  font-size: 14px;
}

.reset__done {
  display: grid;
  justify-items: center;
  gap: 12px;
  margin-top: 20px;
  font-size: 14px;
  line-height: 21px;
  text-align: center;
}

.reset__demo {
  color: var(--c-muted);
  font-size: 12px;
}

.auth-card__alt {
  margin-top: 24px;
  font-size: 14px;
  text-align: center;
}

.auth-card__alt a {
  color: var(--c-text);
}
</style>
