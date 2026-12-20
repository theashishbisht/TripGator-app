// Page themes: 5 light, 5 dark. The choice stays in this browser. With no choice yet, the page follows the
// system: Warm Paper Indigo by day, Warm Charcoal Amber (closest to the app's orange dark look) at night.
// Loaded in <head> so the colours are set before the page draws.
(function () {
  var THEMES = [
    { name: 'Warm Paper Indigo', mode: 'light', bg: '#F9F8F4', surface: '#FFFFFF', surfaceAlt: '#EFECE4', primary: '#3D52D5', primarySoft: '#E8ECFA', onPrimary: '#FFFFFF', accent: '#2A7F62', accentSoft: '#E2F3EC', text: '#1A1D24', textMuted: '#5A6070', border: '#E2DFD7', headerBg: 'rgba(255,255,255,.86)' },
    { name: 'Sage Mist', mode: 'light', bg: '#F4F7F4', surface: '#FCFDFC', surfaceAlt: '#E7EFE8', primary: '#246B5C', primarySoft: '#DFEFEA', onPrimary: '#FFFFFF', accent: '#3B8C6E', accentSoft: '#E0F2EA', text: '#18241E', textMuted: '#53665D', border: '#D7E3DA', headerBg: 'rgba(252,253,252,.88)' },
    { name: 'Soft Sand Teal', mode: 'light', bg: '#FAF6F0', surface: '#FFFDF9', surfaceAlt: '#F0E8DC', primary: '#2E668A', primarySoft: '#E2EEF5', onPrimary: '#FFFFFF', accent: '#2B7A69', accentSoft: '#E1F1ED', text: '#241F1B', textMuted: '#695E54', border: '#E4D9C8', headerBg: 'rgba(255,253,249,.88)' },
    { name: 'Cloud Slate', mode: 'light', bg: '#F3F6FA', surface: '#FFFFFF', surfaceAlt: '#E5ECF5', primary: '#2B6CB0', primarySoft: '#E1EEF9', onPrimary: '#FFFFFF', accent: '#2D8A6E', accentSoft: '#E0F2EC', text: '#16202C', textMuted: '#55657A', border: '#D6E0EC', headerBg: 'rgba(255,255,255,.88)' },
    { name: 'Porcelain Rose', mode: 'light', bg: '#FAF6F7', surface: '#FFFFFF', surfaceAlt: '#F2E9EC', primary: '#9B4D6B', primarySoft: '#F6E6EC', onPrimary: '#FFFFFF', accent: '#2D7D63', accentSoft: '#E2F2EC', text: '#241B1F', textMuted: '#6D5B63', border: '#E7DADF', headerBg: 'rgba(255,255,255,.88)' },
    { name: 'Midnight Slate', mode: 'dark', bg: '#111622', surface: '#1A2233', surfaceAlt: '#232D42', primary: '#7A93FF', primarySoft: '#232E52', onPrimary: '#0D1117', accent: '#4CC99B', accentSoft: '#1B3830', text: '#E8ECF4', textMuted: '#96A1B8', border: '#2B364F', headerBg: 'rgba(26,34,51,.86)' },
    { name: 'Warm Charcoal Amber', mode: 'dark', bg: '#171614', surface: '#22201D', surfaceAlt: '#2D2A26', primary: '#E08B55', primarySoft: '#3B291E', onPrimary: '#141210', accent: '#5CAEA3', accentSoft: '#1F3633', text: '#EFECE6', textMuted: '#A69E92', border: '#36322D', headerBg: 'rgba(34,32,29,.88)' },
    { name: 'Deep Forest Sage', mode: 'dark', bg: '#111916', surface: '#1A2621', surfaceAlt: '#22332C', primary: '#5EC2A3', primarySoft: '#1E3830', onPrimary: '#0E1714', accent: '#8AD4B9', accentSoft: '#1F3B31', text: '#E5EFEA', textMuted: '#93ABA0', border: '#293B34', headerBg: 'rgba(26,38,33,.88)' },
    { name: 'Obsidian Indigo', mode: 'dark', bg: '#15141E', surface: '#201E2C', surfaceAlt: '#2B283B', primary: '#9B8CFF', primarySoft: '#2E294D', onPrimary: '#12101C', accent: '#5AC4A0', accentSoft: '#1D3830', text: '#ECEAF5', textMuted: '#A19CB8', border: '#36324A', headerBg: 'rgba(32,30,44,.88)' },
    { name: 'Espresso Sand', mode: 'dark', bg: '#1A1614', surface: '#26201D', surfaceAlt: '#332B27', primary: '#D9A773', primarySoft: '#3D3024', onPrimary: '#1A1512', accent: '#76B89A', accentSoft: '#23382F', text: '#F2ECE6', textMuted: '#AE9F93', border: '#3D342F', headerBg: 'rgba(38,32,29,.88)' }
  ];
  var VARS = { bg: '--bg', surface: '--surface', surfaceAlt: '--surface-alt', primary: '--primary', primarySoft: '--primary-soft', onPrimary: '--on-primary',
               accent: '--accent', accentSoft: '--accent-soft', text: '--text', textMuted: '--text-muted', border: '--border', headerBg: '--header-bg' };
  var KEY = 'review-theme';
  var root = document.documentElement;
  var active = 0;

  function saved() {
    try { var i = THEMES.findIndex(function (t) { return t.name === localStorage.getItem(KEY); }); if (i >= 0) return i; } catch (e) {}
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 6 : 0;
  }

  function apply(i, remember) {
    active = i;
    var t = THEMES[i];
    Object.keys(VARS).forEach(function (k) { root.style.setProperty(VARS[k], t[k]); });
    root.setAttribute('data-mode', t.mode);
    if (remember) { try { localStorage.setItem(KEY, t.name); } catch (e) {} }
    var dot = document.getElementById('active-swatch'), name = document.getElementById('active-theme-name');
    if (dot) dot.style.background = t.primary;
    if (name) name.textContent = t.name;
    render();
  }

  function render() {
    ['light', 'dark'].forEach(function (mode) {
      var list = document.getElementById(mode + '-theme-list');
      if (!list) return;
      list.innerHTML = '';
      THEMES.forEach(function (t, i) {
        if (t.mode !== mode) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'theme-option' + (i === active ? ' active' : '');
        b.setAttribute('role', 'menuitemradio');
        b.setAttribute('aria-checked', String(i === active));
        b.innerHTML = '<span>' + t.name + '</span><span class="mini-dots"><span style="background:' + t.bg + '"></span><span style="background:' +
          t.primary + '"></span><span style="background:' + t.accent + '"></span></span>';
        b.addEventListener('click', function () { apply(i, true); close(); });
        list.appendChild(b);
      });
    });
  }

  function close() {
    var pop = document.getElementById('theme-popover'), trig = document.getElementById('theme-trigger');
    if (pop) pop.classList.remove('open');
    if (trig) trig.setAttribute('aria-expanded', 'false');
  }

  apply(saved(), false);

  document.addEventListener('DOMContentLoaded', function () {
    var pop = document.getElementById('theme-popover'), trig = document.getElementById('theme-trigger');
    apply(active, false);
    if (!pop || !trig) return;
    trig.addEventListener('click', function (e) {
      e.stopPropagation();
      trig.setAttribute('aria-expanded', String(pop.classList.toggle('open')));
    });
    document.addEventListener('click', function (e) { if (!pop.contains(e.target) && !trig.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.getElementById('theme-next-btn').addEventListener('click', function () { apply((active + 1) % THEMES.length, true); });
  });
})();
