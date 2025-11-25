// src/index.js
import 'dotenv/config'
import express from 'express'
import { prisma } from './prismaClient.js'
import paymentsRoutes from './routes/payments.routes.js'
import webhooksRoutes from './routes/webhooks.routes.js'

const app = express()
app.use(express.json())

app.use('/api/payments', paymentsRoutes)
app.use('/webhooks', webhooksRoutes)

const port = process.env.PORT || 3000

async function start() {
  try {
    await prisma.$connect()
    console.log('✅ Conectado a Postgres')

    app.listen(port, () => {
      console.log(`✅ Merchant API escuchando en http://localhost:${port}`)
    })
  } catch (err) {
    console.error('❌ Error conectando a la BD:', err.message)
    process.exit(1)
  }
}

start()
