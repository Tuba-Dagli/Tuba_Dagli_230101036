<script setup lang="ts">
// Molecule: sağında göz düğmesi olan parola alanı (parolayı göster / gizle)
withDefaults(defineProps<{ id: string; autocomplete?: string; invalid?: boolean }>(), {
  autocomplete: 'current-password',
  invalid: false
})

const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()

const visible = ref(false)
const label = computed(() => (visible.value ? 'Parolayı gizle' : 'Parolayı göster'))
</script>

<template>
  <div class="password">
    <AppInput
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :invalid="invalid"
      @blur="$emit('blur')"
    />
    <button type="button" class="password__toggle" :aria-label="label" :aria-pressed="visible" :aria-controls="id" @click="visible = !visible">
      <AppIcon :name="visible ? 'eye-off' : 'eye'" :size="22" />
    </button>
  </div>
</template>

<style scoped>
.password {
  position: relative;
}

.password :deep(.input) {
  padding-right: 52px;
}

.password__toggle {
  position: absolute;
  top: 50%;
  right: 8px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: var(--c-text);
  background: none;
  border: 0;
  transform: translateY(-50%);
  cursor: pointer;
}
</style>
