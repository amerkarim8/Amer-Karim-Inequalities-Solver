import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const I = require("../lib.js");

test("a simple linear inequality", () => {
  const r = I.linear(2, -4, "<", 0);
  assert.equal(r.ok, true);
  assert.equal(I.setText(r.set), "(−∞, 2)");
  assert.equal(I.inequalityText(r.set), "x < 2");
  assert.equal(I.contains(r.set, 1), true);
  assert.equal(I.contains(r.set, 2), false);
});

test("dividing by a negative number flips the sign", () => {
  const r = I.linear(-2, 4, "<", 0);
  assert.equal(I.inequalityText(r.set), "x > 2");
  assert.match(r.note, /flips/);
  assert.equal(I.contains(r.set, 3), true);
  assert.equal(I.contains(r.set, 1), false);
});

test("inclusive and exclusive ends", () => {
  assert.equal(I.inequalityText(I.linear(1, 0, ">=", 3).set), "x ≥ 3");
  assert.equal(I.inequalityText(I.linear(1, 0, ">", 3).set), "x > 3");
  assert.equal(I.inequalityText(I.linear(1, 0, "<=", 3).set), "x ≤ 3");
  assert.equal(I.inequalityText(I.linear(1, 0, "<", 3).set), "x < 3");
  assert.equal(I.setText(I.linear(1, 0, ">=", 3).set), "[3, ∞)");
});

test("a = 0 makes the statement about the constants", () => {
  assert.equal(I.setText(I.linear(0, 5, "<", 3).set), "no solution");
  assert.equal(I.setText(I.linear(0, 5, ">", 3).set), "all real numbers");
  assert.equal(I.setText(I.linear(0, 3, "<=", 3).set), "all real numbers");
  assert.match(I.linear(0, 5, "<", 3).note, /a = 0/);
});

test("bad input is refused", () => {
  assert.equal(I.linear(NaN, 0, "<", 1).ok, false);
  assert.equal(I.linear(1, 0, "=", 1).ok, false, "unknown sign");
});

test("compound inequalities", () => {
  const r = I.compound(1, true, 2, 0, 5, true);
  assert.equal(I.setText(r.set), "[0.5, 2.5]");
  assert.equal(I.inequalityText(r.set), "0.5 ≤ x ≤ 2.5");
  const neg = I.compound(1, true, -2, 0, 5, true);
  assert.equal(I.setText(neg.set), "[−2.5, −0.5]");
  assert.match(neg.note, /flips/);
  const open = I.compound(1, false, 1, 0, 5, false);
  assert.equal(I.setText(open.set), "(1, 5)");
});

test("absolute value: less than", () => {
  const r = I.absolute(1, 0, "<", 3);
  assert.equal(I.setText(r.set), "(−3, 3)");
  assert.equal(I.contains(r.set, 2), true);
  assert.equal(I.contains(r.set, 3), false);
  assert.equal(I.setText(I.absolute(1, 0, "<=", 3).set), "[−3, 3]");
  assert.equal(I.setText(I.absolute(1, 0, "<", -1).set), "no solution");
  assert.equal(I.setText(I.absolute(1, 0, "<", 0).set), "no solution");
  assert.equal(I.setText(I.absolute(1, 0, "<=", 0).set), "x = 0");
});

test("absolute value: greater than", () => {
  const r = I.absolute(1, 0, ">", 3);
  assert.equal(I.setText(r.set), "(−∞, −3) ∪ (3, ∞)");
  assert.equal(I.contains(r.set, 4), true);
  assert.equal(I.contains(r.set, 0), false);
  assert.equal(I.setText(I.absolute(1, 0, ">=", 3).set), "(−∞, −3] ∪ [3, ∞)");
  assert.equal(I.setText(I.absolute(1, 0, ">", -1).set), "all real numbers");
  assert.equal(I.inequalityText(I.absolute(1, 0, ">", 3).set), "x < −3   or   x > 3");
});

test("absolute value with a shift and a negative coefficient", () => {
  const shifted = I.absolute(1, -2, "<", 1);
  assert.equal(I.setText(shifted.set), "(1, 3)", "|x - 2| < 1");
  const negative = I.absolute(-1, 0, "<", 3);
  assert.equal(I.setText(negative.set), "(−3, 3)", "|-x| < 3 is the same set");
  const both = I.absolute(2, 1, "<=", 5);
  assert.equal(I.setText(both.set), "[−3, 2]", "|2x + 1| <= 5");
});

test("absolute value with a = 0", () => {
  assert.equal(I.setText(I.absolute(0, 5, "<", 3).set), "no solution", "|5| < 3 is false");
  assert.equal(I.setText(I.absolute(0, -5, ">", 3).set), "all real numbers", "|-5| > 3 is true");
  assert.equal(I.setText(I.absolute(0, 3, ">", 3).set), "no solution", "3 > 3 is false");
});

test("the solution set really contains exactly the numbers that satisfy it", () => {
  const cases = [
    { f: () => I.linear(3, -2, "<=", 7), test: x => 3 * x - 2 <= 7 },
    { f: () => I.linear(-4, 1, ">", 5), test: x => -4 * x + 1 > 5 },
    { f: () => I.compound(-1, true, 2, 3, 5, false), test: x => -1 <= 2 * x + 3 && 2 * x + 3 < 5 },
    { f: () => I.absolute(2, -1, "<", 4), test: x => Math.abs(2 * x - 1) < 4 },
    { f: () => I.absolute(1, 2, ">=", 1), test: x => Math.abs(x + 2) >= 1 },
    { f: () => I.absolute(-3, 0, "<=", 6), test: x => Math.abs(-3 * x) <= 6 },
  ];
  for (const c of cases) {
    const set = c.f().set;
    for (let x = -10; x <= 10; x += 0.25) {
      const want = c.test(x);
      const got = I.contains(set, x);
      assert.equal(got, want, `x = ${x}: set says ${got}, the inequality says ${want}`);
    }
  }
});

test("text and set agree over 200 random linear inequalities", () => {
  let seed = 20251211;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const ops = ["<", "<=", ">", ">="];
  for (let i = 0; i < 200; i += 1) {
    const a = Math.round((rnd() * 10 - 5) * 10) / 10 || 1;
    const b = Math.round((rnd() * 10 - 5) * 10) / 10;
    const c = Math.round((rnd() * 10 - 5) * 10) / 10;
    const op = ops[Math.floor(rnd() * 4)];
    const r = I.linear(a, b, op, c);
    assert.equal(r.ok, true);
    for (let x = -20; x <= 20; x += 0.5) {
      const left = a * x + b, right = c;
      const want = op === "<" ? left < right : op === "<=" ? left <= right : op === ">" ? left > right : left >= right;
      if (Math.abs(left - right) < 1e-9) continue;
      assert.equal(I.contains(r.set, x), want, `${a}x + ${b} ${op} ${c} at x = ${x}`);
    }
  }
});
