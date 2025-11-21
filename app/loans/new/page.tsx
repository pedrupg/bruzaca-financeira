import { NewLoanForm } from "@/components/new-loan-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Wallet } from "lucide-react"
import Link from "next/link"

export default function NewLoanPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-4 gap-2 hover:bg-slate-100">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <div className="mb-8 flex items-center gap-4 sm:gap-6">
          <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30 flex-shrink-0">
            <Wallet className="h-7 w-7 sm:h-9 sm:w-9 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Novo Empréstimo</h1>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">
              Preencha os dados para cadastrar um novo empréstimo
            </p>
          </div>
        </div>

        <NewLoanForm />
      </div>
    </div>
  )
}
