import { createClient } from "@/lib/supabase/server";
import { notFound } from 'next/navigation';
import { LoanDetails } from "@/components/loan-details";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LoanPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: loan, error } = await supabase
    .from('loans')
    .select(`
      *,
      payments (*)
    `)
    .eq('id', id)
    .single();

  if (error || !loan) {
    notFound();
  }

  return <LoanDetails loan={loan} />;
}
