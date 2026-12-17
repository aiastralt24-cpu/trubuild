alter table public.enquiries add column delivered_at timestamptz;
create index enquiries_pending_delivery on public.enquiries(created_at)
  where delivered_at is null;
