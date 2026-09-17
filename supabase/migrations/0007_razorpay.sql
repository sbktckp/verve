-- Razorpay payment tracking on registrations. order_id is set when a paid
-- checkout starts; payment_id/signature are filled in once /api/payments/verify
-- confirms the payment server-side. order_id is unique so a client retrying
-- create-order can't be replayed into two different registration rows.
alter table public.registrations
  add column razorpay_order_id text,
  add column razorpay_payment_id text;

create unique index registrations_razorpay_order_id_key
  on public.registrations (razorpay_order_id)
  where razorpay_order_id is not null;
