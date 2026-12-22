<script setup lang="ts">
// Molecule: orijinal sitedeki gibi Gün / Ay / Yıl açılır listeleri; v-model "YYYY-AA-GG" ya da eksikse boş metin
import type { SelectOption } from '~/types'

const props = withDefaults(defineProps<{ id: string; invalid?: boolean; disabled?: boolean; currentYear?: number }>(), {
  invalid: false,
  disabled: false,
  currentYear: () => new Date().getFullYear()
})

const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const pad = (value: number): string => String(value).padStart(2, '0')

const days: SelectOption[] = Array.from({ length: 31 }, (_, index) => ({ value: pad(index + 1), label: String(index + 1) }))
const months: SelectOption[] = MONTHS.map((label, index) => ({ value: pad(index + 1), label }))
// En az 13 yaş: yıllar bu yıldan 13 önceden geriye, 100 yıl
const years = computed<SelectOption[]>(() =>
  Array.from({ length: 100 }, (_, index) => {
    const year = String(props.currentYear - 13 - index)
    return { value: year, label: year }
  })
)

// Seçimler ayrı tutulur; üçü de seçilince v-model güncellenir
const parts = reactive({ day: '', month: '', year: '' })
watch(
  model,
  (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
    if (match) Object.assign(parts, { year: match[1], month: match[2], day: match[3] })
  },
  { immediate: true }
)
watch(parts, ({ day, month, year }) => {
  model.value = day && month && year ? `${year}-${month}-${day}` : ''
})
</script>

<template>
  <div class="birth" role="group">
    <AppSelect :id="id" v-model="parts.day" :options="days" placeholder="Gün" :invalid="invalid" :disabled="disabled" aria-label="Doğum günü" @blur="$emit('blur')" />
    <AppSelect v-model="parts.month" :options="months" placeholder="Ay" :invalid="invalid" :disabled="disabled" aria-label="Doğum ayı" @blur="$emit('blur')" />
    <AppSelect v-model="parts.year" :options="years" placeholder="Yıl" :invalid="invalid" :disabled="disabled" aria-label="Doğum yılı" @blur="$emit('blur')" />
  </div>
</template>

<style scoped>
.birth {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.birth :deep(select) {
  border-radius: 0;
}

/* Üç liste tek kutu gibi görünür: aradaki kenarlıklar tek çizgi, yalnızca dış köşeler yuvarlak */
.birth > :not(:first-child) :deep(select) {
  border-left: 0;
}

.birth > :first-child :deep(select) {
  border-radius: 4px 0 0 4px;
}

.birth > :last-child :deep(select) {
  border-radius: 0 4px 4px 0;
}
</style>
