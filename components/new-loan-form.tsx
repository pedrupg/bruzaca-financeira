"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';

export function NewLoanForm() {
  const [borrowerName, setBorrowerName] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentDay, setPaymentDay] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    toast({
      title: "Criando empréstimo...",
      description: "Aguarde enquanto salvamos os dados.",
    });

    const supabase = createClient();

    const { data, error: insertError } = await supabase
      .from('loans')
      .insert({
        borrower_name: borrowerName,
        loan_amount: Number(Number(loanAmount).toFixed(2)),
        interest_rate: Number(Number(interestRate).toFixed(2)),
        start_date: startDate,
        payment_day: parseInt(paymentDay, 10),
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      toast({
        title: "Erro ao criar empréstimo",
        description: insertError.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: "Empréstimo cadastrado!",
      description: `Empréstimo de ${borrowerName} criado com sucesso.`,
    });

    router.push(`/loans/${data.id}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Dados do Empréstimo</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <Label htmlFor="borrowerName" className="text-sm sm:text-base">Nome do Mutuário</Label>
            <Input
              id="borrowerName"
              type="text"
              placeholder="João Silva"
              value={borrowerName}
              onChange={(e) => setBorrowerName(e.target.value)}
              className="text-base"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="loanAmount" className="text-sm sm:text-base">Valor do Empréstimo (R$)</Label>
            <Input
              id="loanAmount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="10000.00"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="text-base"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="interestRate" className="text-sm sm:text-base">Taxa de Juros (% ao mês)</Label>
            <Input
              id="interestRate"
              type="number"
              step="0.01"
              min="0"
              placeholder="2.5"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              className="text-base"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="startDate" className="text-sm sm:text-base">Data de Início</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-base"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentDay" className="text-sm sm:text-base">Dia do Pagamento (1-31)</Label>
            <Input
              id="paymentDay"
              type="number"
              min="1"
              max="31"
              placeholder="5"
              value={paymentDay}
              onChange={(e) => setPaymentDay(e.target.value)}
              className="text-base"
              required
              disabled={isLoading}
            />
            <p className="text-xs text-slate-500">
              Dia do mês em que o pagamento deve ser realizado
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 sm:p-4">
              <p className="text-xs sm:text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button type="submit" className="w-full text-base gap-2" disabled={isLoading}>
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? "Cadastrando..." : "Cadastrar Empréstimo"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
