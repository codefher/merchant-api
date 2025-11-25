// src/middleware/verifySignature.js
import crypto from 'node:crypto'

export function verifySignature(req, res, next) {
  const secret = process.env.WEBHOOK_SECRET
  const signature = req.header('x-signature')

  if (!secret) {
    console.error('❌ WEBHOOK_SECRET no configurado')
    return res.status(500).json({ error: 'Server misconfigured' })
  }

  if (!signature) {
    return res.status(400).json({ error: 'Missing x-signature header' })
  }

  // IMPORTANTE:
  // En producción deberías usar el RAW body.
  // Aquí, para simplificar el ejemplo, usamos JSON.stringify(req.body)
  const payload = JSON.stringify(req.body)

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')

  const sigBuffer = Buffer.from(signature, 'utf8')
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8')

  // Si no tienen la misma longitud, ya sabemos que es inválido
  if (sigBuffer.length !== expectedBuffer.length) {
    return res.status(401).json({ error: 'Invalid signature length' })
  }

  const isValid = crypto.timingSafeEqual(sigBuffer, expectedBuffer)

  if (!isValid) {
    return res.status(401).json({ error: 'Invalid signature' })
  }

  next()
}
