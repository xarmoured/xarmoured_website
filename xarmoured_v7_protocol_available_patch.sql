-- Xarmoured v7 patch: Protocol is available (CMS content only).
--
-- The v5 patch stored "In Development" titles and descriptions for Protocol. The site's code now
-- says it is available, but search results, browser tabs and one FAQ still read the old records.
--
-- BACK UP THE DATABASE FIRST. Each update runs only while the old wording is still there, so it
-- never overwrites text edited since, and it is safe to re-run.

begin;

-- 1. PROTOCOL: browser tab title, search description, introduction.
update public.records
   set data = data || $xj${"seo_title": "Protocol | Evidence-led Security Engineering | Xarmoured"}$xj$::jsonb,
       updated_at = now()
 where module = 'pages' and slug = 'protocol' and data->>'seo_title' ilike '%in development%';

update public.records
   set data = data || $xj${"seo_description": "Protocol is Xarmoured’s security engineering platform. It connects offensive assessments, defensive validation and security intelligence on one provable record. Available now."}$xj$::jsonb,
       updated_at = now()
 where module = 'pages' and slug = 'protocol' and data->>'seo_description' ilike '%in development%';

update public.records
   set data = data || $xj${"summary": "Protocol is Xarmoured’s security engineering platform. Available now."}$xj$::jsonb,
       updated_at = now()
 where module = 'pages' and slug = 'protocol' and data->>'summary' ilike '%in development%';

-- 2. HOMEPAGE AND ABOUT: search descriptions.
update public.records
   set data = data || $xj${"seo_description": "Xarmoured is an independent, founder-led cybersecurity engineering company. Manual web, API and Android penetration testing, and Protocol, our security engineering platform."}$xj$::jsonb,
       updated_at = now()
 where module = 'pages' and slug = 'home'
   and data->>'seo_description' ilike '%Protocol platform in development%';

update public.records
   set data = data || $xj${"seo_description": "Xarmoured is an independent, founder-led cybersecurity engineering company: manual offensive security testing, and Protocol, our security engineering platform."}$xj$::jsonb,
       updated_at = now()
 where module = 'pages' and slug = 'about'
   and data->>'seo_description' ilike '%Protocol platform in development%';

-- 3. FAQ: "Is Protocol available?" still answered no.
update public.records
   set data = data || $xj${"answer": "Yes. Protocol, our security engineering platform, is available now. Access is set up with each team: [tell us about yours](/assessment?topic=protocol) and we will get you started."}$xj$::jsonb,
       updated_at = now()
 where module = 'faqs' and slug = 'is-protocol-available'
   and data->>'answer' ilike '%under active development%';

-- 4. PROTOCOL VIDEO: shown once the matching code is deployed. Kept if a link is already set.
update public.records
   set data = data || $xj${"video_url": "https://youtu.be/RcMH6kKVt3I"}$xj$::jsonb,
       updated_at = now()
 where module = 'pages' and slug = 'protocol' and coalesce(data->>'video_url', '') = '';

commit;
