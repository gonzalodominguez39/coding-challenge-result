import { useEffect, useState } from "react"

type Ticket = {
  id: string
  title: string
  description: string
  status: string
  priority: string
  companyId: string
  createdAt: string
  updatedAt: string
}


// FIX BUG 2: la actualización de estado tras resolver un ticket
// ahora usa .map() para crear un nuevo array — React detecta el cambio
// y re-renderiza sin necesidad de recargar la página.
export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [resolvingId, setResolvingId] = useState<string | null>(null)

  useEffect(() => {
    fetchTickets()
  }, [])
//usamos fetch para hacerlo mas rapido, aqui originalmente separariamos en service, hook y axios para fetch
  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/tickets")
      const data = await res.json()
      setTickets(data)
    } catch (error) {
      console.error("Error fetching tickets:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (ticket: Ticket) => {
    if (ticket.status === "Resuelto") return

    setResolvingId(ticket.id)
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Resuelto" }),
      })

      if (res.ok) {
        const updatedTicket = await res.json()
        setTickets((prev) =>
          prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
        )
      }
    } catch (error) {
      console.error("Error resolving ticket:", error)
    } finally {
      setResolvingId(null)
    }
  }

  return { tickets, loading, resolvingId, handleResolve }
}