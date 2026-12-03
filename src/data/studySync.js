import {
  assertSyncAccount,
  buildSyncRecords,
  getOrCreateDeviceId,
  mergeSyncRecords,
} from "./syncMerge.js";
import { getSupabaseClient } from "./supabaseClient.js";

const TABLE = "study_sync_records";
const PAGE_SIZE = 500;
const WRITE_BATCH_SIZE = 100;

export async function sendMagicLink(email) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) throw error;
}

export async function syncStudyData(user) {
  if (!user?.id) throw new Error("Đăng nhập trước khi đồng bộ.");
  const supabase = getSupabaseClient();
  await assertSyncAccount(user.id);
  const deviceId = await getOrCreateDeviceId();
  const outgoing = await buildSyncRecords(user.id, deviceId);

  for (let offset = 0; offset < outgoing.length; offset += WRITE_BATCH_SIZE) {
    const batch = outgoing.slice(offset, offset + WRITE_BATCH_SIZE);
    const { error } = await supabase
      .from(TABLE)
      .upsert(batch, {
        onConflict: "user_id,device_id,record_type,record_id",
      });
    if (error) throw error;
  }

  const incoming = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("user_id,device_id,record_type,record_id,payload,updated_at")
      .eq("user_id", user.id)
      .order("device_id")
      .order("record_type")
      .order("record_id")
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;
    incoming.push(...data);
    if (data.length < PAGE_SIZE) break;
  }

  return mergeSyncRecords(incoming, { userId: user.id, deviceId });
}
