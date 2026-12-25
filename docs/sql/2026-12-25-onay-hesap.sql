-- Кабинет из /onay: вход открывается только после одобрения администратором.
-- Уже существующие входы остаются открытыми (default 'active').
alter table public.developer_members
  add column if not exists access_status text not null default 'active'
    check (access_status in ('pending', 'active', 'rejected')),
  add column if not exists approval_id bigint references public.project_approvals(id) on delete set null;
create unique index if not exists developer_members_approval_once on public.developer_members (approval_id) where approval_id is not null;
