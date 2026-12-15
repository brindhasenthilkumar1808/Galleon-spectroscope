import test from "node:test";
import assert from "node:assert/strict";
import { createRigging } from "../src/rigging.js";
import { getLockLines, traceSpectrum } from "../src/optics.js";
import { matchesAbsorptionLines } from "../src/locks.js";
import { kickBallast, updateBallast } from "../src/ballast.js";
import { toggleSwitch } from "../src/mirrors.js";

test("each switch toggle rotates its linked mirror by exactly 45 degrees", () => {
  const rigging = createRigging(1);
  const mirror = rigging.mirrors[0];
  const start = mirror.angle;

  assert.equal(toggleSwitch(rigging, "sail-switch"), true);
  assert.ok(Math.abs(mirror.angle - start - Math.PI / 4) < 1e-10);
  assert.equal(toggleSwitch(rigging, "missing-switch"), false);
  assert.ok(Math.abs(mirror.angle - start - Math.PI / 4) < 1e-10);
});

test("tutorial lock opens only when its required dispersed lines arrive", () => {
  const rigging = createRigging(1);
  toggleSwitch(rigging, "sail-switch");
  const lines = getLockLines(rigging.locks, traceSpectrum(rigging));

  assert.deepEqual(lines["copper-lock"], [3, 4, 5]);
  assert.equal(matchesAbsorptionLines(rigging.locks[0].lines, lines["copper-lock"]), true);
});

test("moving ballast can interrupt the tutorial lock's spectral path", () => {
  const rigging = createRigging(1);
  toggleSwitch(rigging, "sail-switch");
  rigging.ballast.x = 680;
  const rays = traceSpectrum(rigging);
  const lines = getLockLines(rigging.locks, rays);

  assert.ok(rays.some((ray) => ray.blocked && ray.index === 5));
  assert.equal(matchesAbsorptionLines(rigging.locks[0].lines, lines["copper-lock"]), false);
});

test("finale needs both linked switches to match both elemental fingerprints", () => {
  for (let mask = 0; mask < 4; mask += 1) {
    const rigging = createRigging(2);
    if (mask & 1) toggleSwitch(rigging, "sail-switch");
    if (mask & 2) toggleSwitch(rigging, "keel-switch");
    const lines = getLockLines(rigging.locks, traceSpectrum(rigging));
    const allMatched = rigging.locks.every((lock) =>
      matchesAbsorptionLines(lock.lines, lines[lock.id]),
    );

    assert.equal(allMatched, mask === 3);
  }
});

test("ballast reverses at its travel bounds and responds to a player kick", () => {
  const ballast = createRigging(1).ballast;
  ballast.x = 714;
  ballast.velocity = 40;
  updateBallast(ballast, 0.1, 1);
  assert.equal(ballast.x, 715);
  assert.equal(ballast.direction, -1);

  const previousDirection = ballast.direction;
  assert.equal(kickBallast(ballast), -previousDirection);
  assert.equal(Math.sign(ballast.velocity), ballast.direction);
});

test("absorption matching rejects missing, extra, and duplicate lines", () => {
  assert.equal(matchesAbsorptionLines([0, 2, 4], [0, 2, 4]), true);
  assert.equal(matchesAbsorptionLines([0, 2, 4], [0, 2]), false);
  assert.equal(matchesAbsorptionLines([0, 2, 4], [0, 2, 3, 4]), false);
  assert.equal(matchesAbsorptionLines([0, 2, 4], [0, 2, 2]), false);
});
