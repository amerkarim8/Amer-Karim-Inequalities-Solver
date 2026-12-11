import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");

test("the page loads the same library the tests run", () => {
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.IneqLib = api/);
});

test("the page wires every solver in the library", () => {
  for (const fn of ["linear", "compound", "absolute", "setText", "inequalityText", "contains"]) {
    assert.match(html, new RegExp("IneqLib\\." + fn + "\\("), `page never calls IneqLib.${fn}`);
  }
});

test("the page carries the author name", () => {
  assert.match(html, /Amer Karim/);
});
