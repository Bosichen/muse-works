(function (tt) {
var __douyinInteractBridgeEnv = require('./dy-web-env.js').env;
if (!__douyinInteractBridgeEnv) throw new Error('[dy] 请通过互动内容入口加载此模块');
var __douyinInteractBridgeRun = function (__douyinInteractBridgeWin) {
const flowers = ["\u6A31\u82B1", "\u7EE3\u7403", "\u91D1\u6842", "\u94C3\u5170", "\u6708\u5170", "\u9752\u82D4", "\u82B3\u534E"];
const levels = [
  ["\u521D\u7EFD", 18, 4, [[0, 15]]],
  ["\u7EE3\u7403\u5F84", 20, 4, [[1, 18], [2, 12]]],
  ["\u82D4\u75D5", 22, 4, [[5, 10]]],
  ["\u6708\u5170\u964D\u4E34", 24, 5, [[4, 10]]],
  ["\u85E4\u8513\u5899", 24, 5, [[5, 8], [6, 3e3]]],
  ["\u82B1\u5EAD\u82CF\u9192", 26, 5, [[0, 12], [1, 12], [2, 12], [5, 12]]]
];
const gardenGifts = ["\u6D41\u8424\u706F", "\u7D2B\u85E4\u82B1", "\u53CC\u751F\u83C7", "\u8776\u821E", "\u82B1\u7BF1", "\u91D1\u6708"];
const giftCost = [1, 3, 5, 7, 10, 13];
const neighbors = (index) => [index - 7, index + 7, index % 7 ? index - 1 : -1, index % 7 < 6 ? index + 1 : -1].filter((other) => other >= 0 && other < 49);
function createGame(sound, save, data = {}) {
  const meta = { version: 2, stars: [0, 0, 0, 0, 0, 0], counts: [0, 0, 0, 0, 0], best: 0, cascade: 0, gifts: 0, ...data };
  const state = { meta, time: 0, attempts: Array(6).fill(0) };
  let seed;
  function random(limit) {
    seed = seed * 16807 % 2147483647;
    return Math.floor(seed / 2147483647 * limit);
  }
  function tile() {
    return { kind: random(levels[state.level][2]), power: "" };
  }
  function start(level = state.level) {
    seed = 48271 + level * 2777 + state.attempts[level]++ * 7919;
    Object.assign(state, {
      level,
      mode: "play",
      panel: "",
      moves: levels[level][1],
      goals: levels[level][3],
      progress: Array(7).fill(0),
      moss: Array(49).fill(0),
      selected: -1,
      cursor: 24,
      busy: 0,
      phase: "",
      tools: [1, 1, 1],
      hammer: false,
      chain: 1,
      window: 0,
      cascade: 0,
      peak: 0,
      rescue: true,
      stars: 0,
      tutorial: level === 0,
      hint: null,
      hintTime: 0,
      effects: [],
      message: "",
      notice: 0,
      falls: [],
      pair: null
    });
    const layout = [8, 12, 36, 40, 16, 18, 30, 32, 22, 26, 3, 45];
    const obstacle = state.goals.find((goal) => goal[0] === 5);
    if (obstacle) layout.slice(0, obstacle[1]).forEach((index) => state.moss[index] = level === 4 ? 2 : 1);
    const fixed = { 17: 0, 21: 2, 22: 0, 23: 0, 24: 1, 25: 0, 26: 3 };
    do {
      state.board = [];
      for (let index = 0; index < 49; index++) {
        const piece = tile();
        if (state.tutorial && index in fixed) piece.kind = fixed[index];
        else while (index % 7 >= 2 && state.board[index - 1].kind === piece.kind && state.board[index - 2].kind === piece.kind || index >= 14 && state.board[index - 7].kind === piece.kind && state.board[index - 14].kind === piece.kind) piece.kind = tile().kind;
        state.board.push(piece);
      }
    } while (groups().length || !legal());
    if (level === 3) state.board[24].power = "moon";
    if (state.tutorial) state.hint = [17, 24];
  }
  function groups() {
    const found = [];
    for (const stride of [1, 7]) for (let line2 = 0; line2 < 7; line2++) {
      let run = [];
      for (let offset = 0; offset <= 7; offset++) {
        const index = (stride === 1 ? line2 * 7 : line2) + stride * offset;
        if (run.length && (offset === 7 || state.board[run[0]].kind !== state.board[index].kind)) {
          if (run.length >= 3) found.push({ cells: run, stride });
          run = [];
        }
        run.push(index);
      }
    }
    return found;
  }
  function exchange(first, second) {
    const board2 = state.board;
    [board2[first], board2[second]] = [board2[second], board2[first]];
  }
  function direct(first, second) {
    const left = state.board[first].power, right = state.board[second].power;
    return left === "moon" || right === "moon" || !!(left && right);
  }
  function valid(first, second) {
    if (direct(first, second)) return true;
    exchange(first, second);
    const result = groups().length > 0;
    exchange(first, second);
    return result;
  }
  function legal() {
    for (let index = 0; index < 49; index++) for (const other of neighbors(index)) {
      if (other > index && valid(index, other)) return [index, other];
    }
    return null;
  }
  function notify(text2) {
    state.message = text2;
    state.notice = 1.65;
  }
  function shuffle() {
    const discard = state.board.map((piece, index) => piece.power ? -1 : index).filter((index) => index >= 0);
    for (let trial = 0; trial < 300; trial++) {
      for (let index = discard.length - 1; index > 0; index--) exchange(discard[index], discard[random(index + 1)]);
      if (!groups().length && legal()) break;
      if (trial >= 60) for (const index of discard) state.board[index] = tile();
    }
    state.selected = -1;
    state.hint = null;
    state.tutorial = false;
    state.phase = "wind";
    state.busy = 0.32;
    notify("\u6E05\u98CE\u91CD\u6392");
    sound("orchid");
  }
  function swap(first, second) {
    if (state.mode !== "play" || state.panel || state.busy || !neighbors(first).includes(second)) return false;
    state.selected = -1;
    state.pair = [first, second];
    const good = valid(first, second);
    state.phase = good ? "swap" : "bounce";
    state.busy = good ? 0.15 : 0.22;
    sound(good ? "swap" : "invalid");
    if (!good) {
      notify("\u76F8\u90BB\u4E09\u6735\u540C\u8272\u624D\u80FD\u7EFD\u653E");
      return false;
    }
    state.tutorial = false;
    state.hint = null;
    state.notice = 0;
    state.moves--;
    state.chain = state.window > 0 ? Math.min(3, state.chain + 0.5) : 1;
    state.cascade = 0;
    return true;
  }
  function burst(runs, pair, hammer) {
    const board2 = state.board, hits = /* @__PURE__ */ new Set(), gifts = /* @__PURE__ */ new Map(), crossed = /* @__PURE__ */ new Set();
    for (const run of runs) for (const index of run.cells) {
      if (hits.has(index)) crossed.add(index);
      hits.add(index);
    }
    for (const index of crossed) if (!board2[index].power) gifts.set(index, "bomb");
    for (const run of runs) {
      if (run.cells.length < 4 || run.cells.some((index) => crossed.has(index))) continue;
      const candidates = [...(pair || []).slice().reverse(), run.cells[Math.floor(run.cells.length / 2)], ...run.cells];
      const origin = candidates.find((index) => run.cells.includes(index) && !board2[index].power);
      if (origin !== void 0) gifts.set(origin, run.cells.length >= 5 ? "moon" : run.stride === 1 ? "row" : "col");
    }
    if (pair && direct(...pair)) pair.forEach((index) => hits.add(index));
    if (hammer !== void 0) hits.add(hammer);
    let special = gifts.size > 0;
    for (const index of hits) {
      const piece = board2[index];
      if (!piece.power) continue;
      special = true;
      const partner = pair && pair.includes(index) ? board2[pair[0] + pair[1] - index] : piece;
      for (let other = 0; other < 49; other++) {
        const across = Math.abs(index % 7 - other % 7), down2 = Math.abs(Math.floor(index / 7) - Math.floor(other / 7));
        if (piece.power === "moon" && (board2[other].kind === partner.kind || partner !== piece && partner.power === "moon") || piece.power === "row" && !down2 || piece.power === "col" && !across || piece.power === "bomb" && across <= 1 && down2 <= 1) hits.add(other);
      }
    }
    const brushed = /* @__PURE__ */ new Set();
    for (const index of hits) {
      const kind = board2[index].kind;
      state.progress[kind]++;
      meta.counts[kind]++;
      state.effects.push({ index, kind, age: 0, power: board2[index].power });
      brushed.add(index);
      if (hammer === void 0) neighbors(index).forEach((other) => brushed.add(other));
    }
    for (const index of brushed) if (state.moss[index] && --state.moss[index] === 0) state.progress[5]++;
    state.cascade++;
    state.peak = Math.max(state.peak, state.cascade);
    state.progress[6] += Math.round(hits.size * 40 * state.cascade * state.chain);
    state.hits = hits;
    state.gifts = gifts;
    state.phase = "bloom";
    state.busy = 0.19;
    sound(special ? "special" : "match", 1, Math.min(1.75, 0.95 + state.cascade * 0.1));
    if (special || state.cascade > 1) notify(special ? "\u6708\u534E\u7EFD\u653E\uFF01" : state.cascade + " \u8FDE\u6D88\uFF01");
  }
  function drop() {
    state.falls = Array(49).fill(0);
    for (let column = 0; column < 7; column++) {
      let dest = column + 42;
      for (let index = dest; index >= 0; index -= 7) {
        if (state.hits.has(index) && !state.gifts.has(index)) continue;
        const piece = state.board[index];
        if (state.gifts.has(index)) piece.power = state.gifts.get(index);
        state.board[dest] = piece;
        state.falls[dest] = (dest - index) / 7;
        dest -= 7;
      }
      const distance = Math.floor(dest / 7) + 1;
      for (; dest >= 0; dest -= 7) {
        state.board[dest] = tile();
        state.falls[dest] = distance;
      }
    }
    state.phase = "fall";
    state.busy = 0.26;
  }
  function finish() {
    state.window = 5;
    meta.best = Math.max(meta.best, state.progress[6]);
    meta.cascade = Math.max(meta.cascade, state.peak);
    if (state.goals.every(([kind, count]) => state.progress[kind] >= count)) {
      state.mode = "won";
      sound("victory");
      state.stars = state.moves >= 8 && state.peak >= 3 ? 3 : state.moves >= 4 || state.progress[6] >= 4e3 ? 2 : 1;
      meta.stars[state.level] = Math.max(meta.stars[state.level], state.stars);
      const total = meta.stars.reduce((sum, num) => sum + num, 0);
      meta.gifts = giftCost.filter((cost) => cost <= total).length;
    } else if (!state.moves) {
      state.mode = "over";
      sound("over");
    } else if (!legal()) shuffle();
    save(meta);
  }
  function use(index) {
    if (state.busy || state.mode !== "play" || state.panel) return;
    if (index === 2 && state.hammer) {
      state.hammer = false;
      return;
    }
    if (!state.tools[index]) return notify("\u672C\u5173\u5DF2\u7528\u5B8C");
    state.hammer = false;
    state.selected = -1;
    if (index === 2) {
      state.hammer = true;
      state.hint = null;
      return;
    }
    state.tools[index]--;
    if (index === 1) shuffle();
    else {
      state.hint = legal();
      state.hintTime = 5;
      sound("select");
    }
  }
  function pick(index) {
    if (state.busy || state.panel || state.mode !== "play" || index < 0 || index >= 49) return;
    state.cursor = index;
    if (state.hammer) {
      state.tools[2]--;
      state.hammer = false;
      state.tutorial = false;
      state.hint = null;
      state.cascade = 0;
      burst([], null, index);
    } else if (state.selected >= 0 && neighbors(state.selected).includes(index)) swap(state.selected, index);
    else {
      state.selected = state.selected === index ? -1 : index;
      sound("select");
    }
  }
  function step(delta) {
    state.time += delta;
    if (state.panel || state.mode !== "play") return;
    state.notice = Math.max(0, state.notice - delta);
    state.effects = state.effects.filter((effect) => (effect.age += delta) < 0.63);
    if (!state.busy) {
      state.window = Math.max(0, state.window - delta);
      if (!state.window) state.chain = 1;
      if (!state.tutorial && (state.hintTime -= delta) <= 0) state.hint = null;
      return;
    }
    if ((state.busy -= delta) > 0) return;
    const phase = state.phase;
    state.busy = 0;
    state.phase = "";
    if (phase === "swap") {
      exchange(...state.pair);
      burst(groups(), state.pair);
    } else if (phase === "bloom") drop();
    else if (phase === "fall" || phase === "wind") {
      const runs = groups();
      if (runs.length) burst(runs);
      else if (phase === "fall") finish();
      else if (!legal()) shuffle();
    }
  }
  function rescue() {
    if (state.mode !== "over" || !state.rescue) return;
    state.mode = "play";
    state.moves = 5;
    state.rescue = false;
    if (!legal()) shuffle();
  }
  const next = meta.stars.findIndex((stars) => !stars);
  start(next < 0 ? 5 : next);
  return { state, start, swap, pick, step, use, rescue, groups, legal, valid };
}
const instructions = ["\u6ED1\u52A8\u6216\u4F9D\u6B21\u70B9\u9009\u76F8\u90BB\u82B1\u6735\uFF0C\u4E09\u6735\u540C\u8272\u6D88\u9664", "\u56DB\u8FDE\u751F\u6210\u65B9\u5411\u9732\u73E0\uFF0C\u6D88\u9664\u6574\u884C\u6216\u6574\u5217", "\u8F6C\u89D2\u8FDE\u6210\u82B1\u706B\u5F39\uFF0C\u70B8\u5F00\u5468\u56F4\u4E5D\u683C", "\u4E94\u8FDE\u5F97\u6EE1\u6708\u82B1\uFF0C\u4EA4\u6362\u6E05\u540C\u8272\uFF0C\u53CC\u7279\u6B8A\u53EF\u4E92\u6362", "\u5728\u85E4\u8513\u4E0A\u6216\u76F8\u90BB\u6D88\u9664\uFF0C\u6BCF\u6B21\u5265\u53BB\u4E00\u5C42", "\u4E94\u79D2\u5185\u518D\u6D88\u53EF\u53E0\u52A0\u8FDE\u7EFD\uFF0C\u6700\u9AD8\u4E09\u500D"];
function boardArea() {
  const size = mobile ? 344 : 511;
  const center = mobile ? width / 2 : width * 0.658;
  const base = mobile ? (height + (feed ? 11 : 39)) / 2 : 286;
  return { size, center, base, left: center - size / 2, top: base - size / 2, cell: size / 7 };
}
function gardenScene() {
  const title = game.panel === "title";
  backdrop(mobile ? title ? "gate" : "tall" : "wide");
  const bottom = world.top + world.height, right = world.left + world.width;
  const scope = mobile ? 1 : 1.65;
  for (const side of [0, 1]) {
    const edge = side ? right : world.left, sign = side ? -1 : 1;
    sprite("vine", edge + sign * 25 * scope, world.top + 28 * scope, 99 * scope, void 0, !!side);
    const lantern = edge + sign * 44 * scope, base = world.top + (94 + 3 * Math.sin(game.time * 1.7 + side)) * scope;
    line([[lantern, world.top], [lantern, base]], "#a1754e", 1.7);
    glow(lantern, base, 63 * scope, "#ff9b4377");
    sprite("lantern", lantern, base, 34 * scope);
    sprite("bush", edge + sign * 32 * scope, bottom - 20 * scope, 136 * scope);
    sprite("mushrooms", edge + sign * 6 * scope, bottom - 61 * scope, 54 * scope);
  }
  const gifts = ["lamp", "vine", "mushrooms", "butterfly", "bush", "crescent"];
  for (let index = 0; index < game.meta.gifts; index++) {
    const center = mobile ? [63, 290, 322, 93, 140, 327][index] : [76, 378, 309, 135, 97, 352][index];
    const base = mobile ? [height - 55, 27, height - 65, 112, height - 9, 113][index] : [437, 28, 448, 213, 548, 181][index];
    glow(center, base, 55, "#ffeb8c66");
    sprite(gifts[index], center, base, scope * (index === 1 ? 74 : 41));
  }
  for (let index = 0; index < 42; index++) {
    const center = world.left + (index * 0.618 + Math.sin(game.time * 0.4 + index) * 0.023 + 1) % 1 * world.width;
    const base = world.top + (index * 0.329 - game.time * 0.015 % 1 + 1) % 1 * world.height;
    const radius = 1.5 + Math.sin(game.time * 2 + index) * 0.85;
    glow(center, base, radius * 6, "#ffdf6088");
    circle(center, base, radius * 0.75, "#fff2a4");
  }
}
function rabbit(center, base, span) {
  const happy = game.phase === "bloom" || game.mode === "won";
  glow(center, base, span * 0.98, "#fff2aa55");
  sprite("bunny" + (happy ? 2 : game.time % 4 < 0.24 ? 1 : Math.floor(game.time / 6) % 2 ? 3 : 0), center, base + Math.sin(game.time * 2.5) * 3, span);
  if (game.meta.stars[5]) sprite("flower0", center - span * 0.22, base - span * 0.32, span * 0.19);
}
function drawTile(piece, center, base, cell) {
  const span = cell * (piece.kind === 3 ? 0.83 : 0.86);
  circle(center, base + cell * 0.09, cell * 0.39, "#05142a77");
  if (piece.power) glow(center, base, cell * 0.76, "#fff09bda");
  sprite(piece.power === "moon" ? "moon" : "flower" + piece.kind, center, base, span);
  if (piece.power === "row" || piece.power === "col") {
    ctx.save();
    ctx.translate(center, base);
    if (piece.power === "col") ctx.rotate(Math.PI / 2);
    for (const direction of [-1, 1]) {
      const offset = cell * direction;
      const points = [[offset * 0.24, -cell * 0.16], [offset * 0.45, 0], [offset * 0.24, cell * 0.16]];
      line(points, "#145065", 7);
      line(points, "#caffff", 4);
    }
    sprite("dew", 0, 0, cell * 0.44);
    ctx.restore();
  } else if (piece.power === "bomb") {
    sprite("star", center, base, cell * 0.62);
    for (let corner = 0; corner < 4; corner++) circle(center + (corner % 2 ? 0.34 : -0.34) * cell, base + (corner < 2 ? 0.34 : -0.34) * cell, cell * 0.065, "#fff8a1");
  }
}
let tileLayer, tileMask, maskLayout;
function maskedTiles(left, top, size, cell, column, row) {
  if (!tileLayer) {
    tileLayer = __douyinInteractBridgeWin.document.createElement("canvas");
    tileMask = __douyinInteractBridgeWin.document.createElement("canvas");
  }
  const ratioX = canvas.width / viewWidth, ratioY = canvas.height / viewHeight;
  const startX = Math.floor((originX + left * scale) * ratioX), startY = Math.floor((originY + top * scale) * ratioY);
  const pixelsWide = Math.ceil((originX + (left + size) * scale) * ratioX) - startX;
  const pixelsHigh = Math.ceil((originY + (top + size) * scale) * ratioY) - startY;
  const transform = [scale * ratioX, 0, 0, scale * ratioY, originX * ratioX - startX, originY * ratioY - startY];
  const layout = [pixelsWide, pixelsHigh, left, top, size, ...transform].join(",");
  const screen = ctx;
  try {
    if (maskLayout !== layout) {
      tileMask.width = tileLayer.width = pixelsWide;
      tileMask.height = tileLayer.height = pixelsHigh;
      ctx = tileMask.getContext("2d");
      ctx.setTransform(...transform);
      box(left, top, size, size, 11, "#fff");
      maskLayout = layout;
    }
    ctx = tileLayer.getContext("2d");
    ctx.clearRect(0, 0, pixelsWide, pixelsHigh);
    ctx.setTransform(...transform);
    drawTiles(cell, column, row);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(tileMask, 0, 0);
    ctx.globalCompositeOperation = "source-over";
  } finally {
    ctx = screen;
  }
  screen.save();
  screen.setTransform(1, 0, 0, 1, 0, 0);
  screen.drawImage(tileLayer, startX, startY);
  screen.restore();
}
function board() {
  const { size, center, base, left, top, cell } = boardArea();
  plaque(center, base, size + 24, size + 24, "plum", 23);
  box(left - 6, top - 6, size + 12, size + 12, 15, "#102338", "#cbac77", 2);
  for (const horizontal of [left - 5, left + size + 5]) for (const vertical of [top - 5, top + size + 5]) sprite("star", horizontal, vertical, cell * 0.32);
  const column = (index) => left + (index % 7 + 0.5) * cell, row = (index) => top + (Math.floor(index / 7) + 0.5) * cell;
  for (let index = 0; index < 49; index++) {
    const across = column(index), down2 = row(index), moss = game.moss[index];
    const suggested = game.hint && game.hint.includes(index);
    const selected = game.selected === index || game.keyboard && game.cursor === index;
    const palette = moss ? ["#8db559", "#326d51"] : index % 2 ? ["#315471", "#233950"] : ["#42637e", "#2b485f"];
    box(across - cell * 0.48, down2 - cell * 0.48, cell * 0.96, cell * 0.96, cell * 0.17, gradient(down2 - cell * 0.5, cell, ...palette), selected ? "#fff" : suggested ? "#ffd264" : "#7cbed638", selected || suggested ? 3 : 1);
    if (suggested) glow(across, down2, cell * 0.77, "rgba(255,196,60," + (0.56 + 0.27 * Math.sin(game.time * 5)) + ")");
  }
  maskedTiles(left - 2, top - 2, size + 4, cell, column, row);
  boardEffects(left, top, size, cell, column, row);
}
function drawTiles(cell, column, row) {
  for (let index = 0; index < 49; index++) {
    let across = column(index), down2 = row(index), span = cell;
    if (game.phase === "fall") down2 -= cell * game.falls[index] * (game.busy / 0.26) ** 2;
    if (game.phase === "wind") span *= 0.15 + 0.85 * Math.abs(Math.cos(game.busy / 0.32 * Math.PI));
    if (game.phase === "bloom" && game.hits.has(index)) span *= game.busy / 0.19;
    if (["swap", "bounce"].includes(game.phase) && game.pair.includes(index)) {
      const other = game.pair[0] + game.pair[1] - index;
      const amount = game.phase === "swap" ? 1 - game.busy / 0.15 : 0.43 * Math.sin(game.busy / 0.22 * Math.PI);
      across += (column(other) - across) * amount;
      down2 += (row(other) - down2) * amount;
    }
    drawTile(game.board[index], across, down2, span);
    if (game.moss[index]) {
      sprite("vine", column(index), row(index) + cell * 0.29, cell * 0.81, cell * 0.39);
      if (game.moss[index] === 2) sprite("vine", column(index), row(index) - cell * 0.29, cell * 0.82, cell * 0.4, true);
    }
  }
}
function boardEffects(left, top, size, cell, column, row) {
  for (const effect of game.effects) {
    const across = column(effect.index), down2 = row(effect.index), amount = effect.age / 0.63;
    ctx.save();
    ctx.globalAlpha = 1 - amount;
    glow(across, down2, cell * 0.81, "#fff9a5");
    if (effect.power === "row") line([[left, down2], [left + size, down2]], "#aaffff", 8);
    if (effect.power === "col") line([[across, top], [across, top + size]], "#aaffff", 8);
    for (let petal = 0; petal < 7; petal++) {
      const angle = petal * 6.28 / 7 + effect.index;
      sprite(petal % 2 ? "dew" : "flower" + effect.kind, across + Math.cos(angle) * amount * cell, down2 + Math.sin(angle) * amount * cell, cell * 0.23);
    }
    ctx.restore();
  }
  if (game.hint && !game.busy) {
    const [first, second] = game.hint, amount = 0.23 + 0.48 * (game.time % 1.25) / 1.25;
    ctx.save();
    ctx.translate(column(first) + (column(second) - column(first)) * amount, row(first) + (row(second) - row(first)) * amount);
    ctx.rotate(Math.atan2(row(second) - row(first), column(second) - column(first)));
    for (const [color, stroke] of [["#833f1d", 12], ["#fff7bd", 7]]) {
      line([[-11, 0], [12, 0]], color, stroke);
      line([[2, -10], [12, 0], [2, 10]], color, stroke);
    }
    ctx.restore();
  }
}
function objectives(center, base, span) {
  const area = span / game.goals.length;
  game.goals.forEach(([kind, count], index) => {
    const across = center - span / 2 + area * (index + 0.5), size = Math.min(mobile ? 33 : 41, area * 0.38);
    const done = game.progress[kind] >= count;
    sprite(kind === 5 ? "vine" : kind === 6 ? "star" : "flower" + kind, across - Math.min(53, area * 0.315), base, size);
    text(Math.min(count, game.progress[kind]) + "/" + count, across + Math.min(23, area * 0.163), base, mobile ? 19 : 23, done ? "mint" : "ivory", area * 0.59);
  });
}
function renderGame() {
  gardenScene();
  if (game.panel === "title") return;
  const { center, top, size } = boardArea(), level = levels[game.level];
  const status = game.hammer ? "\u9009\u62E9\u8981\u6572\u788E\u7684\u4E00\u683C" : game.notice ? game.message : game.tutorial ? feed ? "\u8F7B\u70B9\u91D1\u6846\uFF0C\u8BD5\u8BD5\u56DB\u8FDE" : "\u6CBF\u7BAD\u5934\u6ED1\u52A8\uFF0C\u89E6\u53D1\u56DB\u8FDE" : "\u82B3\u534E " + game.progress[6] + "    \u8FDE\u7EFD \xD7" + game.chain;
  if (mobile) {
    const header = Math.max(30, top * 0.2), goal = top - 51;
    sprite("title", 195, header, 189);
    iconButton("book", 39, header, 40);
    iconButton("pause", 351, header, 40);
    const tall = top > 182;
    const middle = header + (goal - header) * 0.48;
    if (tall) rabbit(78, goal - 55, Math.min(88, (goal - header - 44) * 0.78));
    text("\u7B2C " + (game.level + 1) + " \u5173  \xB7  " + level[0], tall ? 221 : 195, middle, 20, "gold");
    plaque(195, goal, 351, 55, "glass");
    text("\u4F59 " + game.moves + " \u6B65", 63, goal, 19, "gold", 84);
    line([[111, goal - 16], [111, goal + 16]], "#ffe5ac66");
    objectives(229, goal, 226);
  } else {
    const column = width * 0.205;
    sprite("title", column, 71, 340);
    iconButton("book", width - 54, 57, 55);
    iconButton("pause", width - 54, 129, 55);
    rabbit(column, 254, 171);
    sprite("butterfly", column + 111 + Math.sin(game.time) * 13, 208 + Math.sin(game.time * 2) * 16, 59);
    plaque(column, 432, 360, 155, "glass", 23);
    plaque(column, 351, 259, 47, "jade");
    text("\u7B2C " + (game.level + 1) + " \u5173  \xB7  " + level[0], column, 350, 23, "gold");
    text("\u5269\u4F59 " + game.moves + " \u6B65", column, 405, 26, "gold");
    objectives(column, 462, 324);
    text("\u82B3\u534E " + game.progress[6] + "    \u8FDE\u7EFD \xD7" + game.chain, column, 548, 21, "mint");
    meter(column, 576, 234, 9, game.window / 5);
    text(game.hammer || game.notice || game.tutorial ? status : "\u4EA4\u6362\u76F8\u90BB\u82B1\u6735\uFF0C\u6536\u96C6\u76EE\u6807", column, 610, 21, "gold");
  }
  board();
  const bottom = top + size;
  const toolsY = mobile ? bottom + Math.min(112, (height - bottom) * 0.51) : 605;
  if (mobile) {
    text(status, 195, bottom + 36, 18, "gold", 352);
    if (game.window > 0) meter(195, bottom + 52, 154, 6, game.window / 5);
  }
  if (!feed) for (let index = 0; index < 3; index++) {
    const across = center + (index - 1) * (mobile ? 119 : 180);
    button("tool" + index, across, toolsY, mobile ? 108 : 161, mobile ? 47 : 57, ["\u63D0\u793A", "\u6D17\u724C", "\u82B1\u9524"][index] + " " + game.tools[index], index === 2 && game.hammer, ["dew", "butterfly", "bud"][index]);
  }
  if (mobile && !feed && height - toolsY > 78) {
    text("\u82B3\u534E " + game.progress[6] + "    \u6700\u9AD8\u8FDE\u6D88 " + game.peak + " \u6B21", 195, toolsY + 54, 16, "ivory");
    sprite("star", 86, toolsY + 54, 19);
  }
}
function renderPanel() {
  if (game.panel === "title") {
    controls.length = 0;
    const center2 = width / 2;
    sprite("title", center2, height * 0.21, mobile ? 327 : 570);
    rabbit(center2, height * 0.52, mobile ? 157 : 189);
    button("close", center2, height * 0.79, 247, 60, "\u56DE\u5230\u82B1\u5EAD", true);
    return;
  }
  const { center, top, span } = modal("\u82B1\u5EAD\u624B\u672D", 552);
  for (let index = 0; index < 6; index++) {
    const across = center + (index % 2 ? 1 : -1) * span * 0.23, base = top + 78 + Math.floor(index / 2) * 57;
    const unlocked = !index || game.meta.stars[index - 1];
    const label = unlocked ? index + 1 + " " + levels[index][0] + "  " + "\u2605".repeat(game.meta.stars[index]) : "\u5C1A\u672A\u5F00\u653E";
    button("level" + index, across, base, span * 0.42, 43, label, false);
  }
  text("\u82B1\u79CD\u56FE\u9274  \xB7  \u6700\u9AD8\u8FDE\u6D88 " + game.meta.cascade + " \u6B21", center, top + 249, 19, "gold");
  game.meta.counts.forEach((count, index) => {
    const across = center + (index - 2) * span * 0.17;
    sprite("flower" + index, across, top + 292, 34);
    text(count, across, top + 327, 17);
  });
  text("\u82B1\u5EAD\u88C5\u626E  \xB7  \u5DF2\u70B9\u4EAE " + game.meta.gifts + "/6", center, top + 370, 19, "gold");
  gardenGifts.forEach((name, index) => text(name + " " + giftCost[index] + "\u2605", center + (index % 3 - 1) * span * 0.29, top + 407 + Math.floor(index / 3) * 34, 16, index < game.meta.gifts ? "mint" : "ivory", span * 0.27));
  button("close", center, top + 500, 191, 45, "\u8FD4\u56DE", true);
}
function renderResult() {
  const won = game.mode === "won", last2 = game.level === 5;
  const { center, top, span } = modal(won ? last2 ? "\u82B1\u5EAD\u82CF\u9192" : "\u7E41\u82B1\u76DB\u653E" : "\u82B1\u671F\u6682\u6B47", 432);
  if (won) for (let index = 0; index < 3; index++) sprite("star", center + (index - 1) * 70, top + 94, 56, void 0, false, index < game.stars ? 1 : 0.25);
  else text("\u8FD8\u5DEE " + game.goals.filter(([kind, count]) => game.progress[kind] < count).map(([kind, count]) => flowers[kind] + "\xD7" + (count - game.progress[kind])).join("  "), center, top + 95, 20, "gold", span - 36);
  text("\u82B3\u534E " + game.progress[6] + "  \xB7  \u6700\u9AD8\u8FDE\u6D88 " + game.peak + " \u6B21", center, top + 157, 20, "ivory");
  text("\u82B1\u5EAD\u661F\u661F " + game.meta.stars.reduce((sum, num) => sum + num, 0) + "    \u88C5\u626E " + game.meta.gifts + "/6", center, top + 206, 19, "mint");
  if (won) button(last2 ? "book" : "next", center, top + 274, 229, 53, last2 ? "\u9009\u5173\u6458\u661F" : "\u4E0B\u4E00\u5173", true);
  else if (game.rescue) button("rescue", center, top + 274, 229, 53, "\u514D\u8D39\u7EED\u73A9 +5 \u6B65", true);
  button("retry", center, top + 357, 219, 49, "\u91CD\u65B0\u6311\u6218", !won && !game.rescue);
}
function handleAction(id) {
  if (id === "retry") sim.start();
  if (id === "rescue") sim.rescue();
  if (id === "next") sim.start(game.level + 1);
  if (id.startsWith("tool")) sim.use(+id.slice(4));
  if (id.startsWith("level")) {
    const level = +id.slice(5);
    if (!level || game.meta.stars[level - 1]) sim.start(level);
  }
}
function atCell(point2) {
  const { cell, left, top } = boardArea();
  const column = Math.floor((point2.horizontal - left) / cell), row = Math.floor((point2.vertical - top) / cell);
  return column >= 0 && column < 7 && row >= 0 && row < 7 ? row * 7 + column : -1;
}
function beginInput(point2) {
  point2.index = atCell(point2);
  game.keyboard = false;
}
function dragInput(origin, current) {
  if (origin.done || origin.index < 0 || game.hammer) return;
  const across = current.horizontal - origin.horizontal, down2 = current.vertical - origin.vertical;
  if (Math.max(Math.abs(across), Math.abs(down2)) < boardArea().cell * 0.28) return;
  origin.done = true;
  sim.swap(origin.index, origin.index + (Math.abs(across) > Math.abs(down2) ? Math.sign(across) : Math.sign(down2) * 7));
}
function endInput(origin, current) {
  if (!origin || !current) return;
  dragInput(origin, current);
  if (!origin.done) sim.pick(origin.index);
}
function keyInput(key, down2) {
  if (!down2) return;
  const step = { a: -1, d: 1, w: -7, s: 7, arrowleft: -1, arrowright: 1, arrowup: -7, arrowdown: 7 }[key];
  game.keyboard = true;
  if (step && neighbors(game.cursor).includes(game.cursor + step)) game.cursor += step;
  if (key === " " || key === "enter") sim.pick(game.cursor);
  if (key === "h") sim.use(0);
}
function feedTutorial(point2) {
  if (!point2.id && game.tutorial && game.hint.includes(atCell(point2))) return sim.swap(...game.hint);
  return false;
}
const mobile = false, project = "moon-garden";
const host = typeof __douyinInteractBridgeWin.dy === "undefined" ? null : __douyinInteractBridgeWin.dy;
const canvas = __douyinInteractBridgeWin.document.getElementById("screen");
let ctx = canvas.getContext("2d", { alpha: false });
const images = {}, files = { "book": "assets/book.png", "bud": "assets/bud.png", "bugs": "assets/bugs.png", "bunny0": "assets/bunny0.png", "bunny1": "assets/bunny1.png", "bunny2": "assets/bunny2.png", "bunny3": "assets/bunny3.png", "bush": "assets/bush.png", "butterfly": "assets/butterfly.png", "carp": "assets/carp.png", "crescent": "assets/crescent.png", "dew": "assets/dew.png", "flower0": "assets/flower0.png", "flower1": "assets/flower1.png", "flower2": "assets/flower2.png", "flower3": "assets/flower3.png", "flower4": "assets/flower4.png", "gate": "assets/gate.jpg", "gold": "assets/gold.png", "ivory": "assets/ivory.png", "lamp": "assets/lamp.png", "lantern": "assets/lantern.png", "mint": "assets/mint.png", "moon": "assets/moon.png", "mushrooms": "assets/mushrooms.png", "pause": "assets/pause.png", "star": "assets/star.png", "title": "assets/title.png", "vine": "assets/vine.png", "wide": "assets/wide.jpg" }, glyphs = { "chars": " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\xB7\xD7\u2014\u2026\u2190\u2191\u2192\u2193\u25B2\u25BC\u25C6\u25C7\u25CB\u25CF\u2605\u2606\u266A\u3001\u3002\u300A\u300B\u300C\u300D\u3010\u3011\u4E00\u4E09\u4E0A\u4E0B\u4E34\u4E5D\u4E86\u4E92\u4E94\u4EA4\u4EAE\u4F11\u4F59\u4F5C\u4F9D\u4FDD\u500D\u514D\u5165\u5170\u5173\u5185\u518D\u5217\u521D\u5230\u5265\u5269\u52A0\u52A8\u534E\u53BB\u53CC\u53D1\u53E0\u53EF\u540C\u5411\u542F\u5468\u56DB\u56DE\u56F4\u56FE\u5728\u5899\u58F0\u5931\u5934\u5B58\u5B8C\u5C1A\u5C42\u5DEE\u5DF2\u5EAD\u5F00\u5F39\u5F84\u5F97\u606F\u60C5\u620F\u6210\u6216\u6218\u624B\u624D\u626E\u62E9\u6311\u6362\u6392\u63D0\u6458\u6536\u653E\u6572\u6574\u65B0\u65B9\u660E\u661F\u6682\u6700\u6708\u671F\u672A\u672C\u672D\u6735\u6807\u683C\u6842\u6846\u6863\u6A31\u6B21\u6B47\u6B65\u6B8A\u6BCF\u6CBF\u6CD5\u6D17\u6D41\u6D88\u6E05\u6E38\u6ED1\u6EE1\u706B\u706F\u70B8\u70B9\u724C\u7279\u73A9\u73E0\u7403\u751F\u7528\u7545\u75D5\u7684\u76DB\u76EE\u76F8\u77E5\u788E\u793A\u79CD\u79D2\u7A0D\u7B2C\u7BAD\u7BF1\u7D2B\u7E41\u7EE3\u7EE7\u7EED\u7EFD\u80FD\u821E\u8272\u82B1\u82B3\u82CF\u82D4\u83C7\u8424\u8513\u85E4\u8776\u884C\u88C5\u8981\u89D2\u89E6\u8BD5\u8BE6\u8BF4\u8BFB\u8D25\u8D39\u8F6C\u8F7B\u8FD4\u8FD8\u8FDB\u8FDE\u9009\u9053\u90BB\u9192\u91CD\u91D1\u9274\u94C3\u9524\u95ED\u964D\u9664\u96C6\u9732\u9752\u97F3\u9898\u98CE\u9AD8\uFF01\uFF05\uFF08\uFF09\uFF0C\uFF0F\uFF1A\uFF1B\uFF1F", "widths": { " ": 0.227, "!": 0.37, '"': 0.574, "#": 0.59, "$": 0.59, "%": 0.963, "&": 0.74, "'": 0.325, "(": 0.378, ")": 0.378, "*": 0.507, "+": 0.59, ",": 0.325, "-": 0.37, ".": 0.325, "/": 0.387, "0": 0.59, "1": 0.59, "2": 0.59, "3": 0.59, "4": 0.59, "5": 0.59, "6": 0.59, "7": 0.59, "8": 0.59, "9": 0.59, ":": 0.325, ";": 0.325, "<": 0.59, "=": 0.59, ">": 0.59, "?": 0.514, "@": 1.007, "A": 0.641, "B": 0.681, "C": 0.656, "D": 0.714, "E": 0.615, "F": 0.585, "G": 0.717, "H": 0.757, "I": 0.33, "J": 0.568, "K": 0.686, "L": 0.578, "M": 0.853, "N": 0.749, "O": 0.77, "P": 0.667, "Q": 0.77, "R": 0.682, "S": 0.624, "T": 0.625, "U": 0.748, "V": 0.619, "W": 0.915, "X": 0.627, "Y": 0.58, "Z": 0.613, "[": 0.378, "\\": 0.387, "]": 0.378, "^": 0.59, "_": 0.567, "`": 0.626, "a": 0.591, "b": 0.644, "c": 0.527, "d": 0.644, "e": 0.581, "f": 0.372, "g": 0.597, "h": 0.64, "i": 0.304, "j": 0.306, "k": 0.604, "l": 0.315, "m": 0.964, "n": 0.641, "o": 0.626, "p": 0.644, "q": 0.644, "r": 0.436, "s": 0.495, "t": 0.421, "u": 0.637, "v": 0.576, "w": 0.863, "x": 0.562, "y": 0.574, "z": 0.511, "{": 0.378, "|": 0.296, "}": 0.378, "~": 0.59, "\xB7": 1, "\xD7": 1, "\u2014": 0.908, "\u2026": 1, "\u2190": 1, "\u2191": 1, "\u2192": 1, "\u2193": 1, "\u25B2": 1, "\u25BC": 1, "\u25C6": 1, "\u25C7": 1, "\u25CB": 1, "\u25CF": 1, "\u2605": 1, "\u2606": 1, "\u266A": 1, "\u3001": 1, "\u3002": 1, "\u300A": 1, "\u300B": 1, "\u300C": 1, "\u300D": 1, "\u3010": 1, "\u3011": 1, "\u4E00": 1, "\u4E09": 1, "\u4E0A": 1, "\u4E0B": 1, "\u4E34": 1, "\u4E5D": 1, "\u4E86": 1, "\u4E92": 1, "\u4E94": 1, "\u4EA4": 1, "\u4EAE": 1, "\u4F11": 1, "\u4F59": 1, "\u4F5C": 1, "\u4F9D": 1, "\u4FDD": 1, "\u500D": 1, "\u514D": 1, "\u5165": 1, "\u5170": 1, "\u5173": 1, "\u5185": 1, "\u518D": 1, "\u5217": 1, "\u521D": 1, "\u5230": 1, "\u5265": 1, "\u5269": 1, "\u52A0": 1, "\u52A8": 1, "\u534E": 1, "\u53BB": 1, "\u53CC": 1, "\u53D1": 1, "\u53E0": 1, "\u53EF": 1, "\u540C": 1, "\u5411": 1, "\u542F": 1, "\u5468": 1, "\u56DB": 1, "\u56DE": 1, "\u56F4": 1, "\u56FE": 1, "\u5728": 1, "\u5899": 1, "\u58F0": 1, "\u5931": 1, "\u5934": 1, "\u5B58": 1, "\u5B8C": 1, "\u5C1A": 1, "\u5C42": 1, "\u5DEE": 1, "\u5DF2": 1, "\u5EAD": 1, "\u5F00": 1, "\u5F39": 1, "\u5F84": 1, "\u5F97": 1, "\u606F": 1, "\u60C5": 1, "\u620F": 1, "\u6210": 1, "\u6216": 1, "\u6218": 1, "\u624B": 1, "\u624D": 1, "\u626E": 1, "\u62E9": 1, "\u6311": 1, "\u6362": 1, "\u6392": 1, "\u63D0": 1, "\u6458": 1, "\u6536": 1, "\u653E": 1, "\u6572": 1, "\u6574": 1, "\u65B0": 1, "\u65B9": 1, "\u660E": 1, "\u661F": 1, "\u6682": 1, "\u6700": 1, "\u6708": 1, "\u671F": 1, "\u672A": 1, "\u672C": 1, "\u672D": 1, "\u6735": 1, "\u6807": 1, "\u683C": 1, "\u6842": 1, "\u6846": 1, "\u6863": 1, "\u6A31": 1, "\u6B21": 1, "\u6B47": 1, "\u6B65": 1, "\u6B8A": 1, "\u6BCF": 1, "\u6CBF": 1, "\u6CD5": 1, "\u6D17": 1, "\u6D41": 1, "\u6D88": 1, "\u6E05": 1, "\u6E38": 1, "\u6ED1": 1, "\u6EE1": 1, "\u706B": 1, "\u706F": 1, "\u70B8": 1, "\u70B9": 1, "\u724C": 1, "\u7279": 1, "\u73A9": 1, "\u73E0": 1, "\u7403": 1, "\u751F": 1, "\u7528": 1, "\u7545": 1, "\u75D5": 1, "\u7684": 1, "\u76DB": 1, "\u76EE": 1, "\u76F8": 1, "\u77E5": 1, "\u788E": 1, "\u793A": 1, "\u79CD": 1, "\u79D2": 1, "\u7A0D": 1, "\u7B2C": 1, "\u7BAD": 1, "\u7BF1": 1, "\u7D2B": 1, "\u7E41": 1, "\u7EE3": 1, "\u7EE7": 1, "\u7EED": 1, "\u7EFD": 1, "\u80FD": 1, "\u821E": 1, "\u8272": 1, "\u82B1": 1, "\u82B3": 1, "\u82CF": 1, "\u82D4": 1, "\u83C7": 1, "\u8424": 1, "\u8513": 1, "\u85E4": 1, "\u8776": 1, "\u884C": 1, "\u88C5": 1, "\u8981": 1, "\u89D2": 1, "\u89E6": 1, "\u8BD5": 1, "\u8BE6": 1, "\u8BF4": 1, "\u8BFB": 1, "\u8D25": 1, "\u8D39": 1, "\u8F6C": 1, "\u8F7B": 1, "\u8FD4": 1, "\u8FD8": 1, "\u8FDB": 1, "\u8FDE": 1, "\u9009": 1, "\u9053": 1, "\u90BB": 1, "\u9192": 1, "\u91CD": 1, "\u91D1": 1, "\u9274": 1, "\u94C3": 1, "\u9524": 1, "\u95ED": 1, "\u964D": 1, "\u9664": 1, "\u96C6": 1, "\u9732": 1, "\u9752": 1, "\u97F3": 1, "\u9898": 1, "\u98CE": 1, "\u9AD8": 1, "\uFF01": 1, "\uFF05": 1, "\uFF08": 1, "\uFF09": 1, "\uFF0C": 1, "\uFF0F": 1, "\uFF1A": 1, "\uFF1B": 1, "\uFF1F": 1 } };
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
const sounds = createSounds(host, { "start": "garden_start", "select": "petal_select", "swap": "petal_swap", "invalid": "petal_invalid", "match": "bloom_match", "special": "bloom_special", "orchid": "garden_orchid", "victory": "garden_win", "over": "garden_end" }, "garden_bgm");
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
function text(value, center, base, size = 18, color = "ivory", maxWidth = width) {
  const string = String(value);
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
