import { canonical, guest } from "./events.js";
import { scoped, receive } from "./store.js";
const table = "nihongo_events";
const fromRow = (r) => ({
  profileId: r.profile_id,
  id: r.id,
  deviceId: r.device_id,
  ts: r.ts,
  type: r.type,
  payload: r.payload,
});
export function supabaseRemote(client, p) {
  return {
    async push(events) {
      const rows = events.map((e) => ({
        profile_id: e.profileId,
        id: e.id,
        device_id: e.deviceId,
        ts: e.ts,
        type: e.type,
        payload: e.payload,
      }));
      const { error } = await client
        .from(table)
        .upsert(rows, { onConflict: "profile_id,id", ignoreDuplicates: true });
      if (error) throw error;
      // An ignored UUID collision must not acknowledge different data.
      const result = await client
        .from(table)
        .select("*")
        .eq("profile_id", p)
        .in(
          "id",
          events.map((e) => e.id),
        );
      if (result.error) throw result.error;
      const seen = new Map(result.data.map((r) => [r.id, fromRow(r)]));
      for (const e of events)
        if (canonical(seen.get(e.id)) !== canonical(e))
          throw Error("Unconfirmed push");
    },
    async pull(cursor) {
      const { error, data } = await client
        .from(table)
        .select("*")
        .eq("profile_id", p)
        .gt("seq", cursor)
        .order("seq")
        .limit(200);
      if (error) throw error;
      return data.map((row) => ({ cursor: row.seq, event: fromRow(row) }));
    },
  };
}

export async function synchronize(db, p, remote) {
  if (p === guest) throw Error("Guest");
  for (;;) {
    const pending = await scoped(db, "outbox", p).limit(60).toArray();
    if (!pending.length) break;
    const keys = pending.map((x) => [p, x.id]);
    const rows = await db.events.bulkGet(keys);
    await remote.push(rows);
    await db.outbox.bulkDelete(keys);
  }
  for (;;) {
    const cursor = (await db.syncStates.get(p))?.cursor ?? 0;
    const batch = await remote.pull(cursor);
    if (!batch.length) break;
    if (batch.at(-1).cursor <= cursor) throw Error("Cursor did not advance");
    await receive(db, p, batch);
  }
  await db.transaction("rw", db.syncStates, async () => {
    const prev = await db.syncStates.get(p);
    await db.syncStates.put({
      cursor: 0,
      ...prev,
      profileId: p,
      lastSync: Date.now(),
    });
  });
}
