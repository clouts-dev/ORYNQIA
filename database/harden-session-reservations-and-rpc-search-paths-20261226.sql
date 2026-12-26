-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-26.
-- Harden search paths for authenticated SECURITY DEFINER RPCs. All application
-- tables are schema-qualified; the advanced marketplace order function also
-- needs the trusted extensions schema for gen_random_bytes(integer).
ALTER FUNCTION public.ajoora_join_circle(text) SET search_path = pg_catalog;
ALTER FUNCTION public.create_marketplace_order(uuid, integer, text, text, text) SET search_path = pg_catalog;
ALTER FUNCTION public.create_marketplace_order_advanced(uuid, integer, text, text, text, text, timestamptz, double precision, double precision) SET search_path = pg_catalog, extensions;
ALTER FUNCTION public.create_marketplace_order_with_route(uuid, integer, text, text, text, text, timestamptz, double precision, double precision, uuid) SET search_path = pg_catalog;
ALTER FUNCTION public.get_my_delivery_otp(uuid) SET search_path = pg_catalog;
ALTER FUNCTION public.reserve_free_live_session_seat(uuid) SET search_path = pg_catalog;
ALTER FUNCTION public.verify_delivery_otp(uuid, text) SET search_path = pg_catalog;

-- Idempotent reservation: never downgrade an existing verified/paid enrolment
-- to free when the student retries the reservation request.
CREATE OR REPLACE FUNCTION public.reserve_free_live_session_seat(p_session_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  s public.course_live_sessions%rowtype;
  v_count integer;
  v_inserted integer;
  v_existing_status text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'authentication_required');
  END IF;
  SELECT * INTO s FROM public.course_live_sessions WHERE id = p_session_id FOR UPDATE;
  IF NOT FOUND OR s.status <> 'scheduled' OR s.billing_mode <> 'free' THEN
    RETURN jsonb_build_object('success', false, 'error', 'session_not_available');
  END IF;
  IF s.tutor_id = auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'tutor_cannot_enrol');
  END IF;
  SELECT count(*) INTO v_count
  FROM public.live_session_enrollments
  WHERE session_id = p_session_id AND payment_status IN ('free', 'verified');
  IF v_count >= s.max_attendees THEN
    RETURN jsonb_build_object('success', false, 'error', 'session_full');
  END IF;
  INSERT INTO public.live_session_enrollments(session_id, student_id, payment_status, amount_paid)
  VALUES (p_session_id, auth.uid(), 'free', 0)
  ON CONFLICT (session_id, student_id) DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;
  IF v_inserted = 0 THEN
    SELECT payment_status INTO v_existing_status
    FROM public.live_session_enrollments
    WHERE session_id = p_session_id AND student_id = auth.uid();
    IF v_existing_status IN ('free', 'verified') THEN
      RETURN jsonb_build_object('success', true, 'already_enrolled', true);
    END IF;
    RETURN jsonb_build_object('success', false, 'error', 'existing_enrollment_requires_attention');
  END IF;
  RETURN jsonb_build_object('success', true, 'already_enrolled', false);
END;
$function$;
