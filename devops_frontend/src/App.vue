<script setup lang="ts">
import { ref } from 'vue'
import { getStoredUser, getToken, login, logout } from './services/auth'

const email = ref('admin@example.com')
const password = ref('password123')
const user = ref(getStoredUser())
const message = ref('')
const loading = ref(false)
const error = ref('')

const signIn = async () => {
  loading.value = true
  error.value = ''
  message.value = ''

  try {
    const result = await login(email.value, password.value)
    user.value = result.user
    message.value = 'Login successful'
  } catch (err: unknown) {
    if (err instanceof Error) {
      error.value = `Login failed: ${err.message}`
    } else {
      error.value = 'An unknown error occurred'
    }
  } finally {
    loading.value = false
  }
}

const testConnection = async () => {
  const token = getToken()

  if (!token) {
    error.value = 'Please login first'
    return
  }

  loading.value = true
  error.value = ''
  message.value = ''

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/test`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || `HTTP error! status: ${response.status}`)
    }

    message.value = result.message
  } catch (err: unknown) {
    if (err instanceof Error) {
      error.value = `Failed to connect to the backend: ${err.message}`
    } else {
      error.value = 'An unknown error occurred'
    }
  } finally {
    loading.value = false
  }
}

const signOut = () => {
  logout()
  user.value = null
  message.value = ''
  error.value = ''
}
</script>

<template>
  <div>
    <h1>Authentication demo</h1>

    <form v-if="!user" @submit.prevent="signIn">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <button type="submit" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Login' }}
      </button>
    </form>

    <div v-else>
      <p>Signed in as {{ user.name }} ({{ user.email }})</p>

      <button @click="testConnection" :disabled="loading">
        {{ loading ? 'Testing...' : 'Call Laravel backend' }}
      </button>

      <button @click="signOut">Logout</button>
    </div>

    <p v-if="message" style="color: green">
      {{ message }}
    </p>

    <p v-if="error" style="color: red">
      {{ error }}
    </p>
  </div>
</template>
