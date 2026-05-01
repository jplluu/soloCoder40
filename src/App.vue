<script setup lang="ts">
import { onMounted } from 'vue'
import { useProblemStore } from '@/stores/problemStore'
import Navbar from '@/components/Navbar.vue'

const problemStore = useProblemStore()

onMounted(() => {
  problemStore.initProblems()
})
</script>

<template>
  <div class="app">
    <Navbar />
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding: 24px 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
