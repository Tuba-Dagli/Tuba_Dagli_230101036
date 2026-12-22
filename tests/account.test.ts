import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createDemoServices, DEMO_EMAIL, DEMO_PASSWORD } from '../services/local'

describe('hesap işlemleri (demo servisleri)', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key)
      }
    })
  })

  it('parolayı yalnızca mevcut parola doğruysa değiştirir', async () => {
    const { auth } = createDemoServices('')
    await auth.login(DEMO_EMAIL, DEMO_PASSWORD)
    await expect(auth.changePassword('yanlis1234', 'YeniParola1')).rejects.toThrow('Mevcut parola hatalı.')
    await auth.changePassword(DEMO_PASSWORD, 'YeniParola1')
    await expect(auth.login(DEMO_EMAIL, DEMO_PASSWORD)).rejects.toThrow()
    await expect(auth.login(DEMO_EMAIL, 'YeniParola1')).resolves.toMatchObject({ email: DEMO_EMAIL })
  })

  it('üyelik iptalinde kullanıcı verisini siler', async () => {
    const { auth, data } = createDemoServices('')
    const { uid } = await auth.login(DEMO_EMAIL, DEMO_PASSWORD)
    await expect(auth.deleteAccount('yanlis1234')).rejects.toThrow('Mevcut parola hatalı.')
    expect(await data.listAddresses(uid)).toHaveLength(1)
    await auth.deleteAccount(DEMO_PASSWORD)
    expect(await data.getProfile(uid)).toBeNull()
    expect(await data.listAddresses(uid)).toHaveLength(0)
    await expect(auth.login(DEMO_EMAIL, DEMO_PASSWORD)).rejects.toThrow()
  })
})
