// src/routes/payments.routes.js
import { Router } from 'express'
import {
  createNewPayment,
  getPaymentById
} from '../services/payment.service.js'

const router = Router()

// Crear un pago
router.post('/', async (req, res) => {
  try {
    const { amount, currency = 'BOB' } = req.body

    if (!amount) {
      return res.status(400).json({ error: 'amount is required' })
    }

    const payment = await createNewPayment({ amount, currency })

    // URL del proveedor simulador (puerto 4000)
    const providerPayUrl = `http://localhost:4000/pay?externalRef=${encodeURIComponent(
      payment.externalReference
    )}&amount=${payment.amount}`

    return res.status(201).json({
      payment,
      providerPayUrl
    })
  } catch (err) {
    console.error('❌ Error creando pago:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Obtener pago por id
router.get('/:id', async (req, res) => {
  try {
    const payment = await getPaymentById(req.params.id)
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' })
    }
    return res.json(payment)
  } catch (err) {
    console.error('❌ Error obteniendo pago:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
