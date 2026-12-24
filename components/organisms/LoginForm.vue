<script setup lang="ts">
// Organism: giriş formu (giriş sayfası ve giriş modalında ortak). Doğrulama → Firebase/demo girişi.
// Hedef sitedeki sıra: e-posta, parola, "Beni hatırla", "Oturum aç", "Parolanı mı unuttun?".
const props = withDefaults(defineProps<{ idPrefix?: string }>(), { idPrefix: 'login' })
const emit = defineEmits<{ success: [] }>()

const auth = useAuth()
const authStore = useAuthStore()
const form = reactive({ email: '', password: '' })
const showPassword = ref(false)
// "Beni hatırla": yalnızca e-posta adresi bu tarayıcıda saklanır ve bir sonraki girişte forma yazılır
const REMEMBER_KEY = 'vk-remember-email'
const remember = ref(false)
onMounted(() => {
  const saved = readStorage<string>(REMEMBER_KEY, '')
  if (saved) {
    form.email = saved
    remember.value = true
  }
})
const { validate, touch, errorOf } = useFormValidation(form, {
  email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
  password: [rules.required('Parola zorunludur.')]
})

const ids = computed(() => ({ email: `${props.idPrefix}-email`, password: `${props.idPrefix}-password` }))

async function submit(): Promise<void> {
  if (!validate()) return
  const user = await auth.login(form.email, form.password)
  if (!user) return
  if (remember.value) writeStorage(REMEMBER_KEY, form.email.trim())
  else removeStorage(REMEMBER_KEY)
  emit('success')
}

function fillDemo(): void {
  form.email = 'demo@vansklon.dev'
  form.password = 'Demo12345'
}
</script>

<template>
  <form class="login-form" novalidate @submit.prevent="submit">
    <FormField label="E-Posta" :for-id="ids.email" :error="errorOf('email')">
      <AppInput
        :id="ids.email"
        v-model="form.email"
        type="email"
        autocomplete="email"
        inputmode="email"
        :invalid="!!errorOf('email')"
        @blur="touch('email')"
      />
    </FormField>
    <FormField label="Parola" :for-id="ids.password" :error="errorOf('password')">
      <div class="login-form__password">
        <AppInput
          :id="ids.password"
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          :invalid="!!errorOf('password')"
          @blur="touch('password')"
        />
        <button
          type="button"
          class="login-form__toggle"
          :aria-label="showPassword ? 'Parolayı gizle' : 'Parolayı göster'"
          @click="showPassword = !showPassword"
        >
          <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="20" />
        </button>
      </div>
    </FormField>

    <AppCheckbox v-model="remember">Beni Hatırla?</AppCheckbox>

    <p v-if="auth.errorMessage.value" class="login-form__error" role="alert">{{ auth.errorMessage.value }}</p>

    <AppButton type="submit" block size="lg" :loading="auth.loading.value">Oturum aç</AppButton>

    <NuxtLink to="/sifremi-unuttum" class="login-form__forgot">Parolanı mı unuttun?</NuxtLink>

    <p v-if="authStore.mode === 'demo'" class="login-form__demo">
      Demo modu: Firebase anahtarları girilmediği için hesaplar bu tarayıcıda saklanır.
      <button type="button" @click="fillDemo">Demo hesabı doldur</button>
    </p>
  </form>
</template>

<style scoped>
.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-form__password {
  position: relative;
}

.login-form__password :deep(input) {
  padding-right: 48px;
}

.login-form__toggle {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background: none;
  border: 0;
}

.login-form__forgot {
  align-self: center;
  color: var(--c-text);
  font-size: 14px;
  text-decoration: none;
}

.login-form__forgot:hover {
  text-decoration: underline;
}

.login-form__error {
  padding: 10px 12px;
  color: var(--c-sale);
  background: var(--c-error-bg);
  font-size: 14px;
}

.login-form__demo {
  color: var(--c-muted);
  font-size: 12px;
  line-height: 18px;
}

.login-form__demo button {
  padding: 0;
  color: var(--c-link);
  background: none;
  border: 0;
  font-size: 12px;
  text-decoration: underline;
}
</style>
