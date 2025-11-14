<script setup lang="ts">

const { topUpOpen, promoOpen, txOpen } = useBalanceModals()
const auth = useAuthStore()
</script>

<template>
  <template v-if="auth.isAuthenticated">
    <BalanceTopUpModal v-model:open="topUpOpen" />
    <BalancePromoModal v-model:open="promoOpen" />
    <TransactionsModal v-model:open="txOpen" />
  </template>
</template>
