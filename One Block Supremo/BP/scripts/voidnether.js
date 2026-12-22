// Nether void: apaga os chunks do Nether em volta dos jogadores, um por vez.
// Os portais de chegada (e uma plataforma de obsidiana embaixo) são preservados.
import { world, system } from "@minecraft/server";

const RADIUS = 2;           // chunks em volta de cada jogador
const PORTALS_KEY = "obs:nvportals";
const regionCache = new Map();
const delayUntil = new Map(); // espera um pouco depois que o jogador chega
let busy = false;

function regionKey(cx, cz) { return `obs:nv:${Math.floor(cx / 16)},${Math.floor(cz / 16)}`; }
function loadRegion(key) {
  if (!regionCache.has(key)) {
    const raw = world.getDynamicProperty(key);
    regionCache.set(key, new Set(typeof raw === "string" ? JSON.parse(raw) : []));
  }
  return regionCache.get(key);
}
function isCleared(cx, cz) { return loadRegion(regionKey(cx, cz)).has(`${cx},${cz}`); }
function markCleared(cx, cz) {
  const key = regionKey(cx, cz);
  const set = loadRegion(key);
  set.add(`${cx},${cz}`);
  world.setDynamicProperty(key, JSON.stringify([...set]));
}
function portals() {
  const raw = world.getDynamicProperty(PORTALS_KEY);
  return typeof raw === "string" ? JSON.parse(raw) : [];
}
function portalBox(p) {
  return { x1: p.x - 3, y1: Math.max(p.y - 2, 1), z1: p.z - 3, x2: p.x + 3, y2: Math.min(p.y + 4, 126), z2: p.z + 3 };
}
function run(dim, c) {
  try { dim.runCommand(c); return true; } catch { return false; }
}

function clearChunk(dim, cx, cz) {
  const x0 = cx * 16, z0 = cz * 16;
  try {
    if (!dim.getBlock({ x: x0, y: 64, z: z0 }) || !dim.getBlock({ x: x0 + 15, y: 64, z: z0 + 15 })) return false;
  } catch { return false; }

  const boxes = portals().map(portalBox).filter((b) => b.x2 >= x0 && b.x1 <= x0 + 15 && b.z2 >= z0 && b.z1 <= z0 + 15);
  boxes.forEach((b, i) => run(dim, `structure save obs_nvp${i} ${b.x1} ${b.y1} ${b.z1} ${b.x2} ${b.y2} ${b.z2} false memory true`));

  const { min, max } = dim.heightRange; // Nether: 0..128
  const top = max - 1;
  if (top - min + 1 <= 128) run(dim, `fill ${x0} ${min} ${z0} ${x0 + 15} ${top} ${z0 + 15} air`);
  else {
    const mid = min + 127;
    run(dim, `fill ${x0} ${min} ${z0} ${x0 + 15} ${mid} ${z0 + 15} air`);
    run(dim, `fill ${x0} ${mid + 1} ${z0} ${x0 + 15} ${top} ${z0 + 15} air`);
  }

  boxes.forEach((b, i) => {
    run(dim, `structure load obs_nvp${i} ${b.x1} ${b.y1} ${b.z1}`);
    run(dim, `structure delete obs_nvp${i}`);
  });
  markCleared(cx, cz);
  return true;
}

function nextChunkFor(player) {
  const pcx = Math.floor(player.location.x / 16), pcz = Math.floor(player.location.z / 16);
  // do mais perto pro mais longe
  for (let r = 0; r <= RADIUS; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const cx = pcx + dx, cz = pcz + dz;
        if (!isCleared(cx, cz)) return [cx, cz];
      }
    }
  }
  return undefined;
}

export function initVoidNether() {
  world.afterEvents.playerDimensionChange.subscribe((ev) => {
    if (ev.toDimension.id !== "minecraft:nether") return;
    const loc = { x: Math.floor(ev.toLocation.x), y: Math.floor(ev.toLocation.y), z: Math.floor(ev.toLocation.z) };
    const list = portals();
    if (!list.some((p) => Math.abs(p.x - loc.x) < 6 && Math.abs(p.z - loc.z) < 6 && Math.abs(p.y - loc.y) < 6)) {
      list.push(loc);
      world.setDynamicProperty(PORTALS_KEY, JSON.stringify(list));
    }
    delayUntil.set(ev.player.id, system.currentTick + 80);
    // plataforma de obsidiana embaixo do portal (só onde for ar)
    system.runTimeout(() => {
      const dim = world.getDimension("nether");
      run(dim, `fill ${loc.x - 2} ${loc.y - 1} ${loc.z - 2} ${loc.x + 2} ${loc.y - 1} ${loc.z + 2} obsidian replace air`);
    }, 40);
    system.runTimeout(() => {
      try { ev.player.sendMessage("§7O Nether vai sumir em volta de você... §efique na plataforma do portal!"); } catch { /* */ }
    }, 20);
  });

  system.runInterval(() => {
    if (busy) return;
    busy = true;
    try {
      const dim = world.getDimension("nether");
      for (const p of world.getAllPlayers()) {
        if (p.dimension.id !== "minecraft:nether") continue;
        if ((delayUntil.get(p.id) ?? 0) > system.currentTick) continue;
        const c = nextChunkFor(p);
        if (c && clearChunk(dim, c[0], c[1])) break; // um chunk por vez
      }
    } finally {
      busy = false;
    }
  }, 6);
}
