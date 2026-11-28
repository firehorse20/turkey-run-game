// Drawing, and nothing else: the world as the camera sees it, the turkey and the farmer,
// the HUD, and the title, paused and end screens. The view is a fixed 1280x720 logical area
// scaled to the window.
import { FARMER, FIELD, FONT, PALETTE, PLAYER, STAGES } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const STAGES_LAST = STAGES.length - 1;

const SKIES = [PALETTE.skyDay, PALETTE.skyDusk, PALETTE.skyNight];
const GROUNDS = [PALETTE.groundFarm, PALETTE.groundBarn, PALETTE.groundKitchen];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale * dpr);
    canvas.height = Math.round(FIELD.height * scale * dpr);
    canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
    ctx.setTransform((canvas.width / FIELD.width), 0, 0, (canvas.height / FIELD.height), 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function drawTurkey(p, time) {
    const cx = p.x + p.width / 2;
    const feet = p.y + p.height;
    const running = Math.abs(p.vx) > 20 && p.onGround;
    const legSwing = running ? Math.sin(time * 16) * 7 : 0;
    const dir = p.facing;
    ctx.save();
    ctx.translate(cx, feet);
    ctx.scale(dir, 1);
    // Tail fan.
    ctx.fillStyle = PALETTE.tail[0];
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(-14, -34);
      ctx.rotate(i * 0.42);
      ctx.fillStyle = PALETTE.tail[i + 2];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a33c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -14);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkey;
    ctx.beginPath();
    ctx.ellipse(0, -28, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-4, -20, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6e3f1e';
    ctx.beginPath();
    ctx.ellipse(-2, -26, 14, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Head and beak.
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.arc(16, -52, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a33c';
    ctx.beginPath();
    ctx.moveTo(25, -54);
    ctx.lineTo(36, -50);
    ctx.lineTo(25, -47);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(19, -55, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Wattle.
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(24, -44, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(f, time) {
    const cx = f.x + f.width / 2;
    const feet = f.y + f.height;
    const walking = f.state !== 'patrol' || true;
    const swing = walking ? Math.sin(time * 10) * 5 : 0;
    ctx.save();
    ctx.translate(cx, feet);
    ctx.scale(f.dir, 1);
    // Legs (overalls).
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-8, -44);
    ctx.lineTo(-8 + swing, 0);
    ctx.moveTo(8, -44);
    ctx.lineTo(8 - swing, 0);
    ctx.stroke();
    // Body: red shirt and overalls.
    ctx.fillStyle = PALETTE.farmerShirt;
    roundRect(ctx, -20, -78, 40, 38, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-20, -52, 40, 12);
    // Arms reaching forward.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, -68);
    ctx.lineTo(30, -56);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(4, -90, 13, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(4, -98, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(4, -100, 11, Math.PI, 0);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(-6, -84, 20, 4);
    ctx.restore();
    // Spotted "!" and alert bar.
    if (f.spotted) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = `900 34px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('!', cx, f.y - 14);
    } else if (f.alert > 0.05) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(cx - 26, f.y - 12, 52, 7);
      ctx.fillStyle = '#ffb02e';
      ctx.fillRect(cx - 26, f.y - 12, 52 * f.alert, 7);
    }
  }

  function drawBackground(stage, camX, time) {
    const sky = SKIES[stage.index];
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, sky[0]);
    gradient.addColorStop(1, sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun or moon.
    ctx.fillStyle = stage.index === 2 ? '#f2ead8' : '#fff3c4';
    ctx.beginPath();
    ctx.arc(1120 - camX * 0.02, stage.index === 2 ? 110 : 90, 34, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * 430 + time * 12) % (FIELD.width + 300)) - 150 - camX * 0.05;
      const y = 60 + i * 38;
      ctx.beginPath();
      ctx.ellipse(x, y, 70, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 40, y + 6, 50, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant silhouettes: barn and trees in the farmyard, shelves in the kitchen.
    ctx.fillStyle = 'rgba(60, 30, 20, 0.35)';
    const base = FIELD.groundY;
    for (let i = 0; i < 8; i += 1) {
      const x = i * 260 - (camX * 0.15 % 260);
      if (stage.index === 2) {
        ctx.fillRect(x, base - 150, 120, 150);
        ctx.fillRect(x + 130, base - 110, 90, 110);
      } else {
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.lineTo(x + 60, base - 120);
        ctx.lineTo(x + 120, base);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(x + 150, base - 70, 26, 70);
      }
    }
    // Ground.
    ctx.fillStyle = GROUNDS[stage.index];
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const x = ((i * 173 - camX) % (FIELD.width + 200)) - 100;
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY + 22);
      ctx.lineTo(x + 40, FIELD.groundY + 22);
      ctx.stroke();
    }
  }

  function drawWorld(state, time) {
    const { stage, player, farmer } = state;
    const camX = Math.max(0, Math.min(stage.length - FIELD.width, player.x - 480));
    ctx.save();
    drawBackground(stage, camX, time);
    ctx.translate(-camX, 0);

    // The gate at the end of the stage.
    const gateX = stage.gateX;
    ctx.fillStyle = PALETTE.gate;
    ctx.fillRect(gateX, FIELD.groundY - 190, 14, 190);
    ctx.fillRect(gateX + 150, FIELD.groundY - 190, 14, 190);
    ctx.fillRect(gateX - 10, FIELD.groundY - 200, 184, 16);
    ctx.fillStyle = '#fff7e8';
    ctx.font = `900 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(stage.index === STAGES_LAST ? 'FREEDOM' : 'NEXT STAGE', gateX + 82, FIELD.groundY - 210);

    // Hay bales (hide spots), fences, traps, ovens, knives, corn, feathers.
    for (const bale of stage.bales) {
      ctx.fillStyle = PALETTE.hay;
      roundRect(ctx, bale.x, bale.y, bale.width, bale.height, 14);
      ctx.fill();
      ctx.strokeStyle = '#a67c1e';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(bale.x + 10, bale.y + 14 + i * 20);
        ctx.lineTo(bale.x + bale.width - 10, bale.y + 14 + i * 20);
        ctx.stroke();
      }
    }
    for (const fence of stage.fences) {
      ctx.fillStyle = '#8a6a3c';
      ctx.fillRect(fence.x, FIELD.groundY - fence.height, fence.width, fence.height);
      ctx.fillStyle = '#6e5228';
      ctx.fillRect(fence.x - 6, FIELD.groundY - fence.height - 6, fence.width + 12, 10);
    }
    for (const trap of stage.traps) {
      if (trap.sprung) continue;
      ctx.fillStyle = '#5a5f6a';
      ctx.beginPath();
      ctx.moveTo(trap.x, FIELD.groundY);
      ctx.lineTo(trap.x + trap.width / 2, FIELD.groundY - 16);
      ctx.lineTo(trap.x + trap.width, FIELD.groundY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9ced6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trap.x + 6, FIELD.groundY - 4);
      ctx.lineTo(trap.x + trap.width - 6, FIELD.groundY - 4);
      ctx.stroke();
    }
    for (const oven of stage.ovens) {
      ctx.fillStyle = PALETTE.oven;
      roundRect(ctx, oven.x, FIELD.groundY - oven.height, oven.width, oven.height, 8);
      ctx.fill();
      const glow = 0.6 + Math.sin(time * 6) * 0.3;
      ctx.fillStyle = `rgba(255, 122, 42, ${glow})`;
      roundRect(ctx, oven.x + 30, FIELD.groundY - oven.height + 24, oven.width - 60, 52, 6);
      ctx.fill();
      ctx.fillStyle = '#fff7e8';
      ctx.font = `900 18px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('OVEN — HOT!', oven.x + oven.width / 2, FIELD.groundY - oven.height - 10);
    }
    // Carving knives swing from above (the same swing the world uses for hits).
    for (const knife of stage.knives) {
      const angle = Math.sin(time * knife.speed + knife.phase) * knife.amp;
      const tipX = knife.x + Math.sin(angle) * knife.arm;
      const tipY = knife.pivotY + Math.cos(angle) * knife.arm;
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(knife.x, 0);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(10, 6);
      ctx.lineTo(0, 16);
      ctx.lineTo(-10, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-5, -46, 10, 14);
      ctx.restore();
    }
    for (const cob of stage.corn) {
      if (cob.taken) continue;
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.ellipse(cob.x + 13, cob.y + 13, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7a34';
      ctx.beginPath();
      ctx.moveTo(cob.x + 2, cob.y + 22);
      ctx.lineTo(cob.x + 13, cob.y + 30);
      ctx.lineTo(cob.x + 24, cob.y + 22);
      ctx.closePath();
      ctx.fill();
    }
    for (const feather of stage.feathers) {
      if (feather.taken) continue;
      const bob = Math.sin(time * 3 + feather.x) * 4;
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.ellipse(feather.x + 15, feather.y + 15 + bob, 7, 15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Turkey, farmer, then the bale the turkey hides behind.
    if (player.invulnerable === 0 || Math.floor(time * 10) % 2 === 0) drawTurkey(player, time);
    drawFarmer(farmer, time);
    if (player.hidden) {
      for (const bale of stage.bales) {
        if (player.x + player.width > bale.x && player.x < bale.x + bale.width) {
          ctx.fillStyle = PALETTE.hay;
          roundRect(ctx, bale.x, bale.y, bale.width, bale.height, 14);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    // Stage banner.
    if (state.bannerTimer > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 300, FIELD.width, 64);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `900 34px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(state.banner, FIELD.width / 2, 344);
    }
  }

  function drawHud(state) {
    const { player, stage } = state;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 12, 12, FIELD.width - 24, 56, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 22px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 28, 48);
    ctx.fillText(`DISTANCE ${state.distanceM}m`, 250, 48);
    ctx.fillText(stage.name, 560, 48);
    // Lives as hearts.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.lives ? PALETTE.accent : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(830 + i * 34, 38, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stamina bar, with its label clear of the hearts.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 1010, 30, 170, 16, 8);
    ctx.fill();
    ctx.fillStyle = player.stamina > 30 ? '#7ec850' : '#e5534b';
    roundRect(ctx, 1010, 30, 170 * (player.stamina / 100), 16, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 14px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('SPRINT', 1000, 44);
    ctx.textAlign = 'left';
    ctx.textAlign = 'right';
    ctx.fillText(`STAGE ${stage.index + 1}/3`, FIELD.width - 28, 48);
    ctx.textAlign = 'left';
  }

  function drawTitle(state, best) {
    drawWorld({ ...state, banner: '', bannerTimer: 0 }, 0);
    ctx.fillStyle = 'rgba(10, 8, 6, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `900 92px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE RUN', FIELD.width / 2, 210);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText('One turkey. One farmer. Three stages to freedom.', FIELD.width / 2, 262);
    ctx.font = `400 22px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Run the farmyard, hide in the barn, dodge the oven and the carving knives in the kitchen.', FIELD.width / 2, 306);
    ctx.fillText('Arrow keys / WASD to run  •  SPACE to jump  •  SHIFT to sprint  •  DOWN behind hay to hide', FIELD.width / 2, 344);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 30px ${FONT}`;
    ctx.fillText('Press SPACE or click to run', FIELD.width / 2, 420);
    if (best > 0) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(`BEST SCORE ${best}`, FIELD.width / 2, 470);
    }
    ctx.font = `400 18px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Thanksgiving is coming. Do not become dinner.', FIELD.width / 2, 520);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 54px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, 360);
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText('Press P or ESC to keep running', FIELD.width / 2, 404);
  }

  function drawOver(state, best) {
    const escaped = state.over === 'escaped';
    ctx.fillStyle = 'rgba(10, 8, 6, 0.68)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = escaped ? PALETTE.gold : PALETTE.accent;
    ctx.font = `900 84px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(
      escaped ? 'The turkey made it to the woods. Thanksgiving is cancelled.' : 'The farmer got you. Thanksgiving dinner is served.',
      FIELD.width / 2, 310,
    );
    ctx.font = `400 26px ${FONT}`;
    ctx.fillText(`Score ${Math.floor(state.score)}   •   Distance ${state.distanceM}m   •   Best ${best}`, FIELD.width / 2, 368);
    ctx.font = `900 28px ${FONT}`;
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('Press SPACE or click to run again', FIELD.width / 2, 440);
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawWorld(state, state.time);
    drawHud(state);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
