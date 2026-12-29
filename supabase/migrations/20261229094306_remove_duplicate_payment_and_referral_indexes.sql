-- Remove redundant indexes confirmed equivalent in pg_indexes on 2026-12-29.
-- Keep the established canonical index names used by the existing schema.
DROP INDEX IF EXISTS public.payments_paystack_transaction_id_unique;
DROP INDEX IF EXISTS public.referral_conversions_referrer_status_idx;
