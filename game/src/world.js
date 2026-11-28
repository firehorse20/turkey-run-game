// The game's rules and state, with no drawing and no browser in it: the turkey's escape across
// three stages (farmyard, barn, kitchen), the farmer who patrols, chases and searches, hiding
// behind hay bales, fences to jump, traps, ovens and swinging carving knives, corn and feathers
// to collect, score, lives and distance. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react without the world knowing about screens or
// sound. Nothing here allocates after createWorld returns.
import { FARMER, FIELD, LIVES, PLAYER, PX_PER_METRE, SCORE, STAGES, STEP } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_STAGE = 8;
export const EVENT_SPOTTED = 16;
export const EVENT_OVER = 32;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const player = {
    x: 80, y: FIELD.groundY - PLAYER.height, width: PLAYER.width, height: PLAYER.height,
    vx: 0, vy: 0, onGround: true, stamina: PLAYER.staminaMax, invulnerable: 0,
    hidden: false, ducking: false, facing: 1, maxX: 80,
  };
  const farmer = {
    x: -400, y: FIELD.groundY - FARMER.height, width: FARMER.width, height: FARMER.height,
    state: 'patrol', dir: 1, alert: 0, lastSeenX: 0, anchor: 0, spotted: false,
  };
  const stage = { index: 0, name: '', length: 0, fences: [], traps: [], bales: [], ovens: [], knives: [], corn: [], feathers: [], gateX: 0 };
  const state = {
    player, farmer, stage, score: 0, lives: LIVES, elapsed: 0, time: 0,
    banner: '', bannerTimer: 0, over: null, distanceM: 0,
  };

  function layout(index) {
    const def = STAGES[index];
    stage.index = index;
    stage.name = def.name;
    stage.length = def.length;
    stage.gateX = def.length - 200;
    stage.fences = [];
    stage.traps = [];
    stage.bales = [];
    stage.ovens = [];
    stage.knives = [];
    stage.corn = [];
    stage.feathers = [];
    // One pass lays every hazard down the stage with at least 560 px between two of them:
    // a jump's landing is always clear ground, so a fence never hides a trap, a trap never
    // hides an oven, and a knife never waits just past an oven. Bales ride the same spacing
    // so a hiding spot is never inside a hazard.
    const queue = [];
    for (let i = 0; i < def.fences; i += 1) queue.push('fence');
    for (let i = 0; i < def.bales; i += 1) queue.push('bale');
    for (let i = 0; i < def.traps; i += 1) queue.push('trap');
    for (let i = 0; i < def.ovens; i += 1) queue.push('oven');
    for (let i = 0; i < def.knives; i += 1) queue.push('knife');
    // Shuffle the queue (Fisher-Yates on the seeded random) so the order varies by stage.
    for (let i = queue.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const tmp = queue[i];
      queue[i] = queue[j];
      queue[j] = tmp;
    }
    let cursor = 700;
    for (const kind of queue) {
      const x = cursor + random() * 220;
      if (kind === 'fence') stage.fences.push({ x, width: 26, height: 74 });
      else if (kind === 'bale') stage.bales.push({ x, y: FIELD.groundY - 72, width: 96, height: 72 });
      else if (kind === 'trap') stage.traps.push({ x, width: 46, height: 18, sprung: false });
      else if (kind === 'oven') stage.ovens.push({ x, width: 140, height: 96 });
      else stage.knives.push({ x, pivotY: 96, arm: 480, phase: random() * 6.28, speed: 1.2 + random() * 0.5, amp: 1.05 });
      cursor += 560 + random() * 300;
    }
    for (let i = 0; i < def.corn; i += 1) {
      stage.corn.push({ x: 500 + random() * (def.length - 900), y: FIELD.groundY - 30 - random() * 90, width: 26, height: 26, taken: false });
    }
    for (let i = 0; i < def.feathers; i += 1) {
      stage.feathers.push({ x: 800 + random() * (def.length - 1200), y: FIELD.groundY - 120 - random() * 120, width: 30, height: 30, taken: false });
    }
  }

  function resetPositions() {
    player.x = 80;
    player.y = FIELD.groundY - player.height;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    player.stamina = PLAYER.staminaMax;
    player.invulnerable = 0;
    player.hidden = false;
    player.maxX = 80;
    farmer.x = player.x - 480;
    farmer.y = FIELD.groundY - farmer.height;
    farmer.state = 'patrol';
    farmer.dir = 1;
    farmer.alert = 0;
    farmer.spotted = false;
    farmer.anchor = farmer.x;
    farmer.lastSeenX = player.x;
  }

  function reset() {
    layout(0);
    resetPositions();
    state.score = 0;
    state.lives = LIVES;
    state.elapsed = 0;
    state.time = 0;
    state.banner = '';
    state.bannerTimer = 0;
    state.over = null;
    state.distanceM = 0;
  }

  /** Jump to a stage (used by the screenshot scenes): keeps score and lives. */
  function jumpToStage(index) {
    layout(index);
    resetPositions();
    state.banner = stage.name;
    state.bannerTimer = 2;
  }

  function knifeTip(knife) {
    const angle = Math.sin(state.time * knife.speed + knife.phase) * knife.amp;
    return {
      x: knife.x + Math.sin(angle) * knife.arm,
      y: knife.pivotY + Math.cos(angle) * knife.arm,
    };
  }

  function hit(events) {
    if (player.invulnerable > 0 || state.over !== null) return events;
    state.lives -= 1;
    state.score = Math.max(0, state.score + SCORE.hit);
    player.invulnerable = PLAYER.invulnerable;
    events |= EVENT_HIT;
    if (state.lives <= 0) {
      state.over = 'caught';
      events |= EVENT_OVER;
    }
    return events;
  }

  function caughtByFarmer(events) {
    if (player.invulnerable > 0 || state.over !== null) return events;
    state.lives -= 1;
    state.score = Math.max(0, state.score + SCORE.hit);
    player.invulnerable = PLAYER.invulnerable;
    events |= EVENT_HIT;
    if (state.lives <= 0) {
      state.over = 'caught';
      events |= EVENT_OVER;
      return events;
    }
    // The turkey wriggles free a little further along; the farmer is sent back.
    player.x = Math.min(stage.gateX - 120, player.x + 340);
    player.maxX = Math.max(player.maxX, player.x);
    farmer.x = player.x - 620;
    farmer.state = 'patrol';
    farmer.alert = 0;
    farmer.spotted = false;
    farmer.anchor = farmer.x;
    return events;
  }

  /**
   * One fixed step. `input` is { move: -1|0|1, jump: boolean, sprint: boolean, duck: boolean }.
   * With `harmless` set (the title screen's backdrop) the farmer patrols and things move, but
   * nothing touches the player and nothing scores.
   */
  function step(dt, input, harmless) {
    let events = 0;
    if (state.over !== null) return events;
    state.elapsed += dt;
    state.time += dt;
    if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);

    const sprinting = input.sprint && input.move !== 0 && player.stamina > 0;
    const speed = sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
    player.vx = input.move * speed;
    if (sprinting) player.stamina = Math.max(0, player.stamina - PLAYER.sprintDrain * dt);
    else player.stamina = Math.min(PLAYER.staminaMax, player.stamina + PLAYER.staminaRegen * dt);
    if (input.move !== 0) player.facing = input.move;
    player.ducking = input.duck && player.onGround;

    if (input.jump && player.onGround) {
      player.vy = -PLAYER.jumpVelocity;
      player.onGround = false;
    }
    player.vy += PLAYER.gravity * dt;
    let nextX = player.x + player.vx * dt;
    let nextY = player.y + player.vy * dt;
    if (nextY >= FIELD.groundY - player.height) {
      nextY = FIELD.groundY - player.height;
      player.vy = 0;
      player.onGround = true;
    } else player.onGround = false;

    // Fences block the turkey on the ground; a jump over the top clears them.
    for (const fence of stage.fences) {
      const fenceTop = FIELD.groundY - fence.height;
      const crosses = nextX + player.width > fence.x && nextX < fence.x + fence.width;
      if (crosses && nextY + player.height > fenceTop + 6 && player.x + player.width <= fence.x + 2) nextX = fence.x - player.width;
      else if (crosses && nextY + player.height > fenceTop + 6 && player.x >= fence.x + fence.width - 2) nextX = fence.x + fence.width;
    }
    player.x = Math.min(stage.gateX + 40, Math.max(0, nextX));
    player.y = nextY;
    if (player.x > player.maxX) {
      state.score += (player.x - player.maxX) * 0.02;
      player.maxX = player.x;
    }
    state.distanceM = Math.floor((player.maxX - 80) / PX_PER_METRE);
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);

    // Hiding: ducking behind a hay bale (or a barrel) breaks the farmer's line of sight.
    player.hidden = false;
    if (player.ducking) {
      for (const bale of stage.bales) {
        if (overlaps(player, { x: bale.x - 8, y: bale.y, width: bale.width + 16, height: bale.height })) {
          player.hidden = true;
          break;
        }
      }
    }

    // The farmer: patrol, chase when the alert passes the threshold, search the last seen spot.
    const dx = player.x - farmer.x;
    const visible = !harmless && !player.hidden && Math.abs(dx) <= FARMER.sightRange;
    if (visible) {
      farmer.alert = Math.min(1, farmer.alert + FARMER.alertRise * dt);
      farmer.lastSeenX = player.x;
    } else {
      farmer.alert = Math.max(0, farmer.alert - FARMER.alertFall * dt);
    }
    const wasSpotted = farmer.spotted;
    farmer.spotted = farmer.alert > FARMER.chaseThreshold;
    if (farmer.spotted && !wasSpotted) events |= EVENT_SPOTTED;
    if (farmer.spotted) farmer.state = 'chase';
    else if (farmer.alert > 0.05) farmer.state = 'search';
    else farmer.state = 'patrol';

    const chaseSpeed = FARMER.chaseSpeed + FARMER.chasePerStage * stage.index;
    if (farmer.state === 'chase') {
      farmer.x += Math.sign(dx) * chaseSpeed * dt;
      farmer.dir = Math.sign(dx) || 1;
    } else if (farmer.state === 'search') {
      const to = farmer.lastSeenX - farmer.x;
      if (Math.abs(to) > 24) farmer.x += Math.sign(to) * FARMER.searchSpeed * dt;
      else farmer.alert = Math.max(0, farmer.alert - FARMER.alertFall * dt * 2);
    } else {
      farmer.x += farmer.dir * FARMER.patrolSpeed * dt;
      if (farmer.x > farmer.anchor + 220) farmer.dir = -1;
      else if (farmer.x < farmer.anchor - 220) farmer.dir = 1;
    }
    farmer.x = Math.max(-200, Math.min(stage.length, farmer.x));

    if (harmless) return events;

    // Caught by the farmer.
    if (Math.abs(dx) < FARMER.catchDistance && Math.abs(player.y + player.height - (farmer.y + farmer.height)) < 60) {
      events = caughtByFarmer(events);
      if (state.over !== null) return events;
    }

    // Traps, ovens and swinging carving knives.
    for (const trap of stage.traps) {
      if (trap.sprung) continue;
      if (player.onGround && player.x + player.width > trap.x && player.x < trap.x + trap.width) {
        trap.sprung = true;
        events = hit(events);
        if (state.over !== null) return events;
      }
    }
    for (const oven of stage.ovens) {
      // Only a turkey standing in the oven burns: one jumping over it is safe, as with traps.
      if (player.onGround && player.x + player.width > oven.x && player.x < oven.x + oven.width) {
        player.x = Math.max(0, oven.x - player.width - 120);
        events = hit(events);
        if (state.over !== null) return events;
      }
    }
    for (const knife of stage.knives) {
      const tip = knifeTip(knife);
      const cx = player.x + player.width / 2;
      const cy = player.y + player.height / 2;
      const ddx = tip.x - cx;
      const ddy = tip.y - cy;
      if (ddx * ddx + ddy * ddy < 46 * 46) {
        events = hit(events);
        if (state.over !== null) return events;
      }
    }

    // Corn and feathers.
    for (const cob of stage.corn) {
      if (!cob.taken && overlaps(player, cob)) {
        cob.taken = true;
        state.score += SCORE.corn;
        player.stamina = Math.min(PLAYER.staminaMax, player.stamina + 15);
        events |= EVENT_CORN;
      }
    }
    for (const feather of stage.feathers) {
      if (!feather.taken && overlaps(player, feather)) {
        feather.taken = true;
        state.score += SCORE.feather;
        player.stamina = PLAYER.staminaMax;
        events |= EVENT_FEATHER;
      }
    }

    // The gate at the end of the stage.
    if (player.x >= stage.gateX) {
      if (stage.index >= STAGES.length - 1) {
        state.score += SCORE.escaped;
        state.over = 'escaped';
        events |= EVENT_OVER;
      } else {
        state.score += SCORE.stage;
        jumpToStage(stage.index + 1);
        state.banner = `${stage.name} — STAGE CLEAR! +${SCORE.stage}`;
        state.bannerTimer = 2.2;
        events |= EVENT_STAGE;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, jumpToStage, knifeTip };
}
