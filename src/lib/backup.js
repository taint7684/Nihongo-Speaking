import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { digest, guest, replay, views, v3Views, canonical } from "./events.js";
import { readEvents, insertEvents, scoped, legacyTables } from "./store.js";

export async function dump(db, profileId) {
  const parts = await db.transaction("r", db.tables, async () => {
    const events = await readEvents(db, profileId);
    const state = replay(events);
    const owner = (await db.syncMeta.get("linkedUserId"))?.value || guest;
    const data = {
      events,
      outbox: await scoped(db, "outbox", profileId).toArray(),
      syncStates: await scoped(db, "syncStates", profileId).toArray(),
      syncMeta: [{ key: "profile", value: profileId }],
    };
    for (const view of views) data[view] = state[view];
    for (const table of legacyTables)
      data[table] = owner === profileId ? await db.table(table).toArray() : [];
    return JSON.parse(JSON.stringify(data));
  });
  const hashes = {};
  for (const [name, value] of Object.entries(parts))
    hashes[name] = await digest(value);
  const manifest = {
    schemaVersion: 4,
    profileId,
    createdAt: new Date().toISOString(),
    eventCount: parts.events.length,
    hashes,
  };
  return {
    manifest: { ...manifest, sha256: await digest({ manifest, parts }) },
    parts,
  };
}

function revive(row) {
  return JSON.parse(JSON.stringify(row), (k, v) =>
    typeof v === "string" &&
    /^(due|last_review|.*At)$/.test(k) &&
    Number.isFinite(Date.parse(v))
      ? new Date(v)
      : v,
  );
}

export async function restore(db, p, file, apply = false) {
  const { sha256, ...manifest } = file.manifest;
  const { parts } = file;
  if (
    ![3, 4].includes(manifest.schemaVersion) ||
    manifest.profileId !== p ||
    manifest.eventCount !== parts.events.length ||
    sha256 !== (await digest({ manifest, parts }))
  )
    throw Error("Invalid manifest or account");
  const sourceViews = manifest.schemaVersion === 3 ? v3Views : views;
  const keys = [
    "events",
    "outbox",
    "syncStates",
    "syncMeta",
    ...legacyTables,
    ...sourceViews,
  ].sort();
  if (canonical(keys) !== canonical(Object.keys(parts).sort()))
    throw Error("Invalid tables");
  for (const name of keys)
    if (manifest.hashes[name] !== (await digest(parts[name])))
      throw Error("Invalid checksum");
  const state = replay(parts.events);
  for (const table of sourceViews)
    if (canonical(state[table]) !== canonical(parts[table]))
      throw Error("Inconsistent backup");
  return db.transaction(apply ? "rw" : "r", db.tables, async () => {
    const diff = await insertEvents(db, p, parts.events, { preview: !apply });
    // Device identity and cursors belong to this installation. New events are requeued.
    let owner = (await db.syncMeta.get("linkedUserId"))?.value || guest;
    if (
      owner === guest &&
      p !== guest &&
      legacyTables.some((t) => parts[t].length)
    ) {
      const counts = await Promise.all(
        legacyTables.map((t) => db.table(t).count()),
      );
      if (counts.every((n) => n === 0)) {
        owner = p;
        if (apply) await db.syncMeta.put({ key: "linkedUserId", value: p });
      }
    }
    diff.legacyAdded = 0;
    diff.legacySkipped = 0;
    for (const name of legacyTables) {
      const table = db.table(name);
      for (const row of parts[name]) {
        const id = row[table.schema.primKey.keyPath];
        if (owner !== p || (await table.get(id))) {
          diff.legacySkipped++;
          continue;
        }
        if (apply) await table.add(revive(row));
        diff.legacyAdded++;
      }
    }
    return diff;
  });
}

const audioLimit = 128 * 1024 * 1024;
export async function packAudio(db, p) {
  const rows = await scoped(db, "recordings", p).toArray();
  if (rows.reduce((s, r) => s + r.blob.size, 0) > audioLimit)
    throw Error("Too large");
  const files = {},
    items = [];
  for (const { id, blob } of rows) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    files[id] = bytes;
    items.push({ id, type: blob.type, hash: await digestBytes(bytes) });
  }
  files["manifest.json"] = strToU8(JSON.stringify({ profileId: p, items }));
  return zipSync(files, { level: 0 });
}
async function digestBytes(bytes) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
  ).join(".");
}
export async function unpackAudio(db, p, bytes) {
  let total = 0;
  const files = unzipSync(bytes, {
    filter: (f) => {
      total += f.originalSize;
      if (
        total > audioLimit + 1024 * 1024 ||
        f.compression !== 0 ||
        !/^([a-f0-9-]{36}|manifest\.json)$/i.test(f.name)
      )
        throw Error("Invalid archive");
      return true;
    },
  });
  const { profileId, items } = JSON.parse(strFromU8(files["manifest.json"]));
  if (profileId !== p || !Array.isArray(items)) throw Error("Wrong owner");
  const rows = [];
  for (const { id, type, hash } of items) {
    const data = files[id];
    if (!data || !/^audio\//.test(type) || (await digestBytes(data)) !== hash)
      throw Error("Invalid recording");
    rows.push({ profileId, id, blob: new Blob([data], { type }) });
  }
  return db.transaction("rw", db.recordings, async () => {
    let count = 0;
    for (const row of rows) {
      const old = await db.recordings.get([p, row.id]);
      if (old) {
        const same = await db.constructor.waitFor(
          Promise.all(
            [old.blob, row.blob].map(async (b) =>
              digestBytes(await b.arrayBuffer()),
            ),
          ),
        );
        if (same[0] !== same[1]) throw Error("Audio conflict");
      } else {
        await db.recordings.add(row);
        count++;
      }
    }
    return count;
  });
}
