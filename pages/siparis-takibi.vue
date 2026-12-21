<script setup lang="ts">
// Sipariş takibi (SSG): doğrulanmış form; sorgu tarayıcıda, giriş yapılmış hesabın siparişlerinde yapılır
const auth = useAuthStore()
const ui = useUiStore()

const form = reactive({ orderNo: '' })
const result = ref<'idle' | 'not-found' | 'login'>('idle')
const searching = ref(false)
const { validate, touch, errorOf } = useFormValidation(form, {
  orderNo: [rules.required('Sipariş numarası zorunludur.'), (value) => /^VK\d{6}$/i.test(String(value).trim()) || 'Sipariş numarası VK ve 6 rakamdan oluşur.']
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
    if (order) await navigateTo(`/hesabim/siparislerim/${order.id}`)
    else result.value = 'not-found'
  } catch {
    result.value = 'not-found'
  } finally {
    searching.value = false
  }
}

usePageSeo({ title: 'Sipariş Takibi', description: 'Sipariş numaranla siparişinin durumunu öğren.' })
</script>

<template>
  <section class="tracking">
    <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Sipariş Takibi' }]" />
    <AppHeading :level="1" variant="page" class="tracking__title">Sipariş Takibi</AppHeading>
    <p class="tracking__lead">Sipariş numaran onay e-postasında ve Hesabım › Siparişlerim sayfasında yer alır (ör. VK100245).</p>
    <form class="tracking__form" novalidate @submit.prevent="submit">
      <FormField label="Sipariş numarası" for-id="tracking-no" :error="errorOf('orderNo')" required>
        <AppInput id="tracking-no" v-model="form.orderNo" placeholder="VK000000" :maxlength="8" :invalid="!!errorOf('orderNo')" @blur="touch('orderNo')" />
      </FormField>
      <AppButton type="submit" :loading="searching">Sorgula</AppButton>
    </form>
    <p v-if="result === 'login'" class="tracking__msg" role="status">
      Siparişini görmek için hesabına giriş yapmalısın.
      <button type="button" @click="ui.openModal('login')">Giriş yap</button>
    </p>
    <p v-else-if="result === 'not-found'" class="tracking__msg tracking__msg--error" role="status">
      Bu numarayla hesabına ait bir sipariş bulunamadı. Numarayı kontrol edip tekrar dene.
    </p>
  </section>
</template>

<style scoped>
.tracking {
  max-width: 640px;
  margin: 0 auto;
  padding: 16px var(--page-pad) 64px;
}

.tracking__title {
  margin: 8px 0 8px;
}

.tracking__lead {
  margin-bottom: 20px;
  color: var(--c-muted-2);
  font-size: 14px;
}

.tracking__form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 12px;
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

@media (max-width: 575px) {
  .tracking__form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
