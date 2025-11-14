<script setup lang="ts">

const model = defineModel<number | undefined>({ default: undefined })
const props = defineProps<{ invalid?: boolean }>()

const unit = ref<DurationUnit>(unitFor(model.value ?? 0))
const raw = ref<number | null>(model.value != null ? fromHours(model.value, unit.value) : null)

watch(model, (h) => {
  if (h == null) {
    raw.value = null
    return
  }
  if (toHours(raw.value ?? 0, unit.value) !== h) {
    unit.value = unitFor(h)
    raw.value = fromHours(h, unit.value)
  }
})

function push() {
  model.value = raw.value == null || raw.value === 0 ? undefined : toHours(raw.value, unit.value)
}

function setUnit(next: DurationUnit) {
  if (next === unit.value) return
  const hours = raw.value != null ? toHours(raw.value, unit.value) : null
  unit.value = next
  raw.value = hours != null ? fromHours(hours, next) : null
  push()
}
</script>

<template>
  <span class="dur">
    <input
      v-model.number="raw"
      class="dur-input"
      :class="{ invalid: props.invalid }"
      type="number"
      min="1"
      step="1"
      @input="push"
    >
    <span class="dur-units">
      <button type="button" class="dur-unit" :class="{ on: unit === 'days' }" @click="setUnit('days')">дн</button>
      <button type="button" class="dur-unit" :class="{ on: unit === 'hours' }" @click="setUnit('hours')">час</button>
    </span>
  </span>
</template>

<style scoped>
.dur {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.dur-input {
  width: 74px;
  padding: 4px 6px;
  border: none;
  border-bottom: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.3));
  background: none;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  text-align: center;
}
.dur-input:focus {
  outline: none;
  border-bottom-color: var(--color-ink, #252729);
}
.dur-input.invalid {
  border-bottom-color: var(--color-danger-alt, #ff3a3a);
}
.dur-input::-webkit-outer-spin-button,
.dur-input::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}
.dur-input {
  appearance: textfield;
  -moz-appearance: textfield;
}

.dur-units {
  display: inline-flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 9px;
  background: var(--color-surface, #fff);
  box-shadow: 0 2px 8px rgba(37, 39, 41, 0.12);
}
.dur-unit {
  padding: 3px 9px;
  border: none;
  background: none;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.dur-unit.on {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
</style>
