/* =========================================================
   Precision SVG System:
   - Logotype (`tekrar`) matching reference image
   - Derived arrow-a mark (for collapsed sidebar/empty/favicon)
   - UI Chrome Icons
   - 24 Custom Habit Icons (zero emojis)
   - Legacy emoji -> icon key migration map
   ========================================================= */
(function (App) {
  'use strict';

  /* ---- UI Chrome Icons ---- */
  const UI_PATHS = {
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    cookie: '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    chevDown: '<path d="m6 9 6 6 6-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.8 5-5.5 8-5.5s6.4 1.7 8 5.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2.5-1 2.5-2.1 0-.9-.5-1.5-.5-2.2 0-1 .8-1.7 1.9-1.7h2A2.6 2.6 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5Z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.3-3.3"/>',
    flame: '<path d="M12 3c.5 3 2.8 4.9 4.2 6.6A6.5 6.5 0 1 1 6 14.5c0-2.1 1-3.8 2.2-5 .3 1.4 1.1 2.2 2 2.2-.2-3 1.2-5.6 1.8-8.7Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2.2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M5 20v-6M11 20V8M17 20v-10M3 20h18"/>',
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>',
    more: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="19" cy="12" r="1.65"/></g>',
    grip: '<g fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.35"/><circle cx="15" cy="6" r="1.35"/><circle cx="9" cy="12" r="1.35"/><circle cx="15" cy="12" r="1.35"/><circle cx="9" cy="18" r="1.35"/><circle cx="15" cy="18" r="1.35"/></g>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14M10 11v6M14 11v6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    undo: '<path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-7.7L3 7"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    vol: '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.4 5.6a9 9 0 0 1 0 12.8"/>',
    volX: '<path d="M11 5 6 9H3v6h3l5 4zM16.5 9.5l5 5M21.5 9.5l-5 5"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    sparkles: '<path d="M12 3l1.7 4.6L18.3 9l-4.6 1.4L12 15l-1.7-4.6L5.7 9l4.6-1.4ZM19 15l.9 2.3L22 18l-2.1.7L19 21l-.9-2.3L16 18l2.1-.7Z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 15h8"/>',
    checkSq: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12.5 2.5 2.5 5-5.5"/>',
    square: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
    sort: '<path d="M7 4v13M4 14l3 3 3-3M17 20V7M14 10l3-3 3 3"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    zap: '<path d="M13 2 4 14h6l-1 8 9-12h-6Z"/>',
  };

  /* ---- 24 Precision Monoline Habit Icons ---- */
  const HABIT_PATHS = {
    sparkle:  '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 3v3M20.5 4.5h-3M5 17.5v2.5M6.25 18.75H3.75"/>',
    book:     '<path d="M12 6.5c-2.2-1.6-5.2-2-8-1.5v13c2.8-.5 5.8-.1 8 1.5m0-13c2.2-1.6 5.2-2 8-1.5v13c-2.8-.5-5.8-.1-8 1.5m0-13v13"/>',
    run:      '<circle cx="15.5" cy="4.8" r="1.8"/><path d="M7.5 20.5l2.2-4.8 3.2-1.4 1.8 4.4M10 10.6l2.4-2.1 2.9 1.7 2.2 2.4M6 12.2l4-1.6 2.9 3.7"/>',
    meditate: '<circle cx="12" cy="5.5" r="2"/><path d="M12 9.5c2 0 3.5 1.8 3.8 4.3M12 9.5c-2 0-3.5 1.8-3.8 4.3M5 18.5c2.2-1.2 4.6-2 7-2s4.8.8 7 2M7.5 14.2 5 16.5M16.5 14.2 19 16.5M9.5 19.5h5"/>',
    water:    '<path d="M12 3s6.5 6.8 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3Z"/><path d="M9.5 15.2a2.8 2.8 0 0 0 2.5 2.3"/>',
    speak:    '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5Z"/><path d="M8.5 9.8h7M8.5 12.6h4.5"/>',
    write:    '<path d="M15.8 3.6a2.3 2.3 0 0 1 3.3 3.3L8.2 17.8 4 19l1.2-4.2Z"/><path d="M13.5 5.9 16.8 9.2M12.5 19.5h7.5"/>',
    sleep:    '<path d="M19.8 13.6A8.5 8.5 0 1 1 10.4 4.2a6.7 6.7 0 0 0 9.4 9.4Z"/><path d="M15.5 4.2h3l-3 3.2h3"/>',
    salad:    '<path d="M4 12.5h16a8 8 0 0 1-16 0Z"/><path d="M7.5 12.5c0-2.5 1.8-4.5 4-4.5.8 0 1.5.2 2.1.7M11.8 8.3c.6-1.8 2.3-3 4.2-3 .5 0 1 .1 1.4.2-1 2.2-2.6 4.4-4 7M7.2 20.5h9.6"/>',
    walk:     '<circle cx="13" cy="4.6" r="1.8"/><path d="m11.6 8.5-2 5.4 3.2 2.2 1.2 4.6M9.6 13.9 7 20.5M9.5 10.6 7 12.8M11.6 8.5l3.2 2 2 1.6"/>',
    brain:    '<path d="M9.5 4.2a2.6 2.6 0 0 0-2.6 2.5A3 3 0 0 0 5 9.5c0 1.1.6 2.1 1.5 2.6-.3.6-.5 1.2-.5 1.9a3 3 0 0 0 2.5 2.9 2.7 2.7 0 0 0 3.5 2.2V4.8a2.5 2.5 0 0 0-2.5-.6Z"/><path d="M14.5 4.2a2.6 2.6 0 0 1 2.6 2.5A3 3 0 0 1 19 9.5c0 1.1-.6 2.1-1.5 2.6.3.6.5 1.2.5 1.9a3 3 0 0 1-2.5 2.9 2.7 2.7 0 0 1-3.5 2.2V4.8a2.5 2.5 0 0 1 2.5-.6Z"/>',
    music:    '<path d="M9.5 17.5V6.2l10-2v11.3"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/>',
    palette:  '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2.5-1 2.5-2.1 0-.9-.5-1.5-.5-2.2 0-1 .8-1.7 1.9-1.7h2A2.6 2.6 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5Z"/><g fill="currentColor" stroke="none"><circle cx="8.2" cy="10.2" r="1.1"/><circle cx="11.5" cy="7.5" r="1.1"/><circle cx="15.4" cy="8.4" r="1.1"/><circle cx="7.9" cy="14" r="1.1"/></g>',
    code:     '<path d="m8.5 8-4.5 4 4.5 4M15.5 8l4.5 4-4.5 4M13.5 5.5l-3 13"/>',
    sunrise:  '<path d="M12 4v3M5.6 7.6 7.7 9.7M18.4 7.6l-2.1 2.1M7 15a5 5 0 0 1 10 0M3 15h18M6 19h12"/>',
    tooth:    '<path d="M8.3 4.2c1.6 0 2.5.9 3.7.9s2.1-.9 3.7-.9C18 4.2 19.5 6 19.5 8.5c0 2.6-.9 4.2-1.5 6.3-.4 1.6-.7 4.7-2.2 4.7-1.1 0-1.4-2.1-1.9-3.7-.3-1-.9-1.6-1.9-1.6s-1.6.6-1.9 1.6c-.5 1.6-.8 3.7-1.9 3.7-1.5 0-1.8-3.1-2.2-4.7-.6-2.1-1.5-3.7-1.5-6.3 0-2.5 1.5-4.3 3.8-4.3Z"/>',
    pill:     '<rect x="3.5" y="8.2" width="17" height="7.6" rx="3.8" transform="rotate(-45 12 12)"/><path d="m9.3 9.3 5.4 5.4"/>',
    clean:    '<path d="M5 20.5h14M12 3.5l1.3 3.7L17 8.5l-3.7 1.3L12 13.5l-1.3-3.7L7 8.5l3.7-1.3Z"/><path d="M18.5 13v2.5M19.75 14.25h-2.5M6 14v2M7 15H5"/>',
    noPhone:  '<rect x="7.5" y="3.5" width="9" height="17" rx="2"/><path d="M11 17.5h2M4 4l16 16"/>',
    heart:    '<path d="M12 19.6S4.5 15 4.5 9.2A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 7.5 2.4C19.5 15 12 19.6 12 19.6Z"/>',
    dumbbell: '<path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11"/>',
    bike:     '<circle cx="6.2" cy="16.2" r="3.4"/><circle cx="17.8" cy="16.2" r="3.4"/><path d="M6.2 16.2 10 9.5h4.5l3.3 6.7M10 9.5l2.3 6.7H6.2M13.5 6.8h2.6M8.5 6.8h2.2"/>',
    leaf:     '<path d="M19.5 4.5C12.5 4.5 5.5 7.5 5.5 14.5c0 2 .6 3.5 1.8 4.2 7 0 12.2-5.2 12.2-14.2Z"/><path d="M5 19c2.5-3.2 5.7-5.8 10.5-7.8"/>',
    noSugar:  '<circle cx="12" cy="12" r="8.2"/><path d="M8.8 11.2h6.4v4.6a1 1 0 0 1-1 1H9.8a1 1 0 0 1-1-1ZM10.4 8.2h3.2M5.8 5.8l12.4 12.4"/>',
  };

  /* ---- Backward-compatible emoji migration map ---- */
  App.EMOJI_TO_ICON = {
    '✨': 'sparkle', '📖': 'book', '🏃': 'run', '🧘': 'meditate',
    '💧': 'water', '🗣️': 'speak', '✍️': 'write', '💤': 'sleep',
    '🥗': 'salad', '🚶': 'walk', '🧠': 'brain', '🎸': 'music',
    '🎨': 'palette', '💻': 'code', '🌅': 'sunrise', '🦷': 'tooth',
    '💊': 'pill', '🧹': 'clean', '📵': 'noPhone', '🙏': 'heart',
    '🏋️': 'dumbbell', '🚴': 'bike', '🌿': 'leaf', '🍭': 'noSugar',
  };

  App.resolveIconKey = (val) => {
    if (!val) return 'sparkle';
    if (HABIT_PATHS[val]) return val;
    if (App.EMOJI_TO_ICON[val]) return App.EMOJI_TO_ICON[val];
    return 'sparkle';
  };

  /* ---- Render helpers ---- */
  App.I = (name, size = 18) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI_PATHS[name] || ''}</svg>`;

  App.HI = (key, size = 21) => {
    const safe = App.resolveIconKey(key);
    return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HABIT_PATHS[safe]}</svg>`;
  };

  /* ---- Logotype: `tekrar` (adaptive light/dark text + blue/cyan arrow 'a') ---- */
  App.LOGO_WORD = (height = 28) => {
    const w = Math.round((height * 240) / 72);
    return `<svg class="brand-logo" width="${w}" height="${height}" viewBox="0 0 240 72" role="img" aria-label="tekrar">
      <g fill="currentColor">
        <path d="M21 12.5h5.5a2 2 0 0 1 2 2V26h7.2a2 2 0 0 1 2 2v3.6a2 2 0 0 1-2 2H28.5v13.2c0 2.7 1.3 4 4.1 4h2.5a2 2 0 0 1 2 2V56a2 2 0 0 1-2 2h-3.8c-6.8 0-10.3-3.5-10.3-10.4V33.6h-5a2 2 0 0 1-2-2V28a2 2 0 0 1 2-2h5V14.5a2 2 0 0 1 2-2Z"/>
        <path d="M61 25.2c10 0 16.5 6.8 16.5 16.5 0 .9-.1 1.8-.2 2.6a2 2 0 0 1-2 1.7H52.5c1 3.7 4.2 5.9 8.8 5.9 3.4 0 6.1-1.1 8.4-2.8a1.9 1.9 0 0 1 2.7.4l2 2.6a1.9 1.9 0 0 1-.3 2.7c-3.3 2.7-7.7 4.2-13.1 4.2-10.4 0-17.2-6.9-17.2-16.9 0-9.9 6.8-16.9 17.2-16.9Zm-8.5 14h17c-.6-4.2-3.7-6.9-8.5-6.9-4.7 0-7.7 2.7-8.5 6.9Z"/>
        <path d="M87.5 12.5H93a2 2 0 0 1 2 2v23.6l11.6-11.2a2 2 0 0 1 1.4-.6h6.4a1.5 1.5 0 0 1 1.1 2.6l-12.1 11.4 13 15a1.5 1.5 0 0 1-1.1 2.5h-6.6a2 2 0 0 1-1.6-.8L95 43.3v12.5a2 2 0 0 1-2 2h-5.5a2 2 0 0 1-2-2V14.5a2 2 0 0 1 2-2Z"/>
        <path d="M126 26h5.1a2 2 0 0 1 2 2v3.3c1.9-3.6 5.4-5.7 10.1-5.7h1.4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1.8c-5.8 0-9.3 3.4-9.3 9.7v12.5a2 2 0 0 1-2 2H126a2 2 0 0 1-2-2V28a2 2 0 0 1 2-2Z"/>
        <path d="M204 26h5.1a2 2 0 0 1 2 2v3.3c1.9-3.6 5.4-5.7 10.1-5.7h1.4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1.8c-5.8 0-9.3 3.4-9.3 9.7v12.5a2 2 0 0 1-2 2H204a2 2 0 0 1-2-2V28a2 2 0 0 1 2-2Z"/>
      </g>
      <path d="M 175.64 26.59 A 16.4 16.4 0 1 0 169.50 58.20 C 174.20 58.20 177.20 56.90 179.40 54.60 C 180.60 56.90 183.10 58.20 186.20 58.20 L 187.80 58.20 Q 189.20 58.20 189.20 56.80 L 189.20 54.20 Q 189.20 52.80 187.80 52.50 Q 185.90 52.10 185.90 49.40 L 185.90 42.20 Q 185.90 40.60 184.30 40.60 L 180.70 40.60 Q 179.10 40.60 179.10 42.20 A 9.6 9.6 0 1 1 173.10 32.90 L 171.64 36.52 L 184.79 35.29 L 177.10 22.98 Z" fill="url(#gBrandArrow)"/>
    </svg>`;
  };

  /* ---- Compact Mark (derived directly from the arrow 'a' in logotype) ---- */
  App.LOGO_MARK = (size = 28) =>
    `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <g transform="translate(-147.2 -16.8)"><path d="M 175.64 26.59 A 16.4 16.4 0 1 0 169.50 58.20 C 174.20 58.20 177.20 56.90 179.40 54.60 C 180.60 56.90 183.10 58.20 186.20 58.20 L 187.80 58.20 Q 189.20 58.20 189.20 56.80 L 189.20 54.20 Q 189.20 52.80 187.80 52.50 Q 185.90 52.10 185.90 49.40 L 185.90 42.20 Q 185.90 40.60 184.30 40.60 L 180.70 40.60 Q 179.10 40.60 179.10 42.20 A 9.6 9.6 0 1 1 173.10 32.90 L 171.64 36.52 L 184.79 35.29 L 177.10 22.98 Z" fill="url(#gBrandArrow)"/></g>
    </svg>`;
  App.ICO = new Proxy({}, { get: (_, name) => App.I(String(name), 16) });
})(window.Tekrar);
