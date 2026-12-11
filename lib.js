(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.IneqLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  var INF = Infinity;
  function bad(m) { return { ok: false, reason: m }; }
  // Display helper: one typographic minus everywhere, so a printed set never mixes '-' with '−'.
  function rnd(v) { var r = Math.round(v * 1e6) / 1e6; if (Object.is(r, -0)) r = 0; return String(r).replace('-', '−'); }
  // interval: {lo, hi, loIn, hiIn}; sets are arrays of intervals, sorted and merged
  function iv(lo, hi, loIn, hiIn) { return { lo: lo, hi: hi, loIn: !!loIn, hiIn: !!hiIn }; }
  function empty(i) { return i.lo > i.hi || (i.lo === i.hi && !(i.loIn && i.hiIn)); }
  function normalize(list) {
    var s = list.filter(function (i) { return !empty(i); }).sort(function (a, b) { return a.lo - b.lo || (b.loIn - a.loIn); });
    var out = [];
    s.forEach(function (i) {
      var last = out[out.length - 1];
      if (last && (i.lo < last.hi || (i.lo === last.hi && (i.loIn || last.hiIn)))) {
        if (i.hi > last.hi || (i.hi === last.hi && i.hiIn)) { last.hi = i.hi; last.hiIn = i.hiIn; }
      } else out.push({ lo: i.lo, hi: i.hi, loIn: i.loIn, hiIn: i.hiIn });
    });
    return out;
  }
  function intervalText(i) {
    if (i.lo === -INF && i.hi === INF) return 'all real numbers';
    if (i.lo === i.hi) return 'x = ' + rnd(i.lo);
    var l = i.lo === -INF ? '(−∞' : (i.loIn ? '[' : '(') + rnd(i.lo);
    var h = i.hi === INF ? '∞)' : rnd(i.hi) + (i.hiIn ? ']' : ')');
    return l + ', ' + h;
  }
  function setText(set) {
    if (!set.length) return 'no solution';
    if (set.length === 1 && set[0].lo === -INF && set[0].hi === INF) return 'all real numbers';
    return set.map(intervalText).join(' ∪ ');
  }
  // inequality text like  -2 < x ≤ 5  or  x < 2 or x > 7
  function inequalityText(set) {
    if (!set.length) return 'no solution';
    if (set.length === 1 && set[0].lo === -INF && set[0].hi === INF) return 'all real x';
    return set.map(function (i) {
      if (i.lo === i.hi) return 'x = ' + rnd(i.lo);
      if (i.lo === -INF) return 'x ' + (i.hiIn ? '≤ ' : '< ') + rnd(i.hi);
      if (i.hi === INF) return 'x ' + (i.loIn ? '≥ ' : '> ') + rnd(i.lo);
      return rnd(i.lo) + (i.loIn ? ' ≤ ' : ' < ') + 'x' + (i.hiIn ? ' ≤ ' : ' < ') + rnd(i.hi);
    }).join('   or   ');
  }
  function ops(op) { return { '<': [true, false], '<=': [true, true], '>': [false, false], '>=': [false, true] }[op]; }
  // a x + b  op  c
  function linear(a, b, op, c) {
    if (![a, b, c].every(fin)) return bad('a, b and c must be numbers.');
    var o = ops(op); if (!o) return bad('Unknown sign.');
    var less = o[0], incl = o[1];
    if (a === 0) {
      var holds = less ? (incl ? b <= c : b < c) : (incl ? b >= c : b > c);
      return holds ? { ok: true, set: [iv(-INF, INF)], note: 'a = 0, so the statement is about the constants only and it is true.' } : { ok: true, set: [], note: 'a = 0, so the statement is about the constants only and it is false.' };
    }
    var r = (c - b) / a, flip = a < 0, lessX = flip ? !less : less;
    var i = lessX ? iv(-INF, r, false, incl) : iv(r, INF, incl, false);
    return { ok: true, set: [i], note: flip ? 'Dividing by a negative number flips the sign.' : '' };
  }
  // lo  (<|<=)  a x + b  (<|<=)  hi
  function compound(lo, loIncl, a, b, hi, hiIncl) {
    if (![lo, a, b, hi].every(fin)) return bad('All values must be numbers.');
    if (a === 0) { var okc = (loIncl ? lo <= b : lo < b) && (hiIncl ? b <= hi : b < hi); return { ok: true, set: okc ? [iv(-INF, INF)] : [], note: 'a = 0.' }; }
    var x1 = (lo - b) / a, x2 = (hi - b) / a, i;
    if (a > 0) i = iv(x1, x2, loIncl, hiIncl); else i = iv(x2, x1, hiIncl, loIncl);
    return { ok: true, set: normalize([i]), note: a < 0 ? 'Dividing by a negative number flips both signs.' : '' };
  }
  // |a x + b|  op  c
  function absolute(a, b, op, c) {
    if (![a, b, c].every(fin)) return bad('a, b and c must be numbers.');
    var o = ops(op); if (!o) return bad('Unknown sign.');
    var less = o[0], incl = o[1], uSet;
    if (less) {
      if (c < 0 || (c === 0 && !incl)) uSet = [];
      else uSet = [iv(-c, c, incl, incl)];
    } else {
      if (c < 0) uSet = [iv(-INF, INF)];
      else uSet = [iv(-INF, -c, false, !incl ? false : true), iv(c, INF, incl, false)];
      if (c === 0 && !incl) uSet = [iv(-INF, 0, false, false), iv(0, INF, false, false)];
      if (c === 0 && incl) uSet = [iv(-INF, INF)];
    }
    if (a === 0) {
      var holds = uSet.some(function (i) { var u = Math.abs(b) * 0 + b; return (u > i.lo || (u === i.lo && i.loIn)) && (u < i.hi || (u === i.hi && i.hiIn)); });
      return { ok: true, set: holds ? [iv(-INF, INF)] : [], note: 'a = 0.' };
    }
    var mapped = uSet.map(function (i) {
      var x1 = (i.lo - b) / a, x2 = (i.hi - b) / a;
      return a > 0 ? iv(x1, x2, i.loIn, i.hiIn) : iv(x2, x1, i.hiIn, i.loIn);
    });
    return { ok: true, set: normalize(mapped), note: '' };
  }
  function contains(set, x) { return set.some(function (i) { return (x > i.lo || (x === i.lo && i.loIn)) && (x < i.hi || (x === i.hi && i.hiIn)); }); }
  return { linear: linear, compound: compound, absolute: absolute, setText: setText, inequalityText: inequalityText, contains: contains, rnd: rnd };
});
