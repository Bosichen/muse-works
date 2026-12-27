(function (tt) {
var __douyinInteractBridgeEnv = require('./dy-web-env.js').env;
if (!__douyinInteractBridgeEnv) throw new Error('[dy] 请通过互动内容入口加载此模块');
var __douyinInteractBridgeRun = function (__douyinInteractBridgeWin) {
const species = ["\u5C0F\u4E11\u9C7C", "\u9752\u82B1\u9CAD", "\u91D1\u9526\u9CA4", "\u523A\u6CB3\u8C5A", "\u706F\u7B3C\u9C7C", "\u73CD\u73E0\u868C", "\u94F6\u5E26\u9C7C", "\u6C89\u8239\u7BB1", "\u7EFF\u6D77\u9F9F", "\u661F\u6F6E\u9CA4\u738B"];
const waters = [
  ["\u6674\u6C99\u6D45\u6E7E", [[0, 3], [1, 2]], [0, 1, 2, 3, 8], 0],
  ["\u66AE\u971E\u73CA\u7901", [[4, 2], [5, 1]], [0, 3, 4, 5, 8], 0.048],
  ["\u661F\u6F6E\u9F99\u5BAB", [[6, 2], [7, 1]], [1, 2, 4, 6, 7], 0.088]
];
const gear = ["\u94C5\u5760", "\u6E14\u7EBF", "\u9999\u9975"];
const prices = [30, 65, 105];
const value = [30, 45, 90, 55, 80, 125, 105, 160, 75, 600];
const depths = [0.16, 0.38, 0.32, 0.53, 0.51, 0.69, 0.47, 0.72, 0.63, 0.54];
const limit = (number, low, high) => Math.max(low, Math.min(high, number));
function createGame(sound, save, data = {}) {
  const meta = { version: 2, stars: [0, 0, 0], gear: [0, 0, 0], coins: 0, book: Array(10).fill(0), best: 0, ...data };
  const state = { time: 0, meta };
  const capacity = () => 3 + Math.min(2, meta.gear[1]);
  const maxDepth = () => 0.79 + 0.07 * meta.gear[0];
  const complete = () => state.orders.every(([kind, count]) => state.landed[kind] >= count);
  function notify(text2) {
    state.notice = 1.65;
    state.message = text2;
  }
  function spawn(kind, position, depth) {
    const direction = Math.random() < 0.5 ? -1 : 1;
    const size = 70 + Math.floor(Math.random() * 61);
    const fish = {
      kind,
      pos: position != null ? position : direction > 0 ? -0.05 : 1.05,
      depth: depth != null ? depth : depths[kind] + (Math.random() - 0.5) * 0.12,
      speed: direction * (kind === 5 || kind === 7 ? 0.022 : 0.048 + Math.random() * 0.048),
      phase: Math.random() * 6.28,
      size
    };
    state.fish.push(fish);
    return fish;
  }
  function stock() {
    const pool = waters[state.zone][2];
    for (let row = 0; row < 5; row++) {
      const kind = pool[row];
      const count = state.orders.some((order) => order[0] === kind) ? 4 : 2;
      for (let column = 0; column < count; column++) {
        const pos = (0.11 + column / count + row * 0.157) % 1;
        spawn(kind, pos, depths[kind] + (column % 2 ? 0.045 : -0.046));
      }
    }
    if (!state.zone) {
      state.guide = spawn(0, 0.56, 0.13);
      state.guide.speed = 0;
      state.guide.size = 95;
      state.fish.find((fish) => fish.kind === 2).depth = 0.23;
    }
    for (let index = 0; index < state.zone + 1; index++) {
      state.jellies.push({ pos: index % 2 ? 0.81 : 0.14 + index * 0.2, depth: 0.76 - index * 0.165, speed: index % 2 ? -0.055 : 0.043, warning: 0.75 });
    }
  }
  function start(zone = state.zone, endless = false) {
    Object.assign(state, {
      mode: "play",
      panel: "",
      zone,
      endless,
      orders: waters[zone][1],
      casts: 6,
      hp: 4,
      score: 0,
      stars: 0,
      earned: 0,
      landed: Array(10).fill(0),
      combo: 0,
      window: 0,
      fish: [],
      jellies: [],
      cargo: [],
      guide: null,
      first: true,
      hook: "idle",
      pos: 0.56,
      depth: 0,
      target: null,
      hold: false,
      left: false,
      right: false,
      notice: 0,
      invulnerable: 0,
      boss: 0,
      duel: null,
      flash: 0,
      effects: [],
      message: "",
      lastHaul: 0
    });
    stock();
  }
  function buy(index) {
    const cost = prices[meta.gear[index]];
    if (!cost || meta.coins < cost || state.hook !== "idle") return false;
    meta.coins -= cost;
    meta.gear[index]++;
    sound("upgrade");
    save(meta);
    return true;
  }
  function press2() {
    if (state.mode !== "play" || state.panel) return;
    state.hold = true;
    if (state.hook !== "idle") return;
    if (!state.endless) state.casts--;
    state.hook = "drop";
    state.notice = 0;
    state.lastHaul = 0;
    sound("cast");
  }
  function release() {
    state.hold = false;
    state.target = null;
  }
  function finish(won) {
    state.mode = won ? "won" : "over";
    state.hook = "idle";
    state.depth = 0;
    release();
    state.duel = null;
    state.cargo = [];
    if (won) {
      const base = [210, 285, 950][state.zone];
      state.stars = 1 + Number(state.score >= base * 1.3) + Number(state.score >= base * 1.85);
      meta.stars[state.zone] = Math.max(state.stars, meta.stars[state.zone]);
      meta.coins += 20 * state.stars;
      sound("victory");
    } else {
      meta.coins -= Math.min(meta.coins, Math.floor(state.earned / 2));
      sound("hazard");
    }
    meta.best = Math.max(meta.best, state.score);
    save(meta);
  }
  function award(fish) {
    const points = Math.round(value[fish.kind] * fish.size / 100 * (1 + 0.12 * Math.min(10, state.combo - 1)));
    const gold = Math.round((6 + fish.kind * 1.5) * (fish.perfect ? 2 : 1) * (1 + meta.gear[2] * 0.28));
    state.landed[fish.kind]++;
    state.score += points;
    state.earned += gold;
    meta.coins += gold;
    meta.book[fish.kind] = Math.max(meta.book[fish.kind], Math.round(fish.size * (fish.kind === 9 ? 2 : 0.23 + fish.kind * 0.05)));
    meta.best = Math.max(meta.best, state.score);
  }
  function duel(fish) {
    const stage = state.boss;
    state.duel = {
      fish,
      tension: 0.46,
      center: 0.5,
      width: (stage ? 0.21 - stage * 0.036 : 0.22) + meta.gear[1] * 0.023,
      phase: Math.random() * 6.28,
      age: 0,
      good: 0,
      danger: 0,
      duration: stage ? 2.6 + stage * 0.4 : 1.8
    };
    state.hook = "reel";
    state.hold = false;
    state.notice = 0;
    sound("bite");
  }
  function land() {
    state.depth = 0;
    state.hook = "idle";
    release();
    state.lastHaul = state.cargo.length;
    if (state.lastHaul) {
      const before = state.earned;
      state.cargo.forEach(award);
      state.window = 8;
      notify((state.cargo.length === capacity() ? "\u6EE1\u8231\uFF01" : "\u4E0A\u5CB8 ") + state.cargo.length + " \u5C3E  +" + (state.earned - before) + " \u91D1\u5E01");
      sound(state.cargo.length >= 3 ? "rare" : "catch");
      state.flash = 0.5;
    } else {
      state.combo = 0;
      state.window = 0;
      notify("\u7A7A\u7AFF\u4E86\uFF0C\u8BD5\u8BD5\u5DE6\u53F3\u79FB\u52A8");
    }
    state.cargo = [];
    if (!state.endless && complete()) {
      if (state.zone < 2) return finish(true);
      state.boss = 1;
      state.depth = 0.5;
      state.pos = 0.5;
      sound("rare");
      duel({ kind: 9, size: 130, pos: 0.5, depth: 0.5 });
    } else if (!state.endless && !state.casts) return finish(false);
    save(meta);
  }
  function add(fish) {
    state.cargo.push(fish);
    state.combo++;
    state.window = 8;
    state.effects.push({ pos: state.pos, depth: state.depth, age: 0, kind: fish.kind });
    sound("bite", 0.85, 1 + state.cargo.length * 0.12);
    if (state.cargo.length >= capacity()) state.hook = "rise";
  }
  function reel(delta) {
    const fight = state.duel, stage = state.boss;
    fight.age += delta;
    const wave = Math.sin(fight.age * (1.8 + 0.55 * stage) + fight.phase);
    fight.center = 0.5 + wave * (stage >= 2 ? 0.18 : 0.12);
    const surge = stage === 3 && Math.sin(fight.age * 5.6) > 0.42;
    fight.surge = surge;
    fight.tension = limit(fight.tension + delta * ((state.hold ? 0.58 : -0.39) * (surge ? 1.85 : 1) + wave * 0.042 * stage), 0, 1);
    if (Math.abs(fight.tension - fight.center) <= fight.width) fight.good += delta;
    fight.danger = fight.tension < 0.015 || fight.tension > 0.985 ? fight.danger + delta : 0;
    const ratio = fight.good / fight.duration;
    if (fight.age < fight.duration && fight.danger < 0.48) return;
    const success = ratio >= 0.36 && fight.danger < 0.48;
    fight.fish.perfect = ratio >= 0.52;
    if (stage) {
      if (success) {
        sound("rare");
        state.flash = 0.45;
        if (stage === 3) {
          state.combo++;
          award(fight.fish);
          return finish(true);
        }
        state.boss++;
      } else {
        sound("hazard");
        if (--state.hp <= 0) return finish(false);
      }
      duel(fight.fish);
      notify(success ? "\u7A81\u7834\uFF01\u8FDB\u5165\u7B2C " + state.boss + " \u9636\u6BB5" : "\u65AD\u7EBF\uFF01\u518D\u6218\u672C\u9636\u6BB5");
    } else {
      state.duel = null;
      state.hook = "rise";
      if (success) {
        add(fight.fish);
        notify(fight.fish.perfect ? "\u5B8C\u7F8E\u6536\u7EBF \xB7 \u53CC\u500D\u91D1\u5E01" : "\u6536\u7EBF\u6210\u529F");
      } else {
        notify("\u5927\u9C7C\u9003\u8D70\u4E86");
        sound("hazard");
      }
    }
  }
  function collect(fish) {
    state.fish.splice(state.fish.indexOf(fish), 1);
    if (fish === state.guide) state.guide = null;
    const rare = Math.random() < meta.gear[2] * 0.075 && !state.orders.some((order) => order[0] === fish.kind);
    spawn(rare ? waters[state.zone][2][state.zone ? 3 : 2] : fish.kind);
    if ((fish.kind === 5 || fish.kind === 7 || fish.size > 125 || fish.kind === 2 && fish.size > 105) && !state.first) duel(fish);
    else add(fish);
    state.first = false;
  }
  function step(delta) {
    var _a;
    state.time += delta;
    if (state.panel || state.mode !== "play") return;
    state.notice = Math.max(0, state.notice - delta);
    state.flash = Math.max(0, state.flash - delta);
    state.invulnerable = Math.max(0, state.invulnerable - delta);
    state.effects = state.effects.filter((effect) => (effect.age += delta) < 0.68);
    if (state.window > 0 && !state.cargo.length && (state.window -= delta) <= 0) state.combo = 0;
    for (const fish of state.fish) {
      fish.pos += fish.speed * delta;
      if (fish.pos > 1.07 || fish.pos < -0.07) {
        fish.pos = limit(fish.pos, -0.07, 1.07);
        fish.speed *= -1;
      }
      if (fish === state.guide) fish.pos = state.pos;
    }
    for (const jelly of state.jellies) {
      jelly.warning -= delta;
      if (jelly.warning <= 0) jelly.pos += jelly.speed * delta;
      if (jelly.pos > 0.94 || jelly.pos < 0.06) {
        jelly.speed *= -1;
        jelly.warning = 0.75;
        jelly.pos = limit(jelly.pos, 0.06, 0.94);
      }
    }
    if (state.hook === "reel") return reel(delta);
    const movement = (Number(state.right) - Number(state.left)) * 0.53;
    const current = waters[state.zone][3] * Math.sin(state.time * 1.65) * state.depth;
    state.pos = limit(state.pos + delta * (movement + current) + limit(((_a = state.target) != null ? _a : state.pos) - state.pos, -delta * 1.4, delta * 1.4), 0.055, 0.945);
    if (state.hook === "idle") return;
    if (state.hook === "drop") {
      state.depth += delta * (0.34 + 0.055 * meta.gear[0]);
      if (state.guide && state.depth >= 0.105) collect(state.guide);
      if (state.depth >= maxDepth() || !state.hold && state.depth >= 0.12) state.hook = "rise";
    } else if ((state.depth -= delta * 0.49) <= 0) return land();
    if (state.invulnerable <= 0) for (const jelly of state.jellies) {
      if (jelly.warning <= 0 && Math.abs(jelly.pos - state.pos) < 0.04 && Math.abs(jelly.depth - state.depth) < 0.055) {
        state.cargo.splice(0, Math.ceil(state.cargo.length / 2));
        state.combo = state.cargo.length;
        state.invulnerable = 1.1;
        sound("hazard");
        notify("\u6C34\u6BCD\uFF01\u9C7C\u8231\u635F\u5931\u4E00\u534A");
        if (--state.hp <= 0) return finish(false);
        break;
      }
    }
    if (!state.guide && state.cargo.length < capacity()) for (const fish of state.fish) {
      const needed = state.orders.some(([kind, count]) => fish.kind === kind && state.landed[kind] < count);
      const radius = needed ? state.zone === 0 ? 0.075 : 0.059 : 0.042;
      if (Math.abs(fish.pos - state.pos) < radius && Math.abs(fish.depth - state.depth) < 0.047) {
        collect(fish);
        break;
      }
    }
  }
  const next = meta.stars.findIndex((stars) => !stars);
  start(next < 0 ? 2 : next);
  return { state, step, start, press: press2, release, buy, capacity, maxDepth, complete };
}
const instructions = ["\u6309\u4F4F\u6C34\u9762\u6216\u7A7A\u683C\u4E0B\u94A9\uFF0C\u677E\u5F00\u81EA\u52A8\u6536\u7EBF", "\u5DE6\u53F3\u62D6\u52A8\u6216\u7528\u65B9\u5411\u952E\u79FB\u52A8\uFF0C\u89E6\u9C7C\u5165\u8231", "\u4E0A\u5CB8\u624D\u4EA4\u4ED8\u8BA2\u5355\uFF0C\u6EE1\u8231\u81EA\u52A8\u4E0A\u6D6E", "\u6C34\u6BCD\u6263\u4E00\u9897\u5FC3\u5E76\u635F\u5931\u534A\u8231\u9C7C\u83B7", "\u5927\u9C7C\u54AC\u94A9\u540E\u70B9\u6309\uFF0C\u5C06\u6307\u9488\u4FDD\u6301\u5728\u7EFF\u8272\u5185", "\u5B8C\u6210\u9F99\u5BAB\u8BA2\u5355\uFF0C\u8FDE\u7EED\u7A81\u7834\u9CA4\u738B\u4E09\u9636\u6BB5"];
function waterArea() {
  const waterline = mobile ? Math.max(236, height * 0.35) : 219;
  const length = height - waterline - (mobile ? 91 : 86);
  const edge = mobile ? 29 : 77;
  return { waterline, length, edge, track: width - 2 * edge };
}
function fishArt(kind, center, base, span, flip = false, opacity = 1) {
  const tall = kind === 5 || kind === 7 ? span * 0.88 : void 0;
  sprite("fish" + kind, center, base, span, tall, flip, opacity);
}
function harborScene() {
  const { waterline, length, edge, track } = waterArea(), wave = game.time;
  const background = mobile ? "tall" : "wide";
  const skyHeight = waterline - world.top + 2, seaHeight = world.top + world.height - waterline;
  const middle = world.left + world.width / 2;
  sprite("sky_" + background, middle, world.top + skyHeight / 2, world.width, skyHeight);
  sprite("sea_" + background, middle, waterline + seaHeight / 2, world.width, seaHeight);
  if (game.zone) {
    box(world.left, world.top, world.width, skyHeight, 0, game.zone === 1 ? gradient(world.top, skyHeight, "#81396bdf", "#ff80528c", "#ffca6f33") : gradient(world.top, skyHeight, "#121544f5", "#322960b8", "#52296766"));
    box(world.left, waterline, world.width, seaHeight, 0, game.zone === 1 ? "#7e325c33" : "#180e5985");
    if (game.zone === 2) for (let index = 0; index < 48; index++) {
      circle(world.left + world.width * (index * 0.371 % 1), world.top + skyHeight * 0.61 * (index * 0.618 % 1), 1 + Math.sin(index + wave), "#fff6c5");
    }
  }
  for (let index = 0; index < 3; index++) {
    const across = world.left + (wave * 14 + index * world.width * 0.31) % (world.width + 100) - 40;
    sprite("gull", across, waterline - 93 - index * 17 + Math.sin(wave * 2 + index) * 8, (mobile ? 34 : 48) - index * 7);
  }
  for (let index = 0; index < 38; index++) {
    const across = world.left + index * 0.719 % 1 * world.width, base = waterline + (index * 0.331 - wave * 0.043 % 1 + 1) % 1 * seaHeight;
    const radius = 1.3 + index % 5 * 0.48;
    box(across, base, radius * 2, radius * 2, radius, null, "#c7ffff77", 1);
  }
  for (let index = 0; index < 40; index++) {
    const across = world.left + (index * 0.618 + wave * 0.025) % 1 * world.width;
    const base = waterline + index % 4 * 3 + Math.sin(wave * 3 + index) * 2;
    line([[across, base], [across + 7 + index % 13, base]], "#fffacc99", 1.7);
  }
  const boatSpan = mobile ? 181 : 252;
  const hookAcross = edge + game.pos * track;
  const boatCenter = limit(hookAcross - boatSpan * 0.31, boatSpan * 0.48, width - boatSpan * 0.48);
  const bob = 2.4 * Math.sin(wave * 2.2);
  const hookBase = waterline + game.depth * length + 12;
  const rod = [boatCenter + boatSpan * 0.318, waterline - boatSpan * 0.525 + bob + 8];
  if (game.panel !== "title") {
    line([rod, [hookAcross, waterline], [hookAcross, hookBase]], "#15395ca8", 3.1);
    line([rod, [hookAcross, waterline], [hookAcross, hookBase]], "#fff4ce", 1.5);
    sprite("boat", boatCenter, waterline - boatSpan * 0.266 + 8 + bob, boatSpan);
    if (game.meta.book.filter(Boolean).length >= 5) sprite("star", boatCenter + boatSpan * 0.409, waterline - boatSpan * 0.297 + bob, boatSpan * 0.092);
  }
  for (const fish of game.fish) {
    if (game.boss && Math.abs(fish.pos - 0.5) < 0.22) continue;
    const across = edge + fish.pos * track, base = waterline + fish.depth * length + 12 + Math.sin(wave * 3 + fish.phase) * 3;
    const span = (mobile ? 42 : 69) * (0.72 + fish.size * 27e-4) * (fish.kind === 6 ? 1.19 : 1);
    if (fish.kind === 2 || fish === game.guide || fish.kind === 7) glow(across, base, span * 0.95, "#ffe669bf");
    fishArt(fish.kind, across, base, span, fish.speed > 0, game.boss ? 0.44 : 1);
  }
  for (const jelly of game.boss ? [] : game.jellies) {
    const across = edge + jelly.pos * track, base = waterline + jelly.depth * length + 12;
    glow(across, base, 42, "#ff6ac688");
    sprite("jelly", across, base, mobile ? 38 : 52, void 0, false, jelly.warning > 0 ? 0.45 : 1);
    if (jelly.warning > 0 || Math.abs(jelly.pos - game.pos) < 0.08) text("!", across, base - 27, 25, "gold");
  }
  if (game.panel === "title") return;
  if (game.duel) {
    const span = game.boss ? mobile ? 176 : 266 : mobile ? 83 : 132;
    glow(hookAcross, hookBase, span * 0.9, "#fff39d88");
    fishArt(game.duel.fish.kind, hookAcross + Math.sin(wave * 10) * 8, hookBase, span);
  } else {
    if (game.hook !== "idle") {
      glow(hookAcross, hookBase, 43, "#ffef8a8f");
      for (let index = 0; index < game.cargo.length; index++) {
        fishArt(game.cargo[index].kind, hookAcross + (index % 2 ? -19 : 19), hookBase - 18 - index * 16, 31, index % 2 === 0);
      }
    }
    sprite("float", hookAcross, hookBase, mobile ? 20 : 25);
  }
  for (const effect of game.effects) {
    const across = edge + effect.pos * track, base = waterline + effect.depth * length - effect.age * 80;
    text("+" + species[effect.kind], across, base, 18, "gold");
    for (let index = 0; index < 5; index++) sprite("star", across + Math.sin(index * 1.25) * effect.age * 96, base + Math.cos(index * 1.25) * effect.age * 96, 14, void 0, false, 1 - effect.age / 0.68);
  }
}
function orders(center, base, span) {
  plaque(center, base, span, mobile ? 47 : 62, "glass");
  if (game.endless) {
    text("\u65E0\u5C3D\u661F\u6F6E  \xB7  " + game.score + " \u5206", center, base, 22, "gold");
    return;
  }
  if (game.boss) {
    text("\u661F\u6F6E\u9CA4\u738B  \xB7  \u7B2C " + game.boss + " / 3 \u9636\u6BB5", center, base, 22, "gold");
    return;
  }
  sprite("scroll", center - span * 0.411, base, mobile ? 30 : 45);
  game.orders.forEach(([kind, count], index) => {
    const across = center + span * (index * 0.32 - 0.25);
    fishArt(kind, across, base, mobile ? 32 : 51);
    text(Math.min(count, game.landed[kind]) + "/" + count, across + span * 0.155, base, mobile ? 18 : 23, game.landed[kind] >= count ? "mint" : "ivory");
  });
  text("\u4F59" + game.casts + "\u7AFF", center + span * 0.364, base, mobile ? 17 : 23, "gold");
}
function hud() {
  const center = width / 2, { waterline, length } = waterArea();
  if (mobile) {
    sprite("title", center, 34, 184);
    iconButton("book", 36, 35, 43);
    iconButton("pause", 354, 35, 42);
    orders(center, 94, 354);
    for (let index = 0; index < 4; index++) sprite("heart", 28 + index * 23, 140, 21, void 0, false, index < game.hp ? 1 : 0.27);
    text(game.endless ? "\u65E0\u5C3D\u661F\u6F6E" : waters[game.zone][0], center, 139, 18, "gold");
    sprite("coin", 302, 140, 23);
    text(game.meta.coins, 342, 140, 18, "gold", 49);
  } else {
    sprite("title", 154, 52, 253);
    orders(center, 48, 438);
    iconButton("book", width - 113, 46, 55);
    iconButton("pause", width - 44, 46, 53);
    plaque(width - 253, 46, 191, 51, "navy");
    for (let index = 0; index < 4; index++) sprite("heart", width - 322 + index * 25, 46, 23, void 0, false, index < game.hp ? 1 : 0.26);
    sprite("coin", width - 211, 46, 25);
    text(game.meta.coins, width - 184, 46, 18, "gold", 32);
    text("\u6D77\u57DF " + (game.zone + 1) + "  \xB7  " + waters[game.zone][0], 154, 109, 21, "gold");
  }
  const gauge = mobile ? 15 : 36;
  box(gauge - 5, waterline + 15, 10, length - 19, 5, "#07284491", "#ffe7ac99");
  for (let index = 0; index < 10; index++) {
    const base = waterline + 18 + index * (length - 29) / 9;
    line([[gauge - 3, base], [gauge + (index % 3 === 0 ? 11 : 3), base]], "#ffffffa8", 1.5);
  }
  circle(gauge, waterline + 17 + game.depth * (length - 21), 6, "#ffd070");
  const bottom = height - (feed ? 89 : 45);
  const across = mobile ? 90 : 165;
  plaque(across, bottom, mobile ? 159 : 273, mobile ? 56 : 68, "glass");
  text("\u9C7C\u8231 " + game.cargo.length + "/" + sim.capacity(), across - (mobile ? 35 : 62), bottom - 9, mobile ? 15 : 22, "gold");
  text(["\u6D45", "\u4E2D", "\u6DF1"][Math.min(2, Math.floor(game.depth * 3))] + "\u6C34 " + Math.round(game.depth * 100) + "\u7C73", across + (mobile ? 39 : 57), bottom - 9, mobile ? 14 : 20, "ivory");
  for (let index = 0; index < sim.capacity(); index++) {
    const spot = across + (index - (sim.capacity() - 1) / 2) * (mobile ? 24 : 40);
    if (game.cargo[index]) fishArt(game.cargo[index].kind, spot, bottom + 11, mobile ? 23 : 32);
    else circle(spot, bottom + 11, 4, "#7fb1bd");
  }
  if (game.hook === "reel") {
    const fight = game.duel, span = mobile ? 306 : 490;
    const base = bottom - 92;
    plaque(center, base, span + 34, 100, "navy");
    text(fight.surge ? "\u51B2\u523A\uFF01\u5FEB\u901F\u70B9\u6309\u7A33\u4F4F" : "\u70B9\u6309\u6536\u7EBF \xB7 \u4FDD\u6301\u5728\u7EFF\u8272\u5185", center, base - 27, mobile ? 17 : 21, "gold");
    box(center - span / 2, base - 4, span, 16, 8, "#a84453");
    box(center + (fight.center - fight.width - 0.5) * span, base - 4, fight.width * 2 * span, 16, 7, "#51dca2");
    box(center + (fight.tension - 0.5) * span - 4, base - 11, 8, 30, 4, "#fff5cc", "#39233b");
    meter(center, base + 30, span, 6, fight.age / fight.duration);
  }
  const idle = game.hook === "idle";
  const label = idle ? feed ? "\u70B9\u6309\u8BD5\u9493" : "\u6309\u4F4F\u4E0B\u94A9" : game.hook === "drop" ? "\u677E\u5F00\u6536\u7EBF" : game.hook === "reel" ? "\u70B9\u6309\u7A33\u7EBF" : "\u6B63\u5728\u4E0A\u6D6E";
  const actionCenter = mobile ? 253 : center;
  plaque(actionCenter, bottom, mobile ? 147 : 255, mobile ? 56 : 65, "gold", 24);
  text(label, actionCenter, bottom - 1, mobile ? 21 : 26);
  if (!feed) iconButton("shop", mobile ? 358 : width - 74, bottom, mobile ? 38 : 53, "gear1");
  if (!mobile) text("\u6E14\u83B7 " + game.score + " \u5206", width - 224, bottom, 23, "gold");
  if (!game.duel && !feed) {
    const info = game.notice ? game.message : game.combo ? "\u8FDE\u9493 \xD7" + game.combo + "    " + game.score + " \u5206" : mobile ? "\u5DE6\u53F3\u62D6\u52A8\u63A7\u94A9 \xB7 \u907F\u5F00\u6C34\u6BCD" : "\u5DE6\u53F3\u79FB\u52A8  \xB7  \u6309\u4F4F\u7A7A\u683C\u4E0B\u94A9\uFF0C\u677E\u5F00\u6536\u7EBF";
    text(info, center, bottom - (mobile ? 55 : 61), mobile ? 17 : 21, game.notice || game.combo ? "gold" : "ivory", width - 40);
    if (game.window > 0) meter(center, bottom - 40, 143, 5, game.window / 8);
  }
  if (game.duel && game.notice) text(game.message, center, waterline + 40, 21, "gold");
}
function renderGame() {
  harborScene();
  if (game.panel !== "title") hud();
}
function renderPanel() {
  const middle = width / 2;
  if (game.panel === "title") {
    controls.length = 0;
    sprite("boat", mobile ? middle : width * 0.666, waterArea().waterline - (mobile ? 55 : 83), mobile ? 239 : 351);
    sprite("title", mobile ? middle : width * 0.266, mobile ? 59 : 94, mobile ? 303 : 474);
    glow(middle, height * 0.62, 165, "#ffe884aa");
    fishArt(9, middle, height * 0.62, mobile ? 196 : 278);
    button("close", middle, height * 0.85, 235, 59, "\u7EE7\u7EED\u51FA\u6D77", true);
    return;
  }
  if (game.panel === "shop") {
    const { center: center2, top: top2, span: span2 } = modal("\u8239\u575E\u6539\u88C5", 493);
    text("\u53EF\u7528\u91D1\u5E01  " + game.meta.coins, center2, top2 + 69, 21, "gold");
    gear.forEach((name, index) => {
      const base = top2 + 133 + index * 96, level = game.meta.gear[index];
      sprite("gear" + index, center2 - span2 * 0.37, base, 39);
      text(name + "  " + level + "/3", center2 - span2 * 0.105, base - 13, 20, "gold");
      text(["\u6DF1\u5EA6\u4E0E\u6C89\u901F", "\u8231\u5BB9\u4E0E\u751C\u533A", "\u73CD\u7A00\u7387\u4E0E\u91D1\u5E01"][index], center2 - span2 * 0.105, base + 16, 15, "mint");
      button("buy" + index, center2 + span2 * 0.282, base, span2 * 0.279, 45, level === 3 ? "\u5DF2\u6EE1\u7EA7" : prices[level] + " \u91D1", false);
    });
    text("\u5347\u7EA7\u6C38\u4E45\u4FDD\u7559\uFF0C\u9760\u5CB8\u540E\u53EF\u6539\u88C5", center2, top2 + 382, 16);
    button("close", center2, top2 + 438, 203, 48, "\u8FD4\u56DE", true);
    return;
  }
  const { center, top, span } = modal("\u6D77\u6D0B\u56FE\u9274", 553);
  const count = game.meta.book.filter(Boolean).length;
  text("\u6536\u96C6 " + count + "/10   \xB7   \u6700\u4F73 " + game.meta.best + " \u5206", center, top + 70, 20, "gold");
  game.meta.book.forEach((size, index) => {
    const across = center + (index % 2 ? 1 : -1) * span * 0.229, base = top + 122 + Math.floor(index / 2) * 62;
    fishArt(index, across - span * 0.13, base, 43, false, size ? 1 : 0.47);
    text(species[index], across + 23, base - 10, 16);
    text(size ? size + " \u5398\u7C73" : "\u672A\u53D1\u73B0", across + 23, base + 11, 14, "mint");
  });
  text("\u822A\u6D77\u661F\u7EA7  " + game.meta.stars.join("  /  ") + "    " + (count >= 10 ? "\u6DF1\u6D77\u4F20\u5947" : count >= 8 ? "\u5BFB\u5B9D\u5927\u5E08" : count >= 5 ? "\u91D1\u5E06\u8239\u957F" : "\u89C1\u4E60\u8239\u957F"), center, top + 437, 17, "gold", span - 24);
  button("close", center, top + 499, 195, 47, "\u8FD4\u56DE", true);
}
function renderResult() {
  const won = game.mode === "won";
  const { center, top, span } = modal(won ? game.zone === 2 ? "\u9CA4\u738B\u5F52\u8231" : "\u8BA2\u5355\u5B8C\u6210" : "\u8FD4\u822A\u4F11\u6574", 496);
  if (won) for (let index = 0; index < 3; index++) sprite("star", center + (index - 1) * 64, top + 87, 48, void 0, false, index < game.stars ? 1 : 0.25);
  else {
    const missing = game.orders.filter(([kind, count]) => game.landed[kind] < count).map(([kind, count]) => species[kind] + "\xD7" + (count - game.landed[kind])).join("  ");
    text(game.boss ? "\u9CA4\u738B\u6311\u6218\u672A\u5B8C\u6210" : game.endless ? "\u65E0\u5C3D\u661F\u6F6E \xB7 \u4F53\u529B\u8017\u5C3D" : "\u8FD8\u5DEE " + missing, center, top + 87, 19, "gold", span - 26);
  }
  text("\u4E0A\u5CB8 " + game.landed.reduce((sum, num) => sum + num, 0) + " \u5C3E  \xB7  " + game.score + " \u5206", center, top + 149, 21);
  text("\u73B0\u6709\u91D1\u5E01 " + game.meta.coins + (won ? "  \xB7  \u5956\u52B1 +" + game.stars * 20 : "  \xB7  \u672C\u6D77\u57DF\u6536\u76CA\u51CF\u534A"), center, top + 192, 18, "gold", span - 21);
  button(won ? "next" : "retry", center, top + 258, 241, 54, won ? game.zone === 2 ? "\u65E0\u5C3D\u661F\u6F6E" : "\u524D\u5F80\u4E0B\u4E00\u6D77\u57DF" : "\u91CD\u8BD5\u672C\u6D77\u57DF", true);
  button("shop", center, top + 327, 230, 46, "\u6539\u88C5\u88C5\u5907");
  button("book", center, top + 389, 230, 46, "\u6D77\u6D0B\u56FE\u9274");
  button("home", center, top + 449, 193, 39, "\u91CD\u8FD4\u6D45\u6E7E");
}
function handleAction(id) {
  if (id === "retry") sim.start(game.zone, game.endless);
  if (id === "home") sim.start(0);
  if (id === "next") sim.start(Math.min(2, game.zone + 1), game.zone === 2);
  if (id === "shop") game.panel = "shop";
  if (id.startsWith("buy")) sim.buy(+id.slice(3));
}
function beginInput() {
  sim.press();
}
function dragInput(origin, current) {
  const { track } = waterArea();
  if (origin.pos === void 0) origin.pos = game.pos;
  game.target = origin.pos + (current.horizontal - origin.horizontal) / track;
}
function endInput() {
  sim.release();
  game.left = false;
  game.right = false;
}
function keyInput(key, down2) {
  if (key === "arrowleft" || key === "a") game.left = down2;
  if (key === "arrowright" || key === "d") game.right = down2;
  if (key === " ") down2 ? sim.press() : sim.release();
}
function feedTutorial(point2) {
  if (!point2.id && game.first && game.hook === "idle") {
    sim.press();
    sim.release();
    return true;
  }
  return false;
}
const mobile = false, project = "sunny-harbor";
const host = typeof __douyinInteractBridgeWin.dy === "undefined" ? null : __douyinInteractBridgeWin.dy;
const canvas = __douyinInteractBridgeWin.document.getElementById("screen");
let ctx = canvas.getContext("2d", { alpha: false });
const images = {}, files = { "audio": "assets/audio.png", "boat": "assets/boat.png", "book": "assets/book.png", "coin": "assets/coin.png", "fish0": "assets/fish0.png", "fish1": "assets/fish1.png", "fish2": "assets/fish2.png", "fish3": "assets/fish3.png", "fish4": "assets/fish4.png", "fish5": "assets/fish5.png", "fish6": "assets/fish6.png", "fish7": "assets/fish7.png", "fish8": "assets/fish8.png", "fish9": "assets/fish9.png", "float": "assets/float.png", "gear0": "assets/gear0.png", "gear1": "assets/gear1.png", "gear2": "assets/gear2.png", "gold": "assets/gold.png", "gull": "assets/gull.png", "heart": "assets/heart.png", "ivory": "assets/ivory.png", "jelly": "assets/jelly.png", "mint": "assets/mint.png", "pause": "assets/pause.png", "scroll": "assets/scroll.png", "sea_wide": "assets/sea_wide.jpg", "sky_wide": "assets/sky_wide.jpg", "star": "assets/star.png", "title": "assets/title.png" }, glyphs = { "chars": " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\xB7\xD7\u2014\u2026\u2190\u2191\u2192\u2193\u25B2\u25BC\u25C6\u25C7\u25CB\u25CF\u2605\u2606\u266A\u3001\u3002\u300A\u300B\u300C\u300D\u3010\u3011\u4E00\u4E09\u4E0A\u4E0B\u4E0E\u4E11\u4E2D\u4E45\u4E60\u4E86\u4EA4\u4ED8\u4F11\u4F20\u4F4F\u4F53\u4F59\u4F5C\u4F73\u4FDD\u500D\u5165\u5173\u5185\u518D\u51B2\u51CF\u51FA\u5206\u523A\u524D\u529B\u529F\u52A8\u52B1\u533A\u5347\u534A\u5355\u5398\u53CC\u53D1\u53EF\u53F3\u540E\u5411\u542F\u54AC\u56DE\u56FE\u5728\u575E\u5760\u57DF\u58F0\u5907\u5927\u5931\u5947\u5956\u5B58\u5B8C\u5B9D\u5BAB\u5BB9\u5BFB\u5C06\u5C0F\u5C3D\u5C3E\u5CB8\u5DE6\u5DEE\u5DF2\u5E01\u5E06\u5E08\u5E26\u5E76\u5EA6\u5F00\u5F52\u5F80\u5FC3\u5FEB\u606F\u60C5\u620F\u6210\u6216\u6218\u624D\u6263\u62D6\u6301\u6307\u6309\u6311\u635F\u63A7\u6536\u6539\u6574\u65AD\u65B0\u65B9\u65E0\u660E\u661F\u6674\u66AE\u6700\u6709\u672A\u672C\u677E\u6807\u683C\u6863\u6B63\u6BB5\u6BCD\u6C34\u6C38\u6C89\u6C99\u6CB3\u6CD5\u6D0B\u6D45\u6D6E\u6D77\u6DF1\u6E14\u6E38\u6E7E\u6EE1\u6F6E\u706F\u70B9\u7387\u738B\u73A9\u73B0\u73CA\u73CD\u73E0\u751C\u7528\u7545\u7559\u76CA\u77E5\u7834\u7901\u79FB\u7A00\u7A0D\u7A33\u7A7A\u7A81\u7AFF\u7B2C\u7B3C\u7BB1\u7C73\u7EA7\u7EBF\u7EE7\u7EED\u7EFF\u7F8E\u8017\u81EA\u822A\u8231\u8239\u8272\u82B1\u83B7\u868C\u88C5\u89C1\u89E6\u8BA2\u8BD5\u8BE6\u8BF4\u8BFB\u8C5A\u8D25\u8D70\u8FD4\u8FD8\u8FDB\u8FDE\u9003\u901F\u9053\u907F\u91CD\u91D1\u9274\u9488\u9493\u94A9\u94C5\u94F6\u9526\u952E\u957F\u95ED\u9636\u96C6\u971E\u9752\u9760\u9762\u97F3\u9897\u9898\u9975\u9999\u9C7C\u9CA4\u9CAD\u9F99\u9F9F\uFF01\uFF05\uFF08\uFF09\uFF0C\uFF0F\uFF1A\uFF1B\uFF1F", "widths": { " ": 0.227, "!": 0.37, '"': 0.574, "#": 0.59, "$": 0.59, "%": 0.963, "&": 0.74, "'": 0.325, "(": 0.378, ")": 0.378, "*": 0.507, "+": 0.59, ",": 0.325, "-": 0.37, ".": 0.325, "/": 0.387, "0": 0.59, "1": 0.59, "2": 0.59, "3": 0.59, "4": 0.59, "5": 0.59, "6": 0.59, "7": 0.59, "8": 0.59, "9": 0.59, ":": 0.325, ";": 0.325, "<": 0.59, "=": 0.59, ">": 0.59, "?": 0.514, "@": 1.007, "A": 0.641, "B": 0.681, "C": 0.656, "D": 0.714, "E": 0.615, "F": 0.585, "G": 0.717, "H": 0.757, "I": 0.33, "J": 0.568, "K": 0.686, "L": 0.578, "M": 0.853, "N": 0.749, "O": 0.77, "P": 0.667, "Q": 0.77, "R": 0.682, "S": 0.624, "T": 0.625, "U": 0.748, "V": 0.619, "W": 0.915, "X": 0.627, "Y": 0.58, "Z": 0.613, "[": 0.378, "\\": 0.387, "]": 0.378, "^": 0.59, "_": 0.567, "`": 0.626, "a": 0.591, "b": 0.644, "c": 0.527, "d": 0.644, "e": 0.581, "f": 0.372, "g": 0.597, "h": 0.64, "i": 0.304, "j": 0.306, "k": 0.604, "l": 0.315, "m": 0.964, "n": 0.641, "o": 0.626, "p": 0.644, "q": 0.644, "r": 0.436, "s": 0.495, "t": 0.421, "u": 0.637, "v": 0.576, "w": 0.863, "x": 0.562, "y": 0.574, "z": 0.511, "{": 0.378, "|": 0.296, "}": 0.378, "~": 0.59, "\xB7": 1, "\xD7": 1, "\u2014": 0.908, "\u2026": 1, "\u2190": 1, "\u2191": 1, "\u2192": 1, "\u2193": 1, "\u25B2": 1, "\u25BC": 1, "\u25C6": 1, "\u25C7": 1, "\u25CB": 1, "\u25CF": 1, "\u2605": 1, "\u2606": 1, "\u266A": 1, "\u3001": 1, "\u3002": 1, "\u300A": 1, "\u300B": 1, "\u300C": 1, "\u300D": 1, "\u3010": 1, "\u3011": 1, "\u4E00": 1, "\u4E09": 1, "\u4E0A": 1, "\u4E0B": 1, "\u4E0E": 1, "\u4E11": 1, "\u4E2D": 1, "\u4E45": 1, "\u4E60": 1, "\u4E86": 1, "\u4EA4": 1, "\u4ED8": 1, "\u4F11": 1, "\u4F20": 1, "\u4F4F": 1, "\u4F53": 1, "\u4F59": 1, "\u4F5C": 1, "\u4F73": 1, "\u4FDD": 1, "\u500D": 1, "\u5165": 1, "\u5173": 1, "\u5185": 1, "\u518D": 1, "\u51B2": 1, "\u51CF": 1, "\u51FA": 1, "\u5206": 1, "\u523A": 1, "\u524D": 1, "\u529B": 1, "\u529F": 1, "\u52A8": 1, "\u52B1": 1, "\u533A": 1, "\u5347": 1, "\u534A": 1, "\u5355": 1, "\u5398": 1, "\u53CC": 1, "\u53D1": 1, "\u53EF": 1, "\u53F3": 1, "\u540E": 1, "\u5411": 1, "\u542F": 1, "\u54AC": 1, "\u56DE": 1, "\u56FE": 1, "\u5728": 1, "\u575E": 1, "\u5760": 1, "\u57DF": 1, "\u58F0": 1, "\u5907": 1, "\u5927": 1, "\u5931": 1, "\u5947": 1, "\u5956": 1, "\u5B58": 1, "\u5B8C": 1, "\u5B9D": 1, "\u5BAB": 1, "\u5BB9": 1, "\u5BFB": 1, "\u5C06": 1, "\u5C0F": 1, "\u5C3D": 1, "\u5C3E": 1, "\u5CB8": 1, "\u5DE6": 1, "\u5DEE": 1, "\u5DF2": 1, "\u5E01": 1, "\u5E06": 1, "\u5E08": 1, "\u5E26": 1, "\u5E76": 1, "\u5EA6": 1, "\u5F00": 1, "\u5F52": 1, "\u5F80": 1, "\u5FC3": 1, "\u5FEB": 1, "\u606F": 1, "\u60C5": 1, "\u620F": 1, "\u6210": 1, "\u6216": 1, "\u6218": 1, "\u624D": 1, "\u6263": 1, "\u62D6": 1, "\u6301": 1, "\u6307": 1, "\u6309": 1, "\u6311": 1, "\u635F": 1, "\u63A7": 1, "\u6536": 1, "\u6539": 1, "\u6574": 1, "\u65AD": 1, "\u65B0": 1, "\u65B9": 1, "\u65E0": 1, "\u660E": 1, "\u661F": 1, "\u6674": 1, "\u66AE": 1, "\u6700": 1, "\u6709": 1, "\u672A": 1, "\u672C": 1, "\u677E": 1, "\u6807": 1, "\u683C": 1, "\u6863": 1, "\u6B63": 1, "\u6BB5": 1, "\u6BCD": 1, "\u6C34": 1, "\u6C38": 1, "\u6C89": 1, "\u6C99": 1, "\u6CB3": 1, "\u6CD5": 1, "\u6D0B": 1, "\u6D45": 1, "\u6D6E": 1, "\u6D77": 1, "\u6DF1": 1, "\u6E14": 1, "\u6E38": 1, "\u6E7E": 1, "\u6EE1": 1, "\u6F6E": 1, "\u706F": 1, "\u70B9": 1, "\u7387": 1, "\u738B": 1, "\u73A9": 1, "\u73B0": 1, "\u73CA": 1, "\u73CD": 1, "\u73E0": 1, "\u751C": 1, "\u7528": 1, "\u7545": 1, "\u7559": 1, "\u76CA": 1, "\u77E5": 1, "\u7834": 1, "\u7901": 1, "\u79FB": 1, "\u7A00": 1, "\u7A0D": 1, "\u7A33": 1, "\u7A7A": 1, "\u7A81": 1, "\u7AFF": 1, "\u7B2C": 1, "\u7B3C": 1, "\u7BB1": 1, "\u7C73": 1, "\u7EA7": 1, "\u7EBF": 1, "\u7EE7": 1, "\u7EED": 1, "\u7EFF": 1, "\u7F8E": 1, "\u8017": 1, "\u81EA": 1, "\u822A": 1, "\u8231": 1, "\u8239": 1, "\u8272": 1, "\u82B1": 1, "\u83B7": 1, "\u868C": 1, "\u88C5": 1, "\u89C1": 1, "\u89E6": 1, "\u8BA2": 1, "\u8BD5": 1, "\u8BE6": 1, "\u8BF4": 1, "\u8BFB": 1, "\u8C5A": 1, "\u8D25": 1, "\u8D70": 1, "\u8FD4": 1, "\u8FD8": 1, "\u8FDB": 1, "\u8FDE": 1, "\u9003": 1, "\u901F": 1, "\u9053": 1, "\u907F": 1, "\u91CD": 1, "\u91D1": 1, "\u9274": 1, "\u9488": 1, "\u9493": 1, "\u94A9": 1, "\u94C5": 1, "\u94F6": 1, "\u9526": 1, "\u952E": 1, "\u957F": 1, "\u95ED": 1, "\u9636": 1, "\u96C6": 1, "\u971E": 1, "\u9752": 1, "\u9760": 1, "\u9762": 1, "\u97F3": 1, "\u9897": 1, "\u9898": 1, "\u9975": 1, "\u9999": 1, "\u9C7C": 1, "\u9CA4": 1, "\u9CAD": 1, "\u9F99": 1, "\u9F9F": 1, "\uFF01": 1, "\uFF05": 1, "\uFF08": 1, "\uFF09": 1, "\uFF0C": 1, "\uFF0F": 1, "\uFF1A": 1, "\uFF1B": 1, "\uFF1F": 1 } };
const controls = [];
let ready = false, visible = true, feed = !!(mobile && host && host.enterDetail);
let viewWidth = 0, viewHeight = 0, scale = 1, originX = 0, originY = 0, width = 0, height = 0, world = null;
let safe = null, frame = null, last = 0, press = null, hover = "", feedModule = null, sceneTask = null, sceneSerial = 0, changeScene = null;
let started = false, dirty = false, saving = false, loaded = false, reading = false, nextWrite = 0;
function createSounds(host2, cues, bgmClip) {
  const voices = /* @__PURE__ */ new Map(), active = [], failed = /* @__PURE__ */ new Set();
  let muted = false, bgm = null, bgmWanted = false;
  function report(clip, error) {
    if (failed.has(clip)) return;
    if (error && (error.name === "NotAllowedError" || error.name === "AbortError")) return;
    failed.add(clip);
    __douyinInteractBridgeWin.console.warn("\u97F3\u6548\u64AD\u653E\u5931\u8D25", clip, error);
  }
  function createAudio(clip, loop) {
    const native = !!(host2 && typeof host2.createInnerAudioContext === "function");
    if (!native && typeof __douyinInteractBridgeWin.Audio !== "function") return null;
    const audio = native ? host2.createInnerAudioContext() : new __douyinInteractBridgeWin.Audio();
    if (native) {
      audio.loop = !!loop;
      if (typeof audio.onError === "function") audio.onError(function(error) {
        report(clip, error);
      });
    } else {
      audio.preload = "auto";
      audio.loop = !!loop;
      audio.addEventListener("error", function() {
        report(clip, audio.error);
      });
    }
    audio.src = "assets/audio/" + clip + ".mp3";
    return { audio, native, clip };
  }
  function stopVoice(voice) {
    try {
      if (voice.native) voice.audio.stop();
      else voice.audio.pause();
    } catch (error) {
      report(voice.clip, error);
    }
  }
  function startBgm() {
    bgmWanted = true;
    if (!bgmClip || muted) return;
    try {
      if (!bgm) bgm = createAudio(bgmClip, true);
      if (!bgm) return;
      bgm.audio.volume = 0.28;
      const res = bgm.audio.play();
      if (res && typeof res.catch === "function") res.catch((e) => report(bgmClip, e));
    } catch (error) {
      report(bgmClip, error);
    }
  }
  function pauseBgm() {
    if (!bgm) return;
    try {
      bgm.audio.pause();
    } catch (error) {
      report(bgm.clip, error);
    }
  }
  function stop() {
    while (active.length) stopVoice(active.pop());
    pauseBgm();
  }
  function setMuted(next) {
    muted = !!next;
    if (muted) stop();
    else if (bgmWanted) startBgm();
  }
  function isMuted() {
    return muted;
  }
  function play(event, volume = 1, playbackRate = 1) {
    if (muted) return;
    const clip = cues[event];
    if (!clip) return;
    try {
      let voice = voices.get(clip);
      if (!voice) {
        voice = createAudio(clip, false);
        if (!voice) return;
        voices.set(clip, voice);
      }
      const idx = active.indexOf(voice);
      if (idx !== -1) stopVoice(active.splice(idx, 1)[0]);
      if (active.length === 4) stopVoice(active.shift());
      const { audio } = voice;
      audio.volume = Math.min(1, Math.max(0, volume * 0.68));
      audio.playbackRate = Math.min(2, Math.max(0.5, playbackRate));
      if (typeof audio.seek === "function") audio.seek(0);
      active.push(voice);
      const result = audio.play();
      if (result && typeof result.catch === "function") {
        result.catch((error) => report(clip, error));
      }
    } catch (error) {
      report(clip, error);
    }
  }
  if (host2 && typeof host2.onAudioInterruptionBegin === "function") host2.onAudioInterruptionBegin(stop);
  if (host2 && typeof host2.onAudioInterruptionEnd === "function") host2.onAudioInterruptionEnd(function() {
    if (!muted && bgmWanted) startBgm();
  });
  return { play, stop, startBgm, pauseBgm, setMuted, isMuted };
}
const sounds = createSounds(host, { "start": "harbor_start", "cast": "cast_splash", "bite": "hook_bite", "reel": "reel_tick", "catch": "catch_normal", "rare": "catch_rare", "hazard": "hazard_zap", "upgrade": "upgrade_bell", "victory": "harbor_victory" }, "harbor_bgm");
const playSound = (...args) => sounds.play(...args);
let sim = createGame(playSound, markSave), game = sim.state;
function markSave() {
  dirty = true;
  flush();
}
async function flush() {
  if (!dirty || !loaded || saving || Date.now() < nextWrite || !host || !host.saveArchive) return;
  dirty = false;
  saving = true;
  nextWrite = Date.now() + 3100;
  try {
    const result = await __douyinInteractBridgeWin.dy.saveArchive(JSON.stringify(game.meta));
    if (!result || !result.ok) {
      dirty = true;
      __douyinInteractBridgeWin.console.warn("\u4FDD\u5B58\u5931\u8D25", result && result.code);
    }
  } catch (error) {
    dirty = true;
    __douyinInteractBridgeWin.console.warn("\u4FDD\u5B58\u5931\u8D25", error);
  } finally {
    saving = false;
  }
}
async function restore() {
  if (loaded || reading || !host || !host.loadArchive) return;
  reading = true;
  try {
    const result = await __douyinInteractBridgeWin.dy.loadArchive();
    if (!result || !result.ok) return;
    if (result.exist) {
      const data = JSON.parse(result.archive);
      if (data.version !== 2 && Number.isSafeInteger(data.best)) game.meta.best = Math.max(data.best, game.meta.best);
      else {
        const valid = (num) => Number.isSafeInteger(num) && num >= 0;
        if (data.version !== 2 || !Object.entries(game.meta).every(([key, val]) => Array.isArray(val) ? Array.isArray(data[key]) && data[key].length === val.length && data[key].every((num) => valid(num) && (!["gear", "stars"].includes(key) || num <= 3)) : valid(data[key]))) return;
        if (!started) {
          sim = createGame(playSound, markSave, data);
          game = sim.state;
        } else for (const [key, val] of Object.entries(game.meta)) {
          if (Array.isArray(val)) game.meta[key] = val.map((num, index) => key === "counts" ? num + data[key][index] : Math.max(num, data[key][index]));
          else game.meta[key] = key === "coins" ? val + data[key] : Math.max(val, data[key]);
        }
      }
    }
    loaded = true;
    flush();
  } catch (error) {
    __douyinInteractBridgeWin.console.warn("\u8BFB\u6863\u5931\u8D25", error);
  } finally {
    reading = false;
  }
}
function sprite(name, center, base, span, high, flip = false, opacity = 1) {
  const image = images[name];
  if (!image) return;
  high = high || span * image.height / image.width;
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(center, base);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, -span / 2, -high / 2, span, high);
  ctx.restore();
}
function backdrop(name) {
  const image = images[name];
  const zoom = Math.max(world.width / image.width, world.height / image.height);
  sprite(name, world.left + world.width / 2, world.top + world.height / 2, image.width * zoom, image.height * zoom);
}
function text(value2, center, base, size = 18, color = "ivory", maxWidth = width) {
  const string = String(value2);
  let units = 0;
  for (const char of string) units += glyphs.widths[char] || 1;
  size = Math.min(size, maxWidth / units);
  let left = center - units * size / 2;
  const span = size * 54 / 40;
  for (const char of string) {
    const index = glyphs.chars.indexOf(char), advance = (glyphs.widths[char] || 1) * size;
    if (char !== " " && index >= 0) ctx.drawImage(images[color], index % 24 * 54, Math.floor(index / 24) * 54, 54, 54, left + advance / 2 - span / 2, base - span / 2, span, span);
    left += advance;
  }
}
function line(points, color, weight = 2) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point2 of points.slice(1)) ctx.lineTo(...point2);
  ctx.lineWidth = weight;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.stroke();
}
function circle(center, base, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(center, base, radius, 0, Math.PI * 2);
  ctx.fill();
}
function glow(center, base, radius, ink) {
  const fill = ctx.createRadialGradient(center, base, 0, center, base, radius);
  fill.addColorStop(0, ink);
  fill.addColorStop(1, "rgba(255,220,119,0)");
  circle(center, base, radius, fill);
}
function box(left, top, span, high, radius, fill, rim, weight = 1.5) {
  radius = Math.max(0, Math.min(radius, high / 2, span / 2));
  const right = left + span, bottom = top + high;
  ctx.beginPath();
  ctx.moveTo(left + radius, top);
  ctx.arcTo(right, top, right, bottom, radius);
  ctx.arcTo(right, bottom, left, bottom, radius);
  ctx.arcTo(left, bottom, left, top, radius);
  ctx.arcTo(left, top, right, top, radius);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}
function gradient(top, high, ...colors) {
  const fill = ctx.createLinearGradient(0, top, 0, top + high);
  colors.forEach((ink, index) => fill.addColorStop(index / (colors.length - 1), ink));
  return fill;
}
function plaque(center, base, span, high, style = "navy", radius = 16) {
  const left = center - span / 2, top = base - high / 2;
  const colors = {
    navy: ["#264d62", "#102d46", "#102039"],
    jade: ["#43b4a0", "#1d817c", "#15505a"],
    gold: ["#ffc65d", "#ed8831", "#ab4724"],
    plum: ["#825980", "#533858", "#2c2444"],
    glass: ["#153c53ea", "#0b243ae8", "#191d34eb"]
  }[style];
  box(left - 2, top - 2, span + 4, high + 7, radius + 2, "#10162cc9");
  box(left, top, span, high, radius, gradient(top, high, ...colors), "#f5d697", 2);
  box(left + 3, top + 3, span - 6, high - 6, radius - 3, null, "#ffffff44", 1);
}
function meter(center, base, span, high, portion, color = "#ffc35a") {
  box(center - span / 2, base - high / 2, span, high, high / 2, "#081d32", "#fff0b088", 1);
  if (portion > 0) box(center - span / 2 + 1, base - high / 2 + 1, (span - 2) * Math.min(1, portion), high - 2, high / 2, color);
}
function hit(id, center, base, span, high, primary = false) {
  controls.push({ id, center, base, span, high, primary });
}
function button(id, center, base, span, high, label, primary = false, icon = "") {
  hit(id, center, base, span, high, primary);
  const active = press && press.id === id;
  if (active) base += 2;
  plaque(center, base, span, high, primary ? "gold" : hover === id ? "jade" : "navy", Math.min(19, high * 0.42));
  const space = icon ? high * 0.8 : 0;
  if (icon) sprite(icon, center - span / 2 + space * 0.67, base, space * 0.9);
  text(label, center + space * 0.44, base - 1, Math.min(high * 0.47, mobile ? 20 : 25), "ivory", span - space - 16);
}
function iconButton(id, center, base, span, icon = id) {
  hit(id, center, base, Math.max(42, span), Math.max(42, span));
  sprite(icon, center, base + (press && press.id === id ? 2 : 0), span * (hover === id ? 1.08 : 1));
}
function modal(title, high = 450) {
  controls.length = 0;
  box(world.left, world.top, world.width, world.height, 0, "#05152c99");
  const center = width / 2, base = height / 2, span = mobile ? 362 : 540;
  plaque(center, base, span, high, "navy", 28);
  const top = base - high / 2;
  plaque(center, top + 9, span * 0.68, 57, "plum", 22);
  text(title, center, top + 7, mobile ? 24 : 29, "gold", span * 0.61);
  return { center, base, span, top };
}
function draw() {
  controls.length = 0;
  ctx.setTransform(canvas.width / viewWidth * scale, 0, 0, canvas.height / viewHeight * scale, canvas.width / viewWidth * originX, canvas.height / viewHeight * originY);
  renderGame();
  if (feed) {
    controls.length = 0;
    button("detail", width / 2, height - 30, 205, 50, "\u8FDB\u5165\u8BE6\u60C5\u7545\u73A9", true);
  } else if (game.panel === "pause") {
    const { center, top } = modal("\u7A0D\u4F5C\u4F11\u606F", 422);
    button("close", center, top + 89, 240, 50, "\u7EE7\u7EED\u6E38\u620F", true);
    button("guide", center, top + 155, 240, 47, "\u73A9\u6CD5\u8BF4\u660E");
    button("audio", center, top + 220, 240, 47, sounds.isMuted() ? "\u5F00\u542F\u58F0\u97F3" : "\u5173\u95ED\u58F0\u97F3");
    button("retry", center, top + 285, 240, 47, "\u91CD\u65B0\u6311\u6218");
    button("title", center, top + 350, 240, 47, "\u8FD4\u56DE\u6807\u9898");
  } else if (game.panel === "guide") {
    const { center, top, span } = modal("\u73A9\u6CD5\u8BF4\u660E", 450);
    instructions.forEach((label, index) => text(label, center, top + 80 + index * 46, mobile ? 16 : 21, index % 2 ? "mint" : "ivory", span - 30));
    button("close", center, top + 395, 205, 48, "\u77E5\u9053\u4E86", true);
  } else if (game.panel) renderPanel();
  else if (game.mode !== "play") renderResult();
}
function resize(event) {
  var _a, _b, _c, _d;
  viewWidth = event && event.windowWidth || __douyinInteractBridgeWin.window.innerWidth || canvas.width;
  viewHeight = event && event.windowHeight || __douyinInteractBridgeWin.window.innerHeight || canvas.height;
  const ratio = Math.min(2, __douyinInteractBridgeWin.window.devicePixelRatio || 1);
  canvas.width = Math.round(viewWidth * ratio);
  canvas.height = Math.round(viewHeight * ratio);
  const area = safe && (safe.safeArea || safe);
  let top = area && area.top || 0, bottom = area && area.bottom || viewHeight;
  let left = area && area.left || 0, right = area && area.right || viewWidth;
  if (host && !area) {
    top = viewHeight * (mobile ? 0.13 : 0.09);
    bottom = viewHeight * (mobile ? feed ? 0.75 : 0.93 : 0.99);
    left = viewWidth * (mobile ? feed ? 0.16 : 0.045 : 0.015);
    right = viewWidth - left;
  }
  for (const rect of safe && safe.avoidAreas || []) {
    const start = (_a = rect.top) != null ? _a : rect.y, end = (_b = rect.bottom) != null ? _b : start + rect.height;
    if (end < viewHeight * 0.26) top = Math.max(top, end);
    else if (start > viewHeight * 0.74) bottom = Math.min(bottom, start);
    else if (mobile) {
      const edge = (_c = rect.left) != null ? _c : rect.x;
      if (edge > viewWidth * 0.72) right = Math.min(right, edge);
      else if (edge < viewWidth * 0.18) left = Math.max(left, (_d = rect.right) != null ? _d : edge + rect.width);
    }
  }
  scale = Math.max(0.1, Math.min((right - left) / (mobile ? 390 : 1160), (bottom - top) / (mobile ? 636 : 650)));
  width = mobile ? 390 : Math.max(1160, Math.min(1420, (right - left) / scale));
  height = mobile ? Math.max(636, Math.min(905, (bottom - top) / scale)) : 650;
  originX = (right + left - width * scale) / 2;
  originY = (top + bottom - height * scale) / 2;
  world = { left: -originX / scale, top: -originY / scale, width: viewWidth / scale, height: viewHeight / scale };
  if (ready) draw();
}
function point(event) {
  const bounds = canvas.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left - originX) / scale, vertical = (event.clientY - bounds.top - originY) / scale;
  const target = controls.find((item) => Math.abs(horizontal - item.center) <= item.span / 2 && Math.abs(vertical - item.base) <= item.high / 2);
  return { horizontal, vertical, id: target ? target.id : "", pointer: event.pointerId };
}
function interact() {
  if (!started) {
    started = true;
    sounds.startBgm();
  }
}
function action(id) {
  if (id === "audio") sounds.setMuted(!sounds.isMuted());
  else if (id === "close") game.panel = "";
  else if (["pause", "book", "guide", "title"].includes(id)) game.panel = id;
  else handleAction(id);
  draw();
}
function clearInput() {
  press = null;
  hover = "";
  endInput();
}
function down(event) {
  if (press || !visible || !ready) return;
  interact();
  press = point(event);
  if (feed) return;
  if (!press.id && game.mode === "play" && !game.panel) beginInput(press);
}
function move(event) {
  if (feed || !ready) return;
  const current = point(event);
  hover = current.id;
  if (press && current.pointer === press.pointer && !press.id && !game.panel && game.mode === "play") dragInput(press, current);
}
function up(event) {
  if (!press || event.pointerId !== press.pointer) return;
  const origin = press, current = point(event);
  press = null;
  if (event.type === "pointercancel") {
    endInput();
    return;
  }
  if (feed) {
    current.distance = Math.hypot(current.horizontal - origin.horizontal, current.vertical - origin.vertical);
    if (feedModule) Promise.resolve(feedModule.tap(host, current, feedTutorial)).catch(() => {
    });
  } else if (origin.id && origin.id === current.id) action(origin.id);
  else if (!origin.id) endInput(origin, current);
}
function schedule() {
  if (visible && ready && frame === null) frame = (0, __douyinInteractBridgeWin.requestAnimationFrame)(tick);
}
function tick(now) {
  frame = null;
  let remaining = last ? Math.min(0.12, (now - last) / 1e3) : 0;
  last = now;
  while (remaining > 0) {
    const delta = Math.min(1 / 60, remaining);
    sim.step(delta);
    remaining -= delta;
  }
  draw();
  if (dirty) flush();
  schedule();
}
function lifecycle(event) {
  visible = event.visible !== false && event.type !== "hide";
  if (visible && changeScene && "scene" in event) sceneTask = changeScene(event.scene);
  last = 0;
  if (visible) {
    restore();
    schedule();
    if (started) sounds.startBgm();
  } else {
    if (frame !== null) (0, __douyinInteractBridgeWin.cancelAnimationFrame)(frame);
    frame = null;
    clearInput();
    sounds.stop();
    flush();
  }
}
async function init() {
  resize();
  if (host && host.watchSafeArea) __douyinInteractBridgeWin.dy.watchSafeArea((snapshot) => {
    safe = snapshot;
    resize();
  });
  if (host && host.onLifecycleChange) __douyinInteractBridgeWin.dy.onLifecycleChange(lifecycle);
  if (host && host.onWindowResize) host.onWindowResize(resize);
  else __douyinInteractBridgeWin.window.addEventListener("resize", resize);
  restore();
  await Promise.all(Object.entries(files).map(([name, path]) => new Promise((resolve, reject) => {
    const image = new __douyinInteractBridgeWin.Image();
    image.onload = () => {
      images[name] = image;
      resolve();
    };
    image.onerror = () => reject(new Error(path));
    image.src = path;
  })));
  if (sceneTask) await sceneTask;
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  __douyinInteractBridgeWin.window.addEventListener("pointerup", up);
  __douyinInteractBridgeWin.window.addEventListener("blur", clearInput);
  __douyinInteractBridgeWin.document.addEventListener("visibilitychange", () => lifecycle({ visible: !__douyinInteractBridgeWin.document.hidden }));
  __douyinInteractBridgeWin.window.addEventListener("keydown", (event) => {
    if (!ready || !visible || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if ([" ", "enter", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
    if (event.repeat && !key.startsWith("arrow")) return;
    interact();
    if (key === "escape" || key === "p") action(game.panel ? "close" : "pause");
    else if (game.panel || game.mode !== "play") {
      if (key === "enter" || key === " ") {
        const primary = controls.find((item) => item.primary);
        if (primary) action(primary.id);
      }
    } else keyInput(key, true);
  });
  __douyinInteractBridgeWin.window.addEventListener("keyup", (event) => keyInput(event.key.toLowerCase(), false));
  ready = true;
  resize();
  schedule();
}
async function boot() {
  if (host && typeof __douyinInteractBridgeWin.dy.deferFeedReady === "function") {
    const reportReady = __douyinInteractBridgeWin.dy.deferFeedReady();
    await init();
    reportReady();
  } else await init();
}
boot();

};
try {
__douyinInteractBridgeRun.call(__douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.win);
} catch (error) { __douyinInteractBridgeEnv.reportError(error); }
})();
