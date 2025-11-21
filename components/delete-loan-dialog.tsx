"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from 'lucide-react';
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface DeleteLoanDialogProps {
  loanId: string;
  borrowerName: string;
}

export function DeleteLoanDialog({ loanId, borrowerName }: DeleteLoanDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleDelete = async () => {
    setIsLoading(true);
    
    setOpen(false);
    
    toast({
      title: "Excluindo empréstimo...",
      description: "Aguarde enquanto removemos o empréstimo.",
    });

    const supabase = createClient();

    const { error } = await supabase
      .from('loans')
      .delete()
      .eq('id', loanId);

    if (error) {
      console.error('Error deleting loan:', error);
      toast({
        title: "Erro ao excluir",
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: "Empréstimo excluído",
      description: `O empréstimo de ${borrowerName} foi excluído com sucesso.`,
    });

    router.push('/');
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-2 w-full sm:w-auto">
          <Trash2 className="h-4 w-4" />
          Excluir Empréstimo
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] sm:max-w-[425px] max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg sm:text-xl">Tem certeza?</AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            Esta ação não pode ser desfeita. Isso excluirá permanentemente o empréstimo 
            de {borrowerName} e todos os pagamentos associados.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-row sm:gap-0">
          <AlertDialogCancel disabled={isLoading} className="w-full sm:w-auto m-0">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className="w-full sm:w-auto bg-red-500 hover:bg-red-600 gap-2"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? "Excluindo..." : "Sim, excluir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
