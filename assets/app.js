(function () {
  var STATIC = /[?&]static/.test(location.search);
  var CALM = STATIC || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---- круг: клубок успокаивается и дышит ----
  (function () {
    var cv = document.getElementById('calm-canvas'), btn = document.getElementById('calm'), label = document.getElementById('calm-label');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), size = 0, dpr = 1, t0 = performance.now(), calmFrom = t0, first = true, visible = true, raf = 0;
    var ph = []; for (var k = 0; k < 3; k++) { ph.push([1.3 + k * 2.1, 4.2 + k * 1.7, 0.6 + k * 2.9, 2.2 + k * 1.3, 5.1 + k * 0.8]); }
    var cs = getComputedStyle(document.documentElement);
    var lime = cs.getPropertyValue('--lime').trim() || '#C8F03C';
    function fit() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); size = cv.clientWidth;
      cv.width = cv.height = Math.round(size * dpr);
    }
    function draw(now) {
      raf = 0;
      var t = (now - t0) / 1000, dt = (now - calmFrom) / 1000;
      var A = CALM ? 0 : Math.pow(1 - Math.min(1, Math.max(0, (dt - 0.5) / 5.5)), 3);
      if (!first && dt < 0.4) A *= dt / 0.4;
      A = Math.max(A, CALM ? 0 : 0.01);
      var c = (t % 10), inhale = c < 4, b = inhale ? (1 - Math.cos(Math.PI * c / 4)) / 2 : (1 + Math.cos(Math.PI * (c - 4) / 6)) / 2;
      var breath = CALM ? 1 : 0.93 + 0.11 * b;
      if (label) {
        var txt = inhale ? 'вдох' : 'выдох';
        if (label.textContent !== txt) label.textContent = txt;
        label.classList.toggle('show', A < 0.05);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
      var cx = size / 2, cy = size / 2, R = size * 0.37 * breath, N = 320;
      for (var k = 2; k >= 0; k--) {
        var p = ph[k], a = A * (1 + k * 0.22);
        ctx.beginPath();
        for (var i = 0; i <= N; i++) {
          var th = i / N * Math.PI * 2;
          var th2 = th + a * (0.9 * Math.sin(2 * th + p[0] + t * 0.5) + 0.55 * Math.sin(5 * th + p[1] - t * 0.8));
          var r = R * (1 + a * (0.26 * Math.sin(3 * th + p[2] + t * 0.9) + 0.18 * Math.sin(7 * th + p[3] - t * 0.6) + 0.1 * Math.sin(11 * th + p[4] + t * 1.3)));
          var x = cx + r * Math.cos(th2), y = cy + r * Math.sin(th2);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.lineWidth = k === 0 ? 2 : 1;
        ctx.strokeStyle = k === 0 ? lime : 'rgba(169,173,154,' + (k === 1 ? 0.55 : 0.3) + ')';
        ctx.stroke();
      }
      if (!CALM && visible) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    fit(); kick();
    window.addEventListener('resize', function () { fit(); kick(); });
    if (btn) btn.addEventListener('click', function () { first = false; calmFrom = performance.now(); kick(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) kick(); }).observe(cv);
  })();

  // ---- первая фраза для звонка ----
  (function () {
    var pick = document.getElementById('pick'), out = document.getElementById('phrase'), st = document.getElementById('pick-state');
    if (!pick || !out) return;
    var WHO = { son: ['Мой сын', 'm'], daughter: ['Моя дочь', 'f'], husband: ['Мой муж', 'm'], wife: ['Моя жена', 'f'], brother: ['Мой брат', 'm'], other: ['Мой близкий человек', 'm'] };
    var WHAT = { alc: ['пьёт', 'пью'], drug: ['употребляет наркотики', 'употребляю наркотики'], both: ['пьёт и употребляет наркотики', 'пью и употребляю наркотики'] };
    var next = document.getElementById('next'), box = next ? next.parentNode : null;
    function val(n) { var el = pick.querySelector('input[name=' + n + ']:checked'); return el ? el.value : ''; }
    function build() {
      var who = val('who'), what = WHAT[val('what')], s = val('state');
      st.classList.toggle('off', who === 'self');
      if (who === 'self') return ['Позвоните сами. Расскажем, как проходит программа, и ответим на вопросы. Решение остаётся за вами.', '«Здравствуйте. Я ' + what[1] + ' и хочу остановиться. С чего мне начать?»'];
      var w = WHO[who], m = w[1] === 'm';
      var step = s === 'yes' ? (m ? 'Он согласен' : 'Она согласна') + ' — значит, можно приехать вместе, посмотреть дом и обсудить заселение.'
        : s === 'no' ? 'Отказ — обычное начало. Сначала разговор с вами: что говорить и чего не делать, чтобы ' + (m ? 'он согласился' : 'она согласилась') + ' на помощь.'
        : 'Сначала разговор с вами: как начать эту тему дома и что предложить.';
      var tail = s === 'yes' ? (m ? 'Он согласен' : 'Она согласна') + ' на помощь.' : s === 'no' ? 'От помощи ' + (m ? 'он' : 'она') + ' отказывается.' : 'Мы ещё не говорили с ' + (m ? 'ним' : 'ней') + ' об этом.';
      return [step, '«Здравствуйте. ' + w[0] + ' ' + what[0] + '. ' + tail + ' Что нам делать?»'];
    }
    function type() {
      var r = build(); if (next) next.textContent = r[0]; out.textContent = r[1];
      if (box && !CALM) { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); }
    }
    pick.addEventListener('change', type); type();
  })();

  // ---- маршрут на первом экране ----
  (function () {
    var route = document.getElementById('route'); if (!route) return;
    var nodes = route.children, k = CALM ? nodes.length - 1 : 0;
    function set() {
      route.style.setProperty('--k', k);
      for (var i = 0; i < nodes.length; i++) { nodes[i].classList.toggle('done', i < k); nodes[i].classList.toggle('act', i === k); }
    }
    set();
    if (!CALM) setInterval(function () { if (document.hidden) return; k = (k + 1) % nodes.length; set(); }, 1900);
  })();

  // ---- прокрутка: лестница, дверь, рассвет, дни ----
  (function () {
    var root = document.documentElement, stairs = document.getElementById('stairs'), days = document.getElementById('days');
    var progs = document.querySelectorAll('[data-prog]'), dots = [], slots = document.getElementById('slots'), clock = document.getElementById('clock'), daynum = document.getElementById('daynum');
    if (days) { for (var i = 0; i < 35; i++) { var d = document.createElement('i'); days.appendChild(d); dots.push(d); } }
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function prog(el, a, b) { // 0 когда верх блока на высоте a*vh, 1 — на высоте b*vh
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      return clamp((a * vh - r.top) / ((a - b) * vh));
    }
    var tick = false;
    function update() {
      tick = false;
      var max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--sp', max > 0 ? clamp(window.scrollY / max).toFixed(4) : 0);
      for (var i = 0; i < progs.length; i++) {
        var el = progs[i], p = STATIC ? 1 : el.classList.contains('dawn') ? prog(el, 0.95, -0.1) : prog(el, 0.9, 0.25);
        el.style.setProperty('--p', p.toFixed(3));
      }
      if (stairs) {
        var p2 = STATIC ? 1 : prog(stairs, 0.85, 0.2), n = Math.ceil(p2 * 4 - 0.001), ch = stairs.children;
        for (var j = 0; j < ch.length; j++) { ch[j].classList.toggle('on', j < n); ch[j].classList.toggle('cur', j === n - 1); }
      }
      if (slots) {
        var p4 = STATIC ? 0.55 : prog(slots, 0.7, -0.05 - slots.offsetHeight / window.innerHeight + 0.5), sl = slots.children, q = Math.min(sl.length - 1, Math.floor(p4 * sl.length));
        for (var z = 0; z < sl.length; z++) { sl[z].classList.toggle('done', z < q); sl[z].classList.toggle('act', z === q); }
        if (clock) clock.style.setProperty('--p', p4.toFixed(3));
      }
      if (days) {
        var p3 = STATIC ? 0.6 : prog(days, 0.92, 0.3), m = Math.round(p3 * dots.length);
        for (var k = 0; k < dots.length; k++) { dots[k].classList.toggle('on', k < m - 1); dots[k].classList.toggle('cur', k === m - 1); }
        if (daynum) daynum.textContent = Math.max(1, m);
      }
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  })();

  // появление блоков при прокрутке
  var els = document.querySelectorAll('.reveal, .steps');
  document.querySelectorAll('.nots li, .rows .row, .faq details, .step, .incl li').forEach(function (el) {
    el.style.setProperty('--i', Array.prototype.indexOf.call(el.parentNode.children, el));
  });
  if (/[?&]static/.test(location.search)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // цели для Яндекс Метрики (подключается позже; номер счётчика — в METRIKA_ID)
  var METRIKA_ID = null;
  function goal(name) {
    if (METRIKA_ID && typeof window.ym === 'function') window.ym(METRIKA_ID, 'reachGoal', name);
  }
  document.querySelectorAll('[data-goal]').forEach(function (a) {
    a.addEventListener('click', function () { goal(a.getAttribute('data-goal')); });
  });

  // быстрый выход: заменяет страницу в истории вкладки
  var exit = document.getElementById('exit');
  if (exit) exit.addEventListener('click', function () { window.location.replace('https://ya.ru/'); });

  // маска телефона
  var phone = document.getElementById('f-phone');
  function digits(v) { return v.replace(/\D/g, ''); }
  if (phone) {
    phone.addEventListener('input', function () {
      var d = digits(phone.value);
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var out = '+7';
      if (d.length > 1) out += ' ' + d.slice(1, 4);
      if (d.length > 4) out += ' ' + d.slice(4, 7);
      if (d.length > 7) out += '-' + d.slice(7, 9);
      if (d.length > 9) out += '-' + d.slice(9, 11);
      phone.value = out;
    });
  }

  // форма обратного звонка
  // FORM_ENDPOINT — адрес обработчика на хостинге; пока не задан, заявка никуда не уходит
  var FORM_ENDPOINT = null;
  var form = document.getElementById('callback');
  var msg = document.getElementById('form-msg');
  function say(text, err) { msg.textContent = text; msg.classList.toggle('err', !!err); }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var d = digits(form.elements.phone.value);
      if (!name) { say('Напишите, как к вам обращаться.', true); form.elements.name.focus(); return; }
      if (d.length !== 11) { say('Проверьте номер: нужно 11 цифр.', true); form.elements.phone.focus(); return; }
      if (!form.elements.consent.checked) { say('Отметьте согласие на обработку данных — без него мы не можем принять заявку.', true); return; }
      if (!FORM_ENDPOINT) {
        say('Черновик сайта: форма ещё не подключена. Позвоните по номеру +7 929 261-69-99.', true);
        return;
      }
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true;
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, phone: '+' + d, page: location.pathname })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say('Заявка принята. Перезвоним вам.');
        goal('form_sent');
      }).catch(function () {
        say('Не получилось отправить. Позвоните по номеру +7 929 261-69-99.', true);
      }).then(function () { btn.disabled = false; });
    });
  }

  // пометки черновика
  var draft = document.getElementById('draft');
  if (draft) draft.addEventListener('click', function () {
    var clean = document.body.classList.toggle('clean');
    draft.textContent = clean ? 'Показать пометки' : 'Скрыть пометки';
  });
})();
