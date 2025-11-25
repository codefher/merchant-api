// src/data/payments.store.js

// DB en memoria SOLO para demo
const payments = new Map()
/*
  payment = {
    id,
    amount,
    currency,
    status, // 'PENDING' | 'PAID' | 'FAILED'
    externalReference
  }
*/

export function createPayment({ amount, currency }) {
  const id = `PAY-${Date.now()}`
  const payment = {
    id,
    amount,
    currency,
    status: 'PENDING',
    externalReference: id // en un caso real podría ser otro valor
  }

  payments.set(id, payment)
  return payment
}

export function getPayment(id) {
  return payments.get(id)
}

export function updatePaymentStatus(id, status) {
  const payment = payments.get(id)
  if (!payment) return null

  payment.status = status
  payments.set(id, payment)
  return payment
}
