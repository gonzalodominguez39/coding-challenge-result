# Coding Challenge: Soporte TechCorp 🚨

¡Hola! Gracias por aplicar. Para esta prueba técnica, queremos simular un escenario real de nuestro día a día. No hay requerimientos abstractos, sino un problema real de soporte que debes resolver.

Se evaluará tu capacidad para:
- Entender código existente (Node.js, React/Next.js, Tailwind).
- Utilizar herramientas de IA (Claude, Cursor, Gemini, etc.) para acelerar tu diagnóstico y resolución.
- Priorizar tareas críticas bajo presión.
- Mantener el orden y las buenas prácticas al corregir bugs.

## El Contexto

Acabas de iniciar tu día y recibes el siguiente mensaje por Slack de José (Project Manager):

> **De:** José
> **Para:** Equipo de Soporte
>
> "Hola chicos, buenos días. Les paso contexto de unos inconvenientes urgentes que tenemos en la plataforma de TechCorp. Austin (del cliente) me indica que no puede ingresar a resolver los tickets desde su celular, el botón de 'Resolver' simplemente no le hace nada.
>
> Además, al parecer están teniendo que recargar toda la página para ver cuando un ticket cambia de estado. Es un tema urgente porque las personas de soporte de ellos no pueden gestionar los casos marcados como 'Urgente', dicen que el sistema se queda cargando y nunca termina. Ya estoy creando los tickets en Jira.
>
> Y por último, y esto es lo más crítico: me acaban de confirmar que un usuario pudo ver los tickets de OTRA empresa. Necesitamos revisar qué está interfiriendo ahí con la base de datos o el servicio, no podemos tener esa fuga de datos.
>
> Me confirman cuando lo tengan listo para coordinar pruebas finales con ellos. Mil gracias."

## Tu Misión

1. Clona este repositorio e instala las dependencias (`npm install`).
2. Levanta la base de datos local poblada de prueba (`npm run db:setup`) y el servidor (`npm run dev`).
3. Identifica y resuelve los 4 problemas mencionados por José en su mensaje.
4. Sube tu código a un repositorio público (GitHub/GitLab) y envíanos el enlace.

**Nota:** Tienes total libertad de usar herramientas de IA para apoyarte. Lo que nos importa es cómo analizas el problema, cómo guías a la IA y la calidad de la solución final. ¡Éxitos!

---

## Solución


### Bugs resueltos

#### Bug 1 — Botón "Resolver" inaccesible en móvil
**Archivo:** `src/app/page.tsx`

El footer fijo de navegación (`position: fixed; bottom: 0`) tapaba el último ticket en pantallas móviles, dejando su botón "Resolver" debajo del footer y sin responder a toques.

**Fix:** agregar `pb-24` al `<main>` en móvil para que el contenido nunca quede oculto detrás del footer. En desktop se restaura con `md:pb-6` ya que el footer no existe.

```tsx
<main className="max-w-3xl mx-auto px-4 py-6 pb-24 md:pb-6">
```

---

#### Bug 2 — UI no se actualiza al resolver un ticket
**Archivo:** `src/modules/tickets/hooks/useTickets.ts`

Al resolver un ticket, el código mutaba directamente el array de estado y llamaba `setTickets` con la misma referencia. React compara referencias para decidir si re-renderizar — al ser el mismo objeto, no detectaba ningún cambio y la UI no se actualizaba.

**Fix:** usar `.map()` para retornar un nuevo array, garantizando que React detecte el cambio y re-renderice inmediatamente.

```ts
// ❌ Antes: mutación directa
tickets[ticketIndex] = updatedTicket
setTickets(tickets)

// ✅ Después: nuevo array
setTickets((prev) => prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t)))
```

---

#### Bug 3 — Tickets "Urgente" se quedan cargando infinitamente
**Archivo:** `src/app/api/tickets/[id]/route.ts`

La función `sendEmailNotification` creaba una `Promise` pero nunca llamaba a `resolve()`, dejando la promesa en estado `pending` para siempre. El `await` bloqueaba el request indefinidamente sin llegar nunca al update de Prisma.

**Fix:** llamar `resolve()` al final del callback de la promesa.

```ts
// ❌ Antes: promesa que nunca resuelve
return new Promise((resolve) => {
  console.log(`Enviando notificación...`)
  // resolve() nunca se llama
})

// ✅ Después: resuelve correctamente
return new Promise<void>((resolve) => {
  console.log(`Enviando notificación...`)
  resolve()
})
```

---

#### Bug 4 — Fuga de datos entre empresas 🔴
**Archivo:** `src/app/api/tickets/route.ts`

El endpoint `GET /api/tickets` devolvía todos los tickets de la base de datos sin ningún filtro, permitiendo que un usuario de una empresa vea los tickets de otras organizaciones.

**Fix:** filtrar por `companyId` del usuario autenticado antes de consultar Prisma. En producción este valor vendría de la sesión (ej. NextAuth); en este proyecto se lee del header simulado `x-company-id`.

```ts
// ❌ Antes: sin filtro
const tickets = await prisma.ticket.findMany({ orderBy: { createdAt: 'desc' } })

// ✅ Después: filtrado por empresa
const companyId = req.headers.get('x-company-id') ?? 'TechCorp'
const tickets = await prisma.ticket.findMany({
  where: { companyId },
  orderBy: { createdAt: 'desc' },
})
```

---

### Refactor — Screaming Architecture

Además de los fixes, se reorganizó el código siguiendo una arquitectura modular donde la estructura de carpetas refleja el dominio del negocio.

**Antes:** todo en un único `page.tsx` de 130+ líneas mezclando lógica, estado y JSX.

**Después:**

```
src/
├── app/
│   └── page.tsx                         ← solo orquesta, sin lógica
└── modules/
    └── tickets/
        ├── types/
        │   └── ticket.ts                ← tipo Ticket
        ├── hooks/
        │   ├── index.ts                 ← barrel export
        │   └── useTickets.ts            ← fetch, estado y handleResolve
        └── components/
            ├── index.ts                 ← barrel export
            ├── TicketCard.tsx           ← card individual con botón resolver
            ├── TicketList.tsx           ← lista + empty state
            ├── Header.tsx               ← header fijo
            ├── LoadingSpinner.tsx       ← estado de carga
            └── MobileFooter.tsx        ← footer de navegación móvil
```

Los paths cortos se configuraron en `tsconfig.json`:

```jsonc
"paths": {
  "@/*": ["./src/*"],
  "@/hooks": ["./src/modules/tickets/hooks"],
  "@/components": ["./src/modules/tickets/components"]
}
```

Permitiendo imports limpios en `page.tsx`:

```tsx
import { useTickets } from "@/hooks"
import { TicketList, MobileFooter, LoadingSpinner, Header } from "@/components"
```