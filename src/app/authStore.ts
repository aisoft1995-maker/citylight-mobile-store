import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, ApiError, type AppUser } from './api'

type Status = 'idle' | 'loading' | 'error'

interface AuthState {
  user: AppUser | null
  status: Status
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  hydrate: () => Promise<void>
}

function messageFor(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Network request failed'
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      status: 'idle',
      error: null,

      login: async (email, password) => {
        set({ status: 'loading', error: null })
        try {
          const { user } = await api.login({ email, password })
          set({ user, status: 'idle', error: null })
          return true
        } catch (err) {
          set({ status: 'error', error: messageFor(err) })
          return false
        }
      },

      register: async (name, email, phone, password) => {
        set({ status: 'loading', error: null })
        try {
          const { user } = await api.register({ name, email, phone: phone || undefined, password })
          set({ user, status: 'idle', error: null })
          return true
        } catch (err) {
          set({ status: 'error', error: messageFor(err) })
          return false
        }
      },

      logout: async () => {
        try {
          await api.logout()
        } catch {
          // Best-effort: clear local session even if the network call fails.
        }
        set({ user: null, status: 'idle', error: null })
      },

      // Restores the session from the httpOnly cookie. A 401 (no/expired
      // cookie) is expected for signed-out users and clears silently.
      hydrate: async () => {
        try {
          const { user } = await api.me()
          set({ user })
        } catch {
          set({ user: null })
        }
      },
    }),
    {
      name: 'citylight-auth',
      // Token lives in an httpOnly cookie; only the user profile is persisted.
      partialize: (s) => ({ user: s.user }),
    },
  ),
)
