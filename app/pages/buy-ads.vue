<script setup lang="ts">

useHead({ title: 'SocNet | Купить рекламу' })

const items = [
  { q: 'Форматы размещения', a: 'Доступны баннеры в каталоге, закреплённые позиции в выдаче и рассылки. Формат подбирается под ваш бюджет и цели.' },
  { q: 'Стоимость и условия', a: 'Цена зависит от формата и срока размещения. Оплата — предоплата на баланс сервиса, детали согласовываются с менеджером.' },
  { q: 'Требования к материалам', a: 'Предоставьте креативы в согласованных размерах. Запрещена реклама, нарушающая правила площадки и законодательство.' },
  { q: 'Сроки запуска', a: 'После согласования и оплаты размещение запускается в течение 24 часов.' },
]

const links = [
  { label: 'Telegram', icon: '/img/buyads/telegram.svg' },
  { label: 'Discord', icon: '/img/buyads/discord.svg' },
  { label: 'WhatsApp', icon: '/img/buyads/whatsapp.svg' },
  { label: 'Gmail', icon: '/img/buyads/gmail.svg' },
]
</script>

<template>
  <InfoPage title="Купить рекламу" subtitle="Продвигайте свой магазин на SocNet. Выберите формат и свяжитесь с менеджером.">
    <InfoAccordion :items="items" />

    <h2 class="buyads-connect-title">Связаться с менеджером:</h2>
    <ContactLinks :links="links" />
  </InfoPage>
</template>

<style scoped>
.buyads-connect-title {
  margin: 40px 0 20px;
  font-size: 22px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
</style>
