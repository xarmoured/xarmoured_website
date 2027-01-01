-- Xarmoured v8 patch: Protocol wording and the GitHub link (CMS content only).
--
-- The homepage and About introductions still said we "are building" Protocol, while the Protocol
-- page says it is available now. The footer GitHub link went to a personal account.
--
-- BACK UP THE DATABASE FIRST. Each update changes only the old sentence, leaves the rest of the
-- text alone, does nothing if the sentence was already edited, and is safe to re-run.

begin;

-- 1. HOMEPAGE: introduction.
update public.records
   set data = jsonb_set(data, '{summary}', to_jsonb(replace(data->>'summary',
         'We test web applications, APIs and Android apps today, and we are building defensive engineering and our own platform, Protocol, on the same evidence.',
         'We test web applications, APIs and Android apps, and run our own platform, Protocol, on the same evidence. Defensive engineering is in development.'))),
       updated_at = now()
 where module = 'pages' and slug = 'home'
   and data->>'summary' like '%and we are building defensive engineering and our own platform, Protocol, on the same evidence.%';

-- 2. ABOUT: introduction.
update public.records
   set data = jsonb_set(data, '{summary}', to_jsonb(replace(data->>'summary',
         'We test how systems fail today, and we are building defensive engineering capability and our own platform, Protocol, on the same evidence.',
         'We test how systems fail, and run our own platform, Protocol, on the same evidence. Defensive engineering is in development.'))),
       updated_at = now()
 where module = 'pages' and slug = 'about'
   and data->>'summary' like '%and we are building defensive engineering capability and our own platform, Protocol, on the same evidence.%';

-- 3. ABOUT: the Protocol section.
update public.records
   set data = jsonb_set(data, '{content}', to_jsonb(replace(replace(replace(data->>'content',
         'Why we are building Protocol',
         'Why we built Protocol'),
         'Protocol is our proprietary security engineering platform, under active development.',
         'Protocol is our proprietary security engineering platform, available now.'),
         'remediation tracking and retest verification, with a longer-term ambition of connecting offensive testing to defensive validation.',
         'remediation tracking and retest verification, and it connects offensive testing to defensive validation.'))),
       updated_at = now()
 where module = 'pages' and slug = 'about'
   and data->>'content' like '%security engineering platform, under active development.%';

-- 4. SETTINGS: GitHub link, from the personal account to the company organisation.
update public.records
   set data = jsonb_set(data, '{github}', '"https://github.com/xarmoured-Tech"'),
       updated_at = now()
 where module = 'settings'
   and data->>'github' ~* '^https?://(www\.)?github\.com/xarmoured/?$';

commit;

-- Check: every row should say true.
select 'homepage introduction' as item, data->>'summary' not like '%we are building%' as done
  from public.records where module = 'pages' and slug = 'home'
union all
select 'about introduction', data->>'summary' not like '%we are building%'
  from public.records where module = 'pages' and slug = 'about'
union all
select 'about Protocol section', data->>'content' not like '%under active development%'
  from public.records where module = 'pages' and slug = 'about'
union all
select 'GitHub link', data->>'github' = 'https://github.com/xarmoured-Tech'
  from public.records where module = 'settings' and data ? 'github';
