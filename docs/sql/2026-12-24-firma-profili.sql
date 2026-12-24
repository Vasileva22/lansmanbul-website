-- Профиль доверия к застройщику. Применять ДО выкладки кода (только добавляет, ничего не удаляет).
-- data — что прислала фирма (не публикуется); published — что проверил администратор (видят покупатели).
create table public.developer_profiles (
  developer_id bigint primary key references public.developers(id) on delete cascade,
  status text not null default 'submitted' check (status in ('submitted', 'returned', 'verified', 'revoked')),
  data jsonb not null default '{}'::jsonb,
  published jsonb,
  admin_note text,
  submitted_at timestamptz,
  verified_at timestamptz,
  top_used_at timestamptz, -- «30 дней наверху» даётся фирме один раз
  updated_at timestamptz not null default now()
);
alter table public.developer_profiles enable row level security;
revoke all on public.developer_profiles from anon, authenticated;

alter table public.properties add column if not exists top_until timestamptz;
alter table public.project_approvals add column if not exists firm_profile jsonb;
