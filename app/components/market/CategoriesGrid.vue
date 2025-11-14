<script setup lang="ts">

const localePath = useLocalePath()
const { tree, ensureLoaded } = useCategoryTitles()
onMounted(ensureLoaded)

const items = computed(() =>
  tree.value.map((c) => ({ slug: c.slug, icon: c.iconUrl || `/img/catigories/${c.slug}.svg` })),
)
</script>

<template>
  <div class="all-categories">
    <div class="all-categories-title">Все наши категории</div>

    <div class="all-categories-row">
      <div class="all-categories-items">
        <NuxtLinkLocale
          v-for="c in items"
          :key="c.slug"
          class="categories-item-link"
          :to="{ path: localePath('/catalog'), query: { category: c.slug } }"
        >
          <div class="categories-item">
            <img class="categories-item-img" :src="c.icon" alt="">
          </div>
        </NuxtLinkLocale>
      </div>
    </div>
  </div>
</template>

<style scoped>
.all-categories-row {
  display: flex;
  align-items: center;
  gap: 24px;
}
.all-categories-items {
  flex: 1;
}
.categories-support {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #252729;
  flex-shrink: 0;
}
.categories-support img {
  width: 28px;
  height: 28px;
}
</style>
