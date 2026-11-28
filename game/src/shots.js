// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (run right, jump the fences, traps and ovens, sprint when the farmer closes in, duck behind
// hay when he is near), so the frame is what a short game really looks like and the same seed
// always gives the same frame. The end scene starts in the kitchen and runs until the turkey
// escapes or is caught, so its end screen is a real one.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER, EVENT_STAGE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 8;
const KITCHEN_SECONDS = 10;
const END_LIMIT_SECONDS = 400;
/** How far ahead, in pixels, the autopilot looks for something to jump. */
const LOOKAHEAD = 180;

export function autopilot(state) {
  const p = state.player;
  const f = state.farmer;
  const s = state.stage;
  let move = 1;
  let jump = false;
  let sprint = false;
  let duck = false;
  const farmerGap = p.x - f.x;

  // Sprint over an oven: a walking jump cannot clear its width.
  for (const oven of s.ovens) {
    if (oven.x > p.x && oven.x - p.x < 320) sprint = true;
  }
  // Jump the fences, traps and ovens just ahead.
  for (const fence of s.fences) {
    if (fence.x > p.x && fence.x - p.x < LOOKAHEAD && p.onGround) jump = true;
  }
  for (const trap of s.traps) {
    if (!trap.sprung && trap.x > p.x && trap.x - p.x < LOOKAHEAD && p.onGround) jump = true;
  }
  for (const oven of s.ovens) {
    // Ovens are jumped late and sprinting: the jump must start close to clear the width.
    if (oven.x > p.x && oven.x - p.x < 70 && p.onGround) jump = true;
  }
  // A swinging carving knife ahead: wait outside its sweep until the blade is high and
  // far to one side, then sprint through; once inside the sweep, never stop.
  for (const knife of s.knives) {
    const angle = Math.sin(state.time * knife.speed + knife.phase) * knife.amp;
    const tipX = knife.x + Math.sin(angle) * knife.arm;
    const tipY = knife.pivotY + Math.cos(angle) * knife.arm;
    const dist = knife.x - (p.x + p.width / 2);
    if (dist > 120 && dist < 340) {
      const clear = Math.abs(tipX - knife.x) > 200 && tipY < 380;
      if (!clear && farmerGap > 350) move = 0;
      else sprint = true;
    } else if (dist <= 120 && dist > -120) {
      sprint = true;
    }
  }
  // Sprint when the farmer closes in; duck behind hay only while he is searching or
  // patrolling — never while he is chasing and already knows where the turkey is.
  if (farmerGap < 200 && p.stamina > 35) sprint = true;
  if (farmerGap < 350 && p.stamina > 20) sprint = true;
  if (f.state !== 'chase' && farmerGap < 300 && p.onGround) {
    for (const bale of s.bales) {
      if (bale.x > p.x - 40 && bale.x - p.x < 160) {
        move = bale.x + bale.width / 2 > p.x + p.width / 2 ? 1 : -1;
        if (Math.abs(bale.x + bale.width / 2 - (p.x + p.width / 2)) < 50) {
          move = 0;
          duck = true;
        }
        break;
      }
    }
  }
  // Mid-air the turkey cannot stop: never tell it to wait for a knife while it is flying.
  if (!p.onGround) move = 1;
  return { move, jump, sprint, duck };
}

function runFor(world, seconds, pilot) {
  let events = 0;
  for (let index = 0; index < seconds / STEP; index += 1) {
    const input = pilot ? autopilot(world.state) : { move: 0, jump: false, sprint: false, duck: false };
    events = world.step(STEP, input, false);
    if (events & EVENT_OVER) break;
    if (events & EVENT_STAGE) {
      // A stage clear mid-shot is fine: keep playing in the new stage.
    }
  }
  return events;
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { move: 0, jump: false, sprint: false, duck: false }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, true);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'kitchen') {
    world.jumpToStage(2);
    runFor(world, KITCHEN_SECONDS, true);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  world.jumpToStage(2);
  runFor(world, END_LIMIT_SECONDS, true);
  return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
