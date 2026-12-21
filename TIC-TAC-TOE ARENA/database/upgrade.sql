-- TIC-TAC-TOE ARENA / Sketchbook Edition
-- Выполнить ОДИН РАЗ после предыдущих SQL-шагов из чата.
-- Этот файл добавляет быстрый матч, историю онлайн-матчей и серверную статистику.

-- Расширяем профили.
alter table public.profiles
  add column if not exists draws integer not null default 0,
  add column if not exists games integer not null default 0;

-- История подтверждённых онлайн-матчей.
create table if not exists public.match_history (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  opponent_id uuid not null references auth.users(id) on delete cascade,
  result text not null check (result in ('win','loss','draw')),
  xp_earned integer not null default 0,
  created_at timestamptz not null default now(),
  unique (room_id, user_id)
);

alter table public.match_history enable row level security;
drop policy if exists "Players read own match history" on public.match_history;
create policy "Players read own match history"
on public.match_history for select to authenticated
using (auth.uid() = user_id);

revoke insert, update, delete on public.match_history from anon, authenticated;
grant select on public.match_history to authenticated;

-- Профиль можно читать, но нельзя самостоятельно менять XP и статистику.
drop policy if exists "Players update own profile" on public.profiles;
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (username, avatar) on public.profiles to authenticated;

-- Очередь быстрого поиска. Доступ к таблице только через RPC-функции.
create table if not exists public.quick_queue (
  user_id uuid primary key references auth.users(id) on delete cascade,
  room_id uuid,
  created_at timestamptz not null default now()
);
alter table public.quick_queue enable row level security;
revoke all on public.quick_queue from anon, authenticated;

-- Подбор соперника. Если второй игрок найден, создаётся online-комната.
create or replace function public.join_quick_match()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_self public.quick_queue%rowtype;
  v_opponent public.quick_queue%rowtype;
  v_room public.rooms%rowtype;
  v_code text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  -- Возвращаем ранее найденный матч, если игрок уже стоял в очереди.
  select * into v_self
  from public.quick_queue
  where user_id = v_uid
  for update;

  if found and v_self.room_id is not null then
    select * into v_room from public.rooms where id = v_self.room_id;
    delete from public.quick_queue where user_id = v_uid;
    if found then
      return jsonb_build_object('status','matched','room',to_jsonb(v_room));
    end if;
  end if;

  -- Удаляем зависшие заявки старше пяти минут.
  delete from public.quick_queue
  where created_at < now() - interval '5 minutes'
    and room_id is null;

  -- Берём самого раннего ожидающего игрока.
  select * into v_opponent
  from public.quick_queue
  where user_id <> v_uid
    and room_id is null
  order by created_at
  for update skip locked
  limit 1;

  if found then
    loop
      v_code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
      exit when not exists (select 1 from public.rooms where code = v_code);
    end loop;

    insert into public.rooms (code, host_id, guest_id, status)
    values (v_code, v_opponent.user_id, v_uid, 'playing')
    returning * into v_room;

    update public.quick_queue
    set room_id = v_room.id
    where user_id = v_opponent.user_id;

    delete from public.quick_queue where user_id = v_uid;

    return jsonb_build_object('status','matched','room',to_jsonb(v_room));
  end if;

  insert into public.quick_queue (user_id, room_id, created_at)
  values (v_uid, null, now())
  on conflict (user_id) do update
    set created_at = case
      when public.quick_queue.room_id is null then now()
      else public.quick_queue.created_at
    end;

  return jsonb_build_object('status','waiting');
end;
$$;

create or replace function public.leave_quick_queue()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  delete from public.quick_queue
  where user_id = auth.uid() and room_id is null;
  return true;
end;
$$;

grant execute on function public.join_quick_match() to authenticated;
grant execute on function public.leave_quick_queue() to authenticated;

-- Начисляем онлайн-статистику только по завершённым комнатам.
create or replace function public.handle_finished_room()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_winner_id uuid;
  v_loser_id uuid;
begin
  if new.status <> 'finished' or old.status = 'finished' then
    return new;
  end if;

  if new.host_id is null or new.guest_id is null then
    return new;
  end if;

  if new.winner = 'X' then
    v_winner_id := new.host_id;
    v_loser_id := new.guest_id;
  elsif new.winner = 'O' then
    v_winner_id := new.guest_id;
    v_loser_id := new.host_id;
  end if;

  if new.winner = 'draw' then
    insert into public.match_history (room_id,user_id,opponent_id,result,xp_earned)
    values
      (new.id,new.host_id,new.guest_id,'draw',10),
      (new.id,new.guest_id,new.host_id,'draw',10)
    on conflict (room_id,user_id) do nothing;

    update public.profiles
    set draws = draws + 1,
        games = games + 1,
        xp = xp + 10,
        level = 1 + ((xp + 10) / 100)
    where id in (new.host_id,new.guest_id);
  elsif v_winner_id is not null then
    insert into public.match_history (room_id,user_id,opponent_id,result,xp_earned)
    values
      (new.id,v_winner_id,v_loser_id,'win',25),
      (new.id,v_loser_id,v_winner_id,'loss',5)
    on conflict (room_id,user_id) do nothing;

    update public.profiles
    set wins = wins + 1,
        games = games + 1,
        xp = xp + 25,
        level = 1 + ((xp + 25) / 100)
    where id = v_winner_id;

    update public.profiles
    set losses = losses + 1,
        games = games + 1,
        xp = xp + 5,
        level = 1 + ((xp + 5) / 100)
    where id = v_loser_id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_room_finished_stats on public.rooms;
create trigger on_room_finished_stats
after update of status on public.rooms
for each row
when (new.status = 'finished' and old.status is distinct from 'finished')
execute function public.handle_finished_room();

-- Realtime для комнат. Не падаем, если таблица уже опубликована.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rooms'
  ) then
    alter publication supabase_realtime add table public.rooms;
  end if;
end $$;
