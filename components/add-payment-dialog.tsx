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
import { Loader2 } from "lucide-react"

interface AddPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  loanId: string
  borrowerName: string
  currentPaymentDay: number
}

export function AddPaymentDialog({
  open,
  onOpenChange,
  loanId,
  borrowerName,
  currentPaymentDay,
}: AddPaymentDialogProps) {
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    const formattedAmount = Number(amount).toFixed(2)

    onOpenChange(false)

    toast({
      title: "Processando pagamento...",
      description: "Aguarde enquanto salvamos o pagamento.",
    })

    const { error: insertError } = await supabase.from("payments").insert({
      loan_id: loanId,
      payment_date: date,
      amount_paid: Number(Number(amount).toFixed(2)),
    })

    if (insertError) {
      toast({
        title: "Erro ao adicionar pagamento",
        description: insertError.message,
        variant: "destructive",
      })
      setIsLoading(false)
      return
    }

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
      title: "Pagamento adicionado!",
      description: `R$ ${formattedAmount} registrado com sucesso.`,
    })

    setAmount("")
    setDate(new Date().toISOString().split("T")[0])
    setIsLoading(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-[425px] max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">Adicionar Pagamento</DialogTitle>
            <DialogDescription className="text-sm">Registrar um novo pagamento para {borrowerName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-sm sm:text-base">
                Valor Pago (R$)
              </Label>
              <Input
                id="amount"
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
              <Label htmlFor="date" className="text-sm sm:text-base">
                Data do Pagamento
              </Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-base"
                required
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-xs sm:text-sm text-red-500">{error}</p>}
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto gap-2">
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? "Adicionando..." : "Adicionar Pagamento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
