<script setup lang="ts">

useHead({ title: 'SocNet | Контакты' })

const links = [
  { label: 'Связаться в Telegram', icon: '/img/buyads/telegram.svg' },
  { label: 'Связаться в Discord', icon: '/img/buyads/discord.svg' },
  { label: 'Связаться в WhatsApp', icon: '/img/buyads/whatsapp.svg' },
  { label: 'Связаться по Gmail', icon: '/img/buyads/gmail.svg' },
]
</script>

<template>
  <InfoPage title="Контакты поддержки" subtitle="На связи каждый день! Поможем и ответим на любые вопросы.">
    <ContactLinks :links="links" />
  </InfoPage>
</template>
