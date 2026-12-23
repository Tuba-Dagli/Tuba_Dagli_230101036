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
  smsConsent: false,
  createdAt: new Date().toISOString()
})

// Telefon formda 532-123-45-67 biçiminde gösterilir, Firestore'a yalnızca rakam yazılır
const withMask = (profile: UserProfile): UserProfile => ({ ...profile, phone: formatPhone(profile.phone) })
const form = reactive<UserProfile>(withMask({ ...blank(), ...(authStore.profile ?? {}) }))
watch(
  () => authStore.profile,
  (profile) => {
    if (profile) Object.assign(form, withMask({ ...blank(), ...profile }))
  }
)

const { validate, touch, errorOf } = useFormValidation(form, {
  firstName: [rules.required('İsim zorunludur.'), rules.minLength(2)],
  lastName: [rules.required('Soyad zorunludur.'), rules.minLength(2)],
  phone: [rules.required('Telefon numarası zorunludur.'), rules.phone('Telefon numarasını 5XX-XXX-XX-XX biçiminde girin.')],
  birthDate: [(value) => !value || rules.birthDate()(value)]
})

// Orijinaldeki gibi e-posta, doğum tarihi ve telefon değiştirilemez; eski üyelikte boş kalmışsa bir kez doldurulabilir
const locked = computed(() => ({ birthDate: Boolean(authStore.profile?.birthDate), phone: Boolean(authStore.profile?.phone) }))

async function submit(): Promise<void> {
  if (!validate()) return
  await saveProfile({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.replace(/\D/g, '') })
}
</script>

<template>
  <section>
    <h1 class="account-title">Kullanıcı Bilgisi</h1>
    <h2 class="profile__heading">Kişisel Bilgileriniz</h2>
    <form class="profile" novalidate @submit.prevent="submit">
      <FormField label="İsim" for-id="profile-first" :error="errorOf('firstName')" required>
        <AppInput id="profile-first" v-model="form.firstName" autocomplete="given-name" :invalid="!!errorOf('firstName')" @blur="touch('firstName')" />
      </FormField>
      <FormField label="Soyad" for-id="profile-last" :error="errorOf('lastName')" required>
        <AppInput id="profile-last" v-model="form.lastName" autocomplete="family-name" :invalid="!!errorOf('lastName')" @blur="touch('lastName')" />
      </FormField>
      <FormField label="Doğum tarihi:" for-id="profile-birth" :error="errorOf('birthDate')">
        <BirthDateSelect
          id="profile-birth"
          v-model="form.birthDate"
          :class="{ 'is-locked': locked.birthDate }"
          :disabled="locked.birthDate"
          :invalid="!!errorOf('birthDate')"
          @blur="touch('birthDate')"
        />
      </FormField>
      <FormField label="E-Posta" for-id="profile-email" required>
        <AppInput id="profile-email" v-model="form.email" type="email" disabled />
      </FormField>
      <FormField label="Telefon" for-id="profile-phone" :error="errorOf('phone')" required>
        <PhoneInput
          id="profile-phone"
          v-model="form.phone"
          :class="{ 'is-locked': locked.phone }"
          :disabled="locked.phone"
          :invalid="!!errorOf('phone')"
          @blur="touch('phone')"
        />
      </FormField>

      <h2 class="profile__subheading">İletişim İzinleri</h2>
      <AppCheckbox v-model="form.newsletter" class="profile__consent">
        VF Ege Giyim Sanayi ve Ticaret Limited Şirketi’nin Vans markası için e-posta aracılığıyla tarafıma ticari elektronik ileti göndermesine izin veriyorum.
      </AppCheckbox>
      <AppCheckbox v-model="form.smsConsent" class="profile__consent">
        VF Ege Giyim Sanayi ve Ticaret Limited Şirketi’nin Vans markası için sms aracılığıyla tarafıma ticari elektronik ileti göndermesine izin veriyorum.
      </AppCheckbox>

      <p v-if="errorMessage" class="account-alert" role="alert">{{ errorMessage }}</p>
      <AppButton type="submit" class="profile__save" :loading="loading">Kaydet</AppButton>
    </form>
  </section>
</template>

<style scoped>
.profile {
  max-width: 617px;
}

.profile__heading {
  margin: 38px 0 20px;
  font-size: 29px;
  font-weight: 700;
  line-height: 36px;
}

.profile__subheading {
  margin: 40px 0 24px;
  font-size: 20px;
  font-weight: 600;
  line-height: 26px;
}

.profile__consent {
  display: flex;
  margin-bottom: 20px;
  font-weight: 600;
}

.is-locked :deep(svg) {
  display: none;
}

.phone.is-locked {
  opacity: 0.5;
}

.phone.is-locked :deep(.input) {
  background: var(--c-bg);
}

.profile__save {
  width: 200px;
  margin-top: 16px;
}
</style>
