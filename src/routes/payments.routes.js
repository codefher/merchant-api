// src/routes/payments.routes.js
import { Router } from 'express'
import { createNewPayment } from '../services/payment.service.js'

const router = Router()

router.post('/', (req, res) => {
  const { amount, currency = 'BOB' } = req.body

  if (!amount) {
    return res.status(400).json({ error: 'amount is required' })
  }

  const payment = createNewPayment({ amount, currency })

  // Simulamos que el proveedor está en el puerto 4000
  const providerPayUrl = `http://localhost:4000/pay?externalRef=${payment.externalReference}&amount=${payment.amount}`

  return res.status(201).json({
    payment,
    providerPayUrl
  })
})

export default router
