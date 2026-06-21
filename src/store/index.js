import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '../services/api'

// ===== AUTH STORE =====
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (credentials) => {
  set({ isLoading: true })

  try {
    const { data } = await authApi.login(credentials)

    console.log('LOGIN DATA:', data)

    localStorage.setItem('hm_token', data.token)

    set({
      user: data.user,
      token: data.token,
      isLoading: false
    })

    return { success: true }

  } catch (err) {
    console.log(err.response?.data)

    set({ isLoading: false })

    return {
      success: false,
      message: err.response?.data?.message || 'Login gagal.'
    }
        }
      },

      logout: async () => {
        try { await authApi.logout() } catch (_) {}
        localStorage.removeItem('hm_token')
        set({ user: null, token: null })
      },

      fetchMe: async () => {
        try {
          const { data } = await authApi.me()
          set({ user: data })
        } catch (err) {
          console.log('FETCH ME ERROR:', err.response?.data || err)
        }
      },

      updateUser: (user) => set({ user }),
      isAuthenticated: () => !!get().token,
      hasRole: (role) => get().user?.role === role,
      hasAnyRole: (roles) => roles.includes(get().user?.role),
    }),
    { name: 'hm-auth', partialize: (s) => ({ token: s.token, user: s.user }) }
  )
)

// ===== UI STORE =====
export const useUIStore = create((set, get) => ({
  sidebarOpen: true,
  darkMode: localStorage.getItem('hm-dark') === 'true',
  unreadNotifs: 0,

  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

  toggleDark: () => {
    const next = !get().darkMode
    localStorage.setItem('hm-dark', next)
    document.documentElement.classList.toggle('dark', next)
    set({ darkMode: next })
  },

  setUnreadNotifs: (count) => set({ unreadNotifs: count }),
  decrementNotifs: () => set(s => ({ unreadNotifs: Math.max(0, s.unreadNotifs - 1) })),
}))

// ===== DASHBOARD STORE =====
export const useDashboardStore = create((set) => ({
  data: null,
  loading: true,
  error: null,
  setData: (data) => set({ data, loading: false }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),
}))
