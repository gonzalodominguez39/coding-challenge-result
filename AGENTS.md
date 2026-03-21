# AGENTS.md — TechCorp Support Platform

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS v4**
- **Prisma** + SQLite
- **Bun** como gestor de paquetes

---

## Arquitectura

El proyecto sigue una **arquitectura modular por dominio** (Screaming Architecture). La estructura de carpetas refleja el negocio, no el framework.

```
src/
├── app/
│   ├── api/tickets/          ← API Routes (GET lista, PATCH resolver)
│   └── page.tsx              ← Orquestador: solo importa y compone, sin lógica
└── modules/
    └── tickets/
        ├── types/            ← Tipos TypeScript del dominio
        ├── hooks/            ← Lógica de estado y llamadas a la API
        └── components/       ← Componentes UI del dominio
```

Cada carpeta dentro de `modules/tickets/` tiene un `index.ts` como barrel export.

### Path aliases

```ts
"@/*"          → "./src/*"
"@/hooks"      → "./src/modules/tickets/hooks"
"@/components" → "./src/modules/tickets/components"
```

---

## Cómo trabajar

**Setup:**
```bash
bun install
npm run db:setup   # migra y puebla la BD
npm run dev        # http://localhost:3000
```

**Reglas clave:**
- Toda lógica de estado y fetch va en `hooks/`, nunca en `page.tsx`
- Toda query a `prisma.ticket` debe incluir `where: { companyId }` (aislamiento multi-tenant)
- No mutes el estado de React directamente — usá `.map()` para retornar nuevas referencias
- Usá siempre los path aliases, no rutas relativas largas
- Antes de commitear: `npm run lint`