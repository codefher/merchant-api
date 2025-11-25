// src/services/payment.service.js
import {
  createPayment,
  getPayment,
  updatePaymentStatus
} from '../data/payments.store.js'

export function createNewPayment({ amount, currency }) {
  // Aquí podrías llamar a la API real del proveedor si existiera
  const payment = createPayment({ amount, currency })
  return payment
}

export function markPaymentPaid(externalReference) {
  // Para simplificar, externalReference == id interno
  const payment = getPayment(externalReference)
  if (!payment) return null

  return updatePaymentStatus(payment.id, 'PAID')
}
