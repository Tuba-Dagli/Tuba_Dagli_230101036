<script setup lang="ts">
// Hesap › Üyelik İptali (CSR): parola doğrulanır; profil, sepet, favori, adres, yorumlar ve hesap silinir
const { deleteAccount, loading, errorMessage } = useAuth()

const form = reactive({ password: '' })
const { validate, touch, errorOf } = useFormValidation(form, { password: [rules.required('Mevcut parola zorunludur.')] })

async function submit(): Promise<void> {
  if (!validate()) return
  if (!window.confirm('Üyeliğin kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?')) return
  await deleteAccount(form.password)
}
useSeoMeta({ title: 'Üyelik İptali', robots: 'noindex' })
</script>

<template>
  <section class="cancel">
    <h1 class="account-title">Üyelik İptali</h1>
    <p class="account-text cancel__lead">Sitemiz üzerinde yer alan üyeliğinizi bu alandan iptal edebilirsiniz. Üyeliğinizi iptal etmeniz durumunda:</p>
    <ul class="account-text cancel__list">
      <li>
        VF Ege Giyim Sanayi ve Ticaret Limited Şirketi’nin Vans markası için e-posta ve SMS aracılığıyla ticari elektronik iletiler alamayacaksınız. Eğer
        e-posta yoluyla ticari elektronik ileti almaya devam etmek isterseniz, üyelik iptalinizin ardından buradan yeniden e-bülten aboneliği
        oluşturabilirsiniz.
      </li>
      <li>Eski siparişlerinize erişim sağlanamayacağından, bu siparişlere ait faturalarınızı indirip saklamanızı öneririz.</li>
    </ul>
    <form novalidate @submit.prevent="submit">
      <div class="cancel__field">
        <AppInput id="cancel-password" v-model="form.password" type="password" autocomplete="current-password" :invalid="!!errorOf('password')" @blur="touch('password')" />
        <label class="account-text" for="cancel-password">Mevcut Parola<span aria-hidden="true">*</span></label>
        <p v-if="errorOf('password')" class="cancel__error" role="alert">{{ errorOf('password') }}</p>
      </div>
      <p v-if="errorMessage" class="account-alert" role="alert">{{ errorMessage }}</p>
      <AppButton type="submit" block :loading="loading">Sil</AppButton>
    </form>
  </section>
</template>

<style scoped>
.cancel {
  max-width: 940px;
}

.cancel__lead {
  margin: 48px 0 8px;
  font-weight: 700;
}

.cancel__list {
  margin: 0 0 24px;
  padding-left: 16px;
}

.cancel__list li + li {
  margin-top: 16px;
}

.cancel__field {
  max-width: 420px;
  margin-bottom: 24px;
}

.cancel__field span,
.cancel__error {
  color: var(--c-sale);
}

.cancel__error {
  font-size: 12px;
}
</style>
