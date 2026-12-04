create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  text text,
  file_path text,
  file_name text,
  file_size bigint,
  file_type text,
  created_at timestamptz not null default now(),
  constraint submissions_name_length check (
    char_length(btrim(name)) between 1 and 100
  ),
  constraint submissions_text_length check (
    text is null or char_length(btrim(text)) between 50 and 5000
  ),
  constraint submissions_has_file_or_text check (
    file_path is not null or text is not null
  ),
  constraint submissions_file_metadata check (
    (file_path is null and file_name is null and file_size is null and file_type is null)
    or
    (file_path is not null and file_name is not null
      and file_size is not null and file_size between 1 and 10485760
      and file_type is not null and file_type in (
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ))
  )
);

alter table public.submissions enable row level security;
revoke all on table public.submissions from anon, authenticated;
grant select, insert on table public.submissions to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'submissions',
  'submissions',
  false,
  10485760,
  array[
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
