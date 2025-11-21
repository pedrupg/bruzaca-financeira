"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Trash2, Loader2 } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/loan-calculations"

interface DeletePaymentDialogProps {
  paymentId: string
  paymentDate: string
  paymentAmount: number | string
}

export function DeletePaymentDialog({ paymentId, paymentDate, paymentAmount }: DeletePaymentDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleDelete = async () => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      setOpen(false)

      toast({
        title: "Excluindo pagamento...",
        description: "Aguarde enquanto removemos o pagamento.",
      })

      const { error } = await supabase.from("payments").delete().eq("id", paymentId)

      if (error) throw error

      toast({
        title: "Pagamento excluído!",
        description: "O pagamento foi removido com sucesso.",
      })

      router.refresh()
    } catch (error) {
      console.error("Error deleting payment:", error)
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o pagamento.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
        title="Excluir pagamento"
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="w-[calc(100%-2rem)] sm:max-w-[425px] max-w-[425px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg sm:text-xl">Excluir Pagamento</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Tem certeza que deseja excluir este pagamento?
              <div className="mt-3 p-3 bg-slate-50 rounded-lg space-y-1">
                <div className="font-medium text-slate-900">Data: {formatDate(paymentDate)}</div>
                <div className="font-medium text-slate-900">Valor: {formatCurrency(Number(paymentAmount))}</div>
              </div>
              <span className="block mt-3 text-red-600 font-medium">Esta ação não pode ser desfeita.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-row sm:gap-0">
            <AlertDialogCancel disabled={isLoading} className="w-full sm:w-auto">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 gap-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
