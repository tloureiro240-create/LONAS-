import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { PGlite } = await import(process.env.PGLITE || "@electric-sql/pglite");
const db = new PGlite();
const a = "00000000-0000-4000-8000-000000000001",
  b = a.replace(/1$/, "2");
await db.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key);insert into auth.users values('${a}'),('${b}');
create function auth.uid() returns uuid language sql as $$select '${a}'::uuid$$;
create table player_stats(user_id uuid,wins int,xp int);
create table player_achievements(user_id uuid,code text);
create table achievements(code text,title text);
create table profiles(id uuid,nickname text);
create table tournaments(id uuid,starts_at timestamptz,status text);create table tournament_entries(tournament_id uuid,user_id uuid);
create table friendships(sender uuid,recipient uuid,status text);
create table matches(id uuid,finished_at timestamptz);
create table match_players(match_id uuid,user_id uuid,won boolean,xp_earned int);
insert into profiles values('${a}','A');
insert into matches select gen_random_uuid(),now() from generate_series(1,3);
insert into match_players select id,'${a}',true,30 from matches;
insert into match_players select id,'${b}',false,10 from matches;`);
await db.exec(readFileSync(new URL("season.sql", import.meta.url), "utf8"));
const query = async (sql) => (await db.query(sql)).rows;
const wallet = async (cmd, item) =>
  (await query(`select lonas_club('${cmd}','${item}') w`))[0].w;
await db.exec("set role anon");
await assert.rejects(wallet("read", ""));
await db.exec("set role authenticated");
await assert.rejects(query("select * from lonas_wallet"));
await assert.rejects(wallet("buy", "ice"));
for (const item of ["login", "play", "win", "chest", "login"])
  await wallet("claim", item);
assert.equal((await wallet("buy", "ice")).balance, 30);
assert.equal((await wallet("buy", "ice")).balance, 30);
assert.deepEqual((await wallet("equip", "ice")).worn, []);
assert.equal((await query("select * from lonas_board('week')"))[0].points, 90);
const history = () => query(`select * from lonas_history('${b}')`);
assert.equal((await history()).length, 0);
await db.exec(
  `reset role;insert into friendships values('${a}','${b}','accepted');update lonas_wallet set reward_day=current_date-1;set role authenticated`,
);
assert.equal((await history()).length, 3);
assert.equal((await wallet("claim", "login")).balance, 35);
const invite = () => query(`select lonas_challenge('${b}','123456') code`);
assert.equal((await invite())[0].code, "123456");
await assert.rejects(invite());
await db.exec(
  `reset role;create or replace function auth.uid() returns uuid language sql as $$select '${b}'::uuid$$;set role authenticated`,
);
assert.equal(
  (await query(`select lonas_challenge('${a}') code`))[0].code,
  "123456",
);
assert.equal((await wallet("read", "")).balance, 0);
await db.exec(
  `reset role;insert into tournaments values('${a}',now(),'open');insert into tournament_entries select '${a}',gen_random_uuid() from generate_series(1,7);set role authenticated`,
);
const entry = async () =>
  (await query(`select lonas_entry('${a}') capacity`))[0].capacity;
assert.equal(await entry(), 0);
await db.exec(
  `reset role;insert into tournament_entries values('${a}','${b}');set role authenticated`,
);
assert.equal(await entry(), 8);
await db.close();
console.log("Wallet, RLS, UTC reset, rankings and friendship OK");
