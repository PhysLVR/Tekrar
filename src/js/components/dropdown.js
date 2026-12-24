/* =========================================================
   Tekrar Custom Dropdown Component
   Enhances any <select> element into a styled, accessible,
   keyboard-friendly custom dropdown synced with the DOM.
   ========================================================= */
(function (App) {
  'use strict';

  let openDd = null;

  function closeAll(except) {
    if (openDd && openDd !== except) {
      openDd.classList.remove('open');
      const b = openDd.querySelector('.tk-dd-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
      openDd = null;
    }
  }

  function enhanceSelect(sel) {
    if (!sel || sel.dataset.tkEnhanced === '1') return null;
    sel.dataset.tkEnhanced = '1';

    const wrap = document.createElement('div');
    wrap.className = 'tk-dd' + (sel.classList.contains('f-in') ? ' is-block' : '');

    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.style.position = 'absolute';
    sel.style.opacity = '0';
    sel.style.pointerEvents = 'none';
    sel.style.width = '1px';
    sel.style.height = '1px';
    sel.tabIndex = -1;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tk-dd-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    if (sel.getAttribute('aria-label')) {
      btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
    }

    const menu = document.createElement('div');
    menu.className = 'tk-dd-menu';
    menu.setAttribute('role', 'listbox');

    function sync() {
      const opts = Array.from(sel.options);
      const active = opts.find((o) => o.value === sel.value) || opts[0];
      btn.innerHTML = `<span>${App.esc ? App.esc(active ? active.textContent : '') : (active ? active.textContent : '')}</span><span class="tk-dd-chev">${(App.ICO && App.ICO.chevDown) || '▾'}</span>`;
      menu.innerHTML = opts.map((o) => {
        const on = o.value === sel.value;
        return `<button type="button" role="option" aria-selected="${on}" class="tk-dd-item ${on ? 'on' : ''}" data-val="${App.esc ? App.esc(o.value) : o.value}">
          <span>${App.esc ? App.esc(o.textContent) : o.textContent}</span>
          ${on ? `<span class="tk-dd-check">${(App.ICO && App.ICO.check) || '✓'}</span>` : ''}
        </button>`;
      }).join('');
    }

    sync();
    wrap.appendChild(btn);
    wrap.appendChild(menu);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains('open');
      closeAll(wrap);
      wrap.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      openDd = willOpen ? wrap : null;
    });

    menu.addEventListener('click', (e) => {
      const item = e.target.closest('.tk-dd-item');
      if (!item) return;
      e.stopPropagation();
      const val = item.dataset.val;
      if (sel.value !== val) {
        sel.value = val;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      sync();
      closeAll();
      btn.focus();
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!wrap.classList.contains('open')) {
          btn.click();
        }
        const first = menu.querySelector('.tk-dd-item.on') || menu.querySelector('.tk-dd-item');
        if (first) first.focus();
      } else if (e.key === 'Escape') {
        closeAll();
      }
    });

    menu.addEventListener('keydown', (e) => {
      const items = Array.from(menu.querySelectorAll('.tk-dd-item'));
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === 'Escape') {
        closeAll();
        btn.focus();
      }
    });

    sel.addEventListener('change', sync);
    wrap._sync = sync;
    return wrap;
  }

  function enhanceAll(root) {
    const scope = root || document;
    scope.querySelectorAll('select:not([data-tk-native])').forEach(enhanceSelect);
  }

  function init() {
    document.addEventListener('click', () => closeAll());
    // Auto-enhance dynamically rendered selects (toolbar, modals, etc.)
    enhanceAll(document);
    if ('MutationObserver' in window) {
      let raf = 0;
      const mo = new MutationObserver(() => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          enhanceAll(document);
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  App.Dropdown = { enhanceSelect, enhanceAll, closeAll, init };
})(window.Tekrar = window.Tekrar || {});
