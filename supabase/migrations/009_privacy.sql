begin;
-- Privacy duties (docs/compliance.md): business and privacy contact details for the public site,
-- erasure of one person's submission on request, and automatic erasure of old submissions.
-- Only public_site_settings and check_rate_limit are replaced; no records are changed here.
create or replace function public.public_site_settings() returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) from records,lateral jsonb_each(data)
 where module='settings' and status='published' and deleted_at is null and key in
 ('company','description','legal_name','registration','country','address','phone','privacy_contact','privacy_email','sales_email','support_email','careers_email','security_email','security_canonical','security_policy','security_languages','security_expires','disclosure_policy_enabled','linkedin','github','twitter','youtube','facebook','instagram','founder_website','assessment_enabled','booking_url','sales_cta','lead_source','careers_enabled','general_applications','research_enabled','labs_enabled','sample_report_enabled','announcements_enabled','remote','application_confirmation');
$$;
-- The scrambled addresses are needed for ten minutes; none is kept longer than a day.
create or replace function public.check_rate_limit(bucket_key text,max_attempts int) returns boolean language plpgsql security definer set search_path=public as $$
 declare n int;
 begin
 delete from rate_limits where window_start<now()-interval '1 day';
 insert into rate_limits(key) values(bucket_key) on conflict(key) do update set attempts=case when rate_limits.window_start<now()-interval '10 minutes' then 1 else rate_limits.attempts+1 end,window_start=case when rate_limits.window_start<now()-interval '10 minutes' then now() else rate_limits.window_start end returning attempts into n;
 return n<=max_attempts;
 end; $$;
-- What a person agreed to, and when, cannot be changed or lost when staff edit the record.
create function public.keep_consent() returns trigger language plpgsql set search_path=public as $$
 begin
 if new.module in ('leads','applications') and old.data ? 'consent_at' then
  new.data=new.data||jsonb_build_object('consent_at',old.data->'consent_at','consent_text',old.data->'consent_text','consent_version',old.data->'consent_version');
 end if;
 return new;
 end;$$;
create trigger records_keep_consent before update on public.records for each row execute function public.keep_consent();
-- Removes one lead or application with everything that repeats its personal data. Internal.
create function public.remove_submission(p_id uuid) returns void language plpgsql security definer set search_path=public as $$
 begin
 delete from communication_logs where entity_id=p_id;
 delete from internal_notes where record_id=p_id;
 delete from record_activity where record_id=p_id;
 delete from records where module='notifications' and (data->>'destination' like '%/'||p_id or data->>'entity_id'=p_id::text);
 update audit_logs set metadata='{}' where entity_id=p_id;
 delete from records where id=p_id and module in ('leads','applications');
 end;$$;
revoke all on function public.remove_submission(uuid) from public,anon,authenticated;
-- Erase on request: signed-in staff who may edit that module.
create function public.erase_submission(p_id uuid) returns void language plpgsql security definer set search_path=public as $$
 declare m text;
 begin
 select module into m from records where id=p_id and module in ('leads','applications');
 if m is null then raise exception 'Not found';end if;
 if not public.can(m,'update') then raise exception 'Forbidden';end if;
 perform remove_submission(p_id);
 insert into audit_logs(actor,action,entity_type,entity_id) values(auth.uid(),'Personal data erased',m,p_id);
 end;$$;
revoke all on function public.erase_submission(uuid) from public,anon;
grant execute on function public.erase_submission(uuid) to authenticated;
-- Old submissions, except clients won and people hired. Returns the resume files to delete.
create function public.purge_expired_submissions(p_months int) returns setof text language plpgsql security definer set search_path=public as $$
 declare r record;
 begin
 if p_months<6 then raise exception 'Retention is too short';end if;
 for r in select id,module,data->>'resume_path' resume from records where module in ('leads','applications') and status not in ('won','hired') and created_at<now()-make_interval(months=>p_months) loop
  perform remove_submission(r.id);
  insert into audit_logs(action,entity_type,entity_id) values('Personal data erased after retention period',r.module,r.id);
  if r.resume is not null then return next r.resume;end if;
 end loop;
 end;$$;
revoke all on function public.purge_expired_submissions(int) from public,anon,authenticated;
grant execute on function public.purge_expired_submissions(int) to service_role;
commit;
