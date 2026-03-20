"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTITicketsQuery } from "@/modules/help/hooks/use-support-queries"
import { TicketStatus, TicketPriority, TicketCategory } from "@/modules/help/services/support.service"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  MonitorCog,
  Inbox,
  ChevronRight,
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  User,
} from "lucide-react"

/* ── display maps ── */

const STATUS_MAP: Record<TicketStatus, { label: string; dot: string; className: string }> = {
  OPEN:        { label: "Aberto",       dot: "bg-blue-500",    className: "border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" },
  IN_PROGRESS: { label: "Em andamento", dot: "bg-amber-500",   className: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" },
  RESOLVED:    { label: "Resolvido",    dot: "bg-emerald-500", className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400" },
  CLOSED:      { label: "Encerrado",    dot: "bg-gray-400",    className: "border-gray-200 bg-gray-50 text-gray-500 dark:bg-gray-800/30 dark:text-gray-400" },
}

const PRIORITY_MAP: Record<TicketPriority, { label: string; dot: string; className: string }> = {
  LOW:    { label: "Baixa",   dot: "bg-emerald-500", className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400" },
  MEDIUM: { label: "Média",   dot: "bg-amber-500",   className: "border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400" },
  HIGH:   { label: "Alta",    dot: "bg-orange-500",  className: "border-orange-200 bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400" },
  URGENT: { label: "Urgente", dot: "bg-red-500",     className: "border-red-200 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400" },
}

const CATEGORY_MAP: Record<TicketCategory, string> = {
  TECHNICAL: "Problema técnico",
  QUESTION:  "Dúvida",
  REQUEST:   "Solicitação",
  SUGGESTION:"Sugestão",
  ACCESS:    "Acesso",
  OTHER:     "Outro",
}

const STATUS_FILTERS: { value: TicketStatus | "ALL"; label: string }[] = [
  { value: "ALL",         label: "Todos" },
  { value: "OPEN",        label: "Abertos" },
  { value: "IN_PROGRESS", label: "Em andamento" },
  { value: "URGENT",      label: "Urgentes" },
  { value: "RESOLVED",    label: "Resolvidos" },
  { value: "CLOSED",      label: "Encerrados" },
]

export default function TIPanelPage() {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState<TicketStatus | "ALL">("ALL")

  const statusParam = activeFilter === "ALL" ? undefined : activeFilter
  const { data: tickets, isLoading } = useTITicketsQuery(statusParam)

  const urgentCount  = tickets?.filter(t => t.priority === "URGENT" && t.status !== "CLOSED").length ?? 0
  const openCount    = tickets?.filter(t => t.status === "OPEN").length ?? 0
  const progressCount= tickets?.filter(t => t.status === "IN_PROGRESS").length ?? 0
  const resolvedCount= tickets?.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length ?? 0

  // When filtering by "URGENT" we keep status param as undefined but filter client-side
  const displayed = activeFilter === "URGENT"
    ? (tickets ?? []).filter(t => t.priority === "URGENT" && t.status !== "CLOSED")
    : (tickets ?? [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Painel TI — Chamados</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie e responda os chamados abertos pelos usuários.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Abertos",       value: openCount,     icon: Ticket,       bg: "bg-blue-100 dark:bg-blue-950/40",    text: "text-blue-600" },
          { label: "Em andamento",  value: progressCount, icon: Clock,        bg: "bg-amber-100 dark:bg-amber-950/40",  text: "text-amber-600" },
          { label: "Urgentes",      value: urgentCount,   icon: AlertTriangle,bg: "bg-red-100 dark:bg-red-950/40",      text: "text-red-600" },
          { label: "Resolvidos",    value: resolvedCount, icon: CheckCircle2, bg: "bg-emerald-100 dark:bg-emerald-950/40", text: "text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
            <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", s.bg)}>
              <s.icon size={14} className={s.text} />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              {isLoading
                ? <Skeleton className="mt-1 h-6 w-8" />
                : <p className="text-xl font-semibold leading-tight">{s.value}</p>
              }
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 rounded-xl border border-border bg-muted/30 p-1">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setActiveFilter(f.value)}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
              activeFilter === f.value
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tickets table */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        {/* Table header */}
        <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px_32px] gap-4 border-b border-border bg-muted/30 px-5 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:grid">
          <span>Assunto</span>
          <span>Usuário</span>
          <span>Tipo</span>
          <span>Prioridade</span>
          <span>Status</span>
          <span>Aberto em</span>
          <span />
        </div>

        {isLoading && (
          <div className="divide-y divide-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px_32px] gap-4 px-5 py-4">
                {[1,2,3,4,5,6].map(j => <Skeleton key={j} className="h-4 w-full" />)}
              </div>
            ))}
          </div>
        )}

        {!isLoading && displayed.length > 0 && (
          <div className="divide-y divide-border">
            {displayed.map((ticket) => {
              const status   = STATUS_MAP[ticket.status]
              const priority = PRIORITY_MAP[ticket.priority]
              const category = CATEGORY_MAP[ticket.category]
              const isUrgent = ticket.priority === "URGENT" && ticket.status !== "CLOSED"

              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => router.push(`/app/ti/${ticket.id}`)}
                  className={cn(
                    "grid w-full cursor-pointer grid-cols-1 gap-2 px-5 py-3.5 text-left text-sm transition-colors hover:bg-muted/40 sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px_32px] sm:items-center sm:gap-4",
                    isUrgent && "bg-red-50/40 dark:bg-red-950/10",
                  )}
                >
                  <div>
                    <p className="font-medium leading-snug line-clamp-1">{ticket.subject}</p>
                    <p className="text-[11px] text-muted-foreground">{ticket.protocol}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted">
                      <User size={10} className="text-muted-foreground" />
                    </div>
                    <span className="text-xs text-muted-foreground truncate">{ticket.userName}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{category}</span>
                  <span className={cn("inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", priority.className)}>
                    <span className={cn("size-1.5 rounded-full", priority.dot)} />
                    {priority.label}
                  </span>
                  <span className={cn("inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", status.className)}>
                    <span className={cn("size-1.5 rounded-full", status.dot)} />
                    {status.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {format(new Date(ticket.createdAt), "dd MMM yyyy", { locale: ptBR })}
                  </span>
                  <ChevronRight size={14} className="hidden shrink-0 text-muted-foreground sm:block" />
                </button>
              )
            })}
          </div>
        )}

        {!isLoading && displayed.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2.5 px-5 py-14 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted">
              <Inbox size={20} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Nenhum chamado encontrado</p>
            <p className="text-xs text-muted-foreground">Não há chamados para o filtro selecionado.</p>
          </div>
        )}
      </div>
    </div>
  )
}
