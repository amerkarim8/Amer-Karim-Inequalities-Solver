# Amer Karim — Inequalities and Absolute Value Solver

The page is Arabic throughout: heading, labels, hints, the solution and interval rows, the notes and every
refusal message. The algebra and the interval brackets stay Latin, inside left-to-right spans.

A small, dependency-free tool that solves the inequality types in the Egyptian
secondary-school (Thanawiya Amma) algebra syllabus and shows each answer twice:
as an inequality and in interval notation.

Live page: <https://amerkarim8.github.io/Amer-Karim-Inequalities-Solver/>

## What it solves

| Type | Example | Answer shown as |
| --- | --- | --- |
| Linear | `-2x + 1 < 7` | `x > −3` and `(−3, ∞)` |
| Double (compound) | `1 ≤ 2x ≤ 5` | `0.5 ≤ x ≤ 2.5` and `[0.5, 2.5]` |
| Absolute value | `\|x − 2\| < 1` | `1 < x < 3` and `(1, 3)` |

Every solver reports the set it found, and the page also tells you when dividing
by a negative number flipped the sign. The absolute-value card can check whether
a value of `x` you type is inside the solution set.

## Why the answers are trustworthy

`lib.js` holds all the maths and is loaded both by the page and by the test
suite, so the page cannot drift from what the tests check. The suite includes a
brute-force cross-check: for linear, compound and absolute-value cases it walks
`x` from −10 to 10 in steps of 0.25 and asserts that "is this number in the
solution set" agrees with evaluating the original inequality directly. It also
runs 200 seeded random linear inequalities the same way.

## Run it

Open `index.html` in a browser. There is no build step and no network call.

```sh
git clone https://github.com/amerkarim8/Amer-Karim-Inequalities-Solver.git
cd Amer-Karim-Inequalities-Solver
node --test        # 15 tests, Node 18 or newer
```

## Files

- `lib.js` — the solver (UMD: `require("./lib.js")` in Node, `IneqLib` in the browser).
- `index.html` — the page: three cards, one per inequality type.
- `test/inequalities.test.mjs` — maths tests and the brute-force cross-check.
- `test/page.test.mjs` — asserts the page loads `lib.js` and calls every solver.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
