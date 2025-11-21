import { createClient } from "@/lib/supabase/server"
import { LoanCard } from "@/components/loan-card"
import { NotificationsBanner } from "@/components/notifications-banner"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, Wallet } from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch all loans with their payments
  const { data: loans, error } = await supabase
    .from("loans")
    .select(`
      *,
      payments (*)
    `)
    .order("borrower_name")

  if (error) {
    console.error("[v0] Error fetching loans:", error)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 sm:mb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30 flex-shrink-0">
                <Wallet className="h-7 w-7 sm:h-9 sm:w-9 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Lima Financeira</h1>
                <p className="mt-2 text-base sm:text-lg text-slate-600 leading-relaxed">
                  Acompanhe todos os seus empréstimos em um só lugar
                </p>
              </div>
            </div>
            <Link href="/loans/new" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto gap-2 shadow-md hover:shadow-lg transition-all">
                <Plus className="h-5 w-5" />
                Novo Empréstimo
              </Button>
            </Link>
          </div>
        </div>

        {loans && loans.length > 0 && <NotificationsBanner loans={loans} />}

        {/* Loans Grid */}
        {!loans || loans.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 backdrop-blur-sm p-12 sm:p-16 text-center shadow-sm">
            <div className="mx-auto max-w-md space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <Wallet className="h-8 w-8 text-slate-400" />
              </div>
              <div className="space-y-2">
                <p className="text-lg font-medium text-slate-900">Nenhum empréstimo cadastrado</p>
                <p className="text-base text-slate-600 leading-relaxed">
                  Clique em "Novo Empréstimo" para começar a gerenciar seus empréstimos.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
