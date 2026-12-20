// TripGator website: interactive "Install on iPhone" guide (docs/index.html #ios-flow).
// A flowchart (boxes, arrows, the AltStore / SideStore branch and the weekly refresh loop) drives a step card.
// Tap a box to open that step. Without JavaScript the steps simply show as a list.
(function () {
  var root = document.getElementById('ios-flow');
  if (!root) return;
  var steps = Array.prototype.slice.call(root.querySelectorAll('.flow-step'));
  var chart = root.querySelector('.flow-chart');
  var count = root.querySelector('.flow-count');
  var back = root.querySelector('[data-act="back"]');
  var next = root.querySelector('[data-act="next"]');
  var note = root.querySelector('.flow-note');
  var KEY = 'tg-ios-flow';
  var state = { step: 0, tool: 'altstore', pc: 'win' };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) for (var k in state) if (k in saved) state[k] = saved[k]; } catch (e) {}
  if (!(state.step >= 0 && state.step < steps.length)) state.step = 0;

  var isIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  root.classList.add('wizard', isIos ? 'is-ios' : 'not-ios');
  chart.hidden = false;
  chart.insertAdjacentHTML('afterend', '<p class="fc-hint">\u2039 Swipe the flowchart \u00B7 tap a box to open that step \u203A</p>');
  root.querySelector('.flow-nav').hidden = false;

  // ---------------------------------------------------------------- the flowchart
  // One box per step after the first; the first step is the decision with its two branches.
  var sub = {
    1: function () {
      if (state.tool === 'sidestore') return 'SideStore guide, pairing file';
      return state.pc === 'mac' ? 'AltServer for Mac' : 'iTunes, iCloud, AltServer';
    },
    2: function () { return (state.tool === 'sidestore' ? 'SideStore' : 'AltStore') + ' on the iPhone'; },
    3: function () { return 'Trust Apple ID, Developer Mode'; },
    4: function () { return 'TripGator.ipa in Safari'; },
    5: function () { return 'My Apps \u2192 +'; },
    6: function () { return 'Allow Bluetooth, type the PIN'; },
    7: function () { return 'Refresh All before 7 days'; }
  };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function arrow() { return el('span', 'fc-arrow', ''); }

  var nodes = [];
  var decision = el('button', 'fc-node fc-decision', '<span class="fc-diamond" aria-hidden="true"></span><span class="fc-text"><b>Choose</b><small>Refresh with a computer or without?</small></span>');
  decision.type = 'button';
  decision.addEventListener('click', function () { go(0, true); });
  chart.appendChild(decision);
  nodes[0] = decision;

  var branch = el('div', 'fc-branch', '');
  [['altstore', 'AltStore', 'with a computer'], ['sidestore', 'SideStore', 'iPhone only']].forEach(function (b) {
    var btn = el('button', 'fc-choice', '<b>' + b[1] + '</b><small>' + b[2] + '</small>');
    btn.type = 'button';
    btn.setAttribute('data-set', 'tool');
    btn.setAttribute('data-val', b[0]);
    branch.appendChild(btn);
  });
  chart.appendChild(branch);

  for (var i = 1; i < steps.length; i++) {
    chart.appendChild(arrow());
    var n = el('button', 'fc-node', '<span class="fc-num">' + (i + 1) + '</span><span class="fc-text"><b>' +
      steps[i].getAttribute('data-title') + '</b><small></small></span>');
    n.type = 'button';
    (function (idx) { n.addEventListener('click', function () { go(idx, true); }); })(i);
    chart.appendChild(n);
    nodes[i] = n;
  }
  var loop = el('button', 'fc-loop', '<span>\u21BA every 7 days, back to Install</span>');
  loop.setAttribute('aria-label', 'Every 7 days, refresh: back to Install');
  loop.type = 'button';
  loop.addEventListener('click', function () { go(5, true); });
  chart.appendChild(loop);

  // The loop line runs under the row from the middle of Refresh back to the middle of Install.
  function placeLoop() {
    var from = nodes[5], to = nodes[steps.length - 1];
    var l = from.offsetLeft + from.offsetWidth / 2, r = to.offsetLeft + to.offsetWidth / 2;
    loop.style.left = l + 'px';
    loop.style.width = (r - l) + 'px';
  }
  window.addEventListener('resize', placeLoop);

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function render() {
    root.setAttribute('data-tool', state.tool);
    root.setAttribute('data-pc', state.pc);
    steps.forEach(function (s, i) { s.classList.toggle('on', i === state.step); });
    nodes.forEach(function (n, i) {
      n.classList.toggle('done', i < state.step);
      n.classList.toggle('on', i === state.step);
      n.setAttribute('aria-current', i === state.step ? 'step' : 'false');
      var s = n.querySelector('small');
      if (sub[i] && s) s.textContent = sub[i]();
    });
    root.querySelectorAll('.pick, .fc-choice').forEach(function (p) {
      var on = state[p.getAttribute('data-set')] === p.getAttribute('data-val');
      p.classList.toggle('on', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    branch.classList.toggle('done', state.step > 0);
    loop.classList.toggle('on', state.step === steps.length - 1);
    count.textContent = 'Step ' + (state.step + 1) + ' of ' + steps.length;
    back.disabled = state.step === 0;
    next.textContent = state.step === steps.length - 1 ? 'Start over' : 'Next \u2192';
    placeLoop();
    // When the chart scrolls sideways (phones), keep the current box in view.
    var cur = nodes[state.step];
    if (cur && chart.scrollWidth > chart.clientWidth + 4) {
      chart.scrollTo({ left: cur.offsetLeft - chart.clientWidth / 2 + cur.offsetWidth / 2, behavior: 'smooth' });
    }
  }

  function go(i, focus) {
    state.step = Math.max(0, Math.min(steps.length - 1, i));
    save(); render();
    if (focus) {
      var h = steps[state.step].querySelector('h3');
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      var top = root.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !root.contains(t)) return;
    var set = t.getAttribute('data-set');
    if (set) { state[set] = t.getAttribute('data-val'); save(); render(); return; }
    switch (t.getAttribute('data-act')) {
      case 'back': go(state.step - 1, true); break;
      case 'next': go(state.step === steps.length - 1 ? 0 : state.step + 1, true); break;
      case 'copy': copyLink(); break;
      case 'share': navigator.share({ title: 'TripGator for iPhone', url: pageUrl() }).catch(function () {}); break;
      case 'remind': reminder(); break;
    }
  });

  function pageUrl() { return location.href.split('#')[0] + '#iphone'; }
  function say(msg) { if (note) note.textContent = msg; }
  function copyLink() {
    var url = pageUrl();
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say('Link copied. Send it to your iPhone and open it in Safari.'); }, function () { say(url); });
    else say(url);
  }
  if (navigator.share) root.querySelector('[data-act="share"]').hidden = false;

  // A weekly calendar event, 6 days from now, so the app is refreshed before the 7-day limit.
  function reminder() {
    var d = new Date(Date.now() + 6 * 864e5); d.setHours(19, 0, 0, 0);
    function f(x) { return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    var end = new Date(d.getTime() + 15 * 6e4);
    var app = state.tool === 'sidestore' ? 'SideStore' : 'AltStore';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TripGator//Refresh reminder//EN', 'BEGIN:VEVENT',
      'UID:tripgator-refresh-' + Date.now() + '@tripgator', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DTEND:' + f(end),
      'RRULE:FREQ=WEEKLY', 'SUMMARY:Refresh TripGator in ' + app,
      'DESCRIPTION:Open ' + app + ' > My Apps > Refresh All' + (app === 'AltStore' ? ' (AltServer running on the same Wi-Fi).' : '.'),
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Refresh TripGator', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'TripGator-refresh.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  render();
})();
