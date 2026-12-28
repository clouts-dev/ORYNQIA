-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-28.
-- Paystack transaction IDs are globally unique. Prevent one verified charge from
-- being attached to multiple ORYNQIA payment records. NULL remains allowed for
-- pending transactions that have not yet been verified.
CREATE UNIQUE INDEX IF NOT EXISTS payments_paystack_transaction_id_unique
ON public.payments (paystack_transaction_id)
WHERE paystack_transaction_id IS NOT NULL;
