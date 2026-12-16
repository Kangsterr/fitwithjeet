-- FitWithJeet app, step 1 foundation: roles (client, coach, admin), the
-- admin -> coach -> client hierarchy, and the tables the demo screens use.
-- Not applied anywhere yet: review it, then run with `supabase db push`.

-- ---------- Roles and hierarchy ----------

create type public.app_role as enum ('client', 'coach', 'admin');

alter table public.profiles
  add column role public.app_role not null default 'client',
  -- A client's coach. Null for coaches and admins.
  add column coach_id uuid references public.profiles (id) on delete set null,
  add column city text check (char_length(city) <= 60),
  add column weight_kg numeric(5, 1) check (weight_kg between 25 and 300),
  add column height_cm numeric(5, 1) check (height_cm between 100 and 250),
  add column birth_year int check (birth_year between 1920 and 2010),
  add column kcal_target int check (kcal_target between 800 and 5000),
  add column protein_target_g int check (protein_target_g between 20 and 300),
  add column step_goal int not null default 8000 check (step_goal between 1000 and 50000);

create index profiles_coach_id_idx on public.profiles (coach_id);

-- People may edit their own details, but never their role or coach.
-- Admins assign those through the admin portal (service role or the policy below).
revoke update on public.profiles from authenticated;
grant update (full_name, goal, show_on_leaderboard, city, weight_kg, height_cm, birth_year,
  kcal_target, protein_target_g, step_goal)
  on public.profiles to authenticated;

-- Helpers used by row-level security. security definer so they can read
-- profiles without recursing into the profiles policies.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- True when the signed-in user may see this client's data: the client
-- themself, their coach, or an admin.
create function public.can_view_client(client uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) = client
    or exists (
      select 1 from public.profiles p
      where p.id = client and p.coach_id = (select auth.uid())
    )
    or public.is_admin();
$$;

-- The signed-in client's coach, read without recursing into profiles policies.
create function public.my_coach_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coach_id from public.profiles where id = (select auth.uid());
$$;

create policy "Coaches and admins read their people" on public.profiles
  for select to authenticated using (public.can_view_client(id));

create policy "Clients read their coach" on public.profiles
  for select to authenticated using (id = public.my_coach_id());

-- Coaches set targets for their own clients; admins manage everyone.
create policy "Coaches and admins update their people" on public.profiles
  for update to authenticated
  using (public.is_admin() or coach_id = (select auth.uid()))
  with check (public.is_admin() or coach_id = (select auth.uid()));

-- Leaderboard: first name + last initial only, for clients who opted in.
create view public.leaderboard_people
with (security_invoker = false) as
  select
    id,
    split_part(coalesce(full_name, 'Member'), ' ', 1)
      || coalesce(' ' || left(nullif(split_part(full_name, ' ', 2), ''), 1) || '.', '') as display_name
  from public.profiles
  where role = 'client' and show_on_leaderboard;

grant select on public.leaderboard_people to authenticated;

-- ---------- Preset libraries (read-only for apps; edited by admins) ----------

create table public.exercises (
  id text primary key,
  name text not null,
  muscle_group text not null check (muscle_group in ('Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio')),
  equipment text not null,
  unit text not null default 'reps' check (unit in ('reps', 'minutes')),
  active boolean not null default true
);

create table public.foods (
  id text primary key,
  name text not null,
  serving text not null, -- e.g. "1 katori (150 g)"
  kcal numeric(6, 1) not null check (kcal >= 0),
  protein_g numeric(5, 1) not null,
  carbs_g numeric(5, 1) not null,
  fat_g numeric(5, 1) not null,
  veg boolean not null,
  source text, -- e.g. 'IFCT 2017', 'INDB', 'FitWithJeet'
  active boolean not null default true
);

alter table public.exercises enable row level security;
alter table public.foods enable row level security;
create policy "Anyone signed in reads exercises" on public.exercises for select to authenticated using (true);
create policy "Anyone signed in reads foods" on public.foods for select to authenticated using (true);
create policy "Admins manage exercises" on public.exercises for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage foods" on public.foods for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Client logs ----------
-- `day` is the calendar day in India Standard Time.

create table public.workout_entries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  exercise_id text not null references public.exercises (id),
  -- [{ "reps": 12, "weight_kg": 30 }, ...]
  sets jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index workout_entries_client_day_idx on public.workout_entries (client_id, day);

create table public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  meal text not null check (meal in ('breakfast', 'lunch', 'dinner', 'snacks')),
  food_id text not null references public.foods (id),
  servings numeric(4, 2) not null check (servings > 0 and servings <= 20),
  created_at timestamptz not null default now()
);
create index meal_entries_client_day_idx on public.meal_entries (client_id, day);

-- One row per client per day, written by the app after reading Health
-- Connect / HealthKit (or by a webhook for cloud sources later).
create table public.daily_activity (
  client_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  steps int not null default 0 check (steps >= 0),
  active_kcal int not null default 0 check (active_kcal >= 0),
  source text not null, -- 'health_connect', 'healthkit', 'fitbit', ...
  synced_at timestamptz not null default now(),
  primary key (client_id, day)
);

-- Coach <-> client notes.
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index notes_client_idx on public.notes (client_id, created_at);

-- A coach opening a client's data. Feeds the admin engagement metrics.
create table public.review_events (
  id bigint generated always as identity primary key,
  coach_id uuid not null references public.profiles (id) on delete cascade,
  client_id uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now()
);
create index review_events_coach_idx on public.review_events (coach_id, at);

-- DPDP consent log: one row per change, so we can show what was agreed and when.
create table public.consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  purpose text not null check (purpose in ('health_sync', 'coach_access', 'leaderboard', 'marketing')),
  granted boolean not null,
  notice_version text not null,
  at timestamptz not null default now()
);

alter table public.workout_entries enable row level security;
alter table public.meal_entries enable row level security;
alter table public.daily_activity enable row level security;
alter table public.notes enable row level security;
alter table public.review_events enable row level security;
alter table public.consents enable row level security;

-- Clients write their own logs; their coach and admins read them.
create policy "Read logs" on public.workout_entries for select to authenticated using (public.can_view_client(client_id));
create policy "Write own logs" on public.workout_entries for all to authenticated
  using ((select auth.uid()) = client_id) with check ((select auth.uid()) = client_id);

create policy "Read logs" on public.meal_entries for select to authenticated using (public.can_view_client(client_id));
create policy "Write own logs" on public.meal_entries for all to authenticated
  using ((select auth.uid()) = client_id) with check ((select auth.uid()) = client_id);

create policy "Read activity" on public.daily_activity for select to authenticated using (public.can_view_client(client_id));
create policy "Write own activity" on public.daily_activity for all to authenticated
  using ((select auth.uid()) = client_id) with check ((select auth.uid()) = client_id);

-- Notes: the client and their coach write; admins read.
create policy "Read notes" on public.notes for select to authenticated using (public.can_view_client(client_id));
create policy "Client or coach writes notes" on public.notes for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (
      client_id = (select auth.uid())
      or exists (select 1 from public.profiles p where p.id = client_id and p.coach_id = (select auth.uid()))
    )
  );

create policy "Coach logs own reviews" on public.review_events for insert to authenticated
  with check (
    coach_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = client_id and p.coach_id = (select auth.uid()))
  );
create policy "Coach reads own reviews, admins read all" on public.review_events for select to authenticated
  using (coach_id = (select auth.uid()) or public.is_admin());

create policy "Own consents" on public.consents for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Admins read consents" on public.consents for select to authenticated using (public.is_admin());

-- Steps leaderboard totals for a date range (IST days), opted-in clients only.
create function public.step_leaderboard(from_day date, to_day date)
returns table (client_id uuid, display_name text, steps bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.display_name, coalesce(sum(a.steps), 0)
  from public.leaderboard_people l
  left join public.daily_activity a
    on a.client_id = l.id and a.day between from_day and to_day
  group by l.id, l.display_name
  order by 3 desc;
$$;

revoke execute on function public.step_leaderboard(date, date) from public, anon;
grant execute on function public.step_leaderboard(date, date) to authenticated;
