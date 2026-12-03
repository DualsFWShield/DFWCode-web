/**
 * dfws-bridge.js — DFWS-Core Integration Bridge for DFWCode Studio
 */

const CDN_BASE = (typeof window !== 'undefined' && window.__DFWS_CDN_BASE__)
  ? String(window.__DFWS_CDN_BASE__).replace(/\/+$/, '')
  : 'https://ui.dualsfwshield.be/DFWS-Core';

const [{ DFWSEngine }, { DFWSShell }] = await Promise.all([
  import(`${CDN_BASE}/js/dfws-engine.js`),
  import(`${CDN_BASE}/js/dfws-shell.js`)
]);

function syncThemeMeta(state) {
  if (!state) return;
  const meta = document.getElementById('meta-theme-color');
  if (meta && state.colors?.['--dfws-bg']) {
    meta.setAttribute('content', state.colors['--dfws-bg']);
  }
}

const initialState = DFWSEngine.init({
  appId: 'dfwcode',
  defaultStyle: 'standard',
  defaultPreset: 'iris-void',
  accentColor: '#8b5cf6',
  syncHubUrl: `${CDN_BASE}/sync-hub.html`
});

syncThemeMeta(initialState);
DFWSEngine.onChange(syncThemeMeta);

DFWSShell.init({
  appId: 'dfwcode',
  registryUrl: `${CDN_BASE}/apps-registry.json`
});

DFWSEngine.registerGlassTargets([
  { selector: '.sidebar', kind: 'bar', depth: 11, strength: 52, chromaticAberration: 2, blur: 2.5, saturate: 1.75, brightness: 1.05 },
  { selector: '.actions', kind: 'bar', depth: 11, strength: 56, chromaticAberration: 3, blur: 2.5, saturate: 1.78, brightness: 1.06 },
  { selector: '.modal', kind: 'modal', depth: 14, strength: 64, chromaticAberration: 3, blur: 3.5, saturate: 1.8, brightness: 1.05 }
]);

const sidebarEl = document.querySelector('.sidebar');
if (sidebarEl) {
  DFWSShell.attachSlidingPill(sidebarEl, {
    itemSelector: '.nav-item',
    activeClass: 'active',
    pillClass: 'dfws-nav-pill'
  });
}

function bindAction(el, handler) {
  if (!el) return;
  el.addEventListener('click', (e) => {
    e.preventDefault();
    handler();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler();
    }
  });
}

bindAction(document.getElementById('btn-dfwcode-switcher'), () => {
  DFWSShell.openAppSwitcher();
});

bindAction(document.getElementById('btn-dfwcode-appearance'), () => {
  const overlay = DFWSShell.openModal({
    title: 'Apparence & Thème DFWCode',
    content: '<div id="dfwcode-dfws-panel"></div>',
    footer: '<button type="button" class="dfws-btn dfws-btn--primary dfws-btn--sm" data-dfws-modal-close>Fermer</button>',
    size: 'lg'
  });
  const mount = overlay?.querySelector('#dfwcode-dfws-panel');
  if (mount) {
    DFWSEngine.renderSettingsPanel(mount, {
      onToast: (msg, type) => DFWSShell.toast(msg, { type })
    });
  }
});
