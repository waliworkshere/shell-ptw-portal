-- Inspections & audits, worker welfare grievances, excavation worksheet approvals.
-- Applied 2026-11-30.

create or replace function app.owner_field(p_collection text)
 returns text language sql immutable set search_path to '' as $$
  select case p_collection
    when 'users' then 'id'
    when 'applications' then 'applicantId'
    when 'enrollments' then 'userId'
    when 'payments' then 'userId'
    when 'registrations' then 'userId'
    when 'faceChecks' then 'userId'
    when 'sosAlerts' then 'userId'
    when 'ptwCards' then 'userId'
    when 'certUploads' then 'userId'
    when 'redemptions' then 'userId'
    when 'focalReports' then 'userId'
    when 'orders' then 'userId'
    when 'workChecks' then 'userId'
    when 'journeys' then 'driverId'
    when 'hsseReports' then 'reporterId'
    when 'inspections' then 'inspectorId'
    when 'grievances' then 'reporterId'
    else null end
$$;

create or replace function app.number_fields(p_collection text)
 returns text[] language sql immutable set search_path to '' as $$
  select case p_collection
    when 'applications' then array['applicationNumber', 'permitNumber']
    when 'hsseReports' then array['refNo']
    when 'sosAlerts' then array['refNo']
    when 'journeys' then array['jmpNumber']
    when 'enrollments' then array['certificateNo']
    when 'payments' then array['receiptNo']
    when 'ptwCards' then array['cardNo']
    when 'inspections' then array['refNo']
    when 'grievances' then array['refNo']
    else array[]::text[] end
$$;

do $$
declare d text; n text;
begin
  select pg_get_functiondef('app.can_read(text,text,jsonb,text,text)'::regprocedure) into d;
  n := replace(d, $r$    when p_collection = 'auditLogs' then false$r$,
    $r$    when p_collection = 'auditLogs' then false
    when p_collection in ('inspections', 'grievances') then p_role = 'ARTELIA_MANAGER' or p_owner = p_uid$r$);
  if n = d then raise exception 'can_read patch failed'; end if;
  execute n;

  select pg_get_functiondef('public.gs_state(text,timestamptz)'::regprocedure) into d;
  n := replace(d, $r$         or (v_focal_co is not null and r.collection = 'workChecks' and r.data->>'company' = v_focal_co))$r$,
    $r$         or (v_focal_co is not null and r.collection = 'workChecks' and r.data->>'company' = v_focal_co)
         or (v_focal_co is not null and r.collection = 'inspections' and r.data->>'company' = v_focal_co))$r$);
  if n = d then raise exception 'gs_state patch failed'; end if;
  execute n;

  select pg_get_functiondef('public.gs_file_get(text,text)'::regprocedure) into d;
  n := replace(d, $r$          or (v_f.company is not null and v_f.company = v_me->>'company')) then$r$,
    $r$          or (v_f.company is not null and v_f.company = v_me->>'company')
          or (v_co is not null and exists (select 1 from app.records r where r.collection = 'inspections' and not r.deleted
                and r.data->>'company' = v_co and position(p_id in r.data::text) > 0))) then$r$);
  if n = d then raise exception 'gs_file_get patch failed'; end if;
  execute n;

  select pg_get_functiondef('public.gs_sync(text,jsonb)'::regprocedure) into d;
  n := replace(d, $r$'certUploads','redemptions','focalReports','orders','workChecks');$r$,
                  $r$'certUploads','redemptions','focalReports','orders','workChecks','inspections','grievances');$r$);
  if n = d then raise exception 'gs_sync admin list patch failed'; end if;
  d := n;

  n := replace(d, $r$      if v_old is null and not v_staff and (v_d->>'status') not in ('DRAFT', 'SUBMITTED') then v_ok := false; v_reason := 'STATUS'; end if;$r$,
    $r$      if v_old is null and not v_staff and (v_d->>'status') not in ('DRAFT', 'SUBMITTED') then v_ok := false; v_reason := 'STATUS'; end if;
      -- Excavation worksheet: only the site's PM sets the PM approval, only Artelia HSSE the HSSE approval.
      if v_ok and v_old is not null and not v_admin then
        if (v_d->'excavation'->'pmApproval') is distinct from (v_old->'excavation'->'pmApproval')
           and not (v_role = 'ROM' and (coalesce(v_me->'stationIds', '[]'::jsonb) ? (v_old->>'stationId')
                or not exists (select 1 from app.records u where u.collection = 'users' and not u.deleted and u.data->>'role' = 'ROM'
                               and coalesce(u.data->'stationIds', '[]'::jsonb) ? (v_old->>'stationId')))) then
          v_d := v_d || jsonb_build_object('excavation', (coalesce(v_d->'excavation', '{}'::jsonb) - 'pmApproval')
            || case when v_old->'excavation' ? 'pmApproval' then jsonb_build_object('pmApproval', v_old->'excavation'->'pmApproval') else '{}'::jsonb end);
        end if;
        if (v_d->'excavation'->'hsseApproval') is distinct from (v_old->'excavation'->'hsseApproval') and v_role <> 'ARTELIA_MANAGER' then
          v_d := v_d || jsonb_build_object('excavation', (coalesce(v_d->'excavation', '{}'::jsonb) - 'hsseApproval')
            || case when v_old->'excavation' ? 'hsseApproval' then jsonb_build_object('hsseApproval', v_old->'excavation'->'hsseApproval') else '{}'::jsonb end);
        end if;
      end if;
      -- No permit is issued for an excavation deeper than 1.5 m until both approvals are in.
      if v_ok and (v_d->>'status') = 'APPROVED' and (v_old->>'status') is distinct from 'APPROVED'
         and coalesce((v_d->'excavation'->>'required')::boolean, false)
         and not (v_d->'excavation'->'pmApproval'->>'decision' = 'APPROVED' and v_d->'excavation'->'hsseApproval'->>'decision' = 'APPROVED') then
        v_ok := false; v_reason := 'EXCAVATION';
      end if;$r$);
  if n = d then raise exception 'gs_sync applications patch failed'; end if;
  d := n;

  n := replace(d, $r$    elsif v_c in ('payments', 'registrations') then$r$,
    $r$    elsif v_c = 'inspections' then
      if v_old is null then
        v_ok := v_new_owner = v_uid and (v_role in ('ARTELIA_MANAGER', 'ROM') or ((v_d->>'kind') = 'SITE' and v_focal_co is not null));
        if v_ok and v_role not in ('ARTELIA_MANAGER', 'ROM') then v_d := v_d || jsonb_build_object('company', v_focal_co); end if;
      elsif v_role = 'ARTELIA_MANAGER' or (v_old_owner = v_uid and v_new_owner = v_uid) then
        v_ok := v_new_owner is not distinct from v_old_owner;
      elsif v_focal_co is not null and (v_old->>'company') = v_focal_co then
        v_ok := (v_d - 'actions' - 'timeline') = (v_old - 'actions' - 'timeline')
          and jsonb_array_length(coalesce(v_d->'actions', '[]')) = jsonb_array_length(coalesce(v_old->'actions', '[]'))
          and coalesce(v_d->'timeline', '[]') @> coalesce(v_old->'timeline', '[]');
        if v_ok then
          for v_a in select * from jsonb_array_elements(coalesce(v_old->'actions', '[]')) loop
            v_b := null;
            select x into v_b from jsonb_array_elements(coalesce(v_d->'actions', '[]')) x where x->>'id' = v_a->>'id';
            if v_b is null then v_ok := false; exit; end if;
            if coalesce((v_a->>'done')::boolean, false) then
              if v_b <> v_a then v_ok := false; exit; end if;
            elsif (v_b - 'done' - 'doneBy' - 'doneAt' - 'doneNote' - 'evidence') <> (v_a - 'done' - 'doneBy' - 'doneAt' - 'doneNote' - 'evidence') then
              v_ok := false; exit;
            end if;
          end loop;
        end if;
        if v_ok then v_new_owner := v_old_owner; end if;
      end if;
    elsif v_c = 'grievances' then
      if v_old is null then
        v_ok := (v_new_owner is null or v_new_owner = v_uid) and coalesce(v_d->>'status', 'NEW') = 'NEW';
        if v_new_owner is null then
          v_d := (v_d - 'reporterCompany' - 'reporterPhone') || jsonb_build_object('reporterName', 'Anonymous', 'anonymous', true);
        else
          v_d := (v_d - 'reporterCompany') || case when coalesce(v_me->>'company', '') <> '' then jsonb_build_object('reporterCompany', v_me->>'company') else '{}'::jsonb end;
        end if;
      else
        v_ok := v_role = 'ARTELIA_MANAGER' and v_new_owner is not distinct from v_old_owner;
      end if;
    elsif v_c in ('payments', 'registrations') then$r$);
  if n = d then raise exception 'gs_sync collections patch failed'; end if;
  execute n;
end $$;

create or replace function app.notify_welfare(p_collection text, p_id text, d jsonb, o jsonb)
 returns void language plpgsql security definer set search_path to 'app', 'public' as $function$
declare
  url text := app.email_setting('app_url') #>> '{}';
  hsse text[];
  l3 text[];
  pms text[];
  station text;
  n_ok int; n_bad int; n_na int; n_a int;
  label text;
begin
  select coalesce(array_agg(data->>'email'), '{}') into hsse from app.records
    where collection = 'users' and not deleted and data->>'role' = 'ARTELIA_MANAGER' and coalesce(data->>'email', '') like '%@%' and not (data ? 'deactivated');

  if p_collection = 'inspections' and o is null then
    label := case when d->>'kind' = 'ACCOMMODATION' then 'Worker accommodation audit' else 'Site HSSE inspection' end;
    select count(*) filter (where e.value->>'v' = 'OK'), count(*) filter (where e.value->>'v' = 'NOT_OK'), count(*) filter (where e.value->>'v' = 'NA')
      into n_ok, n_bad, n_na from jsonb_each(coalesce(d->'answers', '{}'::jsonb)) e;
    select count(*) into n_a from jsonb_array_elements(coalesce(d->'actions', '[]'::jsonb)) x where x->>'priority' = 'A';
    l3 := '{}';
    if d->>'kind' = 'SITE' and coalesce(d->>'company', '') <> '' then
      select coalesce(array_agg(data->>'email'), '{}') into l3 from app.records
        where collection = 'users' and not deleted and coalesce(data->>'email', '') like '%@%' and not (data ? 'deactivated')
          and ((data->>'role' = 'COMPANY_MANAGER' and lower(trim(data->>'company')) = lower(trim(d->>'company')))
               or (coalesce((data->'hsseFocal'->>'active')::boolean, false) and lower(trim(data->'hsseFocal'->>'company')) = lower(trim(d->>'company'))));
    end if;
    perform app.queue_email('inspection:' || p_id, 'INSPECTION_REPORT', p_collection, p_id,
      label || ' ' || coalesce(d->>'refNo', '') || ': ' || coalesce(d->>'place', '') || case when n_bad > 0 then ' — ' || n_bad || ' finding(s)' else ' — no findings' end,
      app.email_html('Inspections & audits', label || ' report', case when n_a > 0 then '#b42318' when n_bad > 0 then '#b7791f' else '#1f7a4d' end,
        coalesce(d->>'inspectorName', 'An inspector') || ' completed a ' || lower(label) || '. ' ||
        case when n_a > 0 then n_a || ' finding(s) are priority A: that activity cannot proceed until rectified. ' else '' end ||
        case when n_bad > 0 then 'Each Not OK is tracked as an action until it is closed with evidence.' else 'Everything inspected was OK.' end,
        jsonb_build_array(
          jsonb_build_array('Reference', d->>'refNo'),
          jsonb_build_array('Place', d->>'place'),
          jsonb_build_array('Contractor', d->>'company'),
          jsonb_build_array('Date', d->>'date'),
          jsonb_build_array('Inspected by', d->>'inspectorName'),
          jsonb_build_array('Result', n_ok || ' OK · ' || n_bad || ' Not OK · ' || n_na || ' N/A'),
          jsonb_build_array('Actions', jsonb_array_length(coalesce(d->'actions', '[]'::jsonb)) || case when n_a > 0 then ' (' || n_a || ' priority A)' else '' end),
          jsonb_build_array('Comments', d->>'summary')),
        'Open the report', url || '/inspections/view?id=' || p_id, case when d->>'kind' = 'SITE' then 'Artelia HSSE and the contractor''s Contractor Manager' else 'Artelia HSSE' end),
      hsse || l3, case when d->>'kind' = 'SITE' then 'Artelia HSSE and Contractor Manager (L3)' else 'Artelia HSSE' end);
  end if;

  if p_collection = 'grievances' and o is null then
    perform app.queue_email('grievance:' || p_id, 'WELFARE_GRIEVANCE', p_collection, p_id,
      'Worker welfare grievance ' || coalesce(d->>'refNo', '') || ': ' || coalesce(d->>'category', ''),
      app.email_html('Worker welfare', 'New worker welfare grievance', '#b7791f',
        'A worker raised a welfare grievance in Gemsafety. It came straight to Artelia HSSE.',
        jsonb_build_array(
          jsonb_build_array('Reference', d->>'refNo'),
          jsonb_build_array('Category', d->>'category'),
          jsonb_build_array('Raised by', case when coalesce((d->>'anonymous')::boolean, false) then 'Anonymous' else d->>'reporterName' end),
          jsonb_build_array('Company', d->>'reporterCompany'),
          jsonb_build_array('Phone', d->>'reporterPhone'),
          jsonb_build_array('Place', coalesce(d->>'place', app.record_name('stations', d->>'stationId'))),
          jsonb_build_array('What is happening', left(d->>'description', 800)),
          jsonb_build_array('Raised', app.fmt_time(d->>'createdAt'))),
        'Open worker welfare', url || '/welfare', 'Artelia HSSE'),
      hsse, 'Artelia HSSE');
  end if;

  if p_collection = 'applications' and coalesce((d->'excavation'->>'required')::boolean, false)
     and d->>'status' in ('SUBMITTED', 'RESUBMITTED')
     and (o is null or (o->>'status') is distinct from (d->>'status')) then
    station := app.record_name('stations', d->>'stationId');
    select coalesce(array_agg(data->>'email'), '{}') into pms from app.records
      where collection = 'users' and not deleted and data->>'role' = 'ROM' and coalesce(data->>'email', '') like '%@%'
        and coalesce(data->'stationIds', '[]'::jsonb) ? (d->>'stationId');
    perform app.queue_email('excavation-pm:' || p_id || ':' || coalesce(d->>'submittedAt', ''), 'EXCAVATION_APPROVAL', p_collection, p_id,
      'Excavation worksheet to approve: ' || coalesce(d->>'applicationNumber', '') || ' — ' || coalesce(d->'excavation'->>'depthM', '?') || ' m at ' || coalesce(station, ''),
      app.email_html('Permit to Work', 'Excavation worksheet to approve (Project Manager)', '#b7791f',
        coalesce(d->>'applicantName', 'A Permit Holder') || ' requested a permit for an excavation deeper than 1.5 m. The permit cannot be issued until the Project Manager and Artelia HSSE approve the excavation worksheet.',
        jsonb_build_array(
          jsonb_build_array('Request', d->>'applicationNumber'),
          jsonb_build_array('Site', station),
          jsonb_build_array('Depth', (d->'excavation'->>'depthM') || ' m'),
          jsonb_build_array('Purpose', d->'excavation'->'fields'->'purpose'->>'value'),
          jsonb_build_array('Planned', (d->'excavation'->'fields'->'startDate'->>'value') || ' to ' || (d->'excavation'->'fields'->'endDate'->>'value')),
          jsonb_build_array('Permit Holder', d->>'applicantName')),
        'Review the worksheet', url || '/station/permits/' || p_id, 'Project Manager of the site'),
      pms, 'Project Manager');
    perform app.queue_email('excavation-hsse:' || p_id || ':' || coalesce(d->>'submittedAt', ''), 'EXCAVATION_APPROVAL', p_collection, p_id,
      'Excavation worksheet to approve: ' || coalesce(d->>'applicationNumber', '') || ' — ' || coalesce(d->'excavation'->>'depthM', '?') || ' m at ' || coalesce(station, ''),
      app.email_html('Permit to Work', 'Excavation worksheet to approve (Artelia HSSE)', '#b7791f',
        coalesce(d->>'applicantName', 'A Permit Holder') || ' requested a permit for an excavation deeper than 1.5 m. The permit cannot be issued until the Project Manager and Artelia HSSE approve the excavation worksheet.',
        jsonb_build_array(
          jsonb_build_array('Request', d->>'applicationNumber'),
          jsonb_build_array('Site', station),
          jsonb_build_array('Depth', (d->'excavation'->>'depthM') || ' m'),
          jsonb_build_array('Purpose', d->'excavation'->'fields'->'purpose'->>'value'),
          jsonb_build_array('Planned', (d->'excavation'->'fields'->'startDate'->>'value') || ' to ' || (d->'excavation'->'fields'->'endDate'->>'value')),
          jsonb_build_array('Permit Holder', d->>'applicantName')),
        'Review the worksheet', url || '/approver/applications/' || p_id, 'Artelia HSSE'),
      hsse, 'Artelia HSSE');
  end if;
end $function$;

create or replace function app.records_email_trigger4()
 returns trigger language plpgsql security definer set search_path to 'app', 'public' as $function$
begin
  if new.deleted then return new; end if;
  begin
    perform app.notify_welfare(new.collection, new.id, new.data, case when tg_op = 'UPDATE' and not old.deleted then old.data else null end);
  exception when others then
    raise warning 'gemsafety email (welfare): %', sqlerrm;
  end;
  return new;
end $function$;

drop trigger if exists records_email_welfare on app.records;
create trigger records_email_welfare after insert or update on app.records
  for each row when (new.collection = any (array['inspections', 'grievances', 'applications']))
  execute function app.records_email_trigger4();

revoke all on function app.notify_welfare(text, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function app.records_email_trigger4() from public, anon, authenticated;
