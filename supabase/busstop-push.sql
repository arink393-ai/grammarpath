-- ============================================================
--  暖陽單字 BusStop 7000 — 上下學時間（06:00、16:30）推播提醒
--  Supabase → SQL Editor → New query → 貼上整段 → Run（可重複執行）
--  執行完再另外執行一行設定密鑰（密鑰不放在 GitHub，請看對話裡給你的那一行）
-- ============================================================

-- 每台裝置一列（endpoint 是瀏覽器給的推播網址）
create table if not exists public.push_subscriptions (
  endpoint   text primary key,
  p256dh     text not null,
  auth       text not null,
  user_id    uuid references auth.users(id) on delete set null,
  app        text not null default 'busstop',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.push_subscriptions enable row level security;   -- 沒有任何 policy：一般 API 讀不到、改不到，只能透過下面的函式

-- 只有排程工作（GitHub Actions）知道的密鑰；表格本身沒有 policy，外部讀不到
create table if not exists public.push_secrets (name text primary key, value text not null);
alter table public.push_secrets enable row level security;

-- 學生的裝置訂閱提醒（登入時一併記下帳號，下午就能略過已完成今日路線的人）
create or replace function public.register_push(p_endpoint text, p_p256dh text, p_auth text)
returns void language sql security definer set search_path = public as $$
  insert into push_subscriptions (endpoint, p256dh, auth, user_id, app, updated_at)
  values (p_endpoint, p_p256dh, p_auth, auth.uid(), 'busstop', now())
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth,
    user_id = coalesce(auth.uid(), push_subscriptions.user_id), updated_at = now();
$$;
-- 學生關掉提醒
create or replace function public.unregister_push(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from push_subscriptions where endpoint = p_endpoint;
$$;
-- 排程工作取得要推播的裝置；done_today = 登入的學生今天已完成三站（台灣時間）
create or replace function public.busstop_push_targets(p_secret text)
returns table (endpoint text, p256dh text, auth text, done_today boolean)
language plpgsql security definer set search_path = public as $$
declare d text := floor((extract(epoch from now()) + 8 * 3600) / 86400)::bigint::text;
begin
  if p_secret is null or p_secret <> (select value from push_secrets where name = 'busstop') then
    raise exception 'forbidden';
  end if;
  return query
    select s.endpoint, s.p256dh, s.auth,
           coalesce((v.days -> d ->> 'stamp') is not null and (v.days -> d ->> 'stamp') <> '0', false)
    from push_subscriptions s
    left join vocab_progress v on v.user_id = s.user_id and v.book_id = 'busstop7000'
    where s.app = 'busstop';
end $$;
-- 排程工作刪掉已失效的訂閱（手機刪掉 App、關掉通知）
create or replace function public.busstop_push_prune(p_secret text, p_endpoint text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_secret is null or p_secret <> (select value from push_secrets where name = 'busstop') then
    raise exception 'forbidden';
  end if;
  delete from push_subscriptions where endpoint = p_endpoint;
end $$;

revoke all on function public.busstop_push_targets(text) from public;
revoke all on function public.busstop_push_prune(text, text) from public;
grant execute on function public.register_push(text, text, text) to anon, authenticated;
grant execute on function public.unregister_push(text) to anon, authenticated;
grant execute on function public.busstop_push_targets(text) to anon;
grant execute on function public.busstop_push_prune(text, text) to anon;
