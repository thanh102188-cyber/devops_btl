<script setup lang="ts">
import { ref } from 'vue'

const message = ref('')
const loading = ref(false)
const error = ref('')

const testConnection = async () => {
  loading.value = true
  error.value = ''
  message.value = ''

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/test`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    message.value = result.message
  } catch (err: unknown) {
    if (err instanceof Error) {
      error.value = `Failed to connect to the backend: ${err.message}`
    } else {
      error.value = 'An unknown error occurred'
    }
  }
}
</script>

<template>
  <div>
    <h1>Test backend connection</h1>

    <button @click="testConnection" :disabled="loading">
      {{ loading ? 'Testing...' : 'Test Connection' }}
    </button>

    <p v-if="message" style="color: green">
      {{ message }}
    </p>

    <p v-if="error" style="color: red">
      {{ error }}
    </p>
  </div>
</template>
