(function () {
  'use strict';
  var root = document.getElementById('ld');
  if (!root || !window.fetch || !window.Promise) return;
  var box = root.querySelector('.ld-box'), D, SRC = root.getAttribute('data-src') || '', YM = +(root.getAttribute('data-ym') || 0), goalN = null, TEL = root.getAttribute('data-tel') || '', TELS = root.getAttribute('data-tels') || '', MAINS = '', DOCS = root.getAttribute('data-docs');
  function own(t) { return t && MAINS ? String(t).split(MAINS).join(TELS) : t; }
  function goal(n) { if (!YM || typeof window.ym !== 'function' || (n && n === goalN)) return; goalN = n || null; try { window.ym(YM, 'reachGoal', 'zayavka'); } catch (e) {} }
  if (!/^https?:\/\/[a-z0-9.:-]+\/$/.test(SRC)) return;
  if (DOCS == null || !/^\/otogrevavto55-test\/$/.test(DOCS)) DOCS = SRC;

  var NB = ' ';
  var KEYS = [['none', 'Тишина'], ['click', 'Щёлкает'], ['turn', 'Крутит, но не заводится'], ['unknown', 'Не знаю']];
  var LAST = [['today', 'Сегодня'], ['yesterday', 'Вчера'], ['days', '2–3 дня назад'], ['long', 'Больше 3 дней назад']];
  var AREAS = [['city', 'В городе'], ['out', 'За городом']];
  var WHEN = [['now', 'Сегодня, как можно скорее'], ['tomorrow', 'Завтра']];
  var SLOTS = null;
  var PRE = '+7 ';
  var VIA = [['call', 'Позвонить'], ['max', 'Написать в Max']];
  var S, step, busy, note, lastBtn, byKey, hideT, shown, busyAt = Date.now();

  function reset() { S = { kind: '', idx: null, what: '', key: '', last: '', car: '', area: '', street: '', house: '', mark: '', when: 'now', slot: '', name: '', phone: PRE, via: 'call', agree: false, site: '' }; step = 0; busy = false; note = ''; }
  reset();

  function h(tag, attrs) {
    var el = document.createElement(tag), k, i, kid;
    for (k in attrs || {}) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'class') el.className = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) { kid = arguments[i]; if (Array.isArray(kid)) kid.forEach(function (x) { if (x) el.appendChild(x); }); else if (kid) el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid); }
    return el;
  }
  function fill(el) { var i, kid; while (el.firstChild) el.removeChild(el.firstChild); for (i = 1; i < arguments.length; i++) { kid = arguments[i]; if (kid) el.appendChild(kid); } }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB); }
  function frostLive() { return D.frost.on && (!D.frost.until || D.frost.until * 1000 > Date.now()); }
  function quote() {
    if (S.idx == null || S.idx < 0) return null;
    var x = D[S.kind][S.idx], tm = S.when === 'tomorrow', fr = !tm && frostLive() && x.fp > x.p;
    return { title: x.w || x.t, price: fr ? x.fp : x.p, from: fr ? false : (tm || x.f), unit: x.u, frost: fr, note: fr ? D.frost.note : x.s, warn: x.w ? [x.wh, x.wn] : null, tomorrow: tm };
  }
  function priceText(q) { return (q.from ? 'от' + NB : '') + money(q.price) + NB + '₽' + (q.unit ? NB + q.unit : ''); }
  function seen(q) { return (q ? q.price : 0) + ':' + (q && q.frost ? 1 : 0) + ':' + (q && q.from ? 1 : 0) + ':' + (S.area === 'out' ? D.km : 0); }
  function tel10(s) { return telRest(String(s), { ate: true }); }

  function chips(list, key, after) {
    return h('div', { class: 'ld-chips', role: 'group' }, list.map(function (o) {
      return h('button', { class: 'ld-chip', type: 'button', 'data-k': key + ':' + o[0], 'aria-pressed': String(S[key] === o[0]), text: o[1], onclick: function (e) { S[key] = o[0]; note = ''; if (after) after(); else draw(); refocus(e, key + ':' + o[0]); } });
    }));
  }
  function slots() { var g = chips(SLOTS, 'slot'); g.className += ' ld-slots'; return g; }
  function slotText() { var i; for (i = 0; SLOTS && i < SLOTS.length; i++) if (SLOTS[i][0] === S.slot) return SLOTS[i][1].charAt(0).toLowerCase() + SLOTS[i][1].slice(1); return ''; }
  function takeSlots(a) {
    var r = [], i, x;
    if (!Array.isArray(a) || a.length > 12) return null;
    for (i = 0; i < a.length; i++) { x = a[i]; if (!Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !/^[a-z0-9]{1,8}$/.test(x[0]) || !x[1] || x[1].length > 40) return null; r.push([x[0], x[1].charAt(0).toUpperCase() + x[1].slice(1)]); }
    return r.length ? r : null;
  }
  function input(label, key, o) {
    var el = h(o.rows ? 'textarea' : 'input', { class: 'ld-in ym-disable-keys', id: 'ld-' + key, type: o.rows ? null : (o.type || 'text'), rows: o.rows, inputmode: o.inputmode, autocomplete: o.autocomplete || 'off', maxlength: o.max, placeholder: o.placeholder, enterkeyhint: 'done' });
    el.value = S[key];
    el.addEventListener('input', function () { S[key] = el.value; calm(); });
    el.addEventListener('change', function () { S[key] = el.value; });
    return h('label', { class: 'ld-f', for: 'ld-' + key }, h('span', { text: label }), el);
  }
  function telRest(v, st) {
    var j = v.indexOf('+7'), pre, d;
    if (j > 0 && /^[\d\s()-]*$/.test(v.slice(0, j))) v = '+7' + v.slice(0, j) + v.slice(j + 2);
    pre = v.replace(/^\s+/, '').slice(0, 2) === '+7'; d = (pre ? v.replace(/^\s*\+7/, '') : v).replace(/\D/g, '');
    if (d.length >= 11 && /[78]/.test(d.charAt(0))) d = d.slice(1);
    else if (d.length === 1 && /[78]/.test(d) && !st.ate) { d = ''; st.ate = true; st.now = true; }
    return d.slice(0, 10);
  }
  function telShow(d) { return PRE + d.slice(0, 3) + (d.length > 3 ? ' ' + d.slice(3, 6) : '') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8, 10) : ''); }
  function telInput(label) {
    var st = { ate: false, now: false }, prevV, prevD;
    var el = h('input', { class: 'ld-in ym-disable-keys', id: 'ld-phone', type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 24, enterkeyhint: 'done' });
    el.value = S.phone || PRE; prevV = el.value; prevD = telRest(prevV, { ate: true });
    if (prevD) st.ate = true;
    function caretTo(n) {
      var v = el.value, i = PRE.length, k = 0;
      while (i < v.length && k < n) { if (/\d/.test(v.charAt(i))) k++; i++; }
      try { el.setSelectionRange(i, i); } catch (e) {}
    }
    el.addEventListener('input', function () {
      var v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart, atEnd = pos >= v.length;
      var pre = v.replace(/^\s+/, '').slice(0, 2) === '+7', before = v.slice(0, pos).replace(/\D/g, '').length - (pre ? 1 : 0);
      var raw = (pre ? v.replace(/^\s*\+7/, '') : v).replace(/\D/g, ''), d;
      if (pre && prevD.length === 10 && raw.length === 11 && raw.slice(0, before - 1) + raw.slice(before) === prevD) { d = prevD; before--; }
      else d = telRest(v, st);
      if (v.length < prevV.length && d === prevD && before > 0) { d = d.slice(0, before - 1) + d.slice(before); before--; }
      if (!d && !st.now) st.ate = false;
      st.now = false;
      el.value = telShow(d); S.phone = el.value; prevV = el.value; prevD = d;
      if (atEnd) caretTo(10); else caretTo(Math.max(0, before));
      calm();
    });
    function guard() { try { if (el.selectionStart === el.selectionEnd && el.selectionStart < PRE.length) el.setSelectionRange(PRE.length, PRE.length); } catch (e) {} }
    el.addEventListener('focus', function () { setTimeout(guard, 0); });
    el.addEventListener('click', guard);
    return h('label', { class: 'ld-f', for: 'ld-phone' }, h('span', { text: label }), el);
  }
  function calm() { var e = box.querySelector('.ld-err'); note = ''; if (e && e.parentNode) e.parentNode.removeChild(e); }
  function refocus(e, k) { var el; if (e && e.detail === 0) { el = box.querySelector('[data-k="' + k + '"]'); if (el) el.focus(); } }
  function q2(text) { return h('h3', { class: 'ld-q', text: text }); }

  var SCREENS = [
    function () {
      var list = S.kind ? D[S.kind].map(function (x, i) { return [i, x.t]; }).concat([[-1, 'Другое']]) : [];
      return [q2('Какая у вас машина?'),
        chips([['car', 'Легковая'], ['truck', 'Грузовая']], 'kind', function () { S.idx = null; draw(); }),
        S.kind ? q2('С чем помочь?') : null,
        S.kind ? h('div', { class: 'ld-list', role: 'group' }, list.map(function (o) {
          return h('button', { class: 'ld-opt', type: 'button', 'data-k': 'idx:' + o[0], 'aria-pressed': String(S.idx === o[0]), text: o[1], onclick: function (e) { S.idx = o[0]; note = ''; draw(); refocus(e, 'idx:' + o[0]); } });
        })) : null];
    },
    function () {
      return [S.idx === 0 ? q2('Что происходит, когда вы поворачиваете ключ?') : null, S.idx === 0 ? chips(KEYS, 'key') : null,
        S.idx === 0 ? q2('Когда машина заводилась последний раз?') : null, S.idx === 0 ? chips(LAST, 'last') : null,
        S.idx === -1 ? input('Что случилось?', 'what', { rows: 3, max: 200, placeholder: 'Опишите в двух словах' }) : null,
        input('Марка и модель машины', 'car', { max: 60, placeholder: S.kind === 'truck' ? 'Например: КамАЗ 5490' : 'Например: Toyota Camry' })];
    },
    function () {
      return [q2('Где стоит машина?'), chips(AREAS, 'area'),
        S.area === 'out' ? input('Посёлок, улица или трасса', 'street', { max: 80, placeholder: 'Например: посёлок Ростовка, улица Мира' }) : input('Улица', 'street', { max: 80, autocomplete: 'address-line1', placeholder: 'Например: 10 лет Октября' }),
        h('div', { class: 'ld-row' },
          input(S.area === 'out' ? 'Дом, если есть' : 'Дом', 'house', { max: 15, placeholder: '12к2' }),
          input('Ориентир', 'mark', { max: 100, placeholder: 'Подъезд, двор' })),
        q2('Когда приехать?'), chips(WHEN, 'when', function () { draw(); var g = SLOTS && S.when === 'tomorrow' ? box.querySelector('.ld-slots') : null; if (g && g.scrollIntoView) g.scrollIntoView(false); }),
        SLOTS && S.when === 'tomorrow' ? q2('В какое время приехать завтра?') : null,
        SLOTS && S.when === 'tomorrow' ? slots() : null];
    },
    function () {
      var q = quote(), out = S.area === 'out';
      if (!q) return [h('div', { class: 'ld-price' }, h('small', { text: 'Стоимость' }), h('b', { class: 'ld-sum ld-sum-t', text: 'Назовём по телефону' })),
        h('p', { class: 'ld-p', text: 'Мастер перезвонит, уточнит, что случилось, и назовёт цену до выезда. Вы сами решите, вызывать его или нет.' }),
        out ? h('p', { class: 'ld-p', text: 'Дорога за город оплачивается отдельно: ' + money(D.km) + NB + '₽ за километр.' }) : null];
      return [h('div', { class: 'ld-price' + (q.frost ? ' ld-frost' : '') }, h('small', { text: q.title }), h('b', { class: 'ld-sum', text: priceText(q) })),
        q.warn ? h('div', { class: 'ld-warn', role: 'note' }, h('span', { class: 'ld-warn-i', 'aria-hidden': 'true', text: '!' }), h('p', null, h('b', { text: q.warn[0] }), q.warn[1])) : null,
        q.note ? h('p', { class: 'ld-p', text: q.note }) : null,
        q.tomorrow ? h('p', { class: 'ld-p', text: 'Это цена без надбавки за сильный мороз. Точную цену на завтра мастер подтвердит по телефону.' }) : (q.from ? h('p', { class: 'ld-p', text: 'Точную сумму мастер назовёт по телефону до выезда.' }) : null),
        out ? h('p', { class: 'ld-p', text: 'Дорога за город оплачивается отдельно: ' + money(D.km) + NB + '₽ за километр. Сумму за дорогу мастер назовёт по телефону.' }) : null,
        h('p', { class: 'ld-ask', text: 'Вас устраивает цена?' })];
    },
    function () {
      var cb = h('input', { type: 'checkbox', id: 'ld-agree' }); cb.checked = S.agree; cb.addEventListener('change', function () { S.agree = cb.checked; calm(); });
      var trap = h('input', { class: 'ld-site', type: 'text', name: 'ld-extra', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' }); trap.addEventListener('input', function () { S.site = trap.value; });
      return [input('Как вас зовут?', 'name', { max: 40, autocomplete: 'given-name' }),
        telInput('Ваш телефон'),
        q2('Как с вами связаться?'), chips(VIA, 'via'), trap,
        h('label', { class: 'ld-agree', for: 'ld-agree' }, cb, h('span', null, 'Я согласен на ', h('a', { href: DOCS + 'soglasie.html', target: '_blank', rel: 'noopener', text: 'обработку персональных данных' }), '.')),
        h('p', { class: 'ld-pol' }, 'Как мы храним ваши данные и кому их передаём, рассказано в ', h('a', { href: DOCS + 'politika.html', target: '_blank', rel: 'noopener', text: 'политике' }), '.')];
    }
  ];
  var TITLES = ['Машина и поломка', 'Подробности', 'Адрес и время', 'Цена', 'Ваши контакты'];

  function check() {
    if (step === 0) { if (!S.kind) return 'Выберите, какая у вас машина.'; if (S.idx == null) return 'Выберите, с чем помочь.'; }
    if (step === 1) {
      if (S.idx === 0 && !S.key) return 'Выберите, что происходит при повороте ключа.';
      if (S.idx === 0 && !S.last) return 'Выберите, когда машина заводилась последний раз.';
      if (S.idx === -1 && S.what.trim().length < 3) return 'Напишите, что случилось.';
      if (S.car.trim().length < 2) return 'Напишите марку и модель машины.';
    }
    if (step === 2) { if (!S.area) return 'Выберите, где стоит машина: в городе или за городом.'; if (S.street.trim().length < 2) return S.area === 'out' ? 'Напишите посёлок, улицу или трассу, где стоит машина.' : 'Напишите улицу, где стоит машина.'; if (S.area !== 'out' && !S.house.trim()) return 'Напишите номер дома. Если его нет, напишите номер ближайшего.'; if (SLOTS && S.when === 'tomorrow' && !S.slot) return 'Выберите, в какое время приехать завтра.'; }
    if (step === 4) {
      if (S.name.trim().length < 2) return 'Напишите, как вас зовут.';
      var d = tel10(S.phone); if (d.length !== 10) return d.length ? 'В номере телефона не хватает цифр. После +7 должно быть 10 цифр, сейчас их ' + d.length + '.' : 'Напишите номер телефона.';
      if (/^[0-2]/.test(d)) return 'Проверьте номер телефона: после +7 не бывает кода, который начинается с 0, 1 или 2.';
      if (!S.agree) return 'Поставьте галочку согласия, без неё мы не можем принять заявку.';
    }
    return '';
  }
  function go(n) { step = n; note = ''; draw(); box.scrollTop = 0; }
  function next() { var e = check(); if (e) { note = e; draw(true); return; } if (step === 4) send(); else go(step + 1); }

  function callLink(cls) { return h('a', { class: cls, href: 'tel:' + D.tel }, window.o5call ? 'Позвонить' : 'Позвонить ' + D.tels); }
  function final(title, lines, withCall) {
    shown = true;
    fill(box, head('Заявка'), h('div', { class: 'ld-body ld-final' }, h('h3', { class: 'ld-big', id: 'ldT', text: title }), lines.map(function (t) { return h('p', { class: 'ld-p', text: t }); }),
      withCall ? callLink('ld-btn ld-main') : null, h('button', { class: 'ld-btn', type: 'button', text: 'Закрыть', onclick: close })));
    box.scrollTop = 0;
  }
  function checkBusy() {
    var now = Date.now();
    if (!window.fetch || !window.Promise || now - busyAt < 30000) return;
    busyAt = now;
    fetch(SRC + 'lead.php', { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.ok && j.busy && !busy && !root.hidden) final('Форма сейчас закрыта.', [j.note || 'Сейчас через сайт приходит слишком много заявок. Позвоните нам, пожалуйста.'], true); }, function () {});
  }
  function head(sub) {
    return h('div', { class: 'ld-head' }, h('div', null, h('b', { text: 'Заявка на выезд' }), h('span', { text: sub })), h('button', { class: 'ld-x', type: 'button', 'aria-label': 'Закрыть', text: '×', onclick: close }));
  }
  function draw(toNote) {
    var q = step === 3 ? quote() : null;
    shown = false;
    var main = step === 3 ? (q ? 'Согласен, вызвать мастера' : 'Дальше') : (step === 4 ? (busy ? 'Отправляю…' : 'Отправить заявку') : 'Дальше');
    var err = note ? h('p', { class: 'ld-err', role: 'alert', text: note }) : null;
    fill(box, head('Шаг ' + (step + 1) + ' из 5'),
      h('div', { class: 'ld-dots', 'aria-hidden': 'true' }, TITLES.map(function (t, i) { return h('i', { class: i <= step ? 'on' : null }); })),
      h('div', { class: 'ld-body' }, h('h3', { class: 'ld-title', id: 'ldT', text: TITLES[step] }), SCREENS[step](), err,
        h('div', { class: 'ld-foot' },
          h('button', { class: 'ld-btn ld-main', type: 'button', disabled: busy, text: main, onclick: next }),
          step === 3 && q ? h('button', { class: 'ld-btn', type: 'button', text: 'Не подходит', onclick: function () { final('Понимаем.', ['Заявку мы не отправили, ваши ответы никуда не ушли.', 'Если хотите уточнить цену, позвоните нам.'], true); } }) : null,
          step > 0 ? h('button', { class: 'ld-btn ld-back', type: 'button', disabled: busy, text: '← Назад', onclick: function () { go(step - 1); } }) : null)));
    if (toNote && err && err.scrollIntoView) err.scrollIntoView(false);
  }

  function send() {
    if (busy) return;
    var q = quote();
    var fallback = 'Не получилось отправить заявку. Проверьте интернет и попробуйте ещё раз или позвоните нам.';
    if (!window.fetch || !window.Promise) { final('Заявка не отправлена.', ['Ваш браузер не умеет отправлять заявки. Позвоните нам, пожалуйста.'], true); return; }
    busy = true; note = ''; draw();
    var body = { kind: S.kind, idx: S.idx, what: S.idx === -1 ? S.what.trim() : '', key: S.idx === 0 ? S.key : '', last: S.idx === 0 ? S.last : '', car: S.car.trim(), area: S.area, street: S.street.trim(), house: S.house.trim(), mark: S.mark.trim(), when: SLOTS && S.when === 'tomorrow' && S.slot ? 'tomorrow:' + S.slot : S.when,
      name: S.name.trim(), phone: '+7 ' + tel10(S.phone), via: S.via, agree: true, price: q ? q.price : 0, frost: q ? q.frost : false, seen: seen(q), site: S.site };
    var over = false, timer = setTimeout(function () { if (over) return; over = true; busy = false; note = fallback; draw(true); }, 25000);
    fetch(SRC + 'lead.php?v=2', { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }, function () { return { ok: false, status: r.status, error: fallback }; }); }, function () { return { ok: false, status: 0, error: fallback }; })
      .then(function (j) {
        if (over) return;
        over = true; clearTimeout(timer);
        busy = false;
        if (j.ok) { var n = j.n, tm = S.when === 'tomorrow', st = tm && S.slot && S.slot !== 'any' ? slotText() : ''; goal(n); reset(); if (j.unsure) { final('Заявка' + (n ? ' №' + n : '') + ' отправлена.', ['Сообщение мастеру сейчас идёт с задержкой, и мы не уверены, что он его уже увидел.', 'Чтобы не ждать зря, позвоните нам.'], true); return; } final(n ? 'Заявка №' + n + (tm ? ' на завтра' : '') + ' принята.' : 'Заявка принята.', [st ? 'Вы выбрали время: завтра ' + st + '. Мастер подтвердит его по телефону.' : null, D.after, 'Если хотите быстрее, позвоните нам сами.'].filter(Boolean), true); return; }
        if (j.status === 409) {
          var x = j.quote && S.idx >= 0 ? D[S.kind][S.idx] : null;
          if (x && j.quote.frost) { D.frost.on = true; D.frost.until = 0; D.frost.note = j.quote.note; x.fp = j.quote.price; }
          else if (x && S.when === 'tomorrow') { x.p = j.quote.price; if (!x.w) x.s = j.quote.note; }
          else if (x) { x.fp = 0; x.p = j.quote.price; x.f = j.quote.from; if (!x.w) x.s = j.quote.note; }
          if (typeof j.km === 'number') D.km = j.km;
          step = 3; note = own(j.error); draw(true); return;
        }
        if (j.closed || j.status === 429 || j.status >= 500) { final('Заявка не отправлена.', [own(j.error) || fallback], true); return; }
        note = own(j.error) || fallback; draw(true);
      });
  }

  function esc(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = box.querySelectorAll('button:not([disabled]), a[href], input:not([tabindex="-1"]), textarea'), first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!f.length) return;
    if (!box.contains(a) || a === box) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }
  function open(e) { e.preventDefault(); show(e.currentTarget, e.detail === 0); }
  function show(btn, kb) {
    lastBtn = btn; byKey = kb;
    clearTimeout(hideT);
    if (!shown && !busy) draw();
    root.hidden = false;
    checkBusy();
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('on'); }); });
    setTimeout(function () { box.focus({ preventScroll: true }); }, 60);
    addEventListener('keydown', esc);
  }
  function close() {
    if (busy) return;
    root.classList.remove('on'); removeEventListener('keydown', esc);
    hideT = setTimeout(function () { root.hidden = true; if (shown) { shown = false; } }, 330);
    if (lastBtn && byKey) lastBtn.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur();
  }
  var want = location.hash === '#zayavka', gone = false, wantA = null, wantT = 0;
  function isTel(a) { return !!a && /^tel:/.test(a.getAttribute('href') || ''); }
  function fallback(a) { if (window.o5call) { window.o5call(a); return; } var c = isTel(a) ? a : document.querySelector('a[href^="tel:"]'); if (c) location.href = c.getAttribute('href'); }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !(a.hasAttribute('data-zayavka') || a.hash === '#zayavka')) return;
    if (gone && isTel(a) && !window.o5call) return;
    e.preventDefault(); e.stopPropagation();
    if (D) show(a, e.detail === 0); else if (gone) fallback(a);
    else { want = true; wantA = a; clearTimeout(wantT); wantT = setTimeout(function () { if (want && wantA) { want = false; fallback(wantA); } }, 2500); }
  }, true);
  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ld-open]'), function (b) { b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', open); b.hidden = false; });
    root.querySelector('[data-ld-close]').addEventListener('click', close);
    var pop = document.getElementById('ld-pop');
    if (pop) requestAnimationFrame(function () { requestAnimationFrame(function () { pop.classList.add('on'); }); });
    var calls = document.querySelectorAll('.ld-call'); if (pop && calls.length && 'IntersectionObserver' in window) { var seen = []; var io = new IntersectionObserver(function (list) { list.forEach(function (x) { var k = seen.indexOf(x.target); if (x.isIntersecting && k < 0) seen.push(x.target); else if (!x.isIntersecting && k >= 0) seen.splice(k, 1); }); pop.classList.toggle('ld-away', seen.length > 0); }, { rootMargin: '0px 0px -60px 0px' }); Array.prototype.forEach.call(calls, function (el) { io.observe(el); }); }
    if (want) { want = false; clearTimeout(wantT); show(wantA, false); }
  }
  function off() { gone = true; clearTimeout(wantT); if (want) { want = false; if (wantA) fallback(wantA); } }
  var ac = window.AbortController ? new AbortController() : null, acT = setTimeout(function () { if (ac) ac.abort(); else off(); }, 8000);
  fetch(SRC + 'lead.php', { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store', signal: ac ? ac.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { clearTimeout(acT); if (gone) return; if (j && j.ok && j.on && j.d && j.d.car && j.d.truck) { D = j.d; SLOTS = takeSlots(j.slots); if (/^\+7\d{10}$/.test(TEL) && TELS) { MAINS = String(D.tels || ''); D.tel = TEL; D.tels = TELS; } start(); } else off(); }, off);
})();
