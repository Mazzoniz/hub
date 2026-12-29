import { ItemStack, EnchantmentTypes } from "@minecraft/server";

// Raridades dos baús. chance = probabilidade por bloco quebrado.
// O conteúdo vem da lista do BIOMA atual (phase.chest.common / phase.chest.rare);
// só Épico, Mítico e Lendário somam um prêmio extra fora do bioma.
export const TIERS = {
  comum:     { label: "Baú Comum",      color: "§f", chance: 1 / 80,    sound: "random.chestopen", common: [3, 5], rare: [0, 0] },
  raro:      { label: "Baú Raro",       color: "§a", chance: 1 / 250,   sound: "random.orb",       common: [3, 4], rare: [1, 1] },
  superraro: { label: "Baú Super Raro", color: "§9", chance: 1 / 700,   sound: "random.levelup",   common: [2, 3], rare: [2, 2] },
  epico:     { label: "Baú Épico",      color: "§5", chance: 1 / 1800,  sound: "random.levelup",   common: [1, 1], rare: [3, 3], extra: "epico", extraN: 2 },
  mitico:    { label: "Baú Mítico",     color: "§c", chance: 1 / 4500,  sound: "random.totem",     common: [1, 1], rare: [3, 3], extra: "mitico", extraN: 2 },
  lendario:  { label: "Baú Lendário",   color: "§6", chance: 1 / 12000, sound: "mob.enderdragon.growl", common: [1, 2], rare: [3, 3], extra: "lendario" },
};
export const TIER_ORDER = ["lendario", "mitico", "epico", "superraro", "raro", "comum"];

// Equipamentos dos baús raros. Nem sempre vêm encantados:
//   chance = % de vir encantado; cada encantamento da lista entra com 65% (pelo menos 1);
//   nível de 1 até o máximo da lista, puxado pra baixo (o menor de 2 sorteios). Sem encantamento = item normal, sem nome especial.
// [id, min, max, peso, { ench: [[encantamento, nível máx]], name, chance, lvl }]
const T = (id, name, ench, w, chance, minLvl = 1) => [id, 1, 1, w, { ench, name, chance, minLvl }];

// Prêmios extras. Épico e Mítico sorteiam 2 diferentes; Lendário sorteia 1.
const EXTRA = {
  epico: [
    // equipamento (30% de vir encantado)
    T("diamond_pickaxe", "§5Picareta Épica", [["efficiency", 2], ["unbreaking", 1], ["fortune", 1]], 3, 0.3),
    T("diamond_sword", "§5Espada Épica", [["sharpness", 2], ["unbreaking", 1], ["looting", 1]], 2, 0.3),
    T("diamond_axe", "§5Machado Épico", [["efficiency", 2], ["sharpness", 1]], 2, 0.3),
    T("diamond_shovel", "§5Pá Épica", [["efficiency", 2], ["unbreaking", 1]], 1, 0.3),
    T("iron_chestplate", "§5Peitoral Épico", [["protection", 2], ["unbreaking", 1]], 2, 0.3),
    T("iron_helmet", "§5Capacete Épico", [["protection", 2], ["respiration", 1]], 1, 0.3),
    T("iron_leggings", "§5Calças Épicas", [["protection", 2], ["unbreaking", 1]], 1, 0.3),
    T("iron_boots", "§5Botas Épicas", [["protection", 1], ["feather_falling", 2]], 1, 0.3),
    T("bow", "§5Arco Épico", [["power", 2], ["unbreaking", 1], ["punch", 1]], 2, 0.3),
    T("crossbow", "§5Besta Épica", [["quick_charge", 1], ["piercing", 1]], 1, 0.3),
    // itens bons
    ["golden_apple", 1, 3, 5], ["iron_ingot", 6, 14, 5], ["gold_ingot", 4, 10, 4], ["diamond", 2, 4, 3],
    ["enchanting_table", 1, 1, 2], ["anvil", 1, 1, 1], ["experience_bottle", 8, 16, 3], ["lapis_lazuli", 8, 16, 2],
    ["emerald", 4, 8, 2], ["shield", 1, 1, 1], ["bookshelf", 3, 6, 1],
  ],
  mitico: [
    // equipamento (45% de vir encantado)
    T("diamond_pickaxe", "§cPicareta Mítica", [["efficiency", 3], ["unbreaking", 2], ["fortune", 1]], 3, 0.45),
    T("diamond_sword", "§cEspada Mítica", [["sharpness", 3], ["unbreaking", 2], ["looting", 1], ["fire_aspect", 1]], 2, 0.45),
    T("diamond_axe", "§cMachado Mítico", [["efficiency", 3], ["unbreaking", 2], ["sharpness", 2]], 2, 0.45),
    T("diamond_chestplate", "§cPeitoral Mítico", [["protection", 2], ["unbreaking", 2]], 2, 0.45),
    T("diamond_helmet", "§cCapacete Mítico", [["protection", 2], ["unbreaking", 2], ["respiration", 2]], 1, 0.45),
    T("diamond_leggings", "§cCalças Míticas", [["protection", 2], ["unbreaking", 2]], 1, 0.45),
    T("diamond_boots", "§cBotas Míticas", [["protection", 2], ["feather_falling", 3]], 1, 0.45),
    T("bow", "§cArco Mítico", [["power", 3], ["unbreaking", 2], ["infinity", 1], ["flame", 1]], 2, 0.45),
    // itens bons
    ["golden_apple", 3, 5, 4], ["enchanted_golden_apple", 1, 1, 1], ["diamond", 5, 9, 3],
    ["iron_block", 2, 4, 3], ["gold_block", 2, 3, 2], ["enchanting_table", 1, 1, 2], ["bookshelf", 6, 10, 2],
    ["netherite_scrap", 1, 2, 2], ["experience_bottle", 16, 32, 2], ["anvil", 1, 1, 1],
    ["trident", 1, 1, 1], ["netherite_upgrade_smithing_template", 1, 1, 1],
  ],
  lendario: [["elytra", 1, 1, 3], ["totem_of_undying", 1, 1, 4], ["heavy_core", 1, 1, 2], ["obs:aiot_netherite", 1, 1, 2], ["netherite_ingot", 1, 1, 2], ["enchanted_golden_apple", 1, 2, 2]],
};

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export function pickWeighted(list) {
  const w = (e) => e[e.length === 2 ? 1 : 3];
  let total = 0;
  for (const e of list) total += w(e);
  let r = Math.random() * total;
  for (const e of list) {
    r -= w(e);
    if (r <= 0) return e;
  }
  return list[list.length - 1];
}

const fullId = (id) => (id.includes(":") ? id : "minecraft:" + id);

function enchant(stack, list) {
  let comp;
  try { comp = stack.getComponent("minecraft:enchantable"); } catch { comp = undefined; }
  if (!comp) return false;
  let ok = false;
  for (const [eid, lvl] of list) {
    try {
      const type = EnchantmentTypes.get(eid);
      if (!type) continue;
      comp.addEnchantment({ type, level: Math.min(lvl, type.maxLevel) });
      ok = true;
    } catch { /* encantamento incompatível */ }
  }
  return ok;
}

function makeItem(entry) {
  const [id, min, max, , opts = {}] = entry;
  try {
    const stack = new ItemStack(fullId(id), rnd(min, max));
    if (opts.ench && Math.random() < (opts.chance ?? 1)) {
      let list = opts.ench.filter(() => Math.random() < 0.65);
      if (!list.length) list = [opts.ench[rnd(0, opts.ench.length - 1)]];
      list = list.map(([e, mx]) => [e, Math.min(rnd(1, mx), rnd(1, mx))]); // nível puxado pra baixo
      if (enchant(stack, list) && opts.name) stack.nameTag = opts.name;
    }
    return stack;
  } catch {
    return undefined; // item que não existe nesta versão
  }
}

function roll(list, [a, b], out) {
  if (!list?.length) return;
  const n = rnd(a, b);
  for (let i = 0; i < n; i++) out.push(makeItem(pickWeighted(list)));
}

// Baú de raridade do bioma atual.
export function rollTierChest(tier, phase) {
  const t = TIERS[tier];
  const items = [];
  roll(phase.chest.common, t.common, items);
  roll(phase.chest.rare, t.rare, items);
  if (t.extra) {
    // 2 prêmios diferentes (Épico/Mítico) ou 1 (Lendário)
    const pool = [...EXTRA[t.extra]];
    for (let i = 0; i < (t.extraN ?? 1) && pool.length; i++) {
      const e = pickWeighted(pool);
      pool.splice(pool.indexOf(e), 1);
      items.push(makeItem(e));
    }
  }
  return items.filter(Boolean);
}

// Baú de fim de fase: 1 moldura do portal do End + bônus da fase (ex.: varas de blaze no Nether) + 2 itens do bioma.
export function rollPhaseChest(phase) {
  const items = [new ItemStack("minecraft:end_portal_frame", 1)];
  for (const [id, min, max] of phase.chest.bonus ?? []) items.push(makeItem([id, min, max, 1]));
  roll(phase.chest.common, [2, 2], items);
  return items.filter(Boolean);
}

// Sacolas de recompensa do Livro de Missões. Itens do bioma atual.
// comum: 3 itens comuns · rara: 2 comuns + 2 raros · épica: 1 comum + 3 raros + 50% de 1 prêmio Épico
export function rollBag(kind, phase) {
  const items = [];
  if (kind === "comum") roll(phase.chest.common, [3, 3], items);
  else if (kind === "rara") { roll(phase.chest.common, [2, 2], items); roll(phase.chest.rare, [2, 2], items); }
  else {
    roll(phase.chest.common, [1, 1], items);
    roll(phase.chest.rare, [3, 3], items);
    if (Math.random() < 0.5) items.push(makeItem(pickWeighted(EXTRA.epico)));
  }
  return items.filter(Boolean);
}

// Baú de sobrevivência (fase 1): balde de lava + 1 gelo + 5 pães.
export function rollSurvivalChest() {
  return [new ItemStack("minecraft:lava_bucket", 1), new ItemStack("minecraft:ice", 1), new ItemStack("minecraft:bread", 5)];
}

// Lista de ids de item usados (pra checar no jogo quais não existem).
export function allItemIds(phases) {
  const ids = new Set();
  for (const p of phases) for (const e of [...p.chest.common, ...p.chest.rare]) ids.add(fullId(e[0]));
  for (const k in EXTRA) for (const e of EXTRA[k]) ids.add(fullId(e[0]));
  return [...ids];
}

export function fillContainer(container, items) {
  const slots = [];
  for (let i = 0; i < container.size; i++) slots.push(i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  items.forEach((it, i) => { if (i < slots.length) container.setItem(slots[i], it); });
}
