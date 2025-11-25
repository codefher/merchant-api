// src/services/webhookEvent.service.js
import { prisma } from '../prismaClient.js'

// Guardamos el evento, si el id ya existe Prisma lanzará error (PK duplicada)
export async function saveWebhookEvent(eventId, type, payload) {
  const event = await prisma.webhookEvent.create({
    data: {
      id: eventId,
      type,
      payload
    }
  })
  return event
}
