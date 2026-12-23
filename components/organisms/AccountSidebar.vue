<script setup lang="ts">
// Organism: hesap sayfaları menüsü (orijinal düzen: alt çizgili satırlar, seçili satır siyah)
const { logout, loading } = useAuth()
const route = useRoute()
const links = ACCOUNT_LINKS

const isActive = (to: string): boolean => (to === '/hesabim' ? route.path === '/hesabim' : route.path.startsWith(to))
</script>

<template>
  <nav class="account-nav" aria-label="Hesap menüsü">
    <ul>
      <li v-for="link in links" :key="link.to">
        <NuxtLink :to="link.to" class="account-nav__link" :class="{ 'is-active': isActive(link.to) }">{{ link.label }}</NuxtLink>
      </li>
      <li>
        <button type="button" class="account-nav__link" :disabled="loading" @click="logout()">Çıkış Yap</button>
      </li>
      <li>
        <NuxtLink to="/hesabim/masterpass" class="account-nav__link account-nav__masterpass" :class="{ 'is-active': isActive('/hesabim/masterpass') }">
          Masterpass Hesabım
          <span class="account-nav__brand" aria-hidden="true">
            <svg viewBox="0 0 28 17" width="28" height="17">
              <circle cx="8.5" cy="8.5" r="8.5" fill="#eb001b" />
              <circle cx="19.5" cy="8.5" r="8.5" fill="#f79e1b" />
              <path d="M14 2a8.5 8.5 0 0 1 0 13 8.5 8.5 0 0 1 0-13z" fill="#ff5f00" />
            </svg>
            <span>masterpass<small>by mastercard</small></span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
ul {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--c-line);
}

.account-nav__link {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 50px;
  padding: 0 15px;
  color: var(--c-ink);
  background: var(--c-bg);
  border: 0;
  border-bottom: 1px solid var(--c-line);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.4px;
  text-align: left;
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.account-nav__link:hover {
  background: var(--c-hover);
}

.account-nav__link.is-active {
  color: #fff;
  background: var(--c-black);
}

.account-nav__masterpass {
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2px;
  min-height: 70px;
  font-weight: 400;
}

.account-nav__brand {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0;
  line-height: 9px;
}

.account-nav__brand small {
  display: block;
  font-size: 6px;
  line-height: 7px;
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
    min-height: 40px;
    padding: 0 14px;
    border: 0.8px solid var(--c-line);
    white-space: nowrap;
  }

  .account-nav__brand {
    display: none;
  }
}
</style>
