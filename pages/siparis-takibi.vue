<script setup lang="ts">
// Sipariş sorgulama (SSG): doğrulanmış form; sorgu tarayıcıda, giriş yapılmış hesabın siparişlerinde yapılır
const auth = useAuthStore()
const ui = useUiStore()

const form = reactive({ orderNo: '', email: '' })
const result = ref<'idle' | 'not-found' | 'login'>('idle')
const searching = ref(false)
const { validate, touch, errorOf } = useFormValidation(form, {
  orderNo: [rules.required('Sipariş numarası zorunludur.'), (value) => /^VK\d{6}$/i.test(String(value).trim()) || 'Sipariş numarası VK ve 6 rakamdan oluşur.'],
  email: [rules.required('E-posta adresi zorunludur.'), rules.email()]
})

async function submit(): Promise<void> {
  if (!validate()) return
  const uid = auth.user?.uid
  if (!uid) {
    result.value = 'login'
    return
  }
  searching.value = true
  try {
    const order = await useServices().data.getOrder(uid, form.orderNo.trim().toUpperCase())
    const sameEmail = order?.email.trim().toLocaleLowerCase('en') === form.email.trim().toLocaleLowerCase('en')
    if (order && sameEmail) await navigateTo(`/hesabim/siparislerim/${order.id}`)
    else result.value = 'not-found'
  } catch {
    result.value = 'not-found'
  } finally {
    searching.value = false
  }
}

usePageSeo({ title: 'Sipariş Sorgulama', description: 'Sipariş numaran ve e-posta adresinle siparişinin durumunu öğren.' })
</script>

<template>
  <section class="tracking">
    <AppHeading :level="1" variant="page">Sipariş Sorgulama</AppHeading>
    <p class="tracking__lead">Siparişinizi görüntülemek için lütfen sipariş numarasını ve sipariş oluşturduğunuz e-posta adresini giriniz.</p>
    <form class="tracking__form" novalidate @submit.prevent="submit">
      <FormField label="Sipariş Numarası" for-id="tracking-no" :error="errorOf('orderNo')" required>
        <AppInput id="tracking-no" v-model="form.orderNo" :maxlength="8" :invalid="!!errorOf('orderNo')" @blur="touch('orderNo')" />
      </FormField>
      <FormField label="E-Posta adresi" for-id="tracking-email" :error="errorOf('email')" required>
        <AppInput id="tracking-email" v-model="form.email" type="email" autocomplete="email" :invalid="!!errorOf('email')" @blur="touch('email')" />
      </FormField>
      <AppButton type="submit" class="tracking__submit" :loading="searching">Sipariş Sorgula</AppButton>
    </form>
    <p v-if="result === 'login'" class="tracking__msg" role="status">
      Siparişini görmek için hesabına giriş yapmalısın.
      <button type="button" @click="ui.openModal('login')">Giriş yap</button>
    </p>
    <p v-else-if="result === 'not-found'" class="tracking__msg tracking__msg--error" role="status">
      Bu numara ve e-posta ile hesabına ait bir sipariş bulunamadı. Bilgileri kontrol edip tekrar dene.
    </p>
  </section>
</template>

<style scoped>
.tracking {
  max-width: 720px;
  margin: 0 auto;
  padding: 72px 24px 64px;
  text-align: center;
}

.tracking__lead {
  margin: 20px 0 24px;
  font-size: 13px;
  line-height: 18px;
}

.tracking__form {
  display: grid;
  gap: 16px;
  text-align: left;
}

.tracking__submit {
  justify-self: center;
  min-width: 160px;
  text-transform: none;
}

.tracking__msg {
  margin-top: 16px;
  padding: 12px;
  background: var(--c-surface);
  font-size: 14px;
}

.tracking__msg--error {
  color: var(--c-sale);
}

.tracking__msg button {
  padding: 0;
  background: none;
  border: 0;
  font-weight: 600;
  text-decoration: underline;
}
</style>
