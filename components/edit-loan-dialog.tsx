"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Loader2 } from 'lucide-react';
import type { LoanWithPayments } from "@/lib/loan-calculations";

interface EditLoanDialogProps {
  loan: LoanWithPayments;
}

export function EditLoanDialog({ loan }: EditLoanDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [borrowerName, setBorrowerName] = useState(loan.borrower_name);
  const [loanAmount, setLoanAmount] = useState(loan.loan_amount.toString());
  const [interestRate, setInterestRate] = useState(loan.interest_rate.toString());
  const [paymentDay, setPaymentDay] = useState(loan.payment_day.toString());
  
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();

      const amount = Number(Number(loanAmount).toFixed(2));
      const rate = Number(Number(interestRate).toFixed(2));
      const day = parseInt(paymentDay);

      if (day < 1 || day > 28) {
        toast({
          title: "Erro",
          description: "O dia de pagamento deve estar entre 1 e 28.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      setOpen(false);
      
      toast({
        title: "Salvando alterações...",
        description: "Aguarde enquanto atualizamos o empréstimo.",
      });

      const { error } = await supabase
        .from("loans")
        .update({
          borrower_name: borrowerName,
          loan_amount: amount,
          interest_rate: rate,
          payment_day: day,
        })
        .eq("id", loan.id);

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Empréstimo atualizado com sucesso.",
      });

      router.refresh();
    } catch (error) {
      console.error("Error updating loan:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o empréstimo.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        size="sm"
        className="gap-2 text-xs sm:text-sm"
      >
        <Pencil className="h-4 w-4" />
        <span className="hidden sm:inline">Editar Empréstimo</span>
        <span className="sm:hidden">Editar</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-[500px] max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">Editar Empréstimo</DialogTitle>
            <DialogDescription className="text-sm">
              Altere as informações do empréstimo conforme necessário.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="borrower_name" className="text-sm sm:text-base">Nome do Cliente</Label>
                <Input
                  id="borrower_name"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  className="text-base"
                  required
                  disabled={loading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="loan_amount" className="text-sm sm:text-base">Valor do Empréstimo (R$)</Label>
                <Input
                  id="loan_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="text-base"
                  required
                  disabled={loading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="interest_rate" className="text-sm sm:text-base">Taxa de Juros (% ao mês)</Label>
                <Input
                  id="interest_rate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  className="text-base"
                  required
                  disabled={loading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="payment_day" className="text-sm sm:text-base">Dia de Pagamento</Label>
                <Input
                  id="payment_day"
                  type="number"
                  min="1"
                  max="28"
                  value={paymentDay}
                  onChange={(e) => setPaymentDay(e.target.value)}
                  className="text-base"
                  required
                  disabled={loading}
                />
                <p className="text-xs text-slate-500">
                  Escolha um dia entre 1 e 28 do mês
                </p>
              </div>
            </div>
            <DialogFooter className="flex-col gap-2 sm:flex-row sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={loading}
                className="w-full sm:w-auto"
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading} className="w-full sm:w-auto gap-2">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
