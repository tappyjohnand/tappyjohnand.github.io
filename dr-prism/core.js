// The rules, with no drawing: levels, light, moves, the solver and the stuck check. Runs in the page and in node.
//
// Map letters
//   #  wall      .  floor     (space) outside    @  researcher    1 2 3  floor plate
//   X  exit      x y z  exit locked by a/1, b/2, c/3      A B C  door, opened the same way
//   $  crate     / \  mirror     % &  splitter (lies as / and \, and the light also goes straight on)
//   u r d l  prism with its point up, right, down or left: light bends towards the wide base
//   M W  mirror (/ \), S T  splitter (% &), P Q  prism (u d), bolted down: they turn but cannot be pushed
//   > v < ^  laser in the wall     E D L N  laser on wheels facing east, south, west, north: push it, turn it
//   a b c  receiver     f g h  receiver for a that wants red, green, blue     i j k w  yellow, cyan, violet, white
//   Space turns everything beside the player that can turn. A level's `tint` colours its lasers and its a b c receivers by letter.
//
// Colours are three bits: 1 red, 2 green, 4 blue. Light mixes by adding: 3 yellow, 6 cyan, 5 violet, 7 white.
// A receiver wants exactly its colour. A prism bends red 45 degrees, green 90 and blue 135, so white fans out.
'use strict';
(function (root) {
  /** The eight light directions, clockwise on screen from east. */
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
  const PIECES = '$/\\%&urdl', BOLTED = { M: '/', W: '\\', S: '%', T: '&', P: 'u', Q: 'd' }, CARTS = { E: 0, D: 2, L: 4, N: 6 };
  const EMIT = { '>': 0, 'v': 2, '<': 4, '^': 6 }, WANTS = { f: 1, g: 2, h: 4, i: 3, j: 6, k: 5, w: 7 };
  // One turn: glass goes round 45 degrees, a prism or a laser 90, so every piece is back after four.
  const NEXT = { '\\': '|', '|': '/', '/': '-', '-': '\\', '&': 'I', I: '%', '%': '=', '=': '&', u: 'r', r: 'd', d: 'l', l: 'u', E: 'D', D: 'L', L: 'N', N: 'E' };
  const BASE = { u: 2, r: 4, d: 6, l: 0 }; // the direction a prism's wide base faces
  // Which way the glass lies, in eighths of a turn from flat.
  const LIE = { '-': 0, '\\': 1, '|': 2, '/': 3, '=': 0, '&': 1, I: 2, '%': 3 };

  /** Turns a level ({ rows, tint } or just its rows) into { w, h, solid, start, ... }. */
  function parse(level) {
    const rows = level.rows || level, tint = level.tint || {};
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const L = { w, h, solid: [], tile: [], emitters: [], receivers: [], plates: [], doors: [], doorAt: {}, exit: -1 };
    let player = -1; const items = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = rows[y][x] || ' ', i = y * w + x, wall = () => { L.solid[i] = true; L.tile[i] = '#'; };
      L.solid[i] = false; L.tile[i] = '.';
      if (c === '#') wall();
      else if (c === ' ') { L.solid[i] = true; L.tile[i] = ' '; }
      else if (c in EMIT) { wall(); L.emitters.push({ i, d: EMIT[c], c: tint[c] || 1 }); }
      else if ('abc'.includes(c)) { wall(); L.receivers.push({ i, ch: 'abc'.indexOf(c), c: tint[c] || 1 }); }
      else if (c in WANTS) { wall(); L.receivers.push({ i, ch: 0, c: WANTS[c] }); }
      else if ('ABC'.includes(c)) { L.doorAt[i] = L.doors.length; L.doors.push({ i, ch: 'ABC'.indexOf(c) }); }
      else if ('123'.includes(c)) L.plates.push({ i, ch: '123'.indexOf(c) });
      else if (c === 'X') L.exit = i;
      else if ('xyz'.includes(c)) { L.exit = i; L.doorAt[i] = L.doors.length; L.doors.push({ i, ch: 'xyz'.indexOf(c), exit: true }); }
      else if (c === '@') player = i;
      else if (PIECES.includes(c)) items.push({ k: c, i, r: c !== '$', fix: false, c: 0 });
      else if (c in BOLTED) items.push({ k: BOLTED[c], i, r: true, fix: true, c: 0 });
      else if (c in CARTS) items.push({ k: c, i, r: true, fix: false, c: tint[c] || 1 });
    }
    L.start = { player, items };
    L.recAt = {}; L.receivers.forEach((r, n) => { L.recAt[r.i] = n; });
    return L;
  }

  /** The directions light of one colour bit leaves a piece in, for light travelling in direction d. */
  function bend(k, d, bit) {
    if (k in BASE) { // towards the base; along the prism's own axis the light goes straight through
      const side = (BASE[k] - d + 8) % 8, by = bit === 1 ? 1 : bit === 2 ? 2 : 3;
      return [side % 4 === 0 ? d : side < 4 ? (d + by) % 8 : (d + 8 - by) % 8];
    }
    if (k in LIE) {
      const r = (2 * LIE[k] - d + 8) % 8;
      return '&I%='.includes(k) && r !== d ? [d, r] : [r];
    }
    return [];
  }

  /** Where light goes with the doors as given: what reaches each receiver, and the paths when asked. */
  function trace(L, player, at, items, open, segs) {
    const got = L.receivers.map(() => 0), from = L.emitters.map(e => [e.i, e.d, e.c]);
    for (const it of items) if (it.k in CARTS && !(it.i in L.doorAt && !open[L.doorAt[it.i]])) from.push([it.i, CARTS[it.k], it.c]);
    for (let bit = 1; bit < 8; bit *= 2) {
      const todo = [], seen = new Set();
      for (const e of from) if (e[2] & bit) todo.push([e[0], e[1]]);
      while (todo.length) {
        const [a, d] = todo.pop();
        if (seen.has(a * 8 + d)) continue;
        seen.add(a * 8 + d);
        let x = a % L.w, y = (a / L.w) | 0, i = a, end = 'wall';
        for (;;) {
          x += DX[d]; y += DY[d];
          if (x < 0 || y < 0 || x >= L.w || y >= L.h) break;
          i = y * L.w + x;
          if (L.solid[i]) { if (i in L.recAt) { got[L.recAt[i]] |= bit; end = 'receiver'; } break; }
          if (i in L.doorAt && !open[L.doorAt[i]]) { end = 'door'; break; }
          if (i === player) { end = 'player'; break; }
          const k = at.get(i);
          if (k) {
            const out = bend(k, d, bit); end = out.length ? 'piece' : 'crate';
            if (out.length === 1 && out[0] === d) { if (!(k in BASE)) continue; } // edge-on glass: the light slips past
            for (const o of out) todo.push([i, o]);
            break;
          }
        }
        if (segs) segs.push({ from: a, x, y, d, end, c: bit });
      }
    }
    return got;
  }

  /**
   * Light and doors for one arrangement. Doors start shut (unless the player stands in one) and are
   * worked out round by round until nothing changes, so the result depends on the arrangement alone.
   */
  function light(L, player, items, wantPaths) {
    const at = new Map(); for (const it of items) at.set(it.i, it.k);
    const held = L.doors.map(d => d.i === player), plateOn = L.plates.map(p => at.has(p.i) || p.i === player); // she weighs something too
    let open = held.slice(), lit, got, settled = false;
    for (let round = 0; round < 12; round++) {
      got = trace(L, player, at, items, open, null);
      lit = L.receivers.map((r, n) => got[n] === r.c);
      const next = L.doors.map((dr, n) => held[n] || wanted(L, dr.ch, lit, plateOn));
      if (next.every((v, n) => v === open[n])) { settled = true; break; }
      open = next;
    }
    const segs = []; if (wantPaths) trace(L, player, at, items, open, segs);
    return { open, lit, got, plateOn, segs, settled, carts: wantPaths ? items.filter(it => it.k in CARTS).map(it => it.i) : null };
  }
  function wanted(L, ch, lit, plateOn) {
    let any = false;
    for (let r = 0; r < L.receivers.length; r++) if (L.receivers[r].ch === ch) { any = true; if (!lit[r]) return false; }
    for (let p = 0; p < L.plates.length; p++) if (L.plates[p].ch === ch) { any = true; if (!plateOn[p]) return false; }
    return any;
  }

  // Pieces go through an open door, but never hold it: when it shuts on one, that piece is stuck until it opens again.
  /** One step in direction d (0 east, 2 south, 4 west, 6 north), or null when it is blocked. */
  function move(L, s, d, open) {
    const p = s.player + DX[d] + DY[d] * L.w;
    const free = i => !L.solid[i] && !(i in L.doorAt && !open[L.doorAt[i]]);
    if (!free(p)) return null;
    const n = s.items.findIndex(it => it.i === p);
    if (n < 0) return { player: p, items: s.items, pushed: -1 };
    const q = p + DX[d] + DY[d] * L.w;
    if (s.items[n].fix || !free(q) || q === L.exit || s.items.some(it => it.i === q)) return null;
    const items = s.items.slice(); items[n] = Object.assign({}, items[n], { i: q });
    return { player: p, items, pushed: n };
  }

  /** Turns every piece beside the player once, or null when none can turn. A piece shut in a door cannot. */
  function turn(L, s, open) {
    open = open || light(L, s.player, s.items).open;
    const near = it => it.r && !(it.i in L.doorAt && !open[L.doorAt[it.i]]) && [1, -1, L.w, -L.w].includes(it.i - s.player);
    if (!s.items.some(near)) return null;
    return { player: s.player, items: s.items.map(it => near(it) ? Object.assign({}, it, { k: NEXT[it.k] }) : it), pushed: -1 };
  }

  const key = s => s.player + '|' + s.items.map(it => it.k + it.c + it.i).sort().join();

  /** Breadth-first search for the fewest steps to the exit; run(n) looks at up to n arrangements. For making levels. */
  function solver(L, from) {
    const seen = new Set([key(from)]), q = [{ s: from, up: null, d: -1 }];
    let head = 0;
    const job = {
      done: false, path: null, settled: true, get size() { return q.length; },
      run(n) {
        while (n-- > 0 && !job.done) {
          if (head >= q.length) { job.done = true; break; }
          const node = q[head++];
          if (node.s.player === L.exit) {
            job.path = []; for (let a = node; a.up; a = a.up) job.path.unshift(a.d);
            job.done = true; break;
          }
          const { open, settled } = light(L, node.s.player, node.s.items); if (!settled) job.settled = false;
          for (const d of [0, 2, 4, 6, 8]) { // 8 is the turn key
            const m = d === 8 ? turn(L, node.s, open) : move(L, node.s, d, open); if (!m) continue;
            const k = key(m); if (seen.has(k)) continue;
            seen.add(k); q.push({ s: m, up: node, d });
          }
        }
        return job;
      },
    };
    return job;
  }

  /**
   * Can this arrangement still be won? A quick check that is generous on purpose: pieces may point any
   * way, the player never blocks light and extra colours are forgiven. So "no" is always true, and only
   * where the pieces stand has to be searched. run(n) looks at up to n placements; dead is null until known.
   */
  function stuck(L, from) {
    const kinds = from.items.map(it => { const all = [it.k]; if (it.r) for (let k = NEXT[it.k]; k !== it.k; k = NEXT[k]) all.push(k); return all; });
    const all = L.doors.map(() => true), known = new Map();
    function openable(cells, p) { // the doors some way of turning the pieces would open while she stands at p
      const step = L.plates.some(q => q.i === p) ? p : -1, id = cells.join() + '|' + step; if (known.has(id)) return known.get(id);
      const on = new Set(cells).add(step), plateOn = L.plates.map(p => on.has(p.i)), can = L.doors.map(() => false), pick = kinds.map(() => 0);
      for (;;) {
        if (can.every(Boolean)) break;
        const items = from.items.map((it, n) => ({ k: kinds[n][pick[n]], i: cells[n], c: it.c })), at = new Map(items.map(it => [it.i, it.k]));
        const got = L.receivers.length ? trace(L, -1, at, items, all, null) : [], lit = L.receivers.map((r, n) => (got[n] & r.c) === r.c);
        L.doors.forEach((d, n) => { if (!can[n] && wanted(L, d.ch, lit, plateOn)) can[n] = true; });
        let n = 0; while (n < pick.length && ++pick[n] === kinds[n].length) pick[n++] = 0;
        if (n === pick.length) break;
      }
      known.set(id, can); return can;
    }
    const seen = new Set(), q = [{ p: from.player, cells: from.items.map(it => it.i) }]; let head = 0;
    const job = { dead: null, get size() { return q.length; }, run(n) {
      while (n-- > 0 && job.dead === null) {
        if (head >= q.length) { job.dead = true; break; }
        const { p, cells } = q[head++], on = new Map(cells.map((c, m) => [c, m]));
        let can; const free = i => !L.solid[i] && !(i in L.doorAt && !can[L.doorAt[i]]), area = new Set([p]), pushes = [];
        for (const a of area) for (const d of [0, 2, 4, 6]) {
          can = openable(cells, a);
          const b = a + DX[d] + DY[d] * L.w; if (!free(b)) continue;
          if (!on.has(b)) { area.add(b); continue; }
          const e = b + DX[d] + DY[d] * L.w, m = on.get(b);
          if (!from.items[m].fix && free(e) && !on.has(e) && e !== L.exit) pushes.push([m, b, e]);
        }
        if (area.has(L.exit)) { job.dead = false; break; }
        const id = [...area].sort((a, b) => a - b).join() + '|' + cells.join(); // all she can reach: a plate she stands on opens doors only from there
        if (seen.has(id)) continue;
        seen.add(id);
        for (const [m, b, e] of pushes) { const next = cells.slice(); next[m] = e; q.push({ p: b, cells: next }); }
      }
      return job;
    } };
    return job;
  }

  root.CORE = { DX, DY, parse, bend, light, move, turn, LIE, BASE, CARTS, solver, stuck, key };
})(typeof window === 'undefined' ? globalThis : window);
