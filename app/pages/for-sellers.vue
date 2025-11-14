<script setup lang="ts">

useHead({ title: 'SocNet | Для продавцов' })

const localePath = useLocalePath()

const items = [
  { q: 'Требования к продавцу', a: 'Для начала работы подтвердите личность, ознакомьтесь с правилами и заполните профиль магазина. Аккаунт должен пройти базовую проверку.' },
  { q: 'Комиссия и выплаты', a: 'Сервис удерживает комиссию с каждой сделки. Выплаты доступного баланса производятся по запросу на указанные реквизиты.' },
  { q: 'Правила выдачи товара', a: 'Товар выдаётся покупателю через чат сразу после оплаты. Задержки и невыдача ведут к спорам и санкциям.' },
  { q: 'Качество и брак', a: 'Держите процент брака минимальным. При обоснованных жалобах покупатель получает замену или возврат за ваш счёт.' },
  { q: 'Ответственность', a: 'За нарушение правил применяются предупреждения, ограничение витрины и блокировка. Незнание правил не освобождает от ответственности.' },
]

const agreed = ref(false)
const showError = ref(false)

function start() {
  if (!agreed.value) {
    showError.value = true
    return
  }
  navigateTo(localePath('/'))
}
</script>

<template>
  <InfoPage
    title="Для продавцов"
    subtitle="Уважаемые будущие поставщики, перед началом работы внимательно ознакомьтесь с правилами. За их нарушение могут последовать ограничения вплоть до блокировки аккаунта."
  >
    <InfoAccordion :items="items" />

    <label class="agree">
      <input v-model="agreed" type="checkbox" @change="showError = false">
      <span class="agree-box">
        <svg width="12" height="9" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 1L2.80001 5L1 3.28571" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      Я согласен с <NuxtLinkLocale to="/rules" class="agree-link">правилами</NuxtLinkLocale>
    </label>

    <p v-if="showError" class="agree-error">*Для начала ознакомьтесь с правилами</p>

    <button class="btn btn-black start-btn" @click="start">Приступить к работе</button>
  </InfoPage>
</template>

<style scoped>
.agree {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 34px 0 10px;
  font-size: 16px;
  font-weight: 500;
  color: var(--color-ink, #252729);
}
.agree input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.agree-box {
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.3));
  border-radius: 8px;
  color: transparent;
  transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
}
.agree input:checked + .agree-box {
  background: var(--color-ink, #252729);
  border-color: var(--color-ink, #252729);
  color: #fff;
}
.agree-link {
  color: #3abcff;
}
.agree-error {
  color: #ff3a3a;
  font-size: 14px;
  margin-bottom: 18px;
}
.start-btn {
  margin-top: 18px;
}
</style>
