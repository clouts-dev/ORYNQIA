-- Normalize known examination-subject aliases in secure CBT question retrieval.
-- This prevents valid published papers such as "English Language" from being
-- hidden when the student selects the equivalent "Use of English" label.
create or replace function public.normalize_cbt_subject(p_subject text)
returns text
language sql
immutable
parallel safe
set search_path=''
as $$
  select case
    when regexp_replace(lower(btrim(coalesce(p_subject,''))), '[^a-z0-9]+', ' ', 'g') in ('english language','use of english','english') then 'use of english'
    when regexp_replace(lower(btrim(coalesce(p_subject,''))), '[^a-z0-9]+', ' ', 'g') in ('literature in english','literature english') then 'literature in english'
    when regexp_replace(lower(btrim(coalesce(p_subject,''))), '[^a-z0-9]+', ' ', 'g') in ('financial accounting','accounting','principles of accounts','principles account') then 'accounting'
    when regexp_replace(lower(btrim(coalesce(p_subject,''))), '[^a-z0-9]+', ' ', 'g') in ('christian religious studies','christian religious knowledge','crs','crk') then 'christian religious studies'
    when regexp_replace(lower(btrim(coalesce(p_subject,''))), '[^a-z0-9]+', ' ', 'g') in ('islamic religious studies','islamic religious knowledge','irs','irk') then 'islamic religious studies'
    else regexp_replace(lower(btrim(coalesce(p_subject,''))), '[^a-z0-9]+', ' ', 'g')
  end
$$;

do $patch$
declare
  v_def text;
  v_old text;
  v_new text;
begin
  v_def := pg_get_functiondef('public.start_cbt_exam(text,text[],integer,integer,integer)'::regprocedure);
  v_old := 'q.subject=any(p_subjects)';
  v_new := 'exists (select 1 from unnest(p_subjects) as selected_subject(subject_name) where public.normalize_cbt_subject(q.subject)=public.normalize_cbt_subject(selected_subject.subject_name))';
  if position(v_old in v_def)=0 then raise exception 'Could not locate subject filter in start_cbt_exam.'; end if;
  execute replace(v_def,v_old,v_new);

  v_def := pg_get_functiondef('public.get_published_question_catalogue(text,text[],integer,text,integer,integer)'::regprocedure);
  if position(v_old in v_def)=0 then raise exception 'Could not locate subject filter in get_published_question_catalogue.'; end if;
  execute replace(v_def,v_old,v_new);

  v_def := pg_get_functiondef('public.sync_offline_cbt_attempt(uuid,text,text,text,timestamp with time zone,integer,jsonb)'::regprocedure);
  v_old := 'q.subject=any(string_to_array(p_subject,'', ''))';
  v_new := 'public.normalize_cbt_subject(q.subject)=any(array(select public.normalize_cbt_subject(subject_name) from unnest(string_to_array(p_subject,'', '')) as selected_subject(subject_name)))';
  if position(v_old in v_def)=0 then raise exception 'Could not locate subject filter in sync_offline_cbt_attempt.'; end if;
  execute replace(v_def,v_old,v_new);
end
$patch$;

revoke all on function public.normalize_cbt_subject(text) from public, anon;
grant execute on function public.normalize_cbt_subject(text) to authenticated;
