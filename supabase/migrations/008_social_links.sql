begin;
-- Facebook and Instagram profile URLs: exposed in the public settings and validated like the other
-- social links. Both functions are otherwise unchanged from 007; no records are touched.
create or replace function public.public_site_settings() returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) from records,lateral jsonb_each(data)
 where module='settings' and status='published' and deleted_at is null and key in
 ('company','description','legal_name','country','address','phone','sales_email','support_email','careers_email','security_email','security_canonical','security_policy','security_languages','security_expires','disclosure_policy_enabled','linkedin','github','twitter','youtube','facebook','instagram','founder_website','assessment_enabled','booking_url','sales_cta','lead_source','careers_enabled','general_applications','research_enabled','labs_enabled','sample_report_enabled','announcements_enabled','remote','application_confirmation');
$$;
create or replace function public.validate_record() returns trigger language plpgsql set search_path=public as $$
 declare key text;value text;next_path text;visited text[];
 begin
 if length(new.title) not between 2 and 180 or new.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'Invalid title or slug';end if;
 if new.module='research' and new.status='published' and new.data->>'disclosure' is distinct from 'public' then raise exception 'Disclosure is not public';end if;
 for key,value in select * from jsonb_each_text(new.data) loop
  if key in ('website','portfolio','linkedin','github','twitter','youtube','facebook','instagram','founder_website','photo','primary_url','secondary_url','og_image','destination','to','url','file','booking_url','site_url','advisory_url','github_advisory','download','security_canonical','security_policy') and coalesce(value,'')<>'' then
   if not (value ~ '^https?://[^[:space:]]+$' or (value ~ '^/[^/]' and value !~ '[\\[:space:]]') or value='/') then raise exception 'Unsafe URL';end if;
  end if;
 end loop;
 if new.module='redirects' and new.status='published' then
  next_path=new.data->>'to';visited=array[new.data->>'from'];
  if new.data->>'from' !~ '^/' or new.data->>'code' not in ('301','302') then raise exception 'Invalid redirect';end if;
  for i in 1..100 loop
   if next_path=any(visited) then raise exception 'Redirect loop';end if;
   visited=array_append(visited,next_path);
   select data->>'to' into next_path from records where module='redirects' and status='published' and data->>'from'=next_path and id<>new.id limit 1;
   if next_path is null then exit;end if;
  end loop;
 end if;
 return new;
 end;$$;
commit;
