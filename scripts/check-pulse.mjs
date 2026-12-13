import assert from 'node:assert/strict';
import { simMountain } from './sim-cig.mjs';

// Real slope, pickups, charge and timer. Save the first pulse until it's full.
let fired = false, expired = false;
const ctx = { meta: { upgradeValue: id => id === 'magnet' ? 8 : 0 } };
simMountain(1, { ctx, onFrame(g, frame) {
  if (!frame) {
    assert.equal(g._topMagnet, 0, 'duration is not an upgrade to magnet radius');
    assert.equal(g.firePulse(), false);
    const m = g.plus.mods, pace = g.targetSpeed(g.ball.r, true);
    m.speedMul = 1.8;
    assert.equal(g.targetSpeed(g.ball.r, true), pace, 'the avalanche cannot inherit a rocket');
    m.speedMul = 1;
    const reach = g.suctionR();
    m.magnet = true; g._topMagnet = 2;
    assert.equal(g.suctionR(), reach * 2 + 2);
    m.magnet = false; g._topMagnet = 0;
  }
  if (!fired && g.chargeFrac === 1) {
    g.G.paused = true;
    assert.equal(g.firePulse(), false);
    g.G.paused = false;
    const reach = g.suctionR(), radius = g.ball.r;
    assert.equal(g.firePulse(), true);
    assert.equal(g.firePulse(), false);
    assert.equal(g.ball.r, radius);
    assert.ok(g.suctionR() >= reach);
    assert.equal(g._obstHit(0.3, 'rock'), false);
    g.chargePulse(100);
    assert.equal(g.chargeFrac, 0);
    fired = true;
  } else if (fired && g.pulseT === 0) expired = true;
} });
assert.ok(fired && expired, 'a real DAĞ 1 run earns a pulse, uses it and returns to normal');
console.log('Avalanche charge, pulse, magnet and chase checks passed');
