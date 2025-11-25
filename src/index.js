// src/index.js
import 'dotenv/config'
import express from 'express'

import paymentsRoutes from './routes/payments.routes.js'
import webhooksRoutes from './routes/webhooks.routes.js'

const app = express()

// Middleware para parsear JSON
app.use(express.json())

// Rutas "normales" de tu API
app.use('/api/payments', paymentsRoutes)

// Rutas para recibir webhooks
app.use('/webhooks', webhooksRoutes)

const port = process.env.PORT || 3000

app.listen(port, () => {
  console.log(`✅ Merchant API escuchando en http://localhost:${port}`)
})
