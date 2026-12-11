/* Слайд «Для родителей» — бот «Farzandim».
   Три пункта: 1) регистрация и личный кабинет («Sahifaga o'tish»), 2) итоги дня, 3) итоги недели.
   Сообщения бота и экраны кабинета повторяют реальные (имена вымышленные), язык следует кнопке RU/UZ сайта. */
(function () {
  'use strict';
  var root = document.documentElement;
  var slide = document.getElementById('slide-8');
  if (!slide) return;
  var $ = function (id) { return document.getElementById(id); };
  var ch = $('pa-ch'), th = $('pa-th'), sheet = $('pa-sheet'), shb = $('pa-shb'), menu = $('pa-menu');
  var cur = -1, timers = [], gender = 'm', seen = false, tick = 0, view = 'home', keep = null;
  var FX = '<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#FFF1E6"/><path d="M8 14L10 6L17 11H23L30 6L32 14Q35 25 27 31Q20 35 13 31Q5 25 8 14Z" fill="#F2542D"/><circle cx="15" cy="21" r="2.4" fill="#fff"/><circle cx="25" cy="21" r="2.4" fill="#fff"/><path d="M17.5 27Q20 29 22.5 27" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
  var COL = { m1: '#22B45E', m2: '#E69500', m3: '#2F7BFF', m4: '#EF4444' };
  var L = function () { return root.lang === 'uz' ? 'uz' : 'ru'; };

  var UI = {
    ru: { badge: 'ДЛЯ РОДИТЕЛЕЙ', title: 'Всё об обучении ребёнка <b style="color:#ff7a00">всегда под вашим контролем!</b>', sub: 'Вот что приходит вам в Telegram от бота Farzandim.', r0: 'Регистрация и личный кабинет', r1: 'Итоги дня', r2: 'Итоги недели', mom: 'Мама', dad: 'Папа', online: 'бот', banner: 'Вы всегда в курсе, даже когда вас нет рядом', next: 'Далее: где проходят занятия', menu: 'Перейти на страницу', input: 'Сообщение…', wkBtn: 'Показать результаты', hs: ['Я вижу', 'Мне приходит'] },
    uz: { badge: 'OTA-ONALAR UCHUN', title: 'Farzandingizning o\'qishi <b style="color:#ff7a00">doim nazoratingizda!</b>', sub: 'Farzandim botidan Telegram\'ga shunday xabarlar keladi.', r0: 'Ro\'yxatdan o\'tish va kabinet', r1: 'Kunlik natija', r2: 'Haftalik natija', mom: 'Ona', dad: 'Ota', online: 'bot', banner: 'Siz doim xabardorsiz, hatto yonida bo\'lmasangiz ham', next: 'Keyingi: darslar qayerda o‘tadi', menu: 'Sahifaga o\'tish', input: 'Xabar…', wkBtn: 'Natijalarni ko\'rish', hs: ['Men ko\'raman', 'Menga keladi'] }
  };
  var APP = {
    ru: { tHome: 'Главная', tProj: 'Проекты', tRate: 'Рейтинг', tRes: 'Итоги', tAtt: 'Посещаем.', tCon: 'Связь', all: 'Все', hi: 'Добро пожаловать, Каримова Дилфуза', head: 'Следите за учёбой вашего ребёнка!', place: ' место', streakT: 'Не снижайте активность', streakS: 'Продолжайте в том же духе и улучшайте результат', range: '3 – 9 дек', week: 'ИТОГИ ЗА 7 ДНЕЙ', act: '6/7 дней активен', pct: 'АКТИВНОСТЬ', st2: '20 дней подряд активен', st2s: 'Понемногу каждый день: так привычка сохраняется', days: ['Чт', 'Пт', 'Сб', 'Вс', 'Пн', 'Вт', 'Ср'], tasks: 'ЗАДАНИЯ · ПЛАН И ВЫПОЛНЕНО', tasksS: 'Выполнено заданий за выбранные 7 дней', prac: 'Практика 6/7', flag: 'ru' },
    uz: { tHome: 'Asosiy', tProj: 'Loyihalar', tRate: 'Reyting', tRes: 'Natija', tAtt: 'Davomat', tCon: 'Aloqa', all: 'Barchasi', hi: 'Xush kelibsiz, Karimova Dilfuza', head: 'Farzandingiz o‘qishini kuzating!', place: ' - O‘rin', streakT: 'Faollikni tushirmang', streakS: 'Shu tarzda davom eting va natijani yaxshilang', range: '3 – 9 dek', week: '7 KUNLIK NATIJA', act: '6/7 kun faol', pct: 'FAOLLIK', st2: '20 kun ketma-ket faol', st2s: 'Har kuni ozgina mashq qilish yaxshi odatni saqlaydi', days: ['Pa', 'Ju', 'Sh', 'Yk', 'Du', 'Se', 'Ch'], tasks: 'VAZIFALAR · REJA VA BAJARILGAN', tasksS: 'Tanlangan 7 kunlik davrda bajarilgan topshiriqlar', prac: 'Amaliyot 6/7', flag: 'uz' }
  };
  var NAME = { uz: 'Karimov Sardor', ru: 'Каримов Сардор' }, NAMEG = { uz: 'Karimov Sardorning', ru: 'Каримова Сардора' };
  var DT = { 4: { ru: '4 ноября', uz: '4-noyabr' }, 9: { ru: '9 декабря', uz: '9-dekabr' } };

  // Тексты — действующие шаблоны уведомлений бота из LMS (имя ученика вымышленное)
  var MSG = {
    skip: { d: 4, t: '8:01',
      uz: 'Assalomu alaykum☺️!\n\nFarzandingiz ' + NAME.uz + ' <span class="mk m4">03.11.2026 kuni platformada dars qilmadi.</span>\n\nFarzandingizning har bir kichik qadami — katta yutuqlar sari harakat😊\n<span class="mk m3">Uni muntazam bilim olishga rag‘batlantirishingizni tavsiya qilamiz.</span>',
      ru: 'Здравствуйте☺️!\n\nВаш ребёнок ' + NAME.ru + ' <span class="mk m4">не занимался на платформе за 03.11.2026.</span>\n\nКаждый маленький шаг вашего ребёнка — движение к большим достижениям😊\n<span class="mk m3">Рекомендуем поддерживать его стремление регулярно учиться.</span>' },
    done: { d: 4, t: '8:02',
      uz: 'Assalomu alaykum!\nFarzandingiz ' + NAME.uz + ' kechagi <span class="mk m1">"Revision 3: describe a friend you admire!" darsini muvaffaqiyatli topshirdilar.</span>🎉\nUshbu dars uchun <span class="mk m2">73 coin hisoblandi.</span>\n<span class="mk m3">Ta\'lim jarayonimiz reja asosida davom etmoqda.</span>☺️',
      ru: 'Здравствуйте!\nВаш ребёнок ' + NAME.ru + ' <span class="mk m1">успешно завершил вчерашний урок "Revision 3: describe a friend you admire!"</span> 🎉\n<span class="mk m2">За этот урок начислено 73 коина.</span>\n<span class="mk m3">Наш образовательный процесс продолжается в соответствии с намеченным планом.</span>😊' },
    report: { d: 9, t: '08:01',
      uz: 'Assalomu alaykum☺️!\n\nFarzandingiz ' + NAMEG.uz + ' 08.12.2026 kungi hisoboti:\n\n<span class="mk m1">✅ Suniy Intellekt — kurs tugatilgan\n✅ Kompyuter Savodxonligi — kurs tugatilgan</span>\n<span class="mk m4">❌ Dasturlash kursi — bajarilmadi</span>\n<span class="mk m1">✅ Matematika — bajarildi\n✅ General English — bajarildi</span>\n<span class="mk m4">❌ Typing — bajarilmadi</span>\n\nFarzandingizning har bir kichik qadami — katta yutuqlar sari harakat😊\n<span class="mk m3">Uni muntazam bilim olishga rag‘batlantirishingizni tavsiya qilamiz.</span>',
      ru: 'Здравствуйте☺️!\n\nОтчёт за 08.12.2026 по вашему ребёнку Каримову Сардору:\n\n<span class="mk m1">✅ Suniy Intellekt — курс завершён\n✅ Компьютерная грамотность — курс завершён</span>\n<span class="mk m4">❌ Dasturlash kursi — не занимался.</span>\n<span class="mk m1">✅ Математика — занимался.\n✅ General English — занимался.</span>\n<span class="mk m4">❌ Typing — не занимался.</span>\n\nКаждый маленький шаг вашего ребёнка — движение к большим достижениям😊\n<span class="mk m3">Рекомендуем поддерживать его стремление регулярно учиться.</span>' },
    week: { d: 9, t: '09:00', btn: 1,
      uz: 'Farzandingizning so‘nggi 7 kunlik natijalari tayyor.🎉\nYangi yutuqlari bilan tanishing va bu hafta qanday o‘zgarishlar bo‘lganini ko‘ring!',
      ru: 'Результаты вашего ребёнка за последние 7 дней уже готовы.🎉\nУзнайте о новых достижениях и посмотрите, что изменилось за эту неделю!' }
  };
  var S = [
    { h: 0, e: { ru: [['m2', 'баллы, coin и место среди учеников группы'], ['m1', 'сколько дней подряд ребёнок учится'], ['m3', 'внизу: проекты, рейтинг, итоги, посещаемость']], uz: [['m2', 'ball, coin va guruhdagi o\'rni'], ['m1', 'bola necha kun ketma-ket o\'qiyotgani'], ['m3', 'pastda: loyihalar, reyting, natija, davomat']] },
      step: { ru: 'Сначала регистрируюсь в боте, потом нажимаю «Перейти на страницу»', uz: 'Avval botda ro‘yxatdan o‘taman, keyin «Sahifaga o‘tish» tugmasini bosaman' } },
    { h: 1, msgs: ['skip', 'done', 'report'], e: { ru: [['m1', 'что сделано: урок и coin'], ['m4', 'что пропущено, в тот же день'], ['m3', 'отчёт по каждому курсу и совет']], uz: [['m1', 'nima bajarilgani: dars va coin'], ['m4', 'nima o\'tkazib yuborilgani, o\'sha kuniyoq'], ['m3', 'har bir kurs bo\'yicha hisobot va maslahat']] } },
    { h: 0, msgs: ['week'], e: { ru: [['m1', 'активность за неделю в процентах'], ['m2', 'сколько дней из семи ребёнок учился'], ['m3', 'серию дней и выполненные задания']], uz: [['m1', 'hafta faolligi foizda'], ['m2', 'yetti kundan necha kun o\'qigani'], ['m3', 'ketma-ket kunlar va bajarilgan vazifalar']] } }
  ];

  /* ---------- Анимации над родителем ---------- */
  var P = {
    star: '<svg viewBox="0 0 24 24"><path fill="#FFC21A" stroke="#E69500" stroke-width="1.2" stroke-linejoin="round" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#22B45E"/><path d="M6.500 12.500l3.700 3.700 7.300-7.400" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    no: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#EF4444"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/></svg>',
    up: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#22B45E"/><path d="M12 18V7M7 11.500L12 6.500l5 5" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fire: '<svg viewBox="0 0 48 56"><use href="#pa-flame"/></svg>',
    conf: ['#ff7a00', '#2F7BFF', '#22B45E', '#FFC21A', '#FF5C7A']
  };
  var KIND = [['star', 'ok', 'conf'], ['ok', 'no', 'ok'], ['up', 'star', 'conf']];
  function burst(i) {
    var box = $('pa-fxl'); if (!box) return;
    var kinds = KIND[i] || KIND[0], n = 16;
    var im = $('pa-person'); im.classList.remove('nod'); void im.offsetWidth; im.classList.add('nod');
    for (var k = 0; k < n; k++) {
      var kind = kinds[k % kinds.length], el = document.createElement('i');
      el.className = 'pa-p' + (kind === 'conf' ? ' c' : '');
      var x = 22 + Math.random() * 56, w = kind === 'conf' ? 9 + Math.random() * 7 : 30 + Math.random() * 18;
      el.style.cssText = '--x:' + x + '%;--w:' + w + 'px;--dx:' + Math.round((Math.random() - 0.5) * 120) + 'px;--r:' + Math.round((Math.random() - 0.5) * 360) + 'deg;--d:' + (1.5 + Math.random() * 1.1) + 's;animation-delay:' + (k * 0.07) + 's';
      if (kind === 'conf') el.style.background = P.conf[k % P.conf.length]; else el.innerHTML = P[kind];
      box.appendChild(el);
      (function (e) { setTimeout(function () { e.remove(); }, 3200); })(el);
    }
  }

  function clr() { timers.forEach(clearTimeout); timers = []; tick++; }
  function later(fn, ms) { var my = tick; timers.push(setTimeout(function () { if (my === tick) fn(); }, ms)); }

  /* ---------- Экраны кабинета (как в Telegram Mini App) ---------- */
  function flame(cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 48 56" aria-hidden="true"><path d="M24 2c2 10 14 14 14 30a14 14 0 0 1-28 0c0-8 5-12 7-17 2 4 4 5 5 7 1-6-1-13 2-20z" fill="url(#pa-fl)"/><path d="M24 30c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 3-5 4-8 1 1 2 2 2 4z" fill="#FFE29A"/></svg>'; }
  function flag(l) {
    return l === 'uz'
      ? '<svg viewBox="0 0 36 36" class="pa-flag" aria-hidden="true"><defs><clipPath id="pa-c"><circle cx="18" cy="18" r="17"/></clipPath></defs><g clip-path="url(#pa-c)"><rect width="36" height="13" fill="#1EB3E8"/><rect y="12" width="36" height="12" fill="#fff"/><rect y="23" width="36" height="13" fill="#1DA85A"/><rect y="12" width="36" height="1.200" fill="#D8272D"/><rect y="22.800" width="36" height="1.200" fill="#D8272D"/></g><circle cx="18" cy="18" r="17" fill="none" stroke="#e5e7eb" stroke-width="1.500"/></svg>'
      : '<svg viewBox="0 0 36 36" class="pa-flag" aria-hidden="true"><defs><clipPath id="pa-c"><circle cx="18" cy="18" r="17"/></clipPath></defs><g clip-path="url(#pa-c)"><rect width="36" height="12" fill="#fff"/><rect y="12" width="36" height="12" fill="#2F6FDB"/><rect y="24" width="36" height="12" fill="#E03A3E"/></g><circle cx="18" cy="18" r="17" fill="none" stroke="#e5e7eb" stroke-width="1.500"/></svg>';
  }
  function kid() { return '<span class="pa-pn"><b>Karimov</b><small>Sardor</small></span>'; }
  function homeHTML(l) {
    var a = APP[l];
    return '<div class="pa-cd pa-top"><div class="pa-sw"><span class="pa-pn off"><b>' + a.all + '</b></span>' + kid() + '<span class="pa-fl-sp"></span><button type="button" class="pa-act" data-act="lang" aria-label="RU / UZ">' + flag(a.flag) + '</button><button type="button" class="pa-act pa-bell" data-act="notif" aria-label="' + (l === 'uz' ? 'Xabarnomalar' : 'Уведомления') + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.500L4 16h16l-2-3.500V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0" fill="none" stroke="#4b5563" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"/></svg><i>40</i></button></div>'
      + '<p class="pa-hi">' + a.hi + '</p><h3>' + a.head + '</h3>'
      + '<div class="pa-stats"><span class="s1"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="#3b6cf6"/></svg>14883</span><span class="s2"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#F5B301"/><circle cx="12" cy="12" r="6" fill="none" stroke="#FFE08A" stroke-width="1.800"/></svg>14913</span><span class="s3">47' + a.place + ' <em>↘ 2</em></span></div></div>'
      + '<div class="pa-cd pa-streak"><div class="pa-bigfl">' + flame() + '<b>20</b></div><div><b>' + a.streakT + '</b><p>' + a.streakS + '</p></div></div>';
  }
  function resHTML(l) {
    var a = APP[l], days = '';
    a.days.forEach(function (d, k) { days += '<div class="pa-dy' + (k === 6 ? ' off' : '') + '"><span class="bx">' + (k === 6 ? '<i class="dash"></i>' : flame()) + '</span><small>' + d + '</small></div>'; });
    return '<div class="pa-cd"><div class="pa-wkh"><span class="pa-arr">‹</span><div><b>' + a.range + '</b><small>' + a.week + '</small></div><span class="pa-arr off">›</span></div>'
      + '<div class="pa-who"><div><h3>' + (l === 'uz' ? 'Karimov Sardor' : 'Каримов Сардор') + '</h3><p>' + a.act + '</p></div>'
      + '<div class="pa-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#ECEAF3" stroke-width="9"/><circle id="pa-arc" cx="50" cy="50" r="42" fill="none" stroke="#1BA765" stroke-width="9" stroke-linecap="round" stroke-dasharray="263.9" stroke-dashoffset="263.9" transform="rotate(-90 50 50)"/></svg><div><b>86%</b><small>' + a.pct + '</small></div></div></div></div>'
      + '<div class="pa-cd"><div class="pa-st2"><span class="pa-ib">' + flame() + '</span><div><b>' + a.st2 + '</b><p>' + a.st2s + '</p></div></div><div class="pa-days">' + days + '</div></div>'
      + '<p class="pa-cap">' + a.tasks + '</p>'
      + '<div class="pa-cd"><div class="pa-tk"><span class="n">6<small>/7</small></span><p>' + a.tasksS + '</p><span class="g">86%</span></div><div class="pa-bar2"><i style="width:86%"></i></div><span class="pa-tag">' + a.prac + '</span></div>';
  }
  function notifHTML(l) {
    var h = '<div class="pa-nh"><button type="button" class="pa-act pa-back" data-act="home" aria-label="' + (l === 'uz' ? 'Orqaga' : 'Назад') + '">‹</button><h3>' + (l === 'uz' ? 'Xabarnomalar' : 'Уведомления') + '</h3></div>';
    ['week', 'report', 'done', 'skip'].forEach(function (k) {
      var m = MSG[k];
      h += '<div class="pa-cd pa-note"><small>' + DT[m.d][l] + ' · ' + m.t + '</small><p>' + m[l] + '</p></div>';
    });
    return h;
  }
  function renderSheet() {
    var l = L();
    shb.innerHTML = view === 'home' ? homeHTML(l) : view === 'notif' ? notifHTML(l) : resHTML(l);
    shb.scrollTop = 0;
    slide.querySelectorAll('.pa-tab[data-v]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === view); });
    var arc = $('pa-arc');
    if (arc) { void arc.getBoundingClientRect(); setTimeout(function () { arc.style.transition = 'stroke-dashoffset 1.3s ease-out'; arc.setAttribute('stroke-dashoffset', '37'); }, 60); }
  }
  function openSheet(v) {
    view = v; renderSheet();
    sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  }
  function closeSheet() { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); menu.classList.remove('pulse'); }

  /* ---------- Чат ---------- */
  function mlang() { return L(); }
  function addMsgs(keys) {
    var my = tick, lg = mlang(), u = UI[lg], lastDate = null;
    function one(k) {
      var m = MSG[k];
      if (m.d !== lastDate) { lastDate = m.d; var dp = document.createElement('div'); dp.className = 'pa-dp'; dp.textContent = DT[m.d][lg]; ch.appendChild(dp); }
      var ty = document.createElement('div'); ty.className = 'pa-rb'; ty.innerHTML = '<span class="pa-fx">' + FX + '</span><div class="pa-ty"><i></i><i></i><i></i></div>'; ch.appendChild(ty); ch.scrollTop = ch.scrollHeight;
      return new Promise(function (res) {
        later(function () {
          ty.remove();
          var rb = document.createElement('div'); rb.className = 'pa-rb'; rb.innerHTML = '<span class="pa-fx">' + FX + '</span>';
          var b = document.createElement('div'); b.className = 'pa-bb';
          b.innerHTML = '<span>' + m[lg] + '</span><span class="tm">' + m.t + '</span>';
          rb.appendChild(b); ch.appendChild(rb);
          if (m.btn) {
            var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pa-btn'; bt.textContent = u.wkBtn;
            bt.onclick = function () { openSheet('res'); };
            ch.appendChild(bt);
          }
          var fx = ch.querySelectorAll('.pa-rb .pa-fx');
          fx.forEach(function (f, q) { f.classList.toggle('h', q < fx.length - 1); });
          ch.scrollTop = ch.scrollHeight;
          res();
        }, 800);
      });
    }
    return keys.reduce(function (p, k) { return p.then(function () { return my === tick ? one(k) : null; }); }, Promise.resolve());
  }
  function explain(i) {
    var s = S[i], l = L();
    th.innerHTML = '<div class="h">' + UI[l].hs[s.h].toUpperCase() + '</div>';
    s.e[l].forEach(function (x, k) {
      var d = document.createElement('div'); d.className = 'pa-it'; d.style.animationDelay = (k * 0.18) + 's';
      d.innerHTML = '<i style="background:' + COL[x[0]] + '"></i><span>' + x[1] + '</span>'; th.appendChild(d);
    });
  }
  function step(i) { th.innerHTML = '<div class="h">' + (L() === 'uz' ? 'BIRINCHI QADAM' : 'ПЕРВЫЙ ШАГ') + '</div><div class="hint">' + S[i].step[L()] + '</div>'; }
  function mark(i) { slide.querySelectorAll('.pa-rw').forEach(function (b) { b.classList.toggle('a', +b.dataset.s === i); }); }

  function pick(i) {
    clr(); cur = i; mark(i); closeSheet(); ch.innerHTML = '';
    if (i === 0) {
      ch.innerHTML = '<div class="pa-intro"><span class="pa-fx big">' + FX + '</span><b>Junior IT | Farzandim natijasi</b><small>' + UI[L()].online + '</small></div>';
      step(0);
      later(function () { menu.classList.add('pulse'); }, 700);
      later(function () { openSheet('home'); explain(0); burst(0); }, 2300);
    } else if (i === 1) {
      th.innerHTML = '<div class="h">' + UI[L()].hs[1].toUpperCase() + '</div>';
      addMsgs(S[1].msgs).then(function () { explain(1); burst(1); });
    } else {
      th.innerHTML = '<div class="h">' + UI[L()].hs[1].toUpperCase() + '</div>';
      addMsgs(S[2].msgs).then(function () {
        later(function () { openSheet('res'); explain(2); burst(2); }, 1500);
      });
    }
  }

  function render() {
    var l = L(), u = UI[l], a = APP[l];
    slide.querySelectorAll('[data-pa]').forEach(function (el) {
      var key = el.dataset.pa, v = u[key];
      if (v === undefined) return;
      if (key === 'title') el.innerHTML = v; else el.textContent = v;
    });
    slide.querySelectorAll('[data-ap]').forEach(function (el) { el.textContent = a[el.dataset.ap]; });
    if (keep) { var v = keep; keep = null; clr(); ch.innerHTML = ''; if (cur >= 0) { addMsgs(S[cur].msgs || []); explain(cur); } openSheet(v); }
    else if (cur >= 0) pick(cur);
  }

  slide.querySelectorAll('.pa-rw').forEach(function (b) { b.addEventListener('click', function () { pick(+b.dataset.s); }); });
  menu.addEventListener('click', function () { openSheet('home'); });
  shb.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'lang') { keep = view; window.setLanguage(L() === 'uz' ? 'ru' : 'uz'); }
    else { view = b.dataset.act; renderSheet(); }
  });
  $('pa-x').addEventListener('click', closeSheet);
  slide.querySelectorAll('.pa-tab[data-v]').forEach(function (b) { b.addEventListener('click', function () { view = b.dataset.v; renderSheet(); }); });
  $('pa-sg').querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      gender = b.dataset.g;
      $('pa-sg').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      var im = $('pa-person'); im.style.opacity = 0;
      setTimeout(function () { im.src = 'images/parents/' + (gender === 'm' ? 'mom' : 'dad') + '.webp?v=1'; im.style.opacity = 1; }, 200);
    });
  });

  window.parentsSkip = function () { window.goToSlide(4); };
  window.parentsNext = function () { window.goToSlide(4); };
  window.platformBack = function () { window.goToSlide(seen ? 8 : 3); };
  new MutationObserver(function () {
    if (root.dataset.currentSlide === '8') { seen = true; pick(cur >= 0 ? cur : 0); }
    else { clr(); }
  }).observe(root, { attributes: true, attributeFilter: ['data-current-slide'] });
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang'] });
  render();
  if (root.dataset.currentSlide === '8') { seen = true; pick(0); }
})();
