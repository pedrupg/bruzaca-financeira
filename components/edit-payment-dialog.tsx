"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Pencil, Loader2 } from "lucide-react"

interface Payment {
  id: string
  payment_date: string
  amount_paid: number | string
}

interface EditPaymentDialogProps {
  payment: Payment
  loanId: string
  currentPaymentDay: number
}

export function EditPaymentDialog({ payment, loanId, currentPaymentDay }: EditPaymentDialogProps) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState(payment.amount_paid.toString())
  const [date, setDate] = useState(payment.payment_date.split("T")[0])
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()
      const formattedAmount = Number(Number(amount).toFixed(2))

      setOpen(false)

      toast({
        title: "Atualizando pagamento...",
        description: "Aguarde enquanto salvamos as alterações.",
      })

      const { error } = await supabase
        .from("payments")
        .update({
          payment_date: date,
          amount_paid: formattedAmount,
        })
        .eq("id", payment.id)

      if (error) throw error

      const paymentDate = new Date(date)
      const currentMonth = new Date()
      currentMonth.setDate(currentPaymentDay)

      // If payment was made on or before the due date (payment_day)
      if (paymentDate <= currentMonth) {
        // Calculate next payment day (same day, next month)
        const nextPaymentDate = new Date(paymentDate)
        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1)
        const newPaymentDay = nextPaymentDate.getDate()

        // Update payment_day in loans table
        const { error: updateError } = await supabase
          .from("loans")
          .update({ payment_day: newPaymentDay })
          .eq("id", loanId)

        if (updateError) {
          console.error("Error updating payment day:", updateError)
        }
      }

      toast({
        title: "Pagamento atualizado!",
        description: `Valor alterado para R$ ${formattedAmount.toFixed(2)}.`,
      })

      router.refresh()
    } catch (error) {
      console.error("Error updating payment:", error)
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o pagamento.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="ghost" size="sm" className="h-8 w-8 p-0" title="Editar pagamento">
        <Pencil className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-[425px] max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">Editar Pagamento</DialogTitle>
              <DialogDescription className="text-sm">Altere o valor ou a data do pagamento</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-amount" className="text-sm sm:text-base">
                  Valor Pago (R$)
                </Label>
                <Input
                  id="edit-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-base"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-date" className="text-sm sm:text-base">
                  Data do Pagamento
                </Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-base"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
            <DialogFooter className="flex-col gap-2 sm:flex-row sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
                className="w-full sm:w-auto"
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto gap-2">
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoading ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
