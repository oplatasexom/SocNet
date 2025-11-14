<script setup lang="ts">

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="footer">
    <div class="footer-content">
      <div class="for-sellers">
        <div class="footer-titles">Продавцам</div>

        <NuxtLinkLocale class="blue-title" to="/for-sellers">
          <div class="be-provider df">
            <img class="blue-title-img" src="/img/footer/box.svg" alt="">
            Стать поставщиком
          </div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/for-sellers">
          <div class="api footer-text">API</div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/buy-ads">
          <div class="buy-ad footer-text">Купить рекламу</div>
        </NuxtLinkLocale>
      </div>

      <div class="for-buyers">
        <div class="footer-titles">Покупателям</div>

        <NuxtLinkLocale class="blue-title" to="/faq">
          <div class="FAQ blue-title df">
            <img class=" blue-title-img" src="/img/footer/base.svg" alt="">
            FAQ | База знаний
          </div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/instruction">
          <div class="instruction footer-text">Инструкции по использованию товаров</div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/">
          <div class="promo-and-sales footer-text">Промокоды и акции</div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/partner">
          <div class="partnership footer-text">Партнерская программа</div>
        </NuxtLinkLocale>
      </div>

      <div class="about-us">
        <div class="footer-titles">О нас</div>

        <NuxtLinkLocale class="blue-title" to="/news">
          <div class="news blue-title df">
            <img class="blue-title-img" src="/img/footer/news.svg" alt="">
            Новости
          </div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/contacts">
          <div class="contacts-of-support footer-text">Контакты поддержки</div>
        </NuxtLinkLocale>

        <NuxtLinkLocale class="footer-text" to="/rules">
          <div class="rules">Правила</div>
        </NuxtLinkLocale>
      </div>
    </div>

    <div class="footer-info">
      <div class="footer-logo">
        <img src="/img/footer/logo.svg" alt="">
      </div>
      <div class="footer-info-text">
        <h1 class="footer-info-title">SOCNET - Магазин аккаунтов социальных сетей</h1>
        <h1 class="footer-copyright">SOCNET © {{ new Date().getFullYear() }}. Все права защищены</h1>
      </div>
    </div>

    <div class="scroll-top-block">
      <button id="backToTop" class="scrollTop" @click="scrollTop">
        <img src="/img/support/arrow-up.svg" alt="">
      </button>
    </div>
  </footer>
</template>

<style scoped>
  .df {
    display: flex;
  }
</style>
