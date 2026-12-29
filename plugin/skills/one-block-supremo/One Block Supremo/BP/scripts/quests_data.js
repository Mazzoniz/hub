// Livro de Missões — conteúdo.
//
// Requisitos (r):
//   { t: "item", need: [[id ou [ids alternativos], qtd], ...], take: true|false }
//       take: true  = "Entregar" (os itens são consumidos)
//       take: false = "Mostrar" (só confere se você tem)
//   { t: "kill", id: id ou [ids], n }        matar mobs (conta depois que a missão abre)
//   { t: "blocks", n }                       blocos quebrados no total
//   { t: "phase", i }                        chegar na fase i (0 = Floresta)
//   { t: "chest", tier, n }                  achar n baús desta raridade OU MELHOR
//   { t: "dim", id: "nether" | "the_end" }   entrar na dimensão
//   { t: "done" }                            zerar o One Block
//   { t: "ublocks", n }                      blocos quebrados no modo Ultimate
// Recompensa (w): { items: [[id, qtd]], xp: níveis, bag: "comum" | "rara" | "epica" }
//
// Regra de equilíbrio: a recompensa ajuda com o que é difícil no OneBlock
// (mudas, cana, coisas de outro bioma em pouca quantidade), mas nunca pula etapa.

const HOSTILE = ["zombie", "skeleton", "spider", "creeper", "cave_spider", "husk", "drowned", "stray", "witch", "blaze", "ghast",
  "wither_skeleton", "magma_cube", "slime", "enderman", "zombie_pigman", "guardian", "elder_guardian", "vindicator", "evocation_illager",
  "pillager", "ravager", "bogged", "breeze", "creaking", "shulker", "endermite", "phantom", "warden", "zombie_villager_v2"];

const I = (need, take = false) => ({ t: "item", need, take });
const LOGS = ["oak_log", "birch_log", "acacia_log", "spruce_log", "jungle_log", "dark_oak_log", "cherry_log", "mangrove_log", "pale_oak_log"];

// phase: capítulo abre quando o bloco chega nessa fase. general: sempre aberto. ultimate: depois de zerar.
export const CHAPTERS = [
  // ------------------------------------------------------------------ gerais
  { id: "g_prog", name: "Progresso", color: "§b", open: "general", quests: [
    { id: "gp1", name: "Primeiras quebras", r: { t: "blocks", n: 50 }, w: { xp: 1, items: [["bread", 3]] } },
    { id: "gp2", name: "Pegando o jeito", r: { t: "blocks", n: 250 }, w: { xp: 2, bag: "comum" } },
    { id: "gp3", name: "Mil blocos", r: { t: "blocks", n: 1000 }, w: { xp: 3, bag: "comum" } },
    { id: "gp4", name: "Persistente", r: { t: "blocks", n: 2500 }, w: { xp: 5, bag: "rara" } },
    { id: "gp5", name: "Viciado em bloco", r: { t: "blocks", n: 5000 }, w: { xp: 8, bag: "rara" } },
    { id: "gp6", name: "Dez mil", r: { t: "blocks", n: 10000 }, w: { xp: 12, bag: "epica" } },
    { id: "gp7", name: "Lenda do OneBlock", r: { t: "blocks", n: 20000 }, w: { xp: 20, bag: "epica", items: [["experience_bottle", 32]] } },
  ] },
  { id: "g_comb", name: "Combate", color: "§c", open: "general", quests: [
    { id: "gc1", name: "Primeiro sangue", r: { t: "kill", id: HOSTILE, n: 5 }, w: { xp: 1, items: [["cooked_beef", 4]] } },
    { id: "gc2", name: "Defensor", r: { t: "kill", id: HOSTILE, n: 25 }, w: { xp: 3, items: [["shield", 1]] } },
    { id: "gc3", name: "Caçador", r: { t: "kill", id: HOSTILE, n: 75 }, w: { xp: 5, bag: "comum" } },
    { id: "gc4", name: "Exterminador", r: { t: "kill", id: HOSTILE, n: 200 }, w: { xp: 8, bag: "rara" } },
    { id: "gc5", name: "Máquina de guerra", r: { t: "kill", id: HOSTILE, n: 500 }, w: { xp: 12, bag: "epica" } },
  ] },
  { id: "g_chest", name: "Caçador de Baús", color: "§6", open: "general", quests: [
    { id: "gb1", name: "Que surpresa!", r: { t: "chest", tier: "comum", n: 1 }, w: { xp: 1 } },
    { id: "gb2", name: "Colecionador", r: { t: "chest", tier: "comum", n: 15 }, w: { xp: 2, bag: "comum" } },
    { id: "gb3", name: "Sorte verde", r: { t: "chest", tier: "raro", n: 3 }, w: { xp: 3, bag: "comum" } },
    { id: "gb4", name: "Sorte azul", r: { t: "chest", tier: "superraro", n: 2 }, w: { xp: 4, bag: "rara" } },
    { id: "gb5", name: "Épico!", r: { t: "chest", tier: "epico", n: 1 }, w: { xp: 5, bag: "rara" } },
    { id: "gb6", name: "Mítico!", r: { t: "chest", tier: "mitico", n: 1 }, w: { xp: 8, bag: "epica" } },
    { id: "gb7", name: "LENDÁRIO!", r: { t: "chest", tier: "lendario", n: 1 }, w: { xp: 15, bag: "epica" } },
  ] },
  { id: "g_aiot", name: "Ferramentas", color: "§e", open: "general", quests: [
    { id: "ga1", name: "Kit de madeira", r: I([["wooden_pickaxe", 1], ["wooden_axe", 1], ["wooden_shovel", 1], ["wooden_hoe", 1]]), w: { xp: 1, items: [["stick", 8]] } },
    { id: "ga2", name: "AIOT de Madeira", r: I([["obs:aiot_wooden", 1]]), w: { xp: 2 } },
    { id: "ga3", name: "AIOT de Pedra", r: I([["obs:aiot_stone", 1]]), w: { xp: 2, items: [["coal", 8]] } },
    { id: "ga4", name: "AIOT de Ferro", r: I([["obs:aiot_iron", 1]]), w: { xp: 4, bag: "comum" } },
    { id: "ga5", name: "AIOT de Diamante", r: I([["obs:aiot_diamond", 1]]), w: { xp: 8, bag: "rara" } },
    { id: "ga6", name: "AIOT de Netherite", r: I([["obs:aiot_netherite", 1]]), w: { xp: 12, bag: "epica" } },
  ] },

  // ------------------------------------------------------------------ fases
  { id: "p01", name: "Floresta", color: "§2", open: 0, quests: [
    { id: "f1", name: "Lenhador", r: I([[LOGS, 16]]), w: { xp: 1, items: [["apple", 3]] } },
    { id: "f2", name: "Mãos à obra", r: I([["crafting_table", 1], ["wooden_pickaxe", 1]]), w: { items: [["wheat_seeds", 4], ["bone_meal", 4]] } },
    { id: "f3", name: "Jardineiro", r: I([[["oak_sapling", "birch_sapling", "spruce_sapling", "acacia_sapling", "jungle_sapling", "dark_oak_sapling"], 4]]), w: { xp: 1, items: [["sugar_cane", 3]] } },
    { id: "f4", name: "Abóboras", r: I([["pumpkin", 4]], true), w: { xp: 1, items: [["pumpkin_pie", 3]] } },
    { id: "f5", name: "Fazendeiro", r: I([["wheat", 16]], true), w: { xp: 2, items: [["bread", 6]] } },
    { id: "f6", name: "Lã e couro", r: I([[["white_wool", "black_wool", "gray_wool", "light_gray_wool", "brown_wool"], 3], ["leather", 3]], true), w: { xp: 2, bag: "comum" } },
    { id: "f7", name: "Rumo ao Subterrâneo", r: { t: "phase", i: 1 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p02", name: "Subterrâneo", color: "§7", open: 1, quests: [
    { id: "s1", name: "Idade da pedra", r: I([["cobblestone", 32]]), w: { xp: 1, items: [["torch", 8]] } },
    { id: "s2", name: "Fogo aceso", r: I([["furnace", 1], ["stone_pickaxe", 1]]), w: { items: [["coal", 8]] } },
    { id: "s3", name: "Idade do ferro", r: I([["iron_ingot", 6]]), w: { xp: 2, items: [["bread", 4]] } },
    { id: "s4", name: "Cobre", r: I([["copper_ingot", 12]], true), w: { xp: 2, items: [["iron_ingot", 2]] } },
    { id: "s5", name: "Noite de terror", r: { t: "kill", id: ["zombie", "skeleton", "spider", "creeper"], n: 10 }, w: { xp: 2, items: [["arrow", 16]] } },
    { id: "s6", name: "Rumo às Cavernas", r: { t: "phase", i: 2 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p03", name: "As Cavernas", color: "§8", open: 2, quests: [
    { id: "c1", name: "Picareta de ferro", r: I([["iron_pickaxe", 1]]), w: { xp: 2, items: [["torch", 16]] } },
    { id: "c2", name: "Redstone", r: I([["redstone", 16]], true), w: { xp: 2, bag: "comum" } },
    { id: "c3", name: "Lápis-lazúli", r: I([["lapis_lazuli", 8]], true), w: { xp: 2, items: [["book", 2]] } },
    { id: "c4", name: "Armadura de ferro", r: I([["iron_helmet", 1], ["iron_chestplate", 1], ["iron_leggings", 1], ["iron_boots", 1]]), w: { xp: 4, items: [["shield", 1]] } },
    { id: "c5", name: "Brilho azul", r: I([["diamond", 1]]), w: { xp: 3, items: [["iron_ingot", 4]] } },
    { id: "c6", name: "Sem explosões", r: { t: "kill", id: "creeper", n: 4 }, w: { xp: 2, items: [["sand", 4]] } },
    { id: "c7", name: "Rumo aos Terrenos Estéreis", r: { t: "phase", i: 3 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p04", name: "Terrenos Estéreis", color: "§6", open: 3, quests: [
    { id: "e1", name: "Areia pra tudo", r: I([["sand", 32]]), w: { xp: 1, items: [["sugar_cane", 3]] } },
    { id: "e2", name: "Vidraceiro", r: I([["glass", 16]]), w: { xp: 2, items: [["glass_bottle", 3]] } },
    { id: "e3", name: "Ouro do deserto", r: I([["gold_ingot", 4]]), w: { xp: 2, items: [["golden_carrot", 4]] } },
    { id: "e4", name: "Esmeraldas", r: I([["emerald", 4]], true), w: { xp: 2, items: [["experience_bottle", 8]] } },
    { id: "e5", name: "Múmias", r: { t: "kill", id: "husk", n: 5 }, w: { xp: 2, items: [["bread", 6]] } },
    { id: "e6", name: "Rumo aos Pântanos", r: { t: "phase", i: 4 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p05", name: "Os Pântanos", color: "§a", open: 4, quests: [
    { id: "w1", name: "Argila", r: I([["clay_ball", 16]], true), w: { xp: 2, items: [["bone_meal", 8]] } },
    { id: "w2", name: "Gosmento", r: I([["slime_ball", 4]]), w: { xp: 2, items: [["piston", 2]] } },
    { id: "w3", name: "Ensopado", r: I([["mushroom_stew", 1]], true), w: { xp: 1, items: [["cooked_beef", 6]] } },
    { id: "w4", name: "Caça às bruxas", r: { t: "kill", id: "witch", n: 2 }, w: { xp: 3, items: [["redstone", 8], ["glass_bottle", 3]] } },
    { id: "w5", name: "Invocador", r: { t: "kill", id: "evocation_illager", n: 1 }, w: { xp: 4, bag: "comum" } },
    { id: "w6", name: "Rumo às Águas Profundas", r: { t: "phase", i: 5 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p06", name: "Águas Profundas", color: "§3", open: 5, quests: [
    { id: "a1", name: "Prismarinho", r: I([["prismarine_shard", 16]], true), w: { xp: 3, items: [["prismarine_crystals", 4]] } },
    { id: "a2", name: "Esponja seca", r: I([["sponge", 1]]), w: { xp: 2, items: [["sponge", 2]] } },
    { id: "a3", name: "Guardiões", r: { t: "kill", id: "guardian", n: 3 }, w: { xp: 3, items: [["cooked_salmon", 8]] } },
    { id: "a4", name: "Afogados", r: { t: "kill", id: "drowned", n: 5 }, w: { xp: 2, items: [["copper_ingot", 8]] } },
    { id: "a5", name: "O Ancião", r: { t: "kill", id: "elder_guardian", n: 1 }, w: { xp: 6, bag: "rara" } },
    { id: "a6", name: "Rumo à Selva", r: { t: "phase", i: 6 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p07", name: "A Selva", color: "§a", open: 6, quests: [
    { id: "j1", name: "Bambuzal", r: I([["bamboo", 32]]), w: { xp: 2, items: [["scaffolding", 16]] } },
    { id: "j2", name: "Melancias", r: I([["melon_slice", 16]], true), w: { xp: 2, items: [["golden_carrot", 4]] } },
    { id: "j3", name: "Cacau", r: I([["cocoa_beans", 8]]), w: { xp: 1, items: [["cookie", 8]] } },
    { id: "j4", name: "Confeiteiro", r: I([["cake", 1]], true), w: { xp: 4, bag: "comum" } },
    { id: "j5", name: "Madeira de selva", r: I([["jungle_log", 64]]), w: { xp: 2, items: [["jungle_sapling", 4]] } },
    { id: "j6", name: "Rumo ao Mundo da Neve", r: { t: "phase", i: 7 }, w: { xp: 3, bag: "rara" } },
  ] },
  { id: "p08", name: "Mundo da Neve", color: "§f", open: 7, quests: [
    { id: "n1", name: "Guerra de neve", r: I([["snowball", 16]]), w: { xp: 1, items: [["leather_boots", 1]] } },
    { id: "n2", name: "Abetos", r: I([["spruce_log", 32]]), w: { xp: 2, items: [["spruce_sapling", 2]] } },
    { id: "n3", name: "Errantes", r: { t: "kill", id: "stray", n: 3 }, w: { xp: 2, items: [["arrow", 24]] } },
    { id: "n4", name: "Urso polar", r: { t: "kill", id: "polar_bear", n: 1 }, w: { xp: 2, items: [["cooked_salmon", 8]] } },
    { id: "n5", name: "Bem protegido", r: I([["shield", 1], ["iron_chestplate", 1], ["bow", 1]]), w: { xp: 4, bag: "comum" } },
    { id: "n6", name: "Rumo ao Nether", r: { t: "phase", i: 8 }, w: { xp: 4, bag: "rara", items: [["flint_and_steel", 1]] } },
  ] },
  { id: "p09", name: "The Nether", color: "§c", open: 8, quests: [
    { id: "ne1", name: "Portal do inferno", r: { t: "dim", id: "nether" }, w: { xp: 3, items: [["golden_carrot", 6]] } },
    { id: "ne2", name: "Varas de blaze", r: I([["blaze_rod", 6]]), w: { xp: 3, items: [["ender_pearl", 2]] } },
    { id: "ne3", name: "Esqueletos wither", r: { t: "kill", id: "wither_skeleton", n: 3 }, w: { xp: 3, bag: "comum" } },
    { id: "ne4", name: "Lágrimas de ghast", r: { t: "kill", id: "ghast", n: 1 }, w: { xp: 3, items: [["gold_block", 1]] } },
    { id: "ne5", name: "Alquimista", r: I([["brewing_stand", 1]]), w: { xp: 2, items: [["nether_wart", 4], ["glass_bottle", 3]] } },
    { id: "ne6", name: "Encantador", r: I([["enchanting_table", 1]]), w: { xp: 4, items: [["bookshelf", 4]] } },
    { id: "ne7", name: "Netherite!", r: I([["netherite_ingot", 1]]), w: { xp: 6, bag: "rara" } },
    { id: "ne8", name: "Rumo ao End", r: { t: "phase", i: 9 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p10", name: "The End", color: "§d", open: 9, quests: [
    { id: "en1", name: "Olhos do ender", r: I([["ender_eye", 12]]), w: { xp: 4, items: [["ender_pearl", 4]] } },
    { id: "en2", name: "O outro lado", r: { t: "dim", id: "the_end" }, w: { xp: 5, bag: "rara" } },
    { id: "en3", name: "Endermen", r: { t: "kill", id: "enderman", n: 10 }, w: { xp: 4, items: [["experience_bottle", 16]] } },
    { id: "en4", name: "Shulkers", r: I([["shulker_shell", 2]]), w: { xp: 3, items: [["shulker_shell", 2]] } },
    { id: "en5", name: "Mata-dragão", r: { t: "kill", id: "ender_dragon", n: 1 }, w: { xp: 10, bag: "epica" } },
    { id: "en6", name: "Biomas novos", r: { t: "phase", i: 10 }, w: { xp: 5, bag: "epica" } },
  ] },
  { id: "p11", name: "Cerejeira", color: "§d", open: 10, quests: [
    { id: "ch1", name: "Madeira rosa", r: I([["cherry_log", 32]]), w: { xp: 2, items: [["cherry_sapling", 2]] } },
    { id: "ch2", name: "Pétalas", r: I([["pink_petals", 16]]), w: { xp: 2, items: [["bone_meal", 16]] } },
    { id: "ch3", name: "Apicultor", r: I([["beehive", 1]]), w: { xp: 3, items: [["campfire", 1]] } },
    { id: "ch4", name: "Mel", r: I([["honey_bottle", 4]], true), w: { xp: 3, bag: "comum" } },
    { id: "ch5", name: "Rumo às Montanhas", r: { t: "phase", i: 11 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p12", name: "Montanhas", color: "§7", open: 11, quests: [
    { id: "m1", name: "Rico em esmeraldas", r: I([["emerald", 16]]), w: { xp: 4 } },
    { id: "m2", name: "Ametista", r: I([["amethyst_shard", 8]]), w: { xp: 2, items: [["spyglass", 1]] } },
    { id: "m3", name: "Neve em pó", r: I([["powder_snow_bucket", 1]]), w: { xp: 2, items: [["leather_helmet", 1]] } },
    { id: "m4", name: "Calcita", r: I([["calcite", 32]]), w: { xp: 2, items: [["iron_block", 1]] } },
    { id: "m5", name: "Rumo às Cavernas Lush", r: { t: "phase", i: 12 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p13", name: "Cavernas Lush", color: "§a", open: 12, quests: [
    { id: "l1", name: "Frutas brilhantes", r: I([["glow_berries", 16]]), w: { xp: 2, items: [["glow_ink_sac", 2]] } },
    { id: "l2", name: "Axolote", r: I([["axolotl_bucket", 1]]), w: { xp: 3, items: [["tropical_fish_bucket", 1]] } },
    { id: "l3", name: "Musgo", r: I([["moss_block", 32]]), w: { xp: 2, items: [["azalea", 2]] } },
    { id: "l4", name: "Flor de esporo", r: I([["spore_blossom", 1]]), w: { xp: 3, bag: "comum" } },
    { id: "l5", name: "Rumo ao Dripstone", r: { t: "phase", i: 13 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p14", name: "Cavernas de Dripstone", color: "§6", open: 13, quests: [
    { id: "d1", name: "Espeleotemas", r: I([["pointed_dripstone", 16]]), w: { xp: 2, items: [["cauldron", 1]] } },
    { id: "d2", name: "Lava infinita", r: I([["lava_bucket", 1]]), w: { xp: 3 } },
    { id: "d3", name: "Cobre em massa", r: I([["copper_ingot", 32]], true), w: { xp: 3, bag: "comum" } },
    { id: "d4", name: "Diamantes", r: I([["diamond", 4]]), w: { xp: 3, items: [["iron_block", 2]] } },
    { id: "d5", name: "Rumo ao Mangue", r: { t: "phase", i: 14 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p15", name: "Mangue", color: "§2", open: 14, quests: [
    { id: "mg1", name: "Tijolos de lama", r: I([["mud_bricks", 32]]), w: { xp: 2 } },
    { id: "mg2", name: "Propágulos", r: I([["mangrove_propagule", 4]]), w: { xp: 2, items: [["bone_meal", 16]] } },
    { id: "mg3", name: "Slimes", r: { t: "kill", id: "slime", n: 5 }, w: { xp: 3, items: [["sticky_piston", 2]] } },
    { id: "mg4", name: "Luzes de sapo", r: I([[["ochre_froglight", "verdant_froglight", "pearlescent_froglight"], 3]]), w: { xp: 4, bag: "comum" } },
    { id: "mg5", name: "Rumo ao Pale Garden", r: { t: "phase", i: 15 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p16", name: "Pale Garden", color: "§7", open: 15, quests: [
    { id: "pg1", name: "Carvalho pálido", r: I([["pale_oak_log", 16]]), w: { xp: 2, items: [["pale_oak_sapling", 2]] } },
    { id: "pg2", name: "Rangentes", r: { t: "kill", id: "creaking", n: 3 }, w: { xp: 3, items: [["resin_clump", 8]] } },
    { id: "pg3", name: "Tijolos de resina", r: I([["resin_brick", 16]]), w: { xp: 3 } },
    { id: "pg4", name: "Coração de rangente", r: I([["creaking_heart", 1]]), w: { xp: 4, bag: "comum" } },
    { id: "pg5", name: "Rumo às Trial Chambers", r: { t: "phase", i: 16 }, w: { xp: 4, bag: "rara" } },
  ] },
  { id: "p17", name: "Trial Chambers", color: "§6", open: 16, quests: [
    { id: "t1", name: "Breezes", r: { t: "kill", id: "breeze", n: 5 }, w: { xp: 4 } },
    { id: "t2", name: "Varas de breeze", r: I([["breeze_rod", 4]]), w: { xp: 3, items: [["breeze_rod", 1]] } },
    { id: "t3", name: "Bogged", r: { t: "kill", id: "bogged", n: 5 }, w: { xp: 3, items: [["arrow", 32]] } },
    { id: "t4", name: "Garrafa ominosa", r: I([["ominous_bottle", 1]]), w: { xp: 3, bag: "comum" } },
    { id: "t5", name: "Tufo", r: I([["tuff_bricks", 32]]), w: { xp: 2, items: [["copper_block", 4]] } },
    { id: "t6", name: "Rumo ao Deep Dark", r: { t: "phase", i: 17 }, w: { xp: 5, bag: "rara" } },
  ] },
  { id: "p18", name: "Deep Dark", color: "§3", open: 17, quests: [
    { id: "dd1", name: "Sculk", r: I([["sculk", 16]]), w: { xp: 3 } },
    { id: "dd2", name: "Catalisador", r: I([["sculk_catalyst", 1]]), w: { xp: 3 } },
    { id: "dd3", name: "Ecos", r: I([["echo_shard", 8]]), w: { xp: 4, items: [["compass", 1]] } },
    { id: "dd4", name: "Bússola de recuperação", r: I([["recovery_compass", 1]]), w: { xp: 4, bag: "rara" } },
    { id: "dd5", name: "ZERADO!", r: { t: "done" }, w: { xp: 15, bag: "epica" } },
  ] },

  // ------------------------------------------------------------------ depois de zerar
  { id: "ult", name: "Ultimate", color: "§c", open: "ultimate", quests: [
    { id: "u1", name: "Sobrevivente", r: { t: "ublocks", n: 300 }, w: { xp: 5, bag: "rara" } },
    { id: "u2", name: "Blindados", r: { t: "kill", id: "@armored", n: 10 }, w: { xp: 6, bag: "rara" } },
    { id: "u3", name: "Miniboss", r: { t: "kill", id: "@boss", n: 1 }, w: { xp: 8, bag: "epica" } },
    { id: "u4", name: "Warden", r: { t: "kill", id: "warden", n: 1 }, w: { xp: 10, bag: "epica" } },
    { id: "u5", name: "Asas", r: I([["elytra", 1]]), w: { xp: 6, items: [["firework_rocket", 32]] } },
    { id: "u6", name: "Imortal", r: I([["totem_of_undying", 2]]), w: { xp: 6, bag: "epica" } },
    { id: "u7", name: "Mestre do OneBlock", r: { t: "ublocks", n: 2000 }, w: { xp: 25, bag: "epica", items: [["enchanted_golden_apple", 1]] } },
  ] },
];

export const HOSTILE_MOBS = HOSTILE;
