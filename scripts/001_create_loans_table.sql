-- Create loans table
create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  borrower_name text not null,
  loan_amount numeric(12, 2) not null check (loan_amount > 0),
  interest_rate numeric(5, 2) not null check (interest_rate >= 0),
  start_date date not null,
  payment_day integer not null check (payment_day between 1 and 31),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create payments table
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id) on delete cascade,
  payment_date date not null,
  amount_paid numeric(12, 2) not null check (amount_paid >= 0),
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.loans enable row level security;
alter table public.payments enable row level security;

-- RLS policies for loans (allow all operations for now - can be restricted later)
create policy "Allow all operations on loans"
  on public.loans for all
  using (true)
  with check (true);

-- RLS policies for payments
create policy "Allow all operations on payments"
  on public.payments for all
  using (true)
  with check (true);

-- Create indexes for better performance
create index if not exists idx_payments_loan_id on public.payments(loan_id);
create index if not exists idx_payments_date on public.payments(payment_date);
create index if not exists idx_loans_payment_day on public.loans(payment_day);

-- Create updated_at trigger for loans
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_loans_updated_at
  before update on public.loans
  for each row
  execute function public.update_updated_at_column();
