-- A subscription can only be bought when there is none, it has ended, or it ends within 30 days
-- (stops a second payment stacking a second year). Applied to gs_paypal_prepare and gs_paypal_prepare_group.
create or replace function app.pp_sub_too_early(p_user jsonb) returns boolean language sql stable set search_path = '' as $$
  select coalesce((p_user->'subscription'->>'expiresAt')::date - 30 > (now() at time zone 'utc')::date, false)
$$;
-- gs_paypal_prepare: before pricing a SUBSCRIPTION -> if app.pp_sub_too_early(v_me) then return ALREADY_SUBSCRIBED
-- gs_paypal_prepare_group: per SUBSCRIPTION item -> if app.pp_sub_too_early(v_user) then return ALREADY_SUBSCRIBED
