import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { calculateLoanStatus, formatCurrency, formatDate, type LoanWithPayments } from "@/lib/loan-calculations"
import { Calendar, TrendingUp, DollarSign } from "lucide-react"
import Link from "next/link"

interface LoanCardProps {
  loan: LoanWithPayments
}

export function LoanCard({ loan }: LoanCardProps) {
  const status = calculateLoanStatus(loan)
  const isOverdue = status.status === "overdue"
  const hasLateFees = status.lateFees > 0

  return (
    <Link href={`/loans/${loan.id}`}>
      <Card className="group h-full transition-all duration-200 hover:shadow-xl hover:-translate-y-1 cursor-pointer border-slate-200 bg-white/80 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-4 bg-gradient-to-br from-white to-slate-50/50">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <CardTitle className="text-xl font-bold text-slate-900 leading-tight">{loan.borrower_name}</CardTitle>
            <Badge
              variant={isOverdue ? "destructive" : "default"}
              className={`w-fit px-3 py-1 font-semibold shadow-sm ${
                isOverdue ? "bg-red-500 hover:bg-red-600" : "bg-emerald-500 hover:bg-emerald-600"
              }`}
            >
              {isOverdue ? "Atrasado" : "Em dia"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {/* Loan Amount */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm text-slate-600 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 flex-shrink-0">
                <DollarSign className="h-4 w-4 text-blue-600" />
              </div>
              <span className="truncate font-medium">Valor emprestado</span>
            </div>
            <span className="font-bold text-base text-slate-900 whitespace-nowrap">
              {formatCurrency(Number(loan.loan_amount))}
            </span>
          </div>

          {/* Interest Rate */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm text-slate-600 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 flex-shrink-0">
                <TrendingUp className="h-4 w-4 text-purple-600" />
              </div>
              <span className="truncate font-medium">Taxa de juros</span>
            </div>
            <span className="font-bold text-base text-slate-900 whitespace-nowrap">{loan.interest_rate}% / mês</span>
          </div>

          {/* Balance */}
          <div className="flex items-center justify-between gap-3 pb-3">
            <span className="text-sm font-medium text-slate-600 truncate">
              {status.balance > 0 ? "Saldo devedor" : "Saldo a favor"}
            </span>
            <span
              className={`font-bold text-lg whitespace-nowrap ${
                status.balance > 0 ? "text-red-600" : "text-emerald-600"
              }`}
            >
              {status.balance > 0 ? formatCurrency(status.balance) : formatCurrency(Math.abs(status.balance))}
            </span>
          </div>

          {hasLateFees && (
            <div className="bg-gradient-to-br from-red-50 to-red-100/50 -mx-6 px-6 py-4 border-y border-red-200">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-red-900">Multa por atraso</span>
                  <span className="font-bold text-base text-red-700 whitespace-nowrap">
                    {formatCurrency(status.lateFees)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs text-red-800">
                  <span className="font-medium">
                    {status.daysOverdue} {status.daysOverdue === 1 ? "dia" : "dias"} de atraso
                  </span>
                  <span className="font-bold">Total: {formatCurrency(status.totalWithLateFees)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Payment Info */}
          <div className="border-t border-slate-200 pt-4 space-y-3 bg-slate-50/50 -mx-6 px-6 py-4 -mb-6 mt-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-600 font-medium truncate">Parcela mensal</span>
              <span className="font-bold text-slate-900 whitespace-nowrap">
                {formatCurrency(status.expectedPayment)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-slate-200/70 flex-shrink-0">
                <Calendar className="h-3.5 w-3.5 text-slate-700" />
              </div>
              <span className="truncate font-medium">Próximo: {formatDate(status.nextPaymentDate)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
