// src/services/payment.service.js
import { prisma } from '../prismaClient.js'

export async function createNewPayment({ amount, currency }) {
  const payment = await prisma.payment.create({
    data: {
      amount,
      currency,
      status: 'PENDING',
      externalReference: `PAY-${Date.now()}`
    }
  })

  return payment
}

export async function getPaymentById(id) {
  return prisma.payment.findUnique({
    where: { id }
  })
}

export async function getPaymentByExternalReference(externalReference) {
  return prisma.payment.findUnique({
    where: { externalReference }
  })
}

// 👉 aquí devolvemos { payment, alreadyPaid }
export async function markPaymentPaid(externalReference) {
  const payment = await getPaymentByExternalReference(externalReference)

  if (!payment) {
    // no existe el pago
    return { payment: null, alreadyPaid: false }
  }

  if (payment.status === 'PAID') {
    // ya estaba pagado → idempotencia de negocio
    return { payment, alreadyPaid: true }
  }

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: { status: 'PAID' }
  })

  return { payment: updated, alreadyPaid: false }
}
