-- Applied to Supabase project mekiuquhbnorwigijsqa on 2026-12-28.
-- Adds explicit pending-approval flags to the central service access response.
CREATE OR REPLACE FUNCTION public.get_my_service_access()
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_student_plan text := 'free';
  v_cloven_plan text := 'free';
  v_student_pending_plan text;
  v_cloven_pending_plan text;
  v_student boolean := false;
  v_cloven boolean := false;
  v_combo boolean := false;
  v_student_pending boolean := false;
  v_cloven_pending boolean := false;
  v_combo_pending boolean := false;
  v_admin boolean := false;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;

  SELECT s.plan_code INTO v_student_plan
  FROM public.subscriptions s
  WHERE s.user_id=v_user AND s.status='active'
    AND (NOT coalesce(s.approval_required,false) OR s.approval_status='approved')
    AND (s.starts_at IS NULL OR s.starts_at<=now())
    AND (s.ends_at IS NULL OR s.ends_at>now())
  ORDER BY s.starts_at DESC NULLS LAST,s.created_at DESC LIMIT 1;
  v_student := v_student_plan IS NOT NULL;
  IF NOT v_student THEN v_student_plan := 'free'; END IF;

  SELECT s.plan_code INTO v_student_pending_plan
  FROM public.subscriptions s
  WHERE s.user_id=v_user AND s.status='pending'
    AND s.approval_required AND s.approval_status='pending' AND s.ends_at>now()
  ORDER BY s.created_at DESC LIMIT 1;
  v_student_pending := v_student_pending_plan IS NOT NULL;

  SELECT e.plan_code INTO v_cloven_plan
  FROM public.product_entitlements e
  WHERE e.user_id=v_user AND e.product_code='cloven_ai' AND e.status='active'
    AND (NOT coalesce(e.approval_required,false) OR e.approval_status='approved')
    AND (e.starts_at IS NULL OR e.starts_at<=now())
    AND (e.ends_at IS NULL OR e.ends_at>now())
  ORDER BY e.starts_at DESC NULLS LAST,e.created_at DESC LIMIT 1;
  v_cloven := v_cloven_plan IS NOT NULL;
  IF NOT v_cloven THEN v_cloven_plan := 'free'; END IF;

  SELECT e.plan_code INTO v_cloven_pending_plan
  FROM public.product_entitlements e
  WHERE e.user_id=v_user AND e.product_code='cloven_ai' AND e.status='pending'
    AND e.approval_required AND e.approval_status='pending' AND e.ends_at>now()
  ORDER BY e.created_at DESC LIMIT 1;
  v_cloven_pending := v_cloven_pending_plan IS NOT NULL;

  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions s JOIN public.payments p ON p.id=s.payment_id
    WHERE s.user_id=v_user AND p.product_code='combo' AND s.status='active'
      AND (NOT coalesce(s.approval_required,false) OR s.approval_status='approved')
      AND (s.starts_at IS NULL OR s.starts_at<=now()) AND (s.ends_at IS NULL OR s.ends_at>now())
    UNION ALL
    SELECT 1 FROM public.product_entitlements e JOIN public.payments p ON p.id=e.payment_id
    WHERE e.user_id=v_user AND p.product_code='combo' AND e.product_code='cloven_ai'
      AND e.status='active'
      AND (NOT coalesce(e.approval_required,false) OR e.approval_status='approved')
      AND (e.starts_at IS NULL OR e.starts_at<=now()) AND (e.ends_at IS NULL OR e.ends_at>now())
  ) INTO v_combo;

  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions s JOIN public.payments p ON p.id=s.payment_id
    WHERE s.user_id=v_user AND p.product_code='combo' AND s.status='pending'
      AND s.approval_required AND s.approval_status='pending' AND s.ends_at>now()
    UNION ALL
    SELECT 1 FROM public.product_entitlements e JOIN public.payments p ON p.id=e.payment_id
    WHERE e.user_id=v_user AND p.product_code='combo' AND e.product_code='cloven_ai'
      AND e.status='pending' AND e.approval_required
      AND e.approval_status='pending' AND e.ends_at>now()
  ) INTO v_combo_pending;

  SELECT EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id=v_user AND r.role='admin'
  ) INTO v_admin;

  RETURN jsonb_build_object(
    'student_active',v_student,'student_plan',v_student_plan,
    'student_pending',v_student_pending,'student_pending_plan',v_student_pending_plan,
    'cloven_active',v_cloven,'cloven_plan',v_cloven_plan,
    'cloven_pending',v_cloven_pending,'cloven_pending_plan',v_cloven_pending_plan,
    'combo_active',v_combo,'combo_pending',v_combo_pending,'admin',v_admin,
    'student_url','https://students.orynqia.name.ng/',
    'cloven_url','https://clovenai.orynqia.name.ng/',
    'combo_url','https://combo.orynqia.name.ng/',
    'admin_url','https://orynqia.name.ng/admin.html'
  );
END;
$function$;
