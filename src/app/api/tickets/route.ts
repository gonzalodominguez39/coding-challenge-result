import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
 
export async function GET(req: NextRequest) {
  try {
    // FIX BUG 4: Filtrar tickets por la empresa del usuario autenticado.
    // En producción esto vendría de la sesión (ej. NextAuth).
    // Por ahora se lee del header simulado que define el contexto del usuario.
    const companyId = req.headers.get('x-company-id') ?? 'TechCorp'
 
    const tickets = await prisma.ticket.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
    })
 
    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Error fetching tickets' }, { status: 500 })
  }
}
 