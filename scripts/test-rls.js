import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
try {
  await db.exec(`create role service_role; create role anon; create role authenticated;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
 grant usage on schema auth to authenticated;`);
  const sql = readFileSync(
    new URL(
      "../supabase/migrations/20261212000000_nihongo_events.sql",
      import.meta.url,
    ),
    "utf8",
  );
  await db.exec(sql);
  await db.exec(sql);
  const budget = readFileSync(
    new URL(
      "../supabase/migrations/20261213000000_ai_budget.sql",
      import.meta.url,
    ),
    "utf8",
  );
  await db.exec(budget);
  await db.exec(budget);
  const owner = crypto.randomUUID();
  await db.exec("set role service_role; begin;");
  for (let i = 0; i < 7; i++)
    assert.equal(
      (
        await db.query("select public.reserve_nihongo($1, $2) ok", [
          owner,
          "ip",
        ])
      ).rows[0].ok,
      i < 6,
    );
  await db.exec("commit;reset role");
  await db.exec(
    "update public.nihongo_budget set daily=49,minute_utc=0; set role service_role;",
  );
  const reserve = async () =>
    (await db.query("select public.reserve_nihongo($1,$2) ok", [owner, "ip"]))
      .rows[0].ok;
  assert.equal(await reserve(), true);
  assert.equal(await reserve(), false);
  await db.exec("reset role;set role authenticated");
  await assert.rejects(reserve(), { code: "42501" });
  await assert.rejects(db.query("select * from public.nihongo_budget"), {
    code: "42501",
  });
  await db.exec("reset role");
  const a = crypto.randomUUID(),
    b = crypto.randomUUID(),
    id = crypto.randomUUID();
  const insert = (p, eventId) =>
    db.query(
      "insert into public.nihongo_events(profile_id,id,device_id,ts,type,payload) values($1,$2,$3,123,'lesson_step_done',$4) on conflict(profile_id,id) do nothing",
      [p, eventId, id, { v: 1, lesson: 1, step: 2 }],
    );
  await db.query("insert into auth.users(id) values($1),($2)", [a, b]);
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from public.nihongo_events"), {
    code: "42501",
  });
  await db.exec("reset role;set role authenticated");
  const login = (p) =>
    db.query("select set_config('request.jwt.claim.sub',$1,false)", [p]);
  await login(a);
  await insert(a, id);
  await insert(a, id);
  await insert(a, crypto.randomUUID());
  await assert.rejects(insert(b, id), { code: "42501" });
  await assert.rejects(db.query("delete from public.nihongo_events"), {
    code: "42501",
  });
  await assert.rejects(db.query("update public.nihongo_events set ts=1"), {
    code: "42501",
  });
  await login(b);
  assert.equal(
    (await db.query("select * from public.nihongo_events")).rows.length,
    0,
  );
  await insert(b, id);
  await login(a);
  assert.deepEqual(
    (
      await db.query("select seq from public.nihongo_events order by seq")
    ).rows.map((x) => Number(x.seq)),
    [1, 2],
  );
  console.log(
    "[MOCK] PostgreSQL · migration ×2, RLS, append-only, UUID và cursor đạt",
  );
} finally {
  await db.close();
}
