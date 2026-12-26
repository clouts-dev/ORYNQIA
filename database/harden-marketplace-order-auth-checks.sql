create or replace function public.confirm_marketplace_pickup(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_order public.marketplace_orders%rowtype;
begin
 if auth.uid() is null then raise exception 'Sign in required.'; end if;
 select * into v_order from public.marketplace_orders where id=p_order_id for update;
 if not found or v_order.buyer_id is distinct from auth.uid() then raise exception 'Order not found.'; end if;
 if v_order.payment_status <> 'verified' or v_order.fulfillment_method <> 'pickup' or v_order.order_status <> 'ready_for_pickup' then
   raise exception 'This order is not ready for pickup confirmation.';
 end if;
 update public.marketplace_orders set order_status='delivered',updated_at=now() where id=p_order_id;
 update public.marketplace_vendor_ledger set status='available',updated_at=now() where order_id=p_order_id and status='pending';
 insert into public.marketplace_order_events(order_id,actor_id,status,note)
 values(p_order_id,auth.uid(),'delivered','Customer confirmed collection.');
 return jsonb_build_object('success',true,'status','delivered');
end
$function$;

create or replace function public.update_marketplace_order_status(p_order_id uuid, p_next_status text, p_note text default '')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_order public.marketplace_orders%rowtype;
begin
 if auth.uid() is null then raise exception 'Sign in required.'; end if;
 select * into v_order from public.marketplace_orders where id=p_order_id for update;
 if not found then raise exception 'Order not found.'; end if;
 if v_order.vendor_id is distinct from auth.uid() and not private.is_admin() then
   raise exception 'Only the seller or an administrator can update this order.';
 end if;
 if v_order.payment_status <> 'verified' then raise exception 'Only paid orders can be processed.'; end if;
 if p_next_status='ready_for_pickup' and v_order.fulfillment_method='pickup' and v_order.order_status='processing' then null;
 elsif p_next_status='in_transit' and v_order.fulfillment_method='delivery' and v_order.order_status='processing' then null;
 else raise exception 'This order status change is not allowed.'; end if;
 update public.marketplace_orders set order_status=p_next_status,updated_at=now() where id=p_order_id;
 insert into public.marketplace_order_events(order_id,actor_id,status,note)
 values(p_order_id,auth.uid(),p_next_status,left(coalesce(p_note,''),500));
 return jsonb_build_object('success',true,'status',p_next_status);
end
$function$;

revoke all on function public.confirm_marketplace_pickup(uuid) from public, anon;
grant execute on function public.confirm_marketplace_pickup(uuid) to authenticated, service_role;
revoke all on function public.update_marketplace_order_status(uuid,text,text) from public, anon;
grant execute on function public.update_marketplace_order_status(uuid,text,text) to authenticated, service_role;