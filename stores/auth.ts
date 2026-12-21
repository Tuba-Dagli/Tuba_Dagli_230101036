// Kimlik durumu (Firebase Auth veya demo modu)
import type { AuthUser, UserProfile } from '~/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const profile = ref<UserProfile | null>(null)
  const ready = ref(false)
  const mode = ref<'firebase' | 'demo'>('demo')

  const isLoggedIn = computed(() => user.value !== null)
  const displayName = computed(() => {
    if (profile.value) return `${profile.value.firstName} ${profile.value.lastName}`.trim()
    return user.value?.displayName || user.value?.email || ''
  })
  const firstName = computed(() => profile.value?.firstName || displayName.value.split(' ')[0] || '')

  function setUser(next: AuthUser | null): void {
    user.value = next
    if (!next) profile.value = null
  }

  function setProfile(next: UserProfile | null): void {
    profile.value = next
  }

  function setMode(next: 'firebase' | 'demo'): void {
    mode.value = next
  }

  function markReady(): void {
    ready.value = true
  }

  return { user, profile, ready, mode, isLoggedIn, displayName, firstName, setUser, setProfile, setMode, markReady }
})
