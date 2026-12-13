// DOM event contract used by Runner and ÇIĞ. Run with node scripts/check-input.mjs.
import assert from 'node:assert/strict';
import { Input } from '../src/input.js';

let now = 0;
globalThis.performance = { now: () => now };
globalThis.window = new EventTarget();
globalThis.document = new EventTarget();
const canvas = new EventTarget();
canvas.setPointerCapture = () => {};
const input = new Input(canvas);
const send = (target, type, fields = {}) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), fields));
function pointer(type, clientX = 0, clientY = 0, pointerId = 1) {
  now += 20;
  send(canvas, type, { clientX, clientY, pointerId });
}
const tap = () => { pointer('pointerdown'); pointer('pointerup'); };
const actions = () => [input.consumeLane(), input.consumeJump(), input.consumeDive(), input.consumeDoubleTap()];
const none = [0, false, false, false];

// Panels and the canvas are siblings. A listener on document would also cancel a drag on result details.
for (const type of ['touchmove', 'gesturestart']) {
  assert.equal(send(document, type), true, type + ' outside the game remains native');
  assert.equal(send(canvas, type), false, type + ' on the game is consumed');
}

tap();
assert.deepEqual(actions(), none, 'a first tap near page load is not a double tap');
tap();
assert.equal(input.consumeDoubleTap(), true);
tap();
assert.deepEqual(actions(), none, 'the previous pair is spent');
let releases = 0;
input.onRelease(() => releases++);
for (const type of ['pointercancel', 'lostpointercapture']) {
  input.clear();
  tap();
  const before = releases;
  pointer('pointerdown'); pointer(type); pointer('pointerup');
  assert.equal(input.down, false);
  assert.equal(releases, before, 'a cancelled gesture is never a release');
  tap();
  assert.deepEqual(actions(), none, 'a cancellation also breaks the tap pair');
}
for (const dx of [18, 30]) {
  input.clear();
  tap();
  pointer('pointerdown'); pointer('pointermove', dx); pointer('pointerup');
  assert.equal(input.consumeDoubleTap(), false, 'a drag back to the origin cannot spend the sled');
}

for (const [x, y, duration, result] of [
  [24, 21, 60, [1, false, false, false]],
  [-25, 23, 60, [-1, false, false, false]],
  [23, -25, 60, [0, true, false, false]],
  [5, 33, 350, [0, false, true, false]],
  [20, 1, 350, none], [17, 16, 60, none], [25, 25, 60, none],
]) {
  input.clear();
  pointer('pointerdown'); now += duration; pointer('pointerup', x, y);
  assert.deepEqual(actions(), result, 'release at ' + [x, y, duration]);
  assert.equal(input.consumeDx(), x, 'ÇIĞ keeps travel even without pointermove');
}
input.clear();
pointer('pointerdown'); pointer('pointermove', 30); pointer('pointerup', 45);
assert.equal(input.consumeDx(), 45, 'only the final delta is added');
assert.equal(input.consumeLane(), 1);
pointer('pointerdown'); pointer('pointermove', 0, -55);
assert.equal(input.consumeJump(), true);
pointer('pointermove', 0, -120);
assert.deepEqual(actions(), none, 'one swipe cannot use up a double jump');
pointer('pointermove', 0, -60);
assert.equal(input.consumeDive(), true, 'reversing from jump to slam still works');
pointer('pointermove', 0, 0); pointer('pointerup');
assert.deepEqual(actions(), none, 'one downward swipe cannot trigger bait');
pointer('pointerdown'); pointer('pointermove', -31); pointer('pointermove', -31, -40); pointer('pointerup', -31, -40);
assert.deepEqual(actions(), [-1, true, false, false], 'lane into jump on the same finger');

pointer('pointerdown'); pointer('pointerdown', 80, 90, 2);
pointer('lostpointercapture'); pointer('pointerup', 32, 90, 2);
assert.equal(input.consumeLane(), -1, 'an old finger cannot cancel its replacement');
send(window, 'keydown', { key: 'ArrowRight' });
assert.equal(input.keyAxis(), 1);
assert.equal(input.consumeLane(), 1);
send(window, 'keydown', { key: 'ArrowRight', repeat: true });
assert.equal(input.consumeLane(), 0);
send(window, 'keydown', { key: 'w' });
pointer('pointerdown'); pointer('pointermove', 40);
send(window, 'blur');
pointer('pointerup', 60);
send(window, 'keydown', { key: 'ArrowRight', repeat: true });
send(window, 'keydown', { key: 's', ctrlKey: true });
assert.equal(input.down, false);
assert.equal(input.keyAxis(), 0);
assert.equal(input.consumeDx(), 0);
assert.deepEqual(actions(), none, 'no stale press, drag or queued action after blur');
tap(); input.clear(); tap();
assert.deepEqual(actions(), none, 'tap pairs cannot cross pause or retry');
console.log('PASS input: touch scope, taps, gestures, drag, pointer handoff and keyboard');
