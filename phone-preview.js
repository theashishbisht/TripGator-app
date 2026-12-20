// Lightweight controller for the app-accurate Phone Preview (Galaxy S25 Ultra & iPhone 16 Pro).
(function () {
  var stage = document.getElementById('pp-stage');
  if (!stage) return;

  var toastTimer = null;

  function setPressed(sel, attr, val) {
    document.querySelectorAll(sel).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute(attr) === val ? 'true' : 'false');
    });
  }

  function toast(msg) {
    stage.querySelectorAll('.pp-toast').forEach(function (el) {
      el.textContent = msg;
      el.classList.add('show');
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      stage.querySelectorAll('.pp-toast').forEach(function (el) { el.classList.remove('show'); });
    }, 1500);
  }

  function setDevice(d) {
    stage.setAttribute('data-device', d);
    setPressed('[data-pp-device]', 'data-pp-device', d);
  }

  function setTab(t) {
    stage.setAttribute('data-tab', t);
    setPressed('[data-pp-tab]', 'data-pp-tab', t);
  }

  function setTheme(theme) {
    stage.setAttribute('data-app-theme', theme);
    stage.querySelectorAll('.phone').forEach(function (p) {
      p.classList.toggle('dark', theme === 'dark');
    });
    stage.querySelectorAll('.phone-status .pp-clock').forEach(function (c) {
      c.textContent = theme === 'dark' ? '21:15' : '18:33';
    });
    setPressed('[data-pp-theme]', 'data-pp-theme', theme);
  }

  document.querySelectorAll('[data-pp-device]').forEach(function (b) {
    b.addEventListener('click', function () { setDevice(b.getAttribute('data-pp-device')); });
  });
  document.querySelectorAll('[data-pp-tab]').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-pp-tab')); });
  });
  document.querySelectorAll('[data-pp-theme]').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(b.getAttribute('data-pp-theme')); });
  });
  stage.querySelectorAll('.nav button[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
  });

  // Simple feedback for interactive chips inside the app screens
  var icons = [
    { g: '&#8625;', name: 'Turn right', code: 'Code 0x15 · 6 of 46', d: '250 m' },
    { g: '&#8624;', name: 'Turn left', code: 'Code 0x14 · 5 of 46', d: '180 m' },
    { g: '&uarr;', name: 'Straight', code: 'Code 0x12 · 2 of 46', d: '400 m' },
    { g: '&#8635;', name: 'Roundabout', code: 'Code 0x1C · 12 of 46', d: '120 m' }
  ];
  var iconIdx = 0;

  stage.querySelectorAll('[data-pp-action]').forEach(function (el) {
    el.addEventListener('click', function () {
      var a = el.getAttribute('data-pp-action');
      if (a === 'ride') { setTab('ride'); toast('Loaded Weekend ride'); }
      else if (a === 'end') { toast('Navigation ended'); }
      else if (a === 'voice') { toast('Voice guidance toggled'); }
      else if (a === 'locate') { toast('Centered on GPS'); }
      else if (a === 'reconnect') { toast('Reconnecting to RE_DISP...'); }
      else if (a === 'nextIcon') {
        iconIdx = (iconIdx + 1) % icons.length;
        var it = icons[iconIdx];
        stage.querySelectorAll('.pp-pod-g').forEach(function (x) { x.innerHTML = it.g; });
        stage.querySelectorAll('.pp-pod-d').forEach(function (x) { x.textContent = it.d; });
        stage.querySelectorAll('.pp-mini-g').forEach(function (x) { x.innerHTML = it.g; });
        stage.querySelectorAll('.pp-mini-name').forEach(function (x) { x.textContent = it.name; });
        stage.querySelectorAll('.pp-mini-code').forEach(function (x) { x.textContent = it.code; });
        toast('Showing: ' + it.name);
      } else if (a === 'toggleDark') {
        setTheme(stage.getAttribute('data-app-theme') === 'dark' ? 'light' : 'dark');
      }
    });
  });
})();
