// Livro de Missões (estilo FTB Quests), com sacolas de recompensa.
import { world, system, ItemStack, ItemTypes } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { CHAPTERS } from "./quests_data.js";
import { QNAMES } from "./quests_names.js";
import { TIER_ORDER } from "./loot.js";
import { rollBag } from "./loot.js";

export const BOOK_ID = "obs:quest_book";
export const BAGS = {
  comum: { id: "obs:bag_comum", label: "§fSacola Comum" },
  rara:  { id: "obs:bag_rara",  label: "§9Sacola Rara" },
  epica: { id: "obs:bag_epica", label: "§5Sacola Épica" },
};
const BAG_BY_ID = Object.fromEntries(Object.entries(BAGS).map(([k, v]) => [v.id, k]));

let A; // funções do main.js
const full = (id) => (id.includes(":") ? id : "minecraft:" + id);
const short = (id) => id.replace("minecraft:", "");
const ids = (x) => (Array.isArray(x) ? x : [x]).map(full);
const nm = (id) => QNAMES[short(id)] ?? short(id).replace(/_/g, " ");
const ALL = CHAPTERS.flatMap((c) => c.quests.map((q) => ({ ...q, ch: c })));
const BY_ID = Object.fromEntries(ALL.map((q) => [q.id, q]));

function qs(island) {
  island.q ??= { c: {}, p: {}, n: {} }; // c = resgatadas, p = contadores, n = já avisada
  return island.q;
}

// ---------------------------------------------------------------- capítulos e progresso
function chapterOpen(ch, island) {
  if (ch.open === "general") return true;
  if (ch.open === "ultimate") return !!island.done;
  return island.done || A.phaseIndex(island) >= ch.open;
}
function chestCount(island, tier) {
  const min = TIER_ORDER.length - 1 - TIER_ORDER.indexOf(tier); // comum=0 ... lendario=5
  let n = 0;
  for (const who in island.stats) for (const t in island.stats[who]) {
    if (TIER_ORDER.length - 1 - TIER_ORDER.indexOf(t) >= min) n += island.stats[who][t];
  }
  return n;
}
function invCount(player, idList) {
  const inv = player?.getComponent("minecraft:inventory")?.container;
  if (!inv) return 0;
  let n = 0;
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && idList.includes(it.typeId)) n += it.amount;
  }
  return n;
}
function takeItems(player, idList, n) {
  const inv = player.getComponent("minecraft:inventory").container;
  for (let i = 0; i < inv.size && n > 0; i++) {
    const it = inv.getItem(i);
    if (!it || !idList.includes(it.typeId)) continue;
    const k = Math.min(n, it.amount);
    n -= k;
    if (k === it.amount) inv.setItem(i, undefined);
    else { it.amount -= k; inv.setItem(i, it); }
  }
}

// Progresso [atual, alvo] de uma missão. Itens contam no inventário de quem está olhando.
function progress(q, island, player) {
  const r = q.r, Q = qs(island);
  switch (r.t) {
    case "item": {
      let cur = 0, tot = 0;
      for (const [id, n] of r.need) { cur += Math.min(invCount(player, ids(id)), n); tot += n; }
      return [cur, tot];
    }
    case "kill": return [Math.min(Q.p[q.id] ?? 0, r.n), r.n];
    case "blocks": return [Math.min(island.count, r.n), r.n];
    case "ublocks": return [island.done ? Math.min(Math.max(island.count - A.totalBlocks(), 0), r.n) : 0, r.n];
    case "phase": return [island.done || A.phaseIndex(island) >= r.i ? 1 : 0, 1];
    case "done": return [island.done ? 1 : 0, 1];
    case "chest": return [Math.min(chestCount(island, r.tier), r.n), r.n];
    case "dim": return [Q.p[q.id] ? 1 : 0, 1];
  }
  return [0, 1];
}
const ready = (q, island, player) => { const [a, b] = progress(q, island, player); return a >= b; };
const claimed = (q, island) => !!qs(island).c[q.id];
const isOpen = (q, island) => chapterOpen(q.ch, island);

function reqText(q) {
  const r = q.r;
  switch (r.t) {
    case "item": return (r.take ? "§cEntregar §7(os itens somem): " : "§bMostrar §7(você fica com eles): ") + "§f" +
      r.need.map(([id, n]) => `${n}x ${Array.isArray(id) ? ids(id).map(nm).join(" ou ") : nm(id)}`).join(", ");
    case "kill": {
      const who = r.id === "@armored" ? "mobs com armadura" : r.id === "@boss" ? "Miniboss" :
        Array.isArray(r.id) ? (r.id.length > 6 ? "mobs hostis" : r.id.map(nm).join(" / ")) : nm(r.id);
      return `§fMatar ${r.n}x ${who} §8(conta a partir de quando o capítulo abriu)`;
    }
    case "blocks": return `§fQuebrar ${r.n.toLocaleString("pt-BR")} blocos no total`;
    case "ublocks": return `§fQuebrar ${r.n} blocos no modo Ultimate`;
    case "phase": return `§fChegar na fase ${r.i + 1}`;
    case "done": return "§fTerminar as 18 fases";
    case "chest": { const lbl = { comum: "qualquer", raro: "Raro ou melhor", superraro: "Super Raro ou melhor", epico: "Épico ou melhor", mitico: "Mítico ou melhor", lendario: "Lendário" }[r.tier]; return `§fAchar ${r.n} baú${r.n > 1 ? "s" : ""} (${lbl})`; }
    case "dim": return `§fEntrar no ${r.id === "nether" ? "Nether" : "End"}`;
  }
  return "";
}
function rewardText(w) {
  const parts = [];
  for (const [id, n] of w.items ?? []) parts.push(`${n}x ${nm(id)}`);
  if (w.bag) parts.push(BAGS[w.bag].label + "§f");
  if (w.xp) parts.push(`${w.xp} níve${w.xp > 1 ? "is" : "l"} de XP`);
  return parts.join("§7, §f");
}

// ---------------------------------------------------------------- recompensas
function give(player, stack) {
  const inv = player.getComponent("minecraft:inventory")?.container;
  const left = inv ? inv.addItem(stack) : stack;
  if (left) player.dimension.spawnItem(left, player.location);
}
// A sacola guarda o bioma em que foi ganha (na descrição). Guardar pra abrir depois não melhora o prêmio.
function bagStack(kind, island) {
  const s = new ItemStack(BAGS[kind].id, 1);
  const ph = A.currentPhase(island);
  const idx = Math.max(A.phases.indexOf(ph), 0);
  s.setLore([`§7Itens do bioma: ${A.phases[idx].color}${A.phases[idx].name}`, `§0obs#${idx}`]);
  return s;
}
function bagPhase(stack) {
  try {
    const tag = stack.getLore().find((l) => l.startsWith("§0obs#"));
    if (tag) return A.phases[parseInt(tag.slice(6), 10)];
  } catch { /* */ }
  return undefined;
}
function claim(q, island, player) {
  if (claimed(q, island) || !ready(q, island, player)) return false;
  if (q.r.t === "item" && q.r.take) for (const [id, n] of q.r.need) takeItems(player, ids(id), n);
  qs(island).c[q.id] = { by: player.name };
  A.save();
  const w = q.w;
  for (const [id, n] of w.items ?? []) { try { give(player, new ItemStack(full(id), n)); } catch { /* item inexistente */ } }
  if (w.bag) { try { give(player, bagStack(w.bag, island)); } catch { /* */ } }
  if (w.xp) player.addLevels(w.xp);
  player.playSound("random.levelup");
  player.sendMessage(`§6[Missões] §fVocê completou §e${q.name}§f! §7Recompensa: §f${rewardText(w)}`);
  for (const p of A.islandPlayers(island)) if (p.id !== player.id) p.sendMessage(`§6[Missões] §f${player.name} completou §e${q.name}§f.`);
  return true;
}

// ---------------------------------------------------------------- telas
function statusTag(q, island, player) {
  if (claimed(q, island)) return "§2[Feita]";
  if (ready(q, island, player)) return "§6[Pronta!]";
  const [a, b] = progress(q, island, player);
  return b > 1 ? `§8[${a}/${b}]` : "§8[...]";
}

export async function openQuestBook(player) {
  const island = A.ownIsland(player);
  if (!island) { player.sendMessage("§7Você ainda não tem ilha, então não tem missões."); return; }
  const f = new ActionFormData().title("§l§6Livro de Missões");
  const acts = [];
  let done = 0, readyN = 0, autoN = 0;
  for (const q of ALL) if (isOpen(q, island)) {
    if (claimed(q, island)) done++;
    else if (ready(q, island, player)) { readyN++; if (!(q.r.t === "item" && q.r.take)) autoN++; }
  }
  f.body(`§7Missões feitas: §f${done}/${ALL.length}  §7Prontas pra resgatar: §6${readyN}\n` +
    `§8Missões de mostrar conferem o seu inventário. ${A.mode() === "ilhas" ? "" : "No coop, cada missão é resgatada uma vez pelo grupo."}`);
  if (autoN) { f.button(`§6§lResgatar todas as prontas\n§r§8${autoN} missão(ões) · entregas são manuais`); acts.push(() => claimAll(player, island)); }
  const bags = Object.keys(BAGS).reduce((a, k) => a + invCount(player, [BAGS[k].id]), 0);
  if (bags) { f.button(`§dAbrir sacolas\n§8${bags} no inventário`); acts.push(() => openAllBags(player)); }
  for (const ch of CHAPTERS) {
    const isO = chapterOpen(ch, island);
    if (!isO) {
      const why = ch.open === "ultimate" ? "abre depois de zerar" : `abre na fase ${ch.open + 1}`;
      f.button(`§8${ch.name}\n§8bloqueado · ${why}`); acts.push(() => player.sendMessage(`§7O capítulo §f${ch.name} §7${why}.`));
      continue;
    }
    const c = ch.quests.filter((q) => claimed(q, island)).length;
    const r = ch.quests.filter((q) => !claimed(q, island) && ready(q, island, player)).length;
    f.button(`${ch.color}§l${ch.name}§r${c === ch.quests.length ? " §2✔" : ""}\n§8${c}/${ch.quests.length} feitas${r ? ` §6· ${r} pronta(s)` : ""}`);
    acts.push(() => openChapter(player, island, ch));
  }
  const res = await A.showForm(player, f);
  if (!res.canceled) await acts[res.selection]?.();
}

async function openChapter(player, island, ch) {
  const f = new ActionFormData().title(`${ch.color}§l${ch.name}`);
  f.body(ch.open === "general" ? "§7Capítulo geral: vale o jogo todo." : ch.open === "ultimate" ? "§7Desafios depois de zerar." : `§7Missões da fase ${ch.open + 1}. Dá pra fazer depois, mesmo em outra fase.`);
  for (const q of ch.quests) f.button(`${statusTag(q, island, player)} §r${q.name}`);
  f.button("§7« Voltar");
  const r = await A.showForm(player, f);
  if (r.canceled) return;
  if (r.selection === ch.quests.length) return openQuestBook(player);
  await openQuest(player, island, ch.quests[r.selection], ch);
}

async function openQuest(player, island, q0, ch) {
  const q = BY_ID[q0.id];
  const [a, b] = progress(q, island, player);
  const isC = claimed(q, island), isR = !isC && a >= b;
  let body = `${reqText(q)}\n\n§7Progresso: ${isC ? "§2concluída" : `§f${a}/${b}`}\n§7Recompensa: §f${rewardText(q.w)}`;
  if (isC) body += `\n\n§8Resgatada por ${qs(island).c[q.id].by}.`;
  const f = new ActionFormData().title(`§l${q.name}`).body(body);
  const acts = [];
  if (isR) { f.button(q.r.t === "item" && q.r.take ? "§6§lEntregar e resgatar" : "§6§lResgatar recompensa"); acts.push(() => claim(q, island, player)); }
  f.button("§7« Voltar"); acts.push(() => openChapter(player, island, ch));
  const r = await A.showForm(player, f);
  if (r.canceled) return;
  const res = await acts[r.selection]?.();
  if (isR && r.selection === 0) system.runTimeout(() => openChapter(player, island, ch), 10);
  return res;
}

function claimAll(player, island) {
  let n = 0;
  for (const q of ALL) {
    if (!isOpen(q, island) || claimed(q, island)) continue;
    if (q.r.t === "item" && q.r.take) continue; // entrega é sempre manual
    if (ready(q, island, player) && claim(q, island, player)) n++;
  }
  if (!n) player.sendMessage("§7Nada pra resgatar.");
}

// ---------------------------------------------------------------- sacolas
function openBag(player, kind, stack) {
  const island = A.ownIsland(player);
  const phase = bagPhase(stack) ?? (island ? A.currentPhase(island) : undefined);
  if (!phase) return 0;
  const items = rollBag(kind, phase);
  for (const it of items) give(player, it);
  return items.length;
}
function openAllBags(player) {
  let opened = 0;
  const inv = player.getComponent("minecraft:inventory").container;
  const found = [];
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && BAG_BY_ID[it.typeId]) { found.push(it); inv.setItem(i, undefined); }
  }
  for (const it of found) for (let j = 0; j < it.amount; j++) { openBag(player, BAG_BY_ID[it.typeId], it); opened++; }
  if (opened) { player.playSound("random.chestopen"); player.sendMessage(`§d[Sacolas] §fVocê abriu ${opened} sacola(s).`); }
}

// ---------------------------------------------------------------- eventos
function hookKills() {
  world.afterEvents.entityDie.subscribe((ev) => {
    const killer = ev.damageSource?.damagingEntity;
    if (!killer || killer.typeId !== "minecraft:player") return;
    const dead = ev.deadEntity;
    let type, tags = [];
    try { type = dead.typeId; tags = dead.getTags?.() ?? []; } catch { return; }
    const island = A.ownIsland(killer);
    if (!island) return;
    const Q = qs(island);
    let changed = false;
    for (const q of ALL) {
      if (q.r.t !== "kill" || claimed(q, island) || !isOpen(q, island)) continue;
      const hit = q.r.id === "@armored" ? tags.includes("obs_armored") : q.r.id === "@boss" ? tags.includes("obs_boss") : ids(q.r.id).includes(type);
      if (hit && (Q.p[q.id] ?? 0) < q.r.n) { Q.p[q.id] = (Q.p[q.id] ?? 0) + 1; changed = true; }
    }
    if (changed) A.save();
  });
  world.afterEvents.playerDimensionChange.subscribe((ev) => {
    const island = A.ownIsland(ev.player);
    if (!island) return;
    const d = ev.toDimension.id.replace("minecraft:", "");
    for (const q of ALL) if (q.r.t === "dim" && q.r.id === d && isOpen(q, island) && !qs(island).p[q.id]) { qs(island).p[q.id] = 1; A.save(); }
  });
  world.afterEvents.itemUse.subscribe((ev) => {
    const id = ev.itemStack?.typeId;
    if (id === BOOK_ID) system.run(() => openQuestBook(ev.source));
    else if (BAG_BY_ID[id]) system.run(() => {
      const p = ev.source;
      const inv = p.getComponent("minecraft:inventory").container;
      const slot = p.selectedSlotIndex;
      const it = slot !== undefined ? inv.getItem(slot) : undefined;
      if (!it || it.typeId !== id) return;
      if (it.amount > 1) { it.amount--; inv.setItem(slot, it); } else inv.setItem(slot, undefined);
      openBag(p, BAG_BY_ID[id], it);
      p.playSound("random.chestopen");
    });
  });
  // Aviso quando uma missão fica pronta.
  system.runInterval(() => {
    if (!A.configured()) return;
    for (const p of world.getAllPlayers()) {
      const island = A.ownIsland(p);
      if (!island) continue;
      const Q = qs(island);
      for (const q of ALL) {
        if (Q.n[q.id] || claimed(q, island) || !isOpen(q, island)) continue;
        if (ready(q, island, p)) {
          Q.n[q.id] = 1; A.save();
          for (const t of A.islandPlayers(island)) {
            t.sendMessage(`§6[Missões] §fMissão pronta: §e${q.name} §7(abra o Livro de Missões)`);
            t.playSound("random.orb");
          }
        }
      }
    }
  }, 40);
}

// Livro entregue uma vez (pode ser guardado em baú e não some ao morrer).
export function giveBookOnce(player) {
  const s = A.st();
  s.bookGiven ??= {};
  if (s.bookGiven[player.name]) return;
  const inv = player.getComponent("minecraft:inventory")?.container;
  if (!inv) return;
  let item;
  try { item = new ItemStack(BOOK_ID, 1); } catch { return; }
  s.bookGiven[player.name] = true;
  A.save();
  item.keepOnDeath = true;
  inv.addItem(item);
}

export function questItemIds() {
  const out = new Set();
  for (const q of ALL) {
    if (q.r.t === "item") for (const [id] of q.r.need) ids(id).forEach((x) => out.add(x));
    for (const [id] of q.w.items ?? []) out.add(full(id));
  }
  return [...out];
}

export function initQuests(api) {
  A = api;
  hookKills();
}
export const QUEST_COUNT = ALL.length;
export function checkQuestItems() {
  const bad = questItemIds().filter((id) => { try { return !ItemTypes.get(id); } catch { return true; } });
  if (bad.length) console.warn("[OneBlock] itens das missões que não existem nesta versão: " + bad.join(" "));
}
