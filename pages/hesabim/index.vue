<script setup lang="ts">
// Profil bilgileri (CSR): doğrulanmış form → Firestore "users/{uid}"
import type { UserProfile } from '~/types'

const authStore = useAuthStore()
const { saveProfile, loading, errorMessage } = useAuth()

const blank = (): UserProfile => ({
  uid: authStore.user?.uid ?? '',
  email: authStore.user?.email ?? '',
  firstName: authStore.user?.displayName.split(' ')[0] ?? '',
  lastName: authStore.user?.displayName.split(' ').slice(1).join(' ') ?? '',
  phone: '',
  birthDate: '',
  newsletter: false,
  createdAt: new Date().toISOString()
})

const form = reactive<UserProfile>({ ...blank(), ...(authStore.profile ?? {}) })
watch(
  () => authStore.profile,
  (profile) => {
    if (profile) Object.assign(form, profile)
  }
)

const { validate, touch, errorOf } = useFormValidation(form, {
  firstName: [rules.required('Ad zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  phone: [(value) => !value || rules.phone()(value)],
  birthDate: [
    (value) => {
      if (!value) return true
      const date = new Date(String(value))
      const age = (Date.now() - date.getTime()) / (365.25 * 24 * 3600 * 1000)
      return (!Number.isNaN(date.getTime()) && age >= 13 && age <= 120) || 'Geçerli bir doğum tarihi gir (en az 13 yaş).'
    }
  ]
})

async function submit(): Promise<void> {
  if (!validate()) return
  await saveProfile({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim() })
}
</script>

<template>
  <section>
    <AppHeading :level="1" variant="page">Profilim</AppHeading>
    <p class="profile__lead">Kişisel bilgilerini güncelleyebilirsin. E-posta adresin giriş bilgin olduğu için buradan değiştirilemez.</p>
    <form class="profile" novalidate @submit.prevent="submit">
      <FormField label="Ad" for-id="profile-first" :error="errorOf('firstName')" required>
        <AppInput id="profile-first" v-model="form.firstName" autocomplete="given-name" :invalid="!!errorOf('firstName')" @blur="touch('firstName')" />
      </FormField>
      <FormField label="Soyad" for-id="profile-last" :error="errorOf('lastName')" required>
        <AppInput id="profile-last" v-model="form.lastName" autocomplete="family-name" :invalid="!!errorOf('lastName')" @blur="touch('lastName')" />
      </FormField>
      <FormField label="E-posta" for-id="profile-email">
        <AppInput id="profile-email" v-model="form.email" type="email" disabled />
      </FormField>
      <FormField label="Cep telefonu" for-id="profile-phone" :error="errorOf('phone')" hint="İsteğe bağlı">
        <AppInput id="profile-phone" v-model="form.phone" type="tel" inputmode="tel" :invalid="!!errorOf('phone')" @blur="touch('phone')" />
      </FormField>
      <FormField label="Doğum tarihi" for-id="profile-birth" :error="errorOf('birthDate')" hint="İsteğe bağlı">
        <AppInput id="profile-birth" v-model="form.birthDate" type="date" :invalid="!!errorOf('birthDate')" @blur="touch('birthDate')" />
      </FormField>
      <AppCheckbox v-model="form.newsletter" class="profile__full">Kampanya e-postaları almak istiyorum.</AppCheckbox>
      <p v-if="errorMessage" class="profile__error profile__full" role="alert">{{ errorMessage }}</p>
      <div class="profile__full">
        <AppButton type="submit" :loading="loading">Bilgilerimi Kaydet</AppButton>
      </div>
    </form>
    <p class="profile__mode">Veri kaynağı: {{ authStore.mode === 'firebase' ? 'Firebase (Auth + Firestore)' : 'Demo modu (tarayıcı belleği)' }}</p>
  </section>
</template>

<style scoped>
.profile__lead {
  margin: 8px 0 24px;
  color: var(--c-muted-2);
  font-size: 14px;
}

.profile {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  max-width: 720px;
}

.profile__full {
  grid-column: 1 / -1;
}

.profile__error {
  padding: 10px 12px;
  color: var(--c-sale);
  background: #fdecec;
  font-size: 14px;
}

.profile__mode {
  margin-top: 32px;
  color: var(--c-muted);
  font-size: 12px;
}

@media (max-width: 575px) {
  .profile {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
