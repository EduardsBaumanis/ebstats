// Upmaļu stāsta izvēles un statistika. Viss glabājas tikai šajā pārlūkā.
(function () {
  'use strict';
  var KEY = 'upmali', FIRST = 1817, COUNT = 264, G = window.UPMALI;
  var EMPTY = new Array(COUNT + 1).join('-'), BACK = 10;
  var NAMES = { n: 'Nauda', e: 'Ēdiens', s: 'Enerģija', m: 'Materiāli', p: 'Prieks', g: 'Ģimene', l: 'Likums' };
  var YEAR = +document.querySelector('.scene').dataset.s.slice(0, 4);

  // r = kad pēdējoreiz dzēsts, t = kad pēdējoreiz mainīts, s = viens burts katrai ainai ar visu tās sarunu (x = izvēle atcelta)
  function clean(o) {
    if (!o || typeof o.s !== 'string' || o.s.length !== COUNT || /[^a-ux-]/.test(o.s)) return null;
    return { r: +o.r || 0, t: +o.t || 0, s: o.s };
  }
  function stored() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; }
  }
  // Firefox no diska atvērtām lapām nedod kopīgu glabātuvi, tāpēc izvēles ceļo arī saitēs.
  function carried() {
    var m = /[#&]i=(\d+)\.(\d+)\.([a-ux-]+)/.exec(location.hash);
    return m ? clean({ r: m[1], t: m[2], s: m[3] }) : null;
  }
  function carry(href) {
    var m = /^(\d{4}\.html)(#s[123])?/.exec(href);
    if (location.protocol === 'file:' && /^cilveki\/index\.html\?gads=\d{4}$/.test(href)) return href + '#i=' + state.r + '.' + state.t + '.' + state.s;
    if (!m || location.protocol !== 'file:' || +m[1].slice(0, 4) === YEAR) return href;
    return m[1] + (m[2] || '#') + (m[2] ? '&' : '') + 'i=' + state.r + '.' + state.t + '.' + state.s;
  }
  function merge(a, b) {
    if (!a || !b) return a || b || { r: 0, t: 0, s: EMPTY };
    if (a.r !== b.r) return a.r > b.r ? a : b;
    var n = a.t >= b.t ? a : b, o = n === a ? b : a;
    return { r: n.r, t: n.t, s: n.s.replace(/-/g, function (c, i) { return o.s[i]; }) };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* paliek saitēs */ }
  }
  function index(id) { return (id.slice(0, 4) - FIRST) * 3 + (+id[5] - 1); }
  function scene(id) { return id.slice(0, 6); }
  // Visas ainas spēles secībā; gada iekšienē tā var atšķirties no attēlu numuriem.
  var ORDER = [];
  G.years.forEach(function (row) { row[1].forEach(function (n) { ORDER.push(row[0] + '-' + n); }); });
  // Ieliek izvēli un atceļ visas, kas ir aiz tās.
  function put(id, c) {
    state = merge(stored(), state);
    var s = state.s.split('');
    ORDER.slice(ORDER.indexOf(scene(id)) + (c === 'x' ? 0 : 1)).forEach(function (q) { s[index(q)] = 'x'; });
    s = s.join('');
    state = { r: state.r, t: Date.now(), s: c === 'x' ? s : G.write(s, id, c) };
    save();
  }
  // Skaitās tikai izvēles, kas izdarītas pēc kārtas un ko varēja samaksāt.
  function chosen(id) { return game.made[id] || '-'; }
  function holds(cond) {
    var not = cond[0] === '!', p = (not ? cond.slice(1) : cond).split('=');
    return (p[1].indexOf(chosen(p[0])) >= 0) !== not;
  }
  function all(q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function link(id) {
    var a = el('a', '', id.slice(0, 4));
    a.setAttribute('href', id.slice(0, 4) + '.html#s' + id[5]);
    return a;
  }

  function year(id) { return +id.slice(0, 4); }
  function chip(k, d) { return NAMES[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d); }

  function showScenes() {
    var forced = Object.keys(G.force).map(function (k) { return chip(k, G.force[k]); }).join(', ');
    all('.scene').forEach(function (sc) {
      var id = sc.dataset.s, q = id, c;
      sc.classList.toggle('chosen', chosen(id) !== '-');
      sc.classList.toggle('closed', !!game.over && chosen(id) === '-');
      // Aina ir galā, kad izdarīta izvēle un pabeigta saruna, ja tāda ir.
      while (q && (c = chosen(q)) !== '-') q = G.follow(q, c);
      sc.classList.toggle('done', !q);
    });
    all('.choices').forEach(function (box) {
      var id = box.dataset.q, c = chosen(id), was = game.before[id], wait = box.querySelector('.wait');
      if (!was) { // sarunas zars, līdz kuram spēle nav nonākusi
        all('button', box).forEach(function (btn) { btn.disabled = true; });
        return;
      }
      var b = G.blocks(id, was);
      // Vaļā ir nākamā izvēle; pēdējo vēl var mainīt, kamēr nav izdarīta nākamā.
      var open = id === game.next || (id === game.last && !game.over);
      box.classList.toggle('made', c !== '-');
      box.classList.toggle('fixed', c !== '-' && !open);
      if (wait) wait.hidden = open || c !== '-' || !!game.over;
      all('button', box).forEach(function (btn) {
        var o = btn.dataset.o, w = open && o !== c ? b.why[o] : null, old = btn.querySelector('.why'), text = '';
        btn.setAttribute('aria-pressed', String(o === c));
        btn.disabled = !open || !!w;
        if (old) old.remove();
        if (w) {
          text = w.need ? 'Vajag iepazīt ' + G.people[w.need].met + '. gadā'
            : 'Nepietiek: ' + w.cost.map(function (k) { return NAMES[k].toLowerCase(); }).join(', ');
        } else if (b.force && (open || o === c)) text = 'Nevienu izvēli nevar samaksāt, tāpēc arī ' + forced;
        if (text) btn.appendChild(el('span', 'why', text));
      });
    });
    all('.out').forEach(function (o) { o.classList.toggle('on', o.dataset.o === chosen(o.dataset.q)); });
    all('[data-if]').forEach(function (p) { p.hidden = !holds(p.dataset.if); });
    var made = Object.keys(game.made);
    document.querySelector('[data-count]').textContent = made.filter(function (q) { return q.length === 6; }).length;
    document.querySelector('[data-talks]').textContent = made.filter(function (q) { return q.length === 8; }).length;
  }

  // Kur spēle ir tagad, ja atvērts cits gads.
  function showPlace() {
    var box = document.querySelector('.ahead'), y = game.next && year(game.next), a = box.querySelector('a');
    box.hidden = !y || y === YEAR || y === YEAR + 1;
    if (box.hidden) return;
    box.querySelector('span').hidden = y > YEAR;
    a.textContent = y; a.setAttribute('href', y + '.html#s' + game.next[5]);
  }

  function active(f) { return !G.people[f].to || G.people[f].to >= YEAR; }
  function known() {
    return Object.keys(game.met).filter(function (f) { return +game.met[f].slice(0, 4) <= YEAR; });
  }
  var shown = null;
  function showStats(flash) {
    var v = game.years[YEAR].v, need = G.ends[YEAR].out, now = { f: known().filter(active).length }, k;
    for (k in v) now[k] = v[k];
    all('.stats li').forEach(function (li) {
      var k = li.dataset.k, bar = li.querySelector('.bar i'), d = shown ? now[k] - shown[k] : 0, old = li.querySelector('.delta');
      li.querySelector('b').textContent = now[k];
      if (bar) bar.style.width = now[k] / G.limits[k][1] * 100 + '%';
      li.classList.toggle('alarm', k === 'l' ? now[k] >= 4 : k === 'p' || k === 'g' ? now[k] <= 3 : k !== 'f' && now[k] < (need[k] || 1));
      if (old) old.remove();
      if (flash && d) {
        var e = el('em', 'delta ' + ((d > 0) !== (k === 'l') ? 'up' : 'dn'), (d > 0 ? '+' : '−') + Math.abs(d));
        e.setAttribute('aria-hidden', 'true');
        li.appendChild(e);
      }
    });
    all('.needs [data-k]').forEach(function (n) { n.classList.toggle('dn', now[n.dataset.k] < need[n.dataset.k]); });
    shown = now;
  }

  function showYearEnd() {
    var box = document.querySelector('.yearend'), end = game.years[YEAR].end, fx = box.querySelector('.fx');
    box.hidden = !end;
    if (!end) return;
    all('[data-miss]', box).forEach(function (p) { p.hidden = end.miss.indexOf(p.dataset.miss) < 0; });
    fx.textContent = '';
    Object.keys(NAMES).forEach(function (k) {
      if (!end.fx[k]) return;
      fx.appendChild(el('span', (end.fx[k] > 0) !== (k === 'l') ? 'up' : 'dn', chip(k, end.fx[k])));
      fx.appendChild(document.createTextNode(' '));
    });
    var go = box.querySelector('.go');
    if (go) go.hidden = !!game.over;
  }

  function showFriends() {
    var list = document.querySelector('.friends ul'), ids = known();
    document.querySelector('.friends .none').hidden = ids.length > 0;
    list.textContent = '';
    ids.forEach(function (f) {
      var p = G.people[f], li = el('li', active(f) ? '' : 'past'), face = el('span', 'face'), text = el('span');
      if (p.face) {
        var img = el('img');
        img.alt = ''; img.src = p.face.src; img.style.cssText = p.face.style;
        face.appendChild(img);
      } else face.appendChild(document.querySelector('.stats [data-k=f] svg').cloneNode(true));
      text.appendChild(el('b', '', p.name));
      text.appendChild(document.createTextNode(', ' + p.who + '. Kopš '));
      text.appendChild(link(game.met[f]));
      text.appendChild(document.createTextNode('. gada. '));
      var used = game.used[f] && +game.used[f].slice(0, 4) <= YEAR;
      if (used || (p.quest && active(f))) {
        text.appendChild(document.createTextNode(used ? 'Palīdzēja ' : 'Var palīdzēt '));
        text.appendChild(link(p.quest));
        text.appendChild(document.createTextNode('. gadā.'));
      } else text.appendChild(document.createTextNode(p.quest ? 'Palīdzēt vairs nevar.' : 'Uzdevuma pagaidām nav.'));
      li.appendChild(face); li.appendChild(text); list.appendChild(li);
    });
  }

  function showOver() {
    var box = document.querySelector('.over'), over = game.over, y = over && year(over.at), won = document.querySelector('.won');
    if (won) won.hidden = !game.won;
    box.hidden = !over || y > YEAR;
    if (box.hidden) return;
    var a = box.querySelector('[data-over]'), again = box.querySelector('[data-again]');
    var spot = y < YEAR ? document.querySelector('.scene') : document.querySelector(over.end ? '.yearend' : '#s' + over.at[5]).nextSibling;
    a.textContent = y; a.setAttribute('href', y + '.html#s' + over.at[5]);
    all('[data-why]', box).forEach(function (t) { t.hidden = t.dataset.why !== over.why; });
    again.hidden = y - BACK <= FIRST;
    again.textContent = 'Mēģināt vēlreiz no ' + (y - BACK) + '. gada';
    spot.parentNode.insertBefore(box, spot);
  }

  function show(flash) {
    game = G.run(function (id) { return G.read(state.s, id); });
    showScenes();
    showPlace();
    showStats(flash);
    showYearEnd();
    showFriends();
    showOver();
    all('a[href]').forEach(function (a) { a.setAttribute('href', carry(a.getAttribute('href'))); });
  }

  var game, state = merge(stored(), carried());
  save();
  show();

  // Saitē "#s2&i=…" pārlūks pats ainu neatrod.
  var target = /^#(s[123])/.exec(location.hash);
  if (carried()) {
    try { history.replaceState(null, '', target ? '#' + target[1] : location.pathname + location.search); } catch (e) { /* adrese paliek gara */ }
    if (target) document.getElementById(target[1]).scrollIntoView();
  }

  all('.choices button').forEach(function (b) {
    b.addEventListener('click', function () {
      put(b.closest('.choices').dataset.q, b.dataset.o);
      show(true);
    });
  });

  function erase() { state = { r: Date.now(), t: Date.now(), s: EMPTY }; save(); }
  function open(y) {
    if (YEAR === y) { show(); window.scrollTo(0, 0); } else location.href = carry(y + '.html');
  }
  document.querySelector('[data-again]').addEventListener('click', function () {
    var y = year(game.over.at) - BACK;
    put(y + '-' + G.years[y - FIRST][1][0], 'x');
    open(y);
  });
  all('[data-restart]').forEach(function (b) {
    b.addEventListener('click', function () { erase(); open(FIRST); });
  });

  all('[data-reset]').forEach(function (b) {
    var text = b.textContent, sure = false;
    b.addEventListener('click', function () {
      if (!sure) { sure = true; b.textContent = 'Tiešām dzēst visas?'; return; }
      sure = false; b.textContent = text;
      erase();
      show();
    });
    b.addEventListener('blur', function () { sure = false; b.textContent = text; });
  });

  function refresh() { state = merge(stored(), state); show(); }
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
})();
