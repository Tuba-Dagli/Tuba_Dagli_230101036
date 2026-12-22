<script setup lang="ts">
// Hesap › Parola Değiştir (CSR): mevcut parola doğrulanır, yeni parola Firebase Auth'a kaydedilir
const { changePassword, loading, errorMessage } = useAuth()

const form = reactive({ current: '', next: '', confirm: '' })
const { validate, touch, errorOf, reset } = useFormValidation(form, {
  current: [rules.required('Mevcut parola zorunludur.')],
  next: [rules.required('Yeni parola zorunludur.'), rules.password()],
  confirm: [rules.required('Yeni parolanı tekrar gir.'), rules.sameAs(() => form.next)]
})

async function submit(): Promise<void> {
  if (!validate()) return
  if (!(await changePassword(form.current, form.next))) return
  Object.assign(form, { current: '', next: '', confirm: '' })
  // Alanlar boşalınca doğrulama izleyicisi hata göstermesin
  reset()
}
useSeoMeta({ title: 'Parola Değiştir', robots: 'noindex' })
</script>

<template>
  <section>
    <h1 class="account-title">Parola Değiştir</h1>
    <form class="password-form" novalidate @submit.prevent="submit">
      <FormField label="Mevcut Parola" for-id="password-current" :error="errorOf('current')" required>
        <PasswordInput id="password-current" v-model="form.current" :invalid="!!errorOf('current')" @blur="touch('current')" />
      </FormField>
      <FormField label="Yeni Parola" for-id="password-next" :error="errorOf('next')" required>
        <PasswordInput id="password-next" v-model="form.next" autocomplete="new-password" :invalid="!!errorOf('next')" @blur="touch('next')" />
      </FormField>
      <FormField label="Yeni Parolayı Onayla" for-id="password-confirm" :error="errorOf('confirm')" required>
        <PasswordInput id="password-confirm" v-model="form.confirm" autocomplete="new-password" :invalid="!!errorOf('confirm')" @blur="touch('confirm')" />
      </FormField>
      <p v-if="errorMessage" class="account-alert" role="alert">{{ errorMessage }}</p>
      <AppButton type="submit" block class="password-form__submit" :loading="loading">PAROLA DEĞİŞTİR</AppButton>
    </form>
  </section>
</template>

<style scoped>
.password-form {
  max-width: 420px;
}

.password-form__submit {
  margin-top: 6px;
}
</style>
