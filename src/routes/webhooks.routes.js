// src/routes/webhooks.routes.js
import { Router } from 'express'
import { verifySignature } from '../middleware/verifySignature.js'
import { markPaymentPaid } from '../services/payment.service.js'

const router = Router()

// Idempotencia básica: no procesar dos veces el mismo evento
const processedEvents = new Set()

router.post('/payments', verifySignature, (req, res) => {
  const { eventId, type, data } = req.body

  console.log('📥 Webhook recibido:', JSON.stringify(req.body, null, 2))

  if (!eventId || !type) {
    return res.status(400).json({ error: 'eventId and type are required' })
  }

  // Idempotencia: si ya procesamos este eventId, respondemos OK sin repetir lógica
  if (processedEvents.has(eventId)) {
    console.log(`🔁 Evento ${eventId} ya fue procesado. Ignorando.`)
    return res.status(200).json({ received: true, duplicated: true })
  }

  processedEvents.add(eventId)

  if (type === 'PAYMENT_CONFIRMED') {
    const { externalReference } = data ?? {}

    if (!externalReference) {
      console.log('⚠ Webhook sin externalReference en data')
      return res
        .status(200)
        .json({ received: true, warning: 'missing externalReference' })
    }

    const updated = markPaymentPaid(externalReference)

    if (!updated) {
      console.log('⚠ No se encontró el pago con referencia:', externalReference)
      return res
        .status(200)
        .json({ received: true, warning: 'payment not found' })
    }

    console.log('✅ Pago marcado como PAID:', updated.id)
    return res.status(200).json({ received: true })
  }

  console.log('ℹ Tipo de evento no manejado:', type)
  return res.status(200).json({ received: true, ignored: true })
})

export default router
