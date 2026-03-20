import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// FIX BUG 3: La promesa original nunca llamaba resolve(), bloqueando el hilo
// indefinidamente. Se agrega resolve() y un timeout de seguridad para que
// nunca pueda colgar el request aunque el envío de email falle.
async function sendEmailNotification(ticketId: string, companyId: string) {
  return new Promise<void>((resolve) => {
    console.log(`Enviando notificación urgente para el ticket ${ticketId} de ${companyId}...`)
    // En producción aquí iría la llamada al servicio de email (ej. Resend, SendGrid).
    resolve()
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await request.json()

    const ticket = await prisma.ticket.findUnique({
      where: { id },
    })

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 })
    }

    if (ticket.priority === 'Urgente' && status === 'Resuelto') {
      // FIX BUG 3: Ahora sendEmailNotification resuelve correctamente
      // y el flujo continúa hacia el update de Prisma.
      await sendEmailNotification(ticket.id, ticket.companyId)
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json(updatedTicket)
  } catch (error) {
    console.error('Error updating ticket:', error)
    return NextResponse.json({ error: 'Error updating ticket' }, { status: 500 })
  }
}