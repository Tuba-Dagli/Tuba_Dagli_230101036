<script setup lang="ts">
// Organism: hesap sayfaları menüsü
const auth = useAuthStore()
const { logout, loading } = useAuth()
const route = useRoute()
const links = ACCOUNT_LINKS

const isActive = (to: string): boolean => (to === '/hesabim' ? route.path === '/hesabim' : route.path.startsWith(to))
</script>

<template>
  <nav class="account-nav" aria-label="Hesap menüsü">
    <p class="account-nav__hello">Merhaba, <strong>{{ auth.firstName || 'müşterimiz' }}</strong></p>
    <ul>
      <li v-for="link in links" :key="link.to">
        <NuxtLink :to="link.to" class="account-nav__link" :class="{ 'is-active': isActive(link.to) }">{{ link.label }}</NuxtLink>
      </li>
      <li>
        <button type="button" class="account-nav__link account-nav__logout" :disabled="loading" @click="logout()">
          <AppIcon name="logout" :size="18" /> Çıkış Yap
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.account-nav__hello {
  margin-bottom: 16px;
  font-size: 16px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--c-line);
}

.account-nav__link {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 14px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  border-bottom: 1px solid var(--c-line);
  font-size: 15px;
  text-align: left;
  text-decoration: none;
}

.account-nav__link.is-active {
  font-weight: 700;
}

.account-nav__link:hover {
  text-decoration: underline;
}

@media (max-width: 1023px) {
  ul {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    border-top: 0;
    scrollbar-width: none;
  }

  .account-nav__link {
    padding: 8px 14px;
    white-space: nowrap;
    border: 0.8px solid var(--c-line);
  }

  .account-nav__link.is-active {
    color: #fff;
    background: var(--c-dark);
  }
}
</style>
