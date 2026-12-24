/* =========================================================
   Constants: Storage key, Neutralized palette, Categories,
   Habit icon keys, Day order & Quotes
   ========================================================= */
window.Tekrar = window.Tekrar || {};

Tekrar.CONST = {
  STORAGE_KEY: 'tekrar.v2',
  LEGACY_KEY: 'aeen.v2',
  DAY_ORDER: [6, 0, 1, 2, 3, 4, 5], // Saturday -> Friday

  // Muted, neutral-friendly habit accent palette
  PAL: [
    '#3BA8A0', // muted teal
    '#5B82C4', // slate blue
    '#8B7BB8', // dusty indigo
    '#6B9E78', // sage green
    '#C89B4B', // muted amber
    '#C46C7B', // muted rose
    '#C48363', // soft terracotta
    '#6D8EA0', // steel blue
  ],

  CATS: [
    { k: 'fitness', c: '#3BA8A0' },
    { k: 'growth',  c: '#5B82C4' },
    { k: 'mind',    c: '#8B7BB8' },
    { k: 'creative',c: '#C48363' },
    { k: 'life',    c: '#6B9E78' },
  ],

  // 24 custom SVG habit icon keys (replacing all emojis)
  HABIT_ICON_KEYS: [
    'sparkle', 'book', 'run', 'meditate', 'water', 'speak',
    'write', 'sleep', 'salad', 'walk', 'brain', 'music',
    'palette', 'code', 'sunrise', 'tooth', 'pill', 'clean',
    'noPhone', 'heart', 'dumbbell', 'bike', 'leaf', 'noSugar',
  ],

  QUOTES: [
    {
      fa: { t: 'ما همان چیزی هستیم که بارها انجام می‌دهیم؛ پس برتری یک عمل نیست، یک عادت است.', a: 'ارسطو' },
      en: { t: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', a: 'Aristotle' },
    },
    {
      fa: { t: 'آب کم جو، تشنگی آور به دست — که تشنگی، کلیدِ رسیدن است.', a: 'مولانا' },
      en: { t: 'Seek less the water; earn the thirst — for thirst is the key to arrival.', a: 'Rumi' },
    },
    {
      fa: { t: 'قطره‌ها جمع می‌شوند و دریا می‌سازند؛ کوچک شروع کن، اما هر روز.', a: 'ضرب‌المثل' },
      en: { t: 'Drops gather and become the sea; start small, but start every day.', a: 'Proverb' },
    },
    {
      fa: { t: 'استمرار، پلِ میان رؤیا و واقعیت است؛ تکرارِ امروز، نتیجهٔ فردا.', a: 'تکرار' },
      en: { t: 'Consistency is the bridge between dreams and reality; today’s repetition is tomorrow’s result.', a: 'Tekrar' },
    },
    {
      fa: { t: 'درختِ صبر، میوه‌ای شیرین‌تر از شتاب دارد.', a: 'حکمت' },
      en: { t: 'The tree of patience bears sweeter fruit than haste.', a: 'Wisdom' },
    },
  ],
};

Tekrar.catColor = (k) => {
  const found = Tekrar.CONST.CATS.find((c) => c.k === k);
  return found ? found.c : '#98A3B6';
};
