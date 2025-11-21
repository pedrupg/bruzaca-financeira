"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { calculateLoanStatus, formatCurrency, formatDate, type LoanWithPayments } from "@/lib/loan-calculations"
import { ArrowLeft, Calendar, TrendingUp, DollarSign, Plus } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { AddPaymentDialog } from "./add-payment-dialog"
import { DeleteLoanDialog } from "./delete-loan-dialog"
import { EditLoanDialog } from "./edit-loan-dialog"
import { EditPaymentDialog } from "./edit-payment-dialog"
import { DeletePaymentDialog } from "./delete-payment-dialog"

interface LoanDetailsProps {
  loan: LoanWithPayments
}

export function LoanDetails({ loan }: LoanDetailsProps) {
  const [showAddPayment, setShowAddPayment] = useState(false)
  const status = calculateLoanStatus(loan)
  const isOverdue = status.status === "overdue"
  const hasLateFees = status.lateFees > 0

  // Sort payments by date descending
  const sortedPayments = [...loan.payments].sort(
    (a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime(),
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 sm:mb-10">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4 gap-2 hover:bg-slate-100">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </Link>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30 flex-shrink-0">
                <DollarSign className="h-7 w-7 sm:h-9 sm:w-9 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">{loan.borrower_name}</h1>
                <p className="mt-2 text-base text-slate-600 leading-relaxed">
                  Empréstimo iniciado em {formatDate(loan.start_date)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <EditLoanDialog loan={loan} />
              <Badge
                variant={isOverdue ? "destructive" : "default"}
                className={`text-base px-4 py-2 font-semibold shadow-md ${
                  isOverdue ? "bg-red-500 hover:bg-red-600" : "bg-emerald-500 hover:bg-emerald-600"
                }`}
              >
                {isOverdue ? "Atrasado" : "Em dia"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                </div>
                <span>Valor Emprestado</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">{formatCurrency(Number(loan.loan_amount))}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-purple-900">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                  <TrendingUp className="h-4 w-4 text-purple-600" />
                </div>
                <span>Taxa de Juros</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">{loan.interest_rate}%</p>
              <p className="text-sm text-purple-700/70 mt-1 font-medium">ao mês</p>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1 bg-gradient-to-br from-amber-50 to-white border-amber-100 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                  <Calendar className="h-4 w-4 text-amber-600" />
                </div>
                <span>Dia de Pagamento</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-amber-600">Dia {loan.payment_day}</p>
              <p className="text-sm text-amber-700/70 mt-1 font-medium">de cada mês</p>
            </CardContent>
          </Card>
        </div>

        {/* Financial Summary */}
        <Card className="mb-8 shadow-md border-slate-200 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b">
            <CardTitle className="text-2xl font-bold text-slate-900">Resumo Financeiro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-sm font-semibold text-slate-600">Total Esperado até Agora</p>
                <p className="text-3xl font-bold text-slate-900">{formatCurrency(status.totalExpected)}</p>
              </div>
              <div className="space-y-2 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-sm font-semibold text-emerald-700">Total Pago</p>
                <p className="text-3xl font-bold text-emerald-600">{formatCurrency(status.totalPaid)}</p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6">
              <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-slate-50 to-white border border-slate-200">
                <p className="text-sm font-semibold text-slate-600">
                  {status.balance > 0 ? "Saldo Devedor" : "Saldo a Favor"}
                </p>
                <p className={`text-4xl font-bold ${status.balance > 0 ? "text-red-600" : "text-emerald-600"}`}>
                  {status.balance > 0 ? formatCurrency(status.balance) : formatCurrency(Math.abs(status.balance))}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {status.balance > 0 ? "Valor em atraso que precisa ser pago" : "Valor pago a mais que o esperado"}
                </p>
              </div>
            </div>

            {hasLateFees && (
              <div className="border-t border-red-200 pt-6">
                <div className="p-6 bg-gradient-to-br from-red-50 to-red-100/50 rounded-xl border-2 border-red-200 space-y-4">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="text-base font-bold text-red-900">Multa por Atraso</p>
                      <p className="text-sm text-red-700 mt-1 font-medium">R$ 10,00 por dia de atraso</p>
                    </div>
                    <p className="text-3xl font-bold text-red-600">{formatCurrency(status.lateFees)}</p>
                  </div>
                  <div className="flex justify-between items-center gap-3 text-sm bg-white/50 rounded-lg p-3">
                    <span className="font-semibold text-red-800">Total de dias em atraso</span>
                    <span className="font-bold text-red-900 text-base">
                      {status.daysOverdue} {status.daysOverdue === 1 ? "dia" : "dias"}
                    </span>
                  </div>
                  <div className="border-t border-red-200 pt-4 mt-4">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <p className="text-base font-bold text-red-900">Total com Multas</p>
                        <p className="text-sm text-red-700 mt-1 font-medium">Saldo devedor + multas acumuladas</p>
                      </div>
                      <p className="text-3xl font-bold text-red-600">{formatCurrency(status.totalWithLateFees)}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 pt-6 space-y-4">
              <div className="flex justify-between gap-3 p-3 bg-slate-50 rounded-lg">
                <span className="text-sm font-semibold text-slate-700">Parcela mensal esperada</span>
                <span className="text-base font-bold text-slate-900 whitespace-nowrap">
                  {formatCurrency(status.expectedPayment)}
                </span>
              </div>
              <div className="flex justify-between gap-3 p-3 bg-slate-50 rounded-lg">
                <span className="text-sm font-semibold text-slate-700">Pago no mês atual</span>
                <span className="text-base font-bold text-slate-900 whitespace-nowrap">
                  {formatCurrency(status.currentMonthPaid)}
                </span>
              </div>
              <div className="flex justify-between gap-3 p-3 bg-slate-50 rounded-lg">
                <span className="text-sm font-semibold text-slate-700">Meses ativos</span>
                <span className="text-base font-bold text-slate-900">{status.monthsActive}</span>
              </div>
              <div className="flex justify-between gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <span className="text-sm font-semibold text-blue-900">Próximo pagamento</span>
                <span className="text-base font-bold text-blue-700 whitespace-nowrap">
                  {formatDate(status.nextPaymentDate)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payments History */}
        <Card className="shadow-md border-slate-200 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-2xl font-bold text-slate-900">Histórico de Pagamentos</CardTitle>
              <Button
                onClick={() => setShowAddPayment(true)}
                size="default"
                className="w-full sm:w-auto gap-2 shadow-md hover:shadow-lg"
              >
                <Plus className="h-4 w-4" />
                Adicionar Pagamento
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {sortedPayments.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 mb-4">
                  <Calendar className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-base font-medium text-slate-600">Nenhum pagamento registrado ainda</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border-2 border-slate-200 p-4 bg-gradient-to-br from-white to-slate-50/50 hover:border-blue-300 hover:shadow-md transition-all"
                  >
                    <div className="flex-1 space-y-1">
                      <p className="font-bold text-base text-slate-900">{formatDate(payment.payment_date)}</p>
                      <p className="text-sm text-slate-600 font-medium">Pagamento recebido</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <p className="text-xl font-bold text-emerald-600">
                        {formatCurrency(Number(payment.amount_paid))}
                      </p>
                      <div className="flex items-center gap-1">
                        <EditPaymentDialog payment={payment} loanId={loan.id} currentPaymentDay={loan.payment_day} />
                        <DeletePaymentDialog
                          paymentId={payment.id}
                          paymentDate={payment.payment_date}
                          paymentAmount={payment.amount_paid}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Delete Loan */}
        <div className="mt-8 flex justify-end">
          <DeleteLoanDialog loanId={loan.id} borrowerName={loan.borrower_name} />
        </div>
      </div>

      <AddPaymentDialog
        open={showAddPayment}
        onOpenChange={setShowAddPayment}
        loanId={loan.id}
        borrowerName={loan.borrower_name}
        currentPaymentDay={loan.payment_day}
      />
    </div>
  )
}
