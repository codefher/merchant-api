// src/routes/webhooks.routes.js
import { Router } from 'express'
import { verifySignature } from '../middleware/verifySignature.js'
import { markPaymentPaid } from '../services/payment.service.js'
import { saveWebhookEvent } from '../services/webhookEvent.service.js'

const router = Router()

router.post('/payments', verifySignature, async (req, res) => {
  try {
    const { eventId, type, data } = req.body

    console.log('📥 Webhook recibido:', JSON.stringify(req.body, null, 2))

    if (!eventId || !type) {
      return res.status(400).json({ error: 'eventId and type are required' })
    }

    // 1) Idempotencia por EVENTO (eventId)
    try {
      await saveWebhookEvent(eventId, type, req.body)
      // 👉 Si llega aquí es la primera vez que ve este eventId
    } catch (err) {
      if (err.code === 'P2002') {
        const msg = `Evento ${eventId} ya fue procesado. Ignorando lógica de negocio.`
        console.log('🔁 ' + msg)
        return res.status(200).json({
          received: true,
          duplicated: true,
          message: msg
        })
      }

      console.error('❌ Error guardando WebhookEvent:', err)
      return res.status(500).json({ error: 'Internal server error' })
    }

    // 2) Lógica de negocio
    if (type === 'PAYMENT_CONFIRMED') {
      const { externalReference } = data ?? {}

      if (!externalReference) {
        return res.status(200).json({
          received: true,
          warning: 'missing externalReference',
          message:
            'Webhook PAYMENT_CONFIRMED sin externalReference, se recibió pero no se actualizó ningún pago.'
        })
      }

      const { payment, alreadyPaid } = await markPaymentPaid(externalReference)

      if (!payment) {
        return res.status(200).json({
          received: true,
          warning: 'payment not found',
          message: `No se encontró un pago con referencia ${externalReference}.`
        })
      }

      if (alreadyPaid) {
        const msg = `Webhook PAYMENT_CONFIRMED recibido, pero el pago ${payment.id} ya estaba marcado como PAID.`
        console.log('ℹ ' + msg)
        return res.status(200).json({
          received: true,
          alreadyPaid: true,
          message: msg
        })
      }

      const msg = `Pago ${payment.id} marcado como PAID correctamente.`
      console.log('✅ ' + msg)
      return res.status(200).json({
        received: true,
        message: msg
      })
    }

    const msg = `Tipo de evento ${type} recibido, pero no se aplicó lógica específica.`
    console.log('ℹ ' + msg)
    return res.status(200).json({
      received: true,
      ignored: true,
      message: msg
    })
  } catch (err) {
    console.error('❌ Error procesando webhook:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
