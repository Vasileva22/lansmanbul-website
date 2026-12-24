-- Ограничение попыток входа в админку (защита от подбора пароля).
-- Храним только хэш IP (не сам адрес). Таблица под RLS без политик: читает только сервер.
create table if not exists public.admin_login_attempts (
  id bigserial primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_login_attempts_ip_time on public.admin_login_attempts (ip_hash, created_at);
create index if not exists admin_login_attempts_time on public.admin_login_attempts (created_at);
alter table public.admin_login_attempts enable row level security;
