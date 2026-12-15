-- Run once in the Supabase SQL Editor before adding the two public environment variables.
-- The app signs each browser in anonymously. RLS isolates each browser's notes.

create table if not exists public.trade_observations (
  id uuid primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  town_id text not null,
  good_id text not null,
  buy_price integer,
  sell_price integer,
  observed_at date,
  note text not null default '',
  updated_at timestamptz not null default now(),
  constraint trade_town check (town_id in (
    'jaculan','pravend','sargot','dunglanys','marunath','seonon',
    'varcheg','omor','balgard','epicrotea','jalmarys','lycaron',
    'zeonica','onira','tyal','makeb','chaikand','quyaz','askar',
    'sanala','qasira'
  )),
  constraint trade_good check (good_id in ('hardwood','grain','iron_ore','salt','flax','pottery')),
  constraint trade_buy check (buy_price is null or buy_price between 1 and 1000000),
  constraint trade_sell check (sell_price is null or sell_price between 1 and 1000000),
  constraint trade_has_price check (buy_price is not null or sell_price is not null),
  constraint trade_note_length check (char_length(note) <= 300)
);

create index if not exists trade_observations_owner_idx
  on public.trade_observations (owner_id, good_id, observed_at desc);

alter table public.trade_observations enable row level security;
revoke all on public.trade_observations from anon;
grant select, insert, update, delete on public.trade_observations to authenticated;

drop policy if exists "Read own observations" on public.trade_observations;
create policy "Read own observations" on public.trade_observations
  for select to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Add own observations" on public.trade_observations;
create policy "Add own observations" on public.trade_observations
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Edit own observations" on public.trade_observations;
create policy "Edit own observations" on public.trade_observations
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "Delete own observations" on public.trade_observations;
create policy "Delete own observations" on public.trade_observations
  for delete to authenticated
  using (owner_id = (select auth.uid()));
