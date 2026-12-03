import React, { useEffect, useState } from "react";
import { getSupabaseClient, syncConfigured } from "../data/supabaseClient.js";
import { sendMagicLink, syncStudyData } from "../data/studySync.js";
import { studyDb } from "../data/studyStore.js";

function getErrorMessage(error) {
  if (error instanceof Error) return error.message;
  if (error?.message) return error.message;
  return "Không thể hoàn tất thao tác đồng bộ.";
}

function formatSyncDate(value) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default function SyncPanel() {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    let subscription;

    studyDb.syncMeta.get("lastSyncedAt")
      .then((record) => {
        if (active && record?.value) setLastSyncedAt(new Date(record.value));
      })
      .catch((error) => {
        if (active) setErrorMessage(getErrorMessage(error));
      });

    if (syncConfigured) {
      try {
        const client = getSupabaseClient();
        const auth = client.auth.onAuthStateChange((_event, session) => {
          if (active) setUser(session?.user ?? null);
        });
        subscription = auth.data.subscription;
        client.auth.getSession()
          .then(({ data, error }) => {
            if (error) throw error;
            if (active) setUser(data.session?.user ?? null);
          })
          .catch((error) => {
            if (active) setErrorMessage(getErrorMessage(error));
          });
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function requestLink(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setErrorMessage("");
    try {
      await sendMagicLink(email.trim());
      setMessage("Đã gửi liên kết đăng nhập. Hãy mở email trên thiết bị này.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function syncNow() {
    if (!user) return;
    setBusy(true);
    setMessage("");
    setErrorMessage("");
    try {
      const result = await syncStudyData(user);
      setLastSyncedAt(result.lastSyncedAt);
      setMessage(`Đồng bộ hoàn tất; đã nhận ${result.importedSessions} phiên từ thiết bị khác.`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setMessage("");
    setErrorMessage("");
    try {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) throw error;
      setUser(null);
      setMessage("Đã đăng xuất. Dữ liệu học cục bộ vẫn được giữ trên thiết bị.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="surface-card sync-card" aria-labelledby="sync-heading">
      <div className="sync-card-heading">
        <div>
          <p className="p3-kicker">ĐỒNG BỘ TÙY CHỌN · P4</p>
          <h2 id="sync-heading">Tiến độ trên nhiều thiết bị</h2>
        </div>
        <span className="sync-local-pill">Luôn lưu trên thiết bị</span>
      </div>
      <p className="sync-description">
        Đăng nhập bằng email để đồng bộ phiên học và tiến độ bài. Không đăng nhập
        vẫn dùng ứng dụng bình thường; dữ liệu cục bộ không bị xóa.
      </p>

      {!syncConfigured ? (
        <p className="sync-setup-note" role="status">
          Đồng bộ chưa được cấu hình. Hãy thiết lập Supabase theo hướng dẫn trong README.
        </p>
      ) : user ? (
        <div className="sync-account-row">
          <span className="sync-account-email">{user.email}</span>
          <div className="sync-actions">
            <button className="p3-primary-button" disabled={busy} onClick={syncNow} type="button">
              {busy ? "Đang đồng bộ…" : "Đồng bộ ngay"}
            </button>
            <button className="p3-secondary-button" disabled={busy} onClick={signOut} type="button">
              Đăng xuất
            </button>
          </div>
        </div>
      ) : (
        <form className="sync-login-form" onSubmit={requestLink}>
          <label htmlFor="sync-email">Email đăng nhập</label>
          <div className="sync-login-controls">
            <input
              autoComplete="email"
              id="sync-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ban@example.com"
              required
              type="email"
              value={email}
            />
            <button className="p3-primary-button" disabled={busy} type="submit">
              {busy ? "Đang gửi…" : "Gửi liên kết đăng nhập"}
            </button>
          </div>
        </form>
      )}

      {lastSyncedAt && (
        <p className="sync-last-time">Đồng bộ gần nhất: {formatSyncDate(lastSyncedAt)}</p>
      )}
      {message && <p className="sync-message" role="status">{message}</p>}
      {errorMessage && <p className="p3-inline-error" role="alert">{errorMessage}</p>}
    </section>
  );
}
