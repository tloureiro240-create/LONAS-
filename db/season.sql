-- Additive. Existing matches, logins, cosmetics and XP are unchanged.
begin;
create table public.lonas_wallet (
  player uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 0 check(balance>=0),
  owned text[] not null default '{}',
  worn text[] not null default '{}',
  reward_day date,
  claimed text[] not null default '{}'
);
alter table public.lonas_wallet enable row level security;
revoke all on public.lonas_wallet from public, anon, authenticated;

create function public.lonas_club(cmd text default 'read', item text default '')
returns jsonb language plpgsql security definer set search_path='' set timezone='UTC' as $$
declare
 u uuid:=auth.uid();
 w public.lonas_wallet;
 played int; victories int; total bigint; xp bigint;
 amount int; cost int; badges jsonb;
begin
 if u is null then raise exception 'Login'; end if;
 insert into public.lonas_wallet(player) values(u) on conflict do nothing;
 select * into w from public.lonas_wallet where player=u for update;
 if w.reward_day is distinct from current_date then
   w.claimed:='{}'; w.reward_day:=current_date;
 end if;
 select count(*),count(*) filter(where p.won) into played,victories
 from public.match_players p join public.matches m on m.id=p.match_id
 where p.user_id=u and m.finished_at>=current_date;
 select s.wins,s.xp into total,xp from public.player_stats s where user_id=u;
 select coalesce(jsonb_agg(a.title order by a.code),'[]') into badges
 from public.player_achievements pa join public.achievements a on a.code=pa.code where pa.user_id=u;
 if cmd='claim' then
   amount:=case when item='login' then 5 when item='play' and played>=1 then 10
     when item='win' and victories>=1 then 15 when item='chest' and played>=3 then 20 end;
   if amount is null then raise exception 'Missão incompleta'; end if;
   if not item=any(w.claimed) then
     w.balance:=w.balance+amount;w.claimed:=array_append(w.claimed,item);
   end if;
 elsif cmd in ('buy','equip') then
   cost:=case item when 'ice' then 20 when 'night' then 30 when 'tan' then 15 when 'fox' then 10 end;
   if cost is null then raise exception 'Artigo inválido'; end if;
   if not item=any(w.owned) then
     if cmd<>'buy' or w.balance<cost then raise exception 'Saldo insuficiente'; end if;
     w.balance:=w.balance-cost;w.owned:=array_append(w.owned,item);
   end if;
   if cmd='equip' and item=any(w.worn) then w.worn:=array_remove(w.worn,item);
   elsif not item=any(w.worn) then w.worn:=array_append(w.worn,item);end if;
 elsif cmd<>'read' then raise exception 'Pedido inválido';end if;
 update public.lonas_wallet set balance=w.balance,owned=w.owned,worn=w.worn,
   reward_day=w.reward_day,claimed=w.claimed where player=u;
 return (to_jsonb(w)-'player')||jsonb_build_object('played',played,'wins',victories,
    'badges',badges,'xp',coalesce(xp,0),'total',coalesce(total,0));
end $$;

create function public.lonas_board(period text)
returns table(nickname text,points bigint,wins bigint,mine boolean)
language sql stable security definer set search_path='' set timezone='UTC' as $$
 select f.nickname,sum(p.xp_earned)::bigint,count(*) filter(where p.won),p.user_id=auth.uid()
 from public.match_players p join public.matches m on m.id=p.match_id
 join public.profiles f on f.id=p.user_id
 where auth.uid() is not null and period in ('day','week','month')
 and m.finished_at>=date_trunc(period,now())
 group by p.user_id,f.nickname order by 2 desc,3 desc,p.user_id limit 50
$$;

create function public.lonas_history(friend uuid)
returns table(played_at timestamptz,won boolean,other_won boolean)
language sql stable security definer set search_path='' as $$
 select m.finished_at,a.won,b.won from public.matches m
 join public.match_players a on a.match_id=m.id and a.user_id=auth.uid()
 join public.match_players b on b.match_id=m.id and b.user_id=friend
 where exists(select 1 from public.friendships f where f.status='accepted' and
 ((sender=friend and recipient=auth.uid()) or (recipient=friend and sender=auth.uid())))
 order by 1 desc limit 30
$$;
revoke all on function public.lonas_club(text,text),public.lonas_history(uuid),public.lonas_board(text) from public,anon;
grant execute on function public.lonas_club(text,text),public.lonas_history(uuid),public.lonas_board(text) to authenticated;
-- Only accepted friends can exchange room codes, never player keys.
create table public.lonas_invitations(
 sender uuid references auth.users(id) on delete cascade,
 recipient uuid references auth.users(id) on delete cascade,
 room text not null check(room ~ '^[0-9]{6}$'),
 sent timestamptz not null default now(), primary key(sender,recipient)
);
alter table public.lonas_invitations enable row level security;
revoke all on public.lonas_invitations from anon,authenticated,public;
create function public.lonas_challenge(friend uuid, code text default null)
returns text language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or u=friend or not exists(select 1 from public.friendships f where f.status='accepted' and
 ((sender=friend and recipient=u) or (recipient=friend and sender=u))) then
 raise exception 'Amizade necessária';end if;
 if code is not null then
   insert into public.lonas_invitations values(u,friend,code,now())
   on conflict(sender,recipient) do update set room=excluded.room,sent=now()
    where public.lonas_invitations.sent<now()-interval '30 seconds';
   if not found then raise exception 'Aguarda 30 s';end if;
   return code;
 end if;
 return (select room from public.lonas_invitations where sender=friend and recipient=u and sent>now()-interval '10 minutes');
end $$;
revoke all on function public.lonas_challenge(uuid,text) from public,anon;
grant execute on function public.lonas_challenge(uuid,text) to authenticated;
create function public.lonas_entry(event uuid)
returns integer language sql stable security definer set search_path='' as $$
 select count(*)::int from public.tournament_entries e
 join public.tournaments t on t.id=e.tournament_id
 where t.id=event and t.status in ('running','open')
 and t.starts_at<=now() and t.starts_at>now()-interval '1 hour'
 and exists(select 1 from public.tournament_entries mine where mine.tournament_id=t.id and mine.user_id=auth.uid())
$$;
revoke all on function public.lonas_entry(uuid) from public,anon;
grant execute on function public.lonas_entry(uuid) to authenticated;
commit;
