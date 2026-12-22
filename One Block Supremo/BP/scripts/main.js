// One Block Supremo — script principal.
import { world, system, ItemStack, BlockTypes, EntityTypes, ItemTypes, EquipmentSlot, BlockPermutation } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { PHASES, ULTIMATE_MOBS, ARMORED_MOBS } from "./phases.js";
import { TIERS, TIER_ORDER, rollTierChest, rollPhaseChest, rollSurvivalChest, allItemIds, fillContainer, pickWeighted } from "./loot.js";
import { initVoidNether } from "./voidnether.js";
import { initAiot } from "./aiot.js";
import { initQuests, openQuestBook, giveBookOnce, checkQuestItems } from "./quests.js";

const MENU_NAME = "§b§lMenu OneBlock";
const STATE_KEY = "obs:state";
const Y = 64;
const SIZE_MULT = { rapido: 0.5, normal: 1, longo: 1.6 };
const SIZE_LABEL = { rapido: "Rápido", normal: "Normal", longo: "Longo" };
const MODE_LABEL = { coop1: "Cooperativo (1 bloco)", coop4: "Cooperativo (4 blocos)", ilhas: "Ilhas separadas" };
const ISLAND_ORIGINS = [{ x: 300, z: 0 }, { x: -300, z: 0 }, { x: 0, z: 300 }, { x: 0, z: -300 }];
const COOP4_OFFSETS = [{ x: 0, z: 0 }, { x: 4, z: 0 }, { x: 0, z: 4 }, { x: 4, z: 4 }]; // 3 blocos de espaço entre eles

const EVENTS = {
  armadura:  { label: "Mobs com armadura",          kind: "spawn",    def: true },
  miniboss:  { label: "Miniboss a cada 100 blocos", kind: "count",    def: false },
  flechas:   { label: "Chuva de flechas",           kind: "interval", def: false },
  creeper:   { label: "Creeper carregado",          kind: "interval", def: false },
  phantoms:  { label: "Ataque de Phantoms",         kind: "interval", def: false },
  patrulha:  { label: "Raid de saqueadores",        kind: "interval", def: false },
  warden:    { label: "Visita do Warden",           kind: "interval", def: false },
  noite:     { label: "Noite eterna",               kind: "state",    def: false },
};

// ---------------------------------------------------------------- estado salvo no mundo
let S;
let dirty = false;
function st() {
  if (!S) {
    const raw = world.getDynamicProperty(STATE_KEY);
    S = typeof raw === "string" ? JSON.parse(raw) : { configured: false, islands: [], seen: {} };
    S.seen ??= {};
  }
  return S;
}
function save() { dirty = true; }
system.runInterval(() => {
  if (dirty && S) {
    world.setDynamicProperty(STATE_KEY, JSON.stringify(S));
    dirty = false;
  }
}, 40);

const ow = () => world.getDimension("overworld");
const now = () => system.currentTick;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const full = (id) => (id.includes(":") ? id : "minecraft:" + id);

// Remove blocos/mobs que não existem nesta versão do jogo (evita erro).
let validated = false;
function validateData() {
  if (validated) return;
  validated = true;
  for (const p of PHASES) {
    p.blocks = p.blocks.filter(([id]) => BlockTypes.get(full(id)));
    p.mobs = p.mobs.filter(([id]) => EntityTypes.get(full(id)));
  }
  const badItems = allItemIds(PHASES).filter((id) => { try { return !ItemTypes.get(id); } catch { return true; } });
  if (badItems.length) console.warn("[OneBlock] itens que não existem nesta versão: " + badItems.join(", "));
  checkQuestItems();
  for (const list of [ULTIMATE_MOBS, ARMORED_MOBS]) {
    for (let i = list.length - 1; i >= 0; i--) if (!EntityTypes.get(full(list[i][0]))) list.splice(i, 1);
  }
}

// ---------------------------------------------------------------- utilidades
function getBlockSafe(dim, loc) {
  try { return dim.getBlock(loc); } catch { return undefined; }
}
function setBlock(loc, id) {
  const b = getBlockSafe(ow(), loc);
  if (!b) return false;
  // folhas não podem sumir sozinhas (decay) antes de serem quebradas
  if (id.endsWith("_leaves")) {
    try { b.setPermutation(BlockPermutation.resolve(full(id), { persistent_bit: true })); return true; } catch { /* segue */ }
  }
  try { b.setType(full(id)); } catch { try { b.setType("minecraft:stone"); } catch { return false; } }
  return true;
}
function cmd(dimOrEntity, c) {
  try { return dimOrEntity.runCommand(c); } catch { return undefined; }
}
// Espera o chunk carregar e então executa fn (tenta por até ~15s).
function whenLoaded(loc, fn, tries = 75, onWait) {
  const b = getBlockSafe(ow(), loc);
  if (b) { fn(b); return; }
  if (onWait) onWait();
  if (tries > 0) system.runTimeout(() => whenLoaded(loc, fn, tries - 1, onWait), 4);
}
function titleTo(players, title, sub, sound) {
  for (const p of players) {
    try {
      p.onScreenDisplay.setTitle(title, { subtitle: sub ?? "", fadeInDuration: 5, stayDuration: 50, fadeOutDuration: 10 });
      if (sound) p.playSound(sound);
    } catch { /* jogador saiu */ }
  }
}
function islandPlayers(island) {
  const all = world.getAllPlayers();
  if (st().mode !== "ilhas") return all;
  return all.filter((p) => p.name === island.owner);
}
// Cada fase tem seu tamanho (igual ao mapa original no Normal).
function sizeTotal(m) { return PHASES.reduce((a, p) => a + Math.max(20, Math.round(p.len * m)), 0); }
function phaseLen(i) { return Math.max(20, Math.round(PHASES[i].len * (SIZE_MULT[st().sizeKey] ?? 1))); }
function phaseEnds() {
  const ends = [];
  let acc = 0;
  for (let i = 0; i < PHASES.length; i++) { acc += phaseLen(i); ends.push(acc); }
  return ends; // ends[i] = último bloco da fase i
}
function totalBlocks() { return phaseEnds()[PHASES.length - 1]; }
function phaseIndex(island) {
  const ends = phaseEnds();
  const c = Math.max(island.count, 1);
  for (let i = 0; i < ends.length; i++) if (c <= ends[i]) return i;
  return PHASES.length - 1;
}
// Bioma usado pra blocos e baús agora.
function currentPhase(island) {
  if (island.play === "progress") return PHASES[phaseIndex(island)];
  if (island.play === "biome") return PHASES[island.biome] ?? PHASES[0];
  return PHASES[rnd(0, PHASES.length - 1)];
}

// ---------------------------------------------------------------- ilhas
function newIsland(id, blocks, owner) {
  const events = {};
  for (const k in EVENTS) events[k] = EVENTS[k].def;
  return { id, owner: owner ?? null, blocks, count: 0, created: false, play: "progress", biome: 0, events, nextEvent: 0, stats: {} };
}
function topOf(pos) { return { x: pos.x + 0.5, y: pos.y + 1, z: pos.z + 0.5 }; }

function placeChest(pos, items, island, tier, player) {
  const b = getBlockSafe(ow(), pos);
  if (!b) return;
  b.setType("minecraft:chest");
  const inv = b.getComponent("minecraft:inventory");
  if (inv?.container) fillContainer(inv.container, items);
  if (tier) {
    const t = TIERS[tier];
    const who = player?.name;
    if (who) {
      island.stats[who] ??= {};
      island.stats[who][tier] = (island.stats[who][tier] ?? 0) + 1;
    }
    if (tier === "lendario" || tier === "mitico") {
      world.sendMessage(`${t.color}§l✦ ${who ?? "Alguém"} achou um ${t.label.toUpperCase()}! ✦`);
      titleTo(world.getAllPlayers(), `${t.color}§l${t.label}!`, who ?? "", t.sound);
    } else {
      titleTo(islandPlayers(island), " ", `${t.color}${t.label}!`, t.sound);
    }
  }
}

function createIsland(island) {
  island.blocks.forEach((pos) => {
    whenLoaded(pos, () => setBlock(pos, "grass_block"));
  });
  // Em algum momento da fase 1 vem um baú com balde de lava + gelo (um por bloco da ilha).
  island.survivalAt = island.blocks.map(() => rnd(10, Math.floor(phaseLen(0) * 0.6)));
  island.created = true;
  save();
}

// Versões antigas punham uma barreira embaixo do bloco: remove se existir.
function clearOldBarrier(pos) {
  const below = getBlockSafe(ow(), { x: pos.x, y: pos.y - 1, z: pos.z });
  if (below?.typeId === "minecraft:barrier") below.setType("minecraft:air");
}

function findIslandBlock(loc) {
  for (const island of st().islands) {
    if (!island.created) continue;
    for (let i = 0; i < island.blocks.length; i++) {
      const p = island.blocks[i];
      if (p.x === loc.x && p.y === loc.y && p.z === loc.z) return { island, idx: i };
    }
  }
  return undefined;
}

function spawnMob(id, pos) {
  try { return ow().spawnEntity(full(id), topOf(pos)); } catch { return undefined; }
}

function equipArmored(entity, boss) {
  const mat = boss ? "netherite" : pickWeighted([["iron", 50], ["diamond", 35], ["netherite", 15]])[0];
  for (const [slot, piece] of [["slot.armor.head", "helmet"], ["slot.armor.chest", "chestplate"], ["slot.armor.legs", "leggings"], ["slot.armor.feet", "boots"]]) {
    cmd(entity, `replaceitem entity @s ${slot} 0 ${mat}_${piece}`);
  }
  const ranged = ["minecraft:skeleton", "minecraft:stray", "minecraft:bogged"].includes(entity.typeId);
  cmd(entity, `replaceitem entity @s slot.weapon.mainhand 0 ${ranged ? "bow" : `${mat}_sword`}`);
  try { entity.addTag(boss ? "obs_boss" : "obs_armored"); } catch { /* */ }
  if (boss) {
    entity.nameTag = "§c§lMiniboss";
    cmd(entity, "effect @s health_boost 99999 4 true");
    cmd(entity, "effect @s strength 99999 1 true");
    cmd(entity, "effect @s resistance 99999 0 true");
    cmd(entity, "effect @s instant_health 1 10 true");
  }
}
function spawnArmored(pos, boss) {
  const e = spawnMob(pickWeighted(ARMORED_MOBS)[0], pos);
  if (e) equipArmored(e, boss);
  return e;
}

// Bloco quebrado (por jogador ou por outra coisa).
function onMined(island, idx, player) {
  const s = st();
  const pos = island.blocks[idx];
  island.count++;
  const n = island.count;
  save();

  clearOldBarrier(pos);

  if (island.play === "progress") {
    if (n === 1) announcePhase(island, 0);
    const ends = phaseEnds();
    const done = ends.indexOf(n - 1) + 1; // fases completadas (0 = não terminou fase agora)
    if (done > 0) {
      placeChest(pos, rollPhaseChest(PHASES[done - 1]), island);
      titleTo(islandPlayers(island), "§6Baú de fase!", "§eTem uma peça do portal do End dentro", "random.levelup");
      if (done >= PHASES.length) {
        island.play = "ultimate";
        island.done = true;
        const who = s.mode === "ilhas" ? `${island.owner} zerou` : "Vocês zeraram";
        world.sendMessage(`§6§l★ ${who} o One Block! ★ §r§cA fase Ultimate começou.`);
        system.runTimeout(() => titleTo(islandPlayers(island), "§c§lULTIMATE", "§7Abra o Menu OneBlock pra escolher os eventos", "mob.enderdragon.growl"), 60);
      } else {
        system.runTimeout(() => announcePhase(island, done), 50);
      }
      return;
    }
  }

  // baú de sobrevivência garantido (fase 1)
  if (island.play === "progress" && island.survivalAt?.includes(n)) {
    island.survivalAt.splice(island.survivalAt.indexOf(n), 1);
    placeChest(pos, rollSurvivalChest(), island);
    titleTo(islandPlayers(island), "§b§lBaú de Sobrevivência!", "§7Balde de lava, gelo e pão", "random.levelup");
    return;
  }

  // baús por raridade (com itens do bioma atual)
  const phase = currentPhase(island);
  const boost = island.play === "ultimate";
  for (const tier of TIER_ORDER) {
    let c = TIERS[tier].chance;
    if (boost && (tier === "epico" || tier === "mitico" || tier === "lendario")) c *= 2;
    if (Math.random() < c) { placeChest(pos, rollTierChest(tier, phase), island, tier, player); return; }
  }

  // bloco + mob
  setBlock(pos, pickWeighted(phase.blocks)[0]);

  if (island.play === "progress") {
    if (phase.mobs.length && Math.random() < phase.mobChance) spawnMob(pickWeighted(phase.mobs)[0], pos);
  } else if (island.play === "ultimate") {
    if (island.events.miniboss && n % 100 === 0) {
      spawnArmored(pos, true);
      titleTo(islandPlayers(island), "§c§lMINIBOSS!", "", "mob.wither.spawn");
    } else if (Math.random() < 0.05) {
      if (island.events.armadura && Math.random() < 0.6) spawnArmored(pos, false);
      else spawnMob(pickWeighted(ULTIMATE_MOBS)[0], pos);
    }
  }
}

function announcePhase(island, i) {
  const p = PHASES[i];
  const s = st();
  titleTo(islandPlayers(island), `${p.color}§l${p.name}`, `§7Fase ${i + 1}/${PHASES.length}`, "random.levelup");
  if (s.mode === "ilhas" && island.owner) world.sendMessage(`§e${island.owner} §fchegou em ${p.color}${p.name}§f! §7(Fase ${i + 1}/${PHASES.length})`);
}

// ---------------------------------------------------------------- jogadores
// A bússola do menu é entregue uma única vez. Pode ser guardada em baú (e não some ao morrer).
function giveMenuOnce(player) {
  const s = st();
  s.menuGiven ??= {};
  if (s.menuGiven[player.name]) return;
  const inv = player.getComponent("minecraft:inventory")?.container;
  if (!inv) return;
  s.menuGiven[player.name] = true;
  save();
  const item = new ItemStack("minecraft:compass", 1);
  item.nameTag = MENU_NAME;
  item.keepOnDeath = true;
  item.setLore(["§7Use pra abrir o menu"]);
  inv.addItem(item);
}

function ownIsland(player) {
  const s = st();
  if (!s.configured) return undefined;
  if (s.mode !== "ilhas") return s.islands[0];
  return s.islands.find((i) => i.owner === player.name);
}

function sendToIsland(player, island) {
  const pos = island.blocks[0];
  const keep = () => { try { player.teleport({ x: pos.x + 0.5, y: pos.y + 1.2, z: pos.z + 0.5 }); } catch { /* */ } };
  keep();
  whenLoaded(pos, () => {
    if (!island.created) createIsland(island);
    system.runTimeout(keep, 2);
    try { player.setSpawnPoint({ dimension: ow(), x: pos.x, y: pos.y + 1, z: pos.z }); } catch { /* */ }
  }, 75, keep);
}

// Teleporte com espera de 15s. Se o jogador se mexer, cancela.
const TP_SECONDS = 15;
const pendingTp = new Map();
function delayedTeleport(player, label, go) {
  if (pendingTp.has(player.id)) { player.sendMessage("§cVocê já tem um teleporte em andamento."); return; }
  const start = { ...player.location };
  let left = TP_SECONDS;
  player.sendMessage(`§eTeleportando pra §f${label}§e em ${TP_SECONDS}s. Não se mexa!`);
  const tick = () => {
    try {
      const l = player.location;
      if (Math.abs(l.x - start.x) > 0.7 || Math.abs(l.z - start.z) > 0.7 || Math.abs(l.y - start.y) > 1.5) {
        pendingTp.delete(player.id);
        titleTo([player], " ", "§cTeleporte cancelado: você se mexeu", "note.bass");
        return;
      }
      if (left <= 0) {
        pendingTp.delete(player.id);
        go();
        player.playSound("mob.endermen.portal");
        return;
      }
      player.onScreenDisplay.setTitle(" ", { subtitle: `§eTeleportando em §f${left}s§e... §7(não se mexa)`, fadeInDuration: 0, stayDuration: 25, fadeOutDuration: 0 });
      left--;
      system.runTimeout(tick, 20);
    } catch {
      pendingTp.delete(player.id); // jogador saiu
    }
  };
  pendingTp.set(player.id, true);
  tick();
}

function buildMeetingPoint() {
  const c = { x: 0, y: Y - 1, z: 0 };
  whenLoaded(c, () => cmd(ow(), `fill -2 ${Y - 1} -2 2 ${Y - 1} 2 bedrock`));
}

function onPlayerReady(player) {
  validateData();
  const s = st();
  giveMenuOnce(player);
  if (!s.configured) {
    // Plataforma temporária enquanto alguém escolhe o modo.
    whenLoaded({ x: 0, y: Y - 1, z: 0 }, () => {
      cmd(ow(), `fill -1 ${Y - 1} -1 1 ${Y - 1} 1 barrier`);
      player.teleport({ x: 0.5, y: Y, z: 0.5 });
    }, 75, () => { try { player.teleport({ x: 0.5, y: Y, z: 0.5 }); } catch { /* */ } });
    const chooserOnline = s.setupBy && world.getAllPlayers().some((p) => p.name === s.setupBy && p.id !== player.id);
    if (!chooserOnline) {
      s.setupBy = player.name;
      system.runTimeout(() => showSetup(player), 40);
    }
    return;
  }
  if (s.mode === "ilhas") {
    let island = s.islands.find((i) => i.owner === player.name);
    if (!island) {
      island = s.islands.find((i) => !i.owner);
      if (island) {
        island.owner = player.name;
        world.sendMessage(`§e${player.name} §fganhou a §bIlha ${island.id + 1}§f!`);
        save();
      }
    }
    if (!island) {
      player.sendMessage("§cAs 4 ilhas já têm dono. Você pode visitar pelo menu.");
      player.teleport({ x: 0.5, y: Y, z: 0.5 });
      return;
    }
    if (!s.seen[player.name] || !island.created) sendToIsland(player, island);
  } else if (!s.seen[player.name]) {
    sendToIsland(player, s.islands[0]);
  }
  if (!s.seen[player.name]) { s.seen[player.name] = true; save(); }
  giveBookOnce(player);
}

world.afterEvents.playerSpawn.subscribe((ev) => {
  if (!ev.initialSpawn) return;
  system.runTimeout(() => { try { onPlayerReady(ev.player); } catch (e) { console.warn("[OneBlock] " + e); } }, 20);
});

// ---------------------------------------------------------------- formulários
async function showForm(player, form) {
  for (let i = 0; i < 60; i++) {
    const r = await form.show(player);
    if (r.canceled && r.cancelationReason === "UserBusy") {
      await new Promise((res) => system.runTimeout(res, 10));
      continue;
    }
    return r;
  }
  return { canceled: true };
}

async function showSetup(player) {
  const s = st();
  let mode;
  while (!mode) {
    const r = await showForm(player, new ActionFormData()
      .title("§lOne Block Supremo")
      .body("Escolha o modo de jogo.\n\n§7Cooperativo: todos dividem o mesmo contador.\nIlhas: cada jogador (até 4) tem sua ilha.")
      .button("Cooperativo\n§81 bloco pra todos")
      .button("Cooperativo 4 blocos\n§84 blocos, mesmo contador")
      .button("Ilhas separadas\n§8até 4 jogadores"));
    if (!r.canceled) mode = ["coop1", "coop4", "ilhas"][r.selection];
    else await new Promise((res) => system.runTimeout(res, 20));
  }
  let size;
  while (!size) {
    const r = await showForm(player, new ActionFormData()
      .title("§lTamanho do jogo")
      .body(`São ${PHASES.length} fases (as 10 do mapa original + 8 novas). Qual o tamanho do jogo?`)
      .button(`Rápido
§8metade dos blocos (~${sizeTotal(0.5)} no total)`)
      .button(`Normal
§8igual ao mapa original (~${sizeTotal(1)} no total)`)
      .button(`Longo
§81,6x mais blocos (~${sizeTotal(1.6)} no total)`));
    if (!r.canceled) size = ["rapido", "normal", "longo"][r.selection];
    else await new Promise((res) => system.runTimeout(res, 20));
  }

  s.mode = mode;
  s.sizeKey = size;
  if (mode === "coop1") s.islands = [newIsland(0, [{ x: 0, y: Y, z: 0 }])];
  else if (mode === "coop4") s.islands = [newIsland(0, COOP4_OFFSETS.map((o) => ({ x: o.x, y: Y, z: o.z })))];
  else s.islands = ISLAND_ORIGINS.map((o, i) => newIsland(i, [{ x: o.x, y: Y, z: o.z }]));
  s.configured = true;
  save();

  cmd(ow(), `fill -1 ${Y - 1} -1 1 ${Y - 1} 1 air`);
  if (mode === "ilhas") buildMeetingPoint();
  world.sendMessage(`§b§lOne Block Supremo §r§7— Modo: §f${MODE_LABEL[mode]}§7, tamanho: §f${SIZE_LABEL[size]}`);
  for (const p of world.getAllPlayers()) {
    if (mode === "coop1" || mode === "coop4") {
      // garante a plataforma antes de criar a ilha
      const isl = s.islands[0];
      if (!isl.created) createIsland(isl);
      system.runTimeout(() => sendToIsland(p, isl), 5);
      s.seen[p.name] = true;
      giveBookOnce(p);
    } else {
      onPlayerReady(p);
    }
  }
  save();
}

function statsText() {
  const s = st();
  const lines = [];
  for (const island of s.islands) {
    const head = s.mode === "ilhas" ? `§b§lIlha ${island.id + 1}§r ${island.owner ? `§7(${island.owner})` : "§8(livre)"}` : "§b§lGrupo";
    lines.push(`${head}\n§7Blocos quebrados: §f${island.count}`);
    const names = Object.keys(island.stats);
    if (!names.length) lines.push("§8  nenhum baú ainda");
    for (const name of names) {
      const parts = ["comum", "raro", "superraro", "epico", "mitico", "lendario"].map((t) => `${TIERS[t].color}${island.stats[name][t] ?? 0}`);
      lines.push(`§f  ${name}: ${parts.join(" §8/ ")}`);
    }
    lines.push("");
  }
  lines.push("§8Ordem: comum / raro / super raro / épico / mítico / lendário");
  return lines.join("\n");
}

async function openMenu(player) {
  const s = st();
  if (!s.configured) {
    if (s.setupBy === player.name) showSetup(player);
    else player.sendMessage("§7Esperando §f" + s.setupBy + "§7 escolher o modo de jogo...");
    return;
  }
  const island = ownIsland(player);
  const actions = [];
  const f = new ActionFormData().title("§lMenu OneBlock");
  const add = (label, fn) => { f.button(label); actions.push(fn); };

  if (island) {
    const label = s.mode === "ilhas" ? "sua ilha" : "o bloco";
    add(s.mode === "ilhas" ? "Ir pra minha ilha\n§8espera 15s" : "Ir pro bloco\n§8espera 15s", () => delayedTeleport(player, label, () => sendToIsland(player, island)));
  }
  if (s.mode === "ilhas") {
    add("Ponto de encontro\n§8espera 15s", () => delayedTeleport(player, "o ponto de encontro", () => player.teleport({ x: 0.5, y: Y, z: 0.5 })));
    add("Visitar outra ilha\n§8o dono precisa aceitar", () => menuVisit(player));
  }
  if (island?.done) {
    add("Modo do bloco\n§8Ultimate ou bioma fixo", () => menuPlayMode(player, island));
    add("Eventos Ultimate", () => menuEvents(player, island));
  }
  if (island) add("§6Livro de Missões", () => openQuestBook(player));
  add("Estatísticas", () => showForm(player, new ActionFormData().title("§lEstatísticas").body(statsText()).button("Fechar")));

  let body = `§7Modo: §f${MODE_LABEL[s.mode]}\n§7Tamanho: §f${SIZE_LABEL[s.sizeKey]}`;
  if (island && !island.done) body += "\n\n§8Depois de zerar, aqui aparecem o seletor de bioma e os eventos Ultimate.";
  f.body(body);
  const r = await showForm(player, f);
  if (!r.canceled) actions[r.selection]?.();
}

async function menuVisit(player) {
  const s = st();
  const f = new ActionFormData().title("§lVisitar ilha");
  const list = s.islands.filter((i) => i.created && i.owner && i.owner !== player.name);
  if (!list.length) { player.sendMessage("§7Não tem outra ilha pra visitar ainda."); return; }
  for (const i of list) f.button(`Ilha ${i.id + 1}\n§8${i.owner}`);
  const r = await showForm(player, f);
  if (r.canceled) return;
  const target = list[r.selection];
  const owner = world.getAllPlayers().find((p) => p.name === target.owner);
  if (!owner) { player.sendMessage(`§c${target.owner} está offline. Só dá pra visitar com o dono online.`); return; }
  player.sendMessage(`§7Pedido enviado pra §f${owner.name}§7. Esperando resposta...`);
  const ans = await showForm(owner, new ActionFormData()
    .title("§lPedido de visita")
    .body(`§f${player.name}§7 quer visitar a sua ilha.`)
    .button("§2Aceitar")
    .button("§4Recusar"));
  if (ans.canceled || ans.selection !== 0) {
    player.sendMessage(`§c${owner.name} recusou a visita.`);
    return;
  }
  owner.sendMessage(`§7Você aceitou a visita de §f${player.name}§7.`);
  const pos = target.blocks[0];
  delayedTeleport(player, `a ilha de ${owner.name}`, () => player.teleport({ x: pos.x + 0.5, y: pos.y + 1.2, z: pos.z + 0.5 }));
}

async function menuPlayMode(player, island) {
  const f = new ActionFormData().title("§lModo do bloco").body("§7Ultimate: blocos de todos os biomas, mobs perigosos e eventos.\n§7Bioma fixo: o bloco gera só um bioma, sem mobs. Bom pra farmar.");
  f.button(`§c§lUltimate${island.play === "ultimate" ? " §r§a(atual)" : ""}`);
  PHASES.forEach((p, i) => f.button(`${p.color}${p.name}${island.play === "biome" && island.biome === i ? " §r§a(atual)" : ""}`));
  const r = await showForm(player, f);
  if (r.canceled) return;
  if (r.selection === 0) island.play = "ultimate";
  else { island.play = "biome"; island.biome = r.selection - 1; }
  save();
  const label = island.play === "ultimate" ? "§c§lUltimate" : `${PHASES[island.biome].color}${PHASES[island.biome].name}`;
  titleTo(islandPlayers(island), label, "§7Modo do bloco alterado", "random.orb");
  applyNight();
}

async function menuEvents(player, island) {
  const keys = Object.keys(EVENTS);
  const f = new ModalFormData().title("§lEventos Ultimate");
  for (const k of keys) f.toggle(EVENTS[k].label, { defaultValue: !!island.events[k] });
  const r = await showForm(player, f);
  if (r.canceled || !r.formValues) return;
  keys.forEach((k, i) => { island.events[k] = !!r.formValues[i]; });
  island.nextEvent = now() + 20 * 30;
  save();
  applyNight();
  player.sendMessage("§aEventos salvos!" + (island.play !== "ultimate" ? " §7(eles só valem no modo Ultimate)" : ""));
}

world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack?.typeId === "minecraft:compass" && ev.itemStack.nameTag === MENU_NAME) {
    system.run(() => openMenu(ev.source));
  }
});

// ---------------------------------------------------------------- quebra do bloco
const missing = new Map(); // bloco que ficou vazio (ex.: explosão) — confirma em 2 checagens

world.afterEvents.playerBreakBlock.subscribe((ev) => {
  if (ev.dimension.id !== "minecraft:overworld" || !st().configured) return;
  const loc = ev.block.location;
  const hit = findIslandBlock({ x: loc.x, y: loc.y, z: loc.z });
  if (!hit) return;
  missing.delete(`${hit.island.id}:${hit.idx}`);
  onMined(hit.island, hit.idx, ev.player);
});

system.runInterval(() => {
  const s = st();
  if (!s.configured) return;
  const dim = ow();
  for (const island of s.islands) {
    if (!island.created) continue;
    island.blocks.forEach((pos, idx) => {
      const b = getBlockSafe(dim, pos);
      if (!b) return;
      const key = `${island.id}:${idx}`;
      if (b.isAir) {
        if (missing.has(key)) { missing.delete(key); onMined(island, idx, undefined); }
        else missing.set(key, true);
      } else missing.delete(key);
    });
  }
}, 10);

// Itens que caem do bloco voltam pra cima dele.
system.runInterval(() => {
  const s = st();
  if (!s.configured) return;
  const dim = ow();
  for (const island of s.islands) {
    if (!island.created) continue;
    for (const pos of island.blocks) {
      if (!getBlockSafe(dim, pos)) continue;
      let items = [];
      try { items = dim.getEntities({ type: "minecraft:item", location: { x: pos.x + 0.5, y: pos.y, z: pos.z + 0.5 }, maxDistance: 2.5 }); } catch { /* */ }
      for (const it of items) if (it.location.y < pos.y + 1) it.teleport({ x: pos.x + 0.5, y: pos.y + 1.2, z: pos.z + 0.5 });
    }
  }
}, 5);

// ---------------------------------------------------------------- barra de progresso
system.runInterval(() => {
  const s = st();
  if (!s.configured) return;
  for (const p of world.getAllPlayers()) {
    const island = ownIsland(p);
    if (!island) continue;
    let text;
    if (island.play === "progress") {
      const i = phaseIndex(island);
      const ph = PHASES[i];
      const start = i === 0 ? 0 : phaseEnds()[i - 1];
      const inPhase = Math.max(island.count - start, 0);
      text = `§bFase ${i + 1}/${PHASES.length} §7· ${ph.color}${ph.name} §7· §f${inPhase}/${phaseLen(i)}`;
    } else if (island.play === "ultimate") {
      text = `§c§lUltimate §r§7· §f${island.count} blocos`;
    } else {
      const ph = PHASES[island.biome];
      text = `§dBioma: ${ph.color}${ph.name} §7· §f${island.count} blocos`;
    }
    try { p.onScreenDisplay.setActionBar(text); } catch { /* */ }
  }
}, 10);

// ---------------------------------------------------------------- eventos Ultimate
function applyNight() {
  const on = st().islands.some((i) => i.play === "ultimate" && i.events.noite);
  const dim = ow();
  if (on) { cmd(dim, "gamerule dodaylightcycle false"); cmd(dim, "time set midnight"); }
  else if (st().nightWasOn) cmd(dim, "gamerule dodaylightcycle true");
  st().nightWasOn = on;
  save();
}

function runEvent(kind, island, players) {
  const dim = ow();
  const pos = island.blocks[0];
  const near = (p, r, dy = 0) => ({ x: p.location.x + (Math.random() * 2 - 1) * r, y: p.location.y + dy, z: p.location.z + (Math.random() * 2 - 1) * r });
  const spawn = (id, loc) => { try { return dim.spawnEntity(full(id), loc); } catch { return undefined; } };
  switch (kind) {
    case "flechas":
      titleTo(players, "§c⚠", "§cChuva de flechas!", "random.bow");
      for (const p of players) for (let i = 0; i < 12; i++) system.runTimeout(() => spawn("arrow", near(p, 4, 14)), i * 3);
      break;
    case "creeper": {
      titleTo(players, "§a⚠", "§aCreeper carregado!", "mob.creeper.say");
      const c = spawn("creeper", topOf(pos));
      try { c?.triggerEvent("minecraft:become_charged"); } catch { /* */ }
      break;
    }
    case "phantoms":
      titleTo(players, "§9⚠", "§9Ataque de Phantoms!", "mob.phantom.swoop");
      for (const p of players) for (let i = 0; i < 3; i++) spawn("phantom", near(p, 6, 10));
      break;
    case "patrulha":
      titleTo(players, "§4⚠", "§4Raid de saqueadores!", "raid.horn");
      for (let i = 0; i < 3; i++) spawn("pillager", topOf(pos));
      spawn("vindicator", topOf(pos));
      if (Math.random() < 0.25) spawn("ravager", topOf(pos));
      break;
    case "warden":
      titleTo(players, "§3⚠", "§3O Warden chegou...", "mob.warden.emerge");
      spawn("warden", topOf(pos));
      break;
  }
}

system.runInterval(() => {
  const s = st();
  if (!s.configured) return;
  for (const island of s.islands) {
    if (island.play !== "ultimate") continue;
    const enabled = Object.keys(EVENTS).filter((k) => EVENTS[k].kind === "interval" && island.events[k]);
    if (!enabled.length) continue;
    if (!island.nextEvent) { island.nextEvent = now() + rnd(60, 150) * 20; continue; }
    if (now() < island.nextEvent) continue;
    const pos = island.blocks[0];
    const players = islandPlayers(island).filter((p) => p.dimension.id === "minecraft:overworld"
      && Math.hypot(p.location.x - pos.x, p.location.z - pos.z) < 40);
    island.nextEvent = now() + rnd(60, 150) * 20;
    if (players.length) runEvent(enabled[rnd(0, enabled.length - 1)], island, players);
    save();
  }
}, 20);

// noite eterna: reforça de vez em quando
system.runInterval(() => { if (st().configured) applyNight(); }, 1200);

initVoidNether();
initAiot();
initQuests({
  phases: PHASES, st, save, ownIsland, phaseIndex, currentPhase, totalBlocks, islandPlayers, showForm,
  mode: () => st().mode, configured: () => !!st().configured,
});
