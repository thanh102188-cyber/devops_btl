const authUrl = import.meta.env.VITE_AUTH_URL

export type AuthUser = {
  id: number
  name: string
  email: string
}

export type LoginResponse = {
  token: string
  token_type: string
  user: AuthUser
}

export async function login(email: string, password: string) {
  const response = await fetch(`${authUrl}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Login failed')
  }

  sessionStorage.setItem('access_token', data.token)
  sessionStorage.setItem('auth_user', JSON.stringify(data.user))

  return data as LoginResponse
}

export function getToken() {
  return sessionStorage.getItem('access_token')
}

export function getStoredUser(): AuthUser | null {
  const value = sessionStorage.getItem('auth_user')

  return value ? (JSON.parse(value) as AuthUser) : null
}

export function logout() {
  sessionStorage.removeItem('access_token')
  sessionStorage.removeItem('auth_user')
}
