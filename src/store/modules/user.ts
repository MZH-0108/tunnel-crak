import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '@/types'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = ref(false)

  const login = (username: string, password: string): boolean => {
    const mockUsers: User[] = [
      {
        id: '1',
        username: 'admin',
        password: '123456',
        email: 'admin@example.com',
        phone: '13800138000',
        role: 'admin',
        createTime: '2024-01-01'
      },
      {
        id: '2',
        username: 'user',
        password: '123456',
        email: 'user@example.com',
        phone: '13800138001',
        role: 'user',
        createTime: '2024-02-01'
      }
    ]

    const foundUser = mockUsers.find(
      u => u.username === username && u.password === password
    )

    if (foundUser) {
      user.value = foundUser
      isLoggedIn.value = true
      localStorage.setItem('user', JSON.stringify(foundUser))
      return true
    }
    return false
  }

  const register = (username: string, password: string, email?: string, phone?: string): boolean => {
    user.value = {
      id: Date.now().toString(),
      username,
      password,
      email,
      phone,
      role: 'user',
      createTime: new Date().toISOString().split('T')[0]
    }
    isLoggedIn.value = true
    localStorage.setItem('user', JSON.stringify(user.value))
    return true
  }

  const logout = () => {
    user.value = null
    isLoggedIn.value = false
    localStorage.removeItem('user')
  }

  const initFromStorage = () => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      user.value = JSON.parse(storedUser)
      isLoggedIn.value = true
    }
  }

  return {
    user,
    isLoggedIn,
    login,
    register,
    logout,
    initFromStorage
  }
})
