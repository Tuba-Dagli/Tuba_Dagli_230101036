// Giriş / kayıt / çıkış / parola sıfırlama işlemleri (yükleniyor ve hata durumlarıyla)
import type { RegisterInput, UserProfile } from '~/types'

export function useAuth() {
  const store = useAuthStore()
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const toast = useToast()
  const loading = ref(false)
  const errorMessage = ref('')

  async function run<T>(task: () => Promise<T>): Promise<T | null> {
    loading.value = true
    errorMessage.value = ''
    try {
      return await task()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Bir hata oluştu.'
      return null
    } finally {
      loading.value = false
    }
  }

  const login = (email: string, password: string) =>
    run(async () => {
      const user = await useServices().auth.login(email.trim(), password)
      toast.success('Giriş yapıldı. Hoş geldin!')
      return user
    })

  const register = (input: RegisterInput) =>
    run(async () => {
      const user = await useServices().auth.register({ ...input, email: input.email.trim() })
      toast.success('Hesabın oluşturuldu.')
      return user
    })

  const logout = () =>
    run(async () => {
      await useServices().auth.logout()
      cart.clear()
      favorites.clear()
      toast.info('Çıkış yapıldı.')
      await navigateTo('/')
    })

  const resetPassword = (email: string) => run(() => useServices().auth.resetPassword(email.trim()))

  const changePassword = (current: string, next: string) =>
    run(async () => {
      await useServices().auth.changePassword(current, next)
      toast.success('Parolan değiştirildi.')
      return true
    })

  const deleteAccount = (password: string) =>
    run(async () => {
      await useServices().auth.deleteAccount(password)
      // Önce oturum kapatılır; boşalan sepet ve favoriler silinen hesaba yazılmaya çalışılmasın
      store.setUser(null)
      cart.clear()
      favorites.clear()
      toast.info('Üyeliğin iptal edildi.')
      await navigateTo('/')
      return true
    })

  const saveProfile = (profile: UserProfile) =>
    run(async () => {
      await useServices().data.saveProfile(profile)
      store.setProfile(profile)
      toast.success('Bilgilerin güncellendi.')
    })

  return {
    user: computed(() => store.user),
    isLoggedIn: computed(() => store.isLoggedIn),
    loading,
    errorMessage,
    login,
    register,
    logout,
    resetPassword,
    changePassword,
    deleteAccount,
    saveProfile
  }
}
