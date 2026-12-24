/* =========================================================
   Wallpaper Engine: Lector (signatures, patterns, galaxy,
   IndexedDB custom) + Promptam Live Canvas Wallpapers
   (koi-pond, particles, constellation, flow, circuit)
   ========================================================= */
(function (App) {
  'use strict';

  const DB_NAME = 'tekrar-wallpapers';
  const STORE_NAME = 'custom';
  const DB_VER = 1;

  const BUILTIN_WALLPAPERS = [
    { id: 'none', kind: 'none', fa: 'خاموش', en: 'Off' },
    // Promptam Live Wallpapers
    { id: 'koi-pond', kind: 'live', source: 'promptam', fa: 'حوض کوی', en: 'Koi Pond' },
    { id: 'particles', kind: 'live', source: 'promptam', fa: 'ذرات آرام', en: 'Particles' },
    { id: 'constellation', kind: 'live', source: 'promptam', fa: 'صورت فلکی', en: 'Constellation' },
    { id: 'flow', kind: 'live', source: 'promptam', fa: 'موج جریان', en: 'Flow' },
    { id: 'circuit', kind: 'live', source: 'promptam', fa: 'مدار', en: 'Circuit' },
    // Lector Live Wallpaper
    { id: 'galaxy', kind: 'live', source: 'lector', fa: 'کهکشان', en: 'Galaxy' },
    // Lector Signatures
    { id: 'sig-vivid', kind: 'signature', source: 'lector', fa: 'منشور الماسی', en: 'Diamond Prism' },
    { id: 'sig-iran', kind: 'signature', source: 'lector', fa: 'ایران', en: 'Iran' },
    { id: 'sig-petal', kind: 'signature', source: 'lector', fa: 'گلبرگ نقطه‌ای', en: 'Stipple Petal' },
    { id: 'sig-woven', kind: 'signature', source: 'lector', fa: 'بافت منشوری', en: 'Woven Prism' },
    // Lector CSS Patterns
    { id: 'leaves', kind: 'pattern', source: 'lector', fa: 'زمینه برگ', en: 'Leaves' },
    { id: 'dots', kind: 'pattern', source: 'lector', fa: 'نقطه‌چین', en: 'Dots' },
    { id: 'blueprint', kind: 'pattern', source: 'lector', fa: 'میلی‌متری', en: 'Blueprint' },
  ];

  // ---- IndexedDB helpers for custom user wallpapers ----
  function openWallDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('DB open failed'));
    });
  }

  async function listCustomWallpapers() {
    try {
      const db = await openWallDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  }

  async function saveCustomWallpaper(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) return null;
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Read failed'));
      reader.readAsDataURL(file);
    });
    const item = {
      id: 'custom:' + Date.now().toString(36),
      title: (file.name || 'image').replace(/\.[^.]+$/, '').slice(0, 28) || 'Wallpaper',
      dataUrl,
      createdAt: Date.now(),
    };
    try {
      const db = await openWallDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return item;
    } catch {
      return null;
    }
  }

  async function deleteCustomWallpaper(id) {
    try {
      const db = await openWallDB();
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {}
  }

  async function clearCustomWallpapers() {
    try {
      const db = await openWallDB();
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {}
  }

  // ---- Engine state ----
  let layer = null;
  let instance = null;
  let currentKey = '';
  let inited = false;
  const pointer = { x: 0, y: 0, inside: false, down: false };

  function ensureLayer() {
    if (layer && layer.isConnected) return layer;
    const existing = document.getElementById('tekrarWallpaperLayer');
    if (existing) {
      layer = existing;
      return layer;
    }
    const el = document.createElement('div');
    el.id = 'tekrarWallpaperLayer';
    el.className = 'tekrar-wall-layer';
    el.setAttribute('aria-hidden', 'true');
    document.body.prepend(el);
    layer = el;
    return el;
  }

  function isReducedMotion() {
    if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function readPromptamPal() {
    const cs = getComputedStyle(document.documentElement);
    const pick = (name, fb) => cs.getPropertyValue(name).trim() || fb;
    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const light = theme === 'light';
    return {
      light,
      bg: pick('--surface-canvas', light ? '#f3f5f8' : '#13161e'),
      deep: pick('--surface-recess', light ? '#e8ecf2' : '#11141b'),
      card: pick('--card-bg', light ? '#ffffff' : '#1a1e29'),
      txt: pick('--text-primary', light ? '#1d222c' : '#eef1f7'),
      mut: pick('--text-secondary', light ? '#535c6e' : '#a5aec0'),
      dim: pick('--text-tertiary', light ? '#778196' : '#7d8699'),
      acc: pick('--accent', '#7b93c9'),
      vio: pick('--color-violet', '#a78bfa'),
      blu: pick('--color-blue', '#60a5fa'),
      cyn: pick('--color-cyan', '#22d3ee'),
      grn: pick('--color-green', '#4cc394'),
      amb: pick('--color-amber', '#e0b35e'),
      ros: pick('--color-rose', '#e07b82'),
    };
  }

  function parseColor(hexOrCss) {
    const s = String(hexOrCss || '').trim();
    if (s.startsWith('#')) {
      const h = s.slice(1);
      if (h.length === 3) {
        return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
      }
      if (h.length >= 6) {
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
      }
    }
    const m = /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(s);
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
    return [123, 147, 201];
  }

  // ---- Lector's Galaxy Live Canvas (nebulae + star clusters) ----
  function mountGalaxy(container) {
    const cv = document.createElement('canvas');
    cv.className = 'tekrar-wall-canvas';
    container.appendChild(cv);
    const ctx = cv.getContext('2d');
    if (!ctx) return { start() {}, stop() {}, unmount() { cv.remove(); } };

    let w = 0, h = 0, dpr = 1;
    let dots = [], nebulae = [];

    function render() {
      const pal = readPromptamPal();
      const [ar, ag, ab] = parseColor(pal.acc);
      const [tr, tg, tb] = parseColor(pal.txt);
      ctx.clearRect(0, 0, w, h);

      for (const neb of nebulae) {
        const g = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.r);
        const nr = neb.tint === 0 ? ar : neb.tint === 1 ? Math.min(255, Math.round(ar * 0.7 + 70)) : Math.min(255, Math.round(ar * 0.6 + 40));
        const ng = neb.tint === 0 ? ag : neb.tint === 1 ? Math.round(ag * 0.65 + 30) : Math.min(255, Math.round(ag * 0.8 + 55));
        const nb = neb.tint === 0 ? ab : neb.tint === 1 ? Math.min(255, Math.round(ab * 0.9 + 60)) : Math.min(255, Math.round(ab * 0.85 + 45));
        g.addColorStop(0, `rgba(${nr},${ng},${nb},${neb.alpha.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${nr},${ng},${nb},${(neb.alpha * 0.38).toFixed(3)})`);
        g.addColorStop(1, `rgba(${nr},${ng},${nb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      for (const p of dots) {
        const useAccent = p.phase > 4.2;
        ctx.fillStyle = useAccent
          ? `rgba(${ar},${ag},${ab},${p.alpha.toFixed(2)})`
          : `rgba(${tr},${tg},${tb},${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.sparkle) {
          const s = p.r * 3.2;
          ctx.strokeStyle = `rgba(${tr},${tg},${tb},${(p.alpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x - s, p.y);
          ctx.lineTo(p.x + s, p.y);
          ctx.moveTo(p.x, p.y - s);
          ctx.lineTo(p.x, p.y + s);
          ctx.stroke();
        }
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth || 800;
      h = window.innerHeight || 600;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nebulae = [];
      dots = [];
      const nebCount = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < nebCount; i++) {
        nebulae.push({
          x: (0.12 + Math.random() * 0.76) * w,
          y: (0.12 + Math.random() * 0.76) * h,
          r: Math.max(w, h) * (0.22 + Math.random() * 0.18),
          tint: i % 3,
          alpha: 0.10 + Math.random() * 0.08,
        });
      }
      const clusterCount = 2 + Math.floor(Math.random() * 2);
      for (let c = 0; c < clusterCount; c++) {
        const cx = (0.15 + Math.random() * 0.7) * w;
        const cy = (0.15 + Math.random() * 0.7) * h;
        const spread = Math.min(w, h) * (0.12 + Math.random() * 0.1);
        const stars = 14 + Math.floor(Math.random() * 12);
        for (let s = 0; s < stars; s++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.pow(Math.random(), 1.4) * spread;
          dots.push({
            x: cx + Math.cos(angle) * dist,
            y: cy + Math.sin(angle) * dist,
            r: 0.65 + Math.random() * 1.25,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.35 + Math.random() * 0.5,
            sparkle: s === 0 && Math.random() > 0.35,
          });
        }
      }
      const area = w * h;
      const fieldCount = Math.min(60, Math.max(24, Math.round(area / 26000)));
      for (let i = 0; i < fieldCount; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.55 + Math.random() * 1.0,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.22 + Math.random() * 0.42,
          sparkle: i < 2,
        });
      }
      render();
    }

    resize();
    window.addEventListener('resize', resize);
    return {
      start() {},
      stop() {},
      pal() { render(); },
      unmount() {
        window.removeEventListener('resize', resize);
        cv.remove();
      },
    };
  }

  function destroyInstance() {
    if (instance) {
      try { instance.stop && instance.stop(); } catch {}
      try { instance.unmount && instance.unmount(); } catch {}
      instance = null;
    }
  }

  async function apply(force) {
    const prefs = (App.S && App.S.prefs) || {};
    const preset = prefs.preset || 'academic';
    const rawId = preset === 'hicontrast' ? 'none' : (prefs.wallpaper || 'none');
    const opacity = prefs.wallOpacity != null ? prefs.wallOpacity : 0.45;
    const blur = prefs.wallBlur != null ? prefs.wallBlur : 0;

    const html = document.documentElement;
    html.style.setProperty('--wall-opacity', String(opacity));
    html.style.setProperty('--wall-blur', `${Number(blur) || 0}px`);

    // Key by wallpaper ID only so dark/light/system switches update palette in-place without reloading/resetting live elements!
    const key = rawId;
    if (!force && key === currentKey && layer) {
      updatePalette();
      return;
    }
    currentKey = key;

    destroyInstance();
    const el = ensureLayer();
    el.innerHTML = '';
    el.className = 'tekrar-wall-layer';

    if (!rawId || rawId === 'none') {
      el.hidden = true;
      html.removeAttribute('data-wallpaper');
      return;
    }

    el.hidden = false;
    html.setAttribute('data-wallpaper', rawId);

    if (rawId === 'dots' || rawId === 'blueprint' || rawId === 'leaves') {
      el.classList.add(`is-pattern-${rawId}`);
      return;
    }

    if (rawId.startsWith('sig-')) {
      el.classList.add(`is-signature-${rawId.slice(4)}`);
      return;
    }

    if (rawId.startsWith('custom:')) {
      const customs = await listCustomWallpapers();
      const match = customs.find((c) => c.id === rawId);
      if (!match || !match.dataUrl) {
        el.hidden = true;
        html.removeAttribute('data-wallpaper');
        return;
      }
      const img = document.createElement('img');
      img.className = 'tekrar-wall-img';
      img.alt = '';
      img.src = match.dataUrl;
      el.appendChild(img);
      return;
    }

    if (rawId === 'galaxy') {
      instance = mountGalaxy(el);
      return;
    }

    // Promptam Live Wallpapers
    const mod = App.LiveWalls && App.LiveWalls[rawId];
    if (mod && typeof mod.mount === 'function') {
      const ctx = {
        pal: readPromptamPal(),
        pointer,
        get RM() { return isReducedMotion(); },
      };
      try {
        instance = mod.mount(el, ctx);
        if (instance && instance.start) instance.start();
      } catch (e) {
        console.warn('Live wallpaper failed to mount:', rawId, e);
      }
    }
  }

  function init() {
    if (inited) return;
    inited = true;

    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      pointer.down = true;
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      pointer.down = false;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      pointer.inside = false;
      pointer.down = false;
    });
    document.addEventListener('visibilitychange', () => {
      if (!instance) return;
      if (document.hidden) { try { instance.stop && instance.stop(); } catch {} }
      else { try { instance.start && instance.start(); } catch {} }
    });
  }

  function updatePalette() {
    if (instance && typeof instance.pal === 'function') {
      try { instance.pal(readPromptamPal()); } catch {}
    }
  }

  App.Wallpaper = {
    BUILTIN: BUILTIN_WALLPAPERS,
    init,
    apply,
    updatePalette,
    listCustom: listCustomWallpapers,
    saveCustom: saveCustomWallpaper,
    deleteCustom: deleteCustomWallpaper,
    clearCustom: clearCustomWallpapers,
  };
})(window.Tekrar = window.Tekrar || {});
