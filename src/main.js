/* =========================================================
   Tekrar · Vite Entry Point
   Imports design system, Lector themes, wallpapers,
   Promptam live canvas modules, Homepage & App modules
   ========================================================= */

// Styles
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/views.css';
import './styles/overlays.css';
import './styles/wallpapers.css';
import './styles/settings.css';
import './styles/home.css';
import './styles/search-page.css';

// Core Tekrar Modules (strict initialization order)
import './js/constants.js';
import './js/utils.js';
import './js/icons.js';
import './js/i18n.js';
import './js/state.js';
import './js/storage.js';
import './js/drive-sync.js';
import './js/audio.js';
import './js/fx.js';

// Wallpapers: Promptam live modules + unified engine (Lector + Promptam)
import './js/wallpapers/canvas.js';
import './js/wallpapers/live-koi-pond.js';
import './js/wallpapers/live-particles.js';
import './js/wallpapers/live-constellation.js';
import './js/wallpapers/live-flow.js';
import './js/wallpapers/live-circuit.js';
import './js/wallpapers/engine.js';

// UI Components
import './js/components/toast.js';
import './js/components/dropdown.js';
import './js/components/chrome.js';
import './js/components/today.js';
import './js/components/week.js';
import './js/components/stats.js';
import './js/components/drawer.js';
import './js/components/sheet.js';
import './js/components/modal.js';
import './js/components/settings.js';
import './js/components/search-page.js';
import './js/components/home.js';

// Actions, Events & Bootstrap
import './js/actions.js';
import './js/events.js';
import './js/main.js';

// DEV-only Hybrid Search Lab GUI (excluded from production builds)
if (import.meta.env.DEV) {
  import('./styles/dev-search-gui.css');
  import('./js/components/dev-search-gui.js');
}
