import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = process.env.PORT || 5000
const jwtSecret = process.env.JWT_SECRET
const currentDir = path.dirname(fileURLToPath(import.meta.url))
const databasePath = path.resolve(currentDir, process.env.DB_PATH)
const database = new DatabaseSync(databasePath, { readOnly: true })

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Vite dev/preview ports on localhost only.
      const allowed =
        !origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)

      callback(allowed ? null : new Error('Origin is not allowed'), allowed)
    },
  }),
)
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'auth-service',
    database: databasePath,
  })
})

app.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(422).json({
      message: 'Email and password are required',
    })
  }

  const user = database
    .prepare(
      'SELECT id, name, email, password FROM users WHERE lower(email) = lower(?) LIMIT 1',
    )
    .get(email)

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      message: 'Invalid credentials',
    })
  }

  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    jwtSecret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    },
  )

  return res.json({
    token,
    token_type: 'Bearer',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  })
})

app.listen(port, () => {
  console.log(`Auth Service running at http://localhost:${port}`)
})
