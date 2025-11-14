<script setup lang="ts">

const model = defineModel<boolean | (string | number)[]>({ default: false })
withDefaults(defineProps<{ value?: string | number; ariaLabel?: string }>(), {
  value: undefined,
  ariaLabel: undefined,
})
</script>

<template>
  <label class="chk">
    <input v-model="model" type="checkbox" :value="value" :aria-label="ariaLabel">
    <span class="chk-box" />
  </label>
</template>

<style scoped>

.chk {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: middle;
  flex: none;
  cursor: pointer;
  line-height: 0;
}
.chk input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.chk-box {
  display: block;
  width: 20px;
  height: 20px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.18));
  border-radius: 7px;
  background: var(--color-surface, #fff);
  transition: background 0.2s ease, border-color 0.2s ease;
}
.chk input:checked + .chk-box {
  background: var(--color-ink, #252729);
  border-color: var(--color-ink, #252729);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E");
  background-size: 13px;
  background-position: center;
  background-repeat: no-repeat;
}
.chk input:focus-visible + .chk-box {
  outline: 2px solid var(--color-brand, #3abcff);
  outline-offset: 2px;
}
</style>
