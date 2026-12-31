// Upmaļu spēles noteikumi: viss izrēķināts no izvēlēm, nekas netiek glabāts atsevišķi.
// Skaitļi (UPMALI) ir failā stats-data.js.
(function (D) {
  'use strict';
  var STOCK = ['n', 'e', 's', 'm'];
  var LIMITS = { n: [0, D.cap], e: [0, D.cap], s: [0, D.cap], m: [0, D.cap], p: [1, 10], g: [1, 10], l: [0, 5] };

  // Aina ir "1818-1". Ja tajā ir saruna, tālāk iet "1818-1:" (pirmais teikums) un "1818-1:a" vai "1818-1:b" (otrais).
  function follow(id, o) {
    if (id.length === 6) return D.fx[id + ':'] ? id + ':' : null;
    return id.length === 7 ? id + o : null;
  }
  // Atbildes ir viena rinda, viens burts katrai ainai: a, b, c bez sarunas, tālāk tie paši trīs ar katru sarunas ceļu.
  var TALK = ['', 'a', 'b', 'aa', 'ab', 'ba', 'bb'];
  function slot(id) { return (id.slice(0, 4) - D.years[0][0]) * 3 + (+id[5] - 1); }
  function read(s, id) {
    var i = s.charCodeAt(slot(id)) - 97, said = id.slice(7), path;
    if (!(i >= 0 && i < 21)) return '-';
    if (id.length === 6) return 'abc'[i % 3];
    path = TALK[Math.floor(i / 3)];
    return path.length > said.length && path.indexOf(said) === 0 ? path[said.length] : '-';
  }
  function write(s, id, o) {
    var n = slot(id), i = id.length === 6 ? 'abc'.indexOf(o) : (s.charCodeAt(n) - 97) % 3 + 3 * TALK.indexOf(id.slice(7) + o);
    return s.slice(0, n) + String.fromCharCode(97 + i) + s.slice(n + 1);
  }

  function copy(o) { var r = {}, k; for (k in o) r[k] = o[k]; return r; }
  function add(v, fx) {
    for (var k in fx) if (LIMITS[k]) v[k] = Math.max(LIMITS[k][0], Math.min(LIMITS[k][1], v[k] + fx[k]));
  }
  function fresh() { return { v: copy(D.start), friends: [], calm: 0, law: D.start.l }; }

  // Kāpēc izvēli nevar izdarīt: null, {need: paziņa} vai {cost: [krājumi]}.
  // force: nevienu nevar samaksāt, tāpēc visas ir vaļā, bet par trūkumu maksā prieks un ģimene.
  function blocks(scene, st) {
    var fx = D.fx[scene], why = {}, free = false, o;
    for (o in fx) {
      if (fx[o].need && st.friends.indexOf(fx[o].need) < 0) { why[o] = { need: fx[o].need }; continue; }
      var lack = STOCK.filter(function (k) { return fx[o][k] < 0 && st.v[k] + fx[o][k] < 0; });
      why[o] = lack.length ? { cost: lack } : null;
      if (!lack.length) free = true;
    }
    if (!free) for (o in why) if (why[o] && why[o].cost) why[o] = null;
    return { why: why, force: !free };
  }

  // Kas beidz spēli: likums 5, ģimene 1 vai prieks 1.
  function lost(v) { return v.l >= LIMITS.l[1] ? 'l' : v.g <= LIMITS.g[0] ? 'g' : v.p <= LIMITS.p[0] ? 'p' : null; }

  function choose(st, scene, o, force) {
    var fx = D.fx[scene][o];
    add(st.v, fx);
    if (force) add(st.v, D.force);
    if (fx.meet) st.friends.push(fx.meet);
    return lost(st.v);
  }

  // Gada beigas: vispirms mājai jāēd, jākurina un jāmaksā, tad ienāk raža un atpūta nākamajam gadam.
  function finish(st, y) {
    var end = D.ends[y], v = st.v, miss = [];
    STOCK.forEach(function (k) {
      if (!end.out[k]) return;
      if (v[k] < end.out[k]) miss.push(k);
      v[k] = Math.max(0, v[k] - end.out[k]);
    });
    add(v, end.in);
    ['p', 'g'].forEach(function (k) { add(v, D.toll(k, v[k])); });
    miss.forEach(function (k) { add(v, D.miss[k]); });
    st.calm = v.l > 0 && v.l <= st.law ? st.calm + 1 : 0;
    if (st.calm >= D.calm) { v.l--; st.calm = 0; }
    st.law = v.l;
    st.friends = st.friends.filter(function (f) { return !D.people[f].to || D.people[f].to > y; });
    return { miss: miss, lost: lost(v) };
  }
  // Gads nogurdina: prieks un ģimene krītas, no augšas ātrāk.
  D.toll = function (k, x) { var r = {}; r[k] = -D.tire - (x > 7 ? 1 : 0); return r; };

  // Visa spēle no sākuma. at("1817-1", stāvoklis) atdod izvēli: a, b, c vai -
  // Ainas iet pēc kārtas: pirmā neizšķirtā aina (next) aptur visu, kas aiz tās.
  function run(at) {
    var st = fresh(), used = {}, met = {}, made = {}, before = {}, years = {}, over = null, next = null, last = null;
    D.years.forEach(function (row) {
      var y = row[0], end = null;
      row[1].forEach(function (n) {
        for (var id = y + '-' + n; id; id = follow(id, o)) {
          before[id] = { v: copy(st.v), friends: st.friends.slice() };
          if (over || next) return;
          var b = blocks(id, st), o = at(id, st), fx = D.fx[id][o];
          if (!fx || b.why[o]) { next = id; return; }
          var why = choose(st, id, o, b.force);
          made[id] = o; last = id;
          if (fx.need) used[fx.need] = id;
          if (fx.meet) met[fx.meet] = id;
          if (why) over = { at: id, why: why, end: false };
        }
      });
      var here = copy(st.v);
      if (!over && !next) {
        var r = finish(st, y);
        end = { miss: r.miss, fx: {} };
        for (var k in here) if (st.v[k] !== here[k]) end.fx[k] = st.v[k] - here[k];
        if (r.lost) { over = { at: last, why: r.lost, end: true }; here = copy(st.v); }
      }
      years[y] = { v: here, end: end }; // v ir pirms gada beigām, tās skaitās no nākamā gada
    });
    return { before: before, years: years, over: over, next: next, last: last, used: used, met: met, made: made, won: !over && !next };
  }

  D.limits = LIMITS;
  D.follow = follow; D.read = read; D.write = write;
  D.fresh = fresh; D.blocks = blocks; D.choose = choose; D.finish = finish; D.run = run;
})(window.UPMALI);
