/* =========================================================
   Google Drive Sync (Client-Side OAuth2 via GIS)
   Stores `tekrar-sync.json` in Drive's hidden `appDataFolder`
   for seamless syncing between desktop & mobile.
   ========================================================= */
(function (App) {
  'use strict';

  const CONFIG_KEY = 'tekrar.gdrive.v1';
  const SYNC_FILE = 'tekrar-sync.json';
  const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  const GIS_SRC = 'https://accounts.google.com/gsi/client';

  let accessToken = null;
  let tokenExpiresAt = 0;
  let gisLoading = null;

  function loadConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
      return {
        clientId: typeof raw.clientId === 'string' ? raw.clientId.trim() : '',
        lastSync: raw.lastSync || '',
        email: raw.email || '',
      };
    } catch {
      return { clientId: '', lastSync: '', email: '' };
    }
  }

  function saveConfig(patch) {
    const next = { ...loadConfig(), ...patch };
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
    } catch {}
    return next;
  }

  function loadGIS() {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      return Promise.resolve();
    }
    if (gisLoading) return gisLoading;
    gisLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = GIS_SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => {
        gisLoading = null;
        reject(new Error('Failed to load Google Identity Services'));
      };
      document.head.appendChild(s);
    });
    return gisLoading;
  }

  function isConnected() {
    return !!accessToken && Date.now() < tokenExpiresAt - 30000;
  }

  async function ensureToken(interactive = true) {
    if (isConnected()) return accessToken;
    const cfg = loadConfig();
    if (!cfg.clientId) {
      throw new Error(App.L() === 'fa' ? 'ابتدا Google Client ID را وارد کنید.' : 'Please enter your Google Client ID first.');
    }
    await loadGIS();
    return new Promise((resolve, reject) => {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: cfg.clientId,
        scope: SCOPE,
        callback: (resp) => {
          if (resp.error) {
            reject(new Error(resp.error_description || resp.error));
            return;
          }
          accessToken = resp.access_token;
          tokenExpiresAt = Date.now() + (Number(resp.expires_in) || 3600) * 1000;
          resolve(accessToken);
        },
        error_callback: (err) => {
          reject(new Error((err && err.message) || 'Authorization cancelled'));
        },
      });
      client.requestAccessToken({ prompt: interactive ? 'consent' : '' });
    });
  }

  async function connect() {
    const token = await ensureToken(true);
    return !!token;
  }

  function disconnect() {
    if (accessToken && window.google && window.google.accounts && window.google.accounts.oauth2) {
      try {
        window.google.accounts.oauth2.revoke(accessToken);
      } catch {}
    }
    accessToken = null;
    tokenExpiresAt = 0;
  }

  async function findSyncFileId(token) {
    const q = encodeURIComponent(`name='${SYNC_FILE}' and 'appDataFolder' in parents and trashed=false`);
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,name,modifiedTime)`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const t = await res.text().catch(() => '');
      throw new Error(`Drive list failed (${res.status}) ${t.slice(0, 120)}`);
    }
    const data = await res.json();
    return (data.files && data.files[0] && data.files[0].id) || null;
  }

  async function push() {
    const token = await ensureToken(true);
    const payload = {
      app: 'tekrar',
      version: 2,
      updatedAt: new Date().toISOString(),
      habits: App.S.habits || [],
      logs: App.S.logs || {},
      views: App.S.views || [],
      prefs: App.S.prefs || {},
    };
    const bodyStr = JSON.stringify(payload);
    const existingId = await findSyncFileId(token);

    let res;
    if (existingId) {
      res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: bodyStr,
      });
    } else {
      const boundary = 'tekrar_sync_boundary_' + Date.now();
      const meta = JSON.stringify({ name: SYNC_FILE, parents: ['appDataFolder'], mimeType: 'application/json' });
      const multipart =
        `--${boundary}\r\n` +
        `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
        `${meta}\r\n` +
        `--${boundary}\r\n` +
        `Content-Type: application/json\r\n\r\n` +
        `${bodyStr}\r\n` +
        `--${boundary}--`;
      res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipart,
      });
    }

    if (!res.ok) {
      const t = await res.text().catch(() => '');
      throw new Error(`Drive upload failed (${res.status}) ${t.slice(0, 120)}`);
    }

    const now = new Date().toISOString();
    saveConfig({ lastSync: now });
    return { updatedAt: now, habits: payload.habits.length };
  }

  async function pull() {
    const token = await ensureToken(true);
    const existingId = await findSyncFileId(token);
    if (!existingId) {
      throw new Error(App.L() === 'fa' ? 'فایل همگام‌سازی در Google Drive پیدا نشد. ابتدا یک بار آپلود کنید.' : 'No sync file found in Google Drive yet. Push first.');
    }
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${existingId}?alt=media`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const t = await res.text().catch(() => '');
      throw new Error(`Drive download failed (${res.status}) ${t.slice(0, 120)}`);
    }
    const raw = await res.json();
    const cleaned = App.sanitizeImport ? App.sanitizeImport(raw) : null;
    if (!cleaned) {
      throw new Error(App.L() === 'fa' ? 'ساختار فایل همگام‌سازی نامعتبر است.' : 'Invalid sync file format.');
    }
    return {
      cleaned,
      prefs: raw && raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : null,
      updatedAt: (raw && raw.updatedAt) || new Date().toISOString(),
    };
  }

  function applyPulledData(result) {
    if (!result || !result.cleaned) return;
    const { habits, logs, views } = result.cleaned;
    App.S.habits = habits;
    App.S.logs = logs;
    App.S.views = views || [];
    if (result.prefs) {
      App.S.prefs = { ...App.S.prefs, ...result.prefs };
    }
    saveConfig({ lastSync: result.updatedAt || new Date().toISOString() });
    App.save();
    if (App.Settings && App.Settings.applyThemePrefs) App.Settings.applyThemePrefs();
    App.applyPrefs();
    App.buildChrome();
    App.refresh();
    if (App.Home && App.Home.render) App.Home.render();
  }

  App.DriveSync = {
    loadConfig,
    saveConfig,
    isConnected,
    connect,
    disconnect,
    push,
    pull,
    applyPulledData,
  };
})(window.Tekrar = window.Tekrar || {});
