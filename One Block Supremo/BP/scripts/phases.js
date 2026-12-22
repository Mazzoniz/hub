// Fases do One Block Supremo.
// Fases 1-10: baseadas no One Block Survival da emywilk (mesma ordem, mesmo tamanho, mesmos blocos,
// com nomes de bloco atualizados). Fases 11-18: biomas novos, depois do End.
//
// len        = blocos da fase no tamanho Normal (Rápido = metade, Longo = 1,6x)
// blocks     = [id, peso]  (pesos somam ~100 = porcentagem)
// mobs       = [id, peso]  mobChance = chance de vir um mob junto com o bloco
// chest.common / chest.rare = itens dos baús desta fase: [id, min, max, peso]

export const PHASES = [
  // ================================================================ ORIGINAL (emywilk)
  {
    name: "Floresta", color: "§2", len: 350, mobChance: 0.0144,
    blocks: [["grass_block", 40], ["dirt", 9], ["pumpkin", 3], ["oak_log", 14], ["oak_leaves", 10], ["birch_log", 6], ["birch_leaves", 5], ["spruce_log", 5], ["spruce_leaves", 4], ["acacia_log", 4], ["acacia_leaves", 3], ["dark_oak_log", 4], ["dark_oak_leaves", 3], ["jungle_log", 2], ["jungle_leaves", 2]],
    mobs: [["chicken", 1], ["cow", 1], ["pig", 1], ["rabbit", 1], ["sheep", 1]],
    chest: {
      common: [["oak_sapling", 1, 2, 4], ["birch_sapling", 1, 2, 4], ["spruce_sapling", 1, 2, 3], ["acacia_sapling", 1, 2, 3], ["jungle_sapling", 1, 2, 2], ["dark_oak_sapling", 2, 4, 2], ["poppy", 1, 1, 2], ["dandelion", 1, 1, 2], ["blue_orchid", 1, 1, 1], ["allium", 1, 1, 1], ["azure_bluet", 1, 1, 1], ["red_tulip", 1, 1, 1], ["oxeye_daisy", 1, 1, 1], ["cornflower", 1, 1, 1], ["sunflower", 1, 1, 1], ["lilac", 1, 1, 1], ["rose_bush", 1, 1, 1], ["peony", 1, 1, 1], ["apple", 1, 2, 4], ["stick", 1, 3, 3], ["wheat_seeds", 2, 3, 4], ["pumpkin_seeds", 1, 2, 4], ["beetroot_seeds", 1, 2, 4], ["potato", 1, 2, 4], ["carrot", 1, 2, 4], ["bread", 2, 4, 8]],
      rare: [["bone_meal", 3, 6, 3], ["apple", 3, 4, 3], ["dark_oak_sapling", 4, 4, 2], ["jungle_sapling", 2, 4, 2], ["sweet_berries", 2, 3, 2], ["string", 2, 3, 2], ["leather", 1, 2, 2]],
    },
  },
  {
    name: "Subterrâneo", color: "§6", len: 401, mobChance: 0.0144,
    blocks: [["stone", 55], ["granite", 6], ["diorite", 6], ["andesite", 6], ["coal_ore", 8], ["iron_ore", 6], ["copper_ore", 5], ["gravel", 6], ["dirt", 2]],
    mobs: [["zombie", 3], ["skeleton", 3], ["spider", 3], ["creeper", 2], ["cave_spider", 1]],
    chest: {
      common: [["web", 1, 1, 5], ["bone", 1, 3, 4], ["short_grass", 1, 1, 1], ["string", 1, 2, 3], ["coal", 2, 4, 3], ["torch", 2, 4, 3], ["flint", 1, 2, 2], ["raw_copper", 1, 3, 2], ["raw_iron", 1, 1, 1]],
      rare: [["raw_iron", 2, 3, 3], ["iron_ingot", 1, 2, 2], ["bucket", 1, 1, 2], ["coal", 4, 8, 2], ["copper_ingot", 2, 4, 2]],
    },
  },
  {
    name: "As Cavernas", color: "§7", len: 701, mobChance: 0.0144,
    blocks: [["stone", 50], ["deepslate", 6], ["granite", 4], ["diorite", 4], ["andesite", 4], ["coal_ore", 5], ["iron_ore", 6], ["gold_ore", 4], ["redstone_ore", 4], ["lapis_ore", 2], ["diamond_ore", 1], ["gravel", 5], ["mossy_cobblestone", 2], ["cobblestone", 2]],
    mobs: [["cave_spider", 3], ["zombie", 2], ["skeleton", 2], ["creeper", 2], ["spider", 1]],
    chest: {
      common: [["gunpowder", 2, 3, 4], ["rotten_flesh", 2, 3, 4], ["bone", 3, 5, 4], ["string", 1, 2, 4], ["wheat", 2, 4, 2], ["bread", 1, 2, 2], ["coal", 3, 5, 2], ["redstone", 3, 5, 2], ["paper", 1, 3, 3], ["beetroot_seeds", 2, 4, 1], ["melon_seeds", 2, 4, 1], ["pumpkin_seeds", 2, 3, 1]],
      rare: [["iron_ingot", 1, 2, 3], ["gold_ingot", 1, 1, 2], ["golden_apple", 1, 1, 1], ["name_tag", 1, 1, 1], ["saddle", 1, 1, 1], ["lava_bucket", 1, 1, 1], ["redstone", 5, 8, 2], ["lapis_lazuli", 3, 5, 2]],
    },
  },
  {
    name: "Terrenos Estéreis", color: "§e", len: 801, mobChance: 0.0144,
    blocks: [["sand", 22], ["red_sand", 22], ["sandstone", 12], ["red_sandstone", 12], ["orange_terracotta", 4], ["yellow_terracotta", 4], ["red_terracotta", 4], ["white_terracotta", 3], ["brown_terracotta", 3], ["light_gray_terracotta", 3], ["black_terracotta", 2], ["gold_ore", 3], ["emerald_ore", 1]],
    mobs: [["husk", 3], ["llama", 1], ["horse", 1], ["donkey", 1], ["villager_v2", 1], ["cat", 1], ["armadillo", 1], ["camel", 1]],
    chest: {
      common: [["bone", 2, 3, 3], ["spider_eye", 1, 2, 3], ["sand", 6, 10, 6], ["deadbush", 1, 2, 3], ["cactus", 1, 2, 2], ["rabbit_hide", 1, 2, 2], ["gold_nugget", 2, 4, 2], ["rotten_flesh", 2, 3, 2]],
      rare: [["emerald", 2, 3, 3], ["water_bucket", 1, 1, 3], ["gold_ingot", 1, 2, 2], ["tnt", 1, 2, 1], ["armadillo_scute", 1, 2, 1]],
    },
  },
  {
    name: "Os Pântanos", color: "§2", len: 801, mobChance: 0.0144,
    blocks: [["grass_block", 34], ["podzol", 30], ["clay", 8], ["oak_log", 10], ["oak_leaves", 6], ["brown_mushroom_block", 4], ["red_mushroom_block", 4], ["mud", 4]],
    mobs: [["witch", 2], ["cow", 1], ["pig", 1], ["sheep", 1], ["chicken", 1], ["mooshroom", 1], ["villager_v2", 1], ["zombie_villager_v2", 1], ["cat", 1], ["vindicator", 1], ["evocation_illager", 1]],
    chest: {
      common: [["waterlily", 2, 3, 4], ["seagrass", 2, 4, 3], ["vine", 3, 5, 4], ["brown_mushroom", 1, 2, 4], ["red_mushroom", 2, 3, 4], ["deadbush", 1, 1, 2], ["clay_ball", 2, 4, 2], ["slime_ball", 1, 2, 1]],
      rare: [["slime_ball", 3, 5, 2], ["lead", 1, 1, 2], ["emerald", 1, 2, 2], ["name_tag", 1, 1, 1], ["glass_bottle", 2, 3, 1]],
    },
  },
  {
    name: "Águas Profundas", color: "§b", len: 801, mobChance: 0.0144,
    blocks: [["sand", 26], ["gravel", 14], ["clay", 14], ["tube_coral_block", 3], ["brain_coral_block", 3], ["bubble_coral_block", 3], ["fire_coral_block", 3], ["horn_coral_block", 3], ["dead_tube_coral_block", 3], ["dead_brain_coral_block", 3], ["dead_bubble_coral_block", 3], ["dead_fire_coral_block", 3], ["dead_horn_coral_block", 3], ["prismarine", 3], ["prismarine_bricks", 3], ["dark_prismarine", 3], ["sea_lantern", 3], ["wet_sponge", 3], ["magma", 3]],
    mobs: [["drowned", 3], ["turtle", 2], ["dolphin", 1], ["squid", 1], ["cod", 1], ["salmon", 1], ["pufferfish", 1], ["tropicalfish", 1], ["guardian", 1], ["elder_guardian", 0.2]],
    chest: {
      common: [["paper", 1, 2, 3], ["wheat", 2, 3, 3], ["carrot", 1, 1, 3], ["potato", 1, 1, 3], ["poisonous_potato", 1, 1, 2], ["gunpowder", 2, 3, 3], ["leather_helmet", 1, 1, 1], ["leather_chestplate", 1, 1, 1], ["leather_leggings", 1, 1, 1], ["leather_boots", 1, 1, 1], ["kelp", 2, 4, 3], ["sea_pickle", 1, 2, 2], ["prismarine_shard", 2, 3, 2], ["iron_nugget", 1, 3, 2], ["gold_nugget", 1, 3, 2], ["book", 1, 1, 2], ["compass", 1, 1, 1], ["clock", 1, 1, 1], ["empty_map", 1, 1, 1]],
      rare: [["iron_ingot", 1, 2, 3], ["gold_ingot", 1, 2, 3], ["emerald", 1, 2, 2], ["experience_bottle", 1, 3, 2], ["tnt", 2, 3, 2], ["diamond", 1, 1, 1], ["golden_apple", 1, 1, 1], ["golden_helmet", 1, 1, 1], ["nautilus_shell", 1, 1, 1], ["prismarine_crystals", 2, 4, 2]],
    },
  },
  {
    name: "A Selva", color: "§2", len: 801, mobChance: 0.0144,
    blocks: [["grass_block", 40], ["jungle_log", 20], ["oak_log", 12], ["jungle_leaves", 12], ["melon_block", 6], ["bamboo_block", 4], ["podzol", 4]],
    mobs: [["ocelot", 1], ["panda", 1], ["parrot", 1], ["chicken", 1], ["cow", 1], ["pig", 1], ["sheep", 1], ["villager_v2", 1]],
    chest: {
      common: [["short_grass", 1, 2, 3], ["cocoa_beans", 2, 3, 4], ["bamboo", 3, 5, 4], ["melon_seeds", 2, 3, 4], ["vine", 3, 5, 4], ["jungle_sapling", 1, 2, 4], ["oak_sapling", 1, 1, 3]],
      rare: [["emerald", 1, 2, 2], ["arrow", 4, 8, 2], ["gold_ingot", 1, 2, 2], ["iron_ingot", 1, 2, 2], ["bone", 3, 5, 2], ["saddle", 1, 1, 1], ["diamond", 1, 1, 1]],
    },
  },
  {
    name: "Mundo da Neve", color: "§f", len: 801, mobChance: 0.0144,
    blocks: [["packed_ice", 25], ["blue_ice", 12], ["snow", 14], ["ice", 14], ["spruce_log", 14], ["spruce_leaves", 6], ["powder_snow", 4], ["grass_block", 7]],
    mobs: [["polar_bear", 1], ["fox", 1], ["wolf", 1], ["rabbit", 1], ["chicken", 1], ["cow", 1], ["pig", 1], ["sheep", 1], ["villager_v2", 1], ["stray", 1]],
    chest: {
      common: [["spruce_sapling", 1, 2, 3], ["fern", 2, 3, 3], ["large_fern", 1, 2, 2], ["coal", 3, 5, 3], ["apple", 1, 1, 3], ["wheat", 3, 5, 3], ["rotten_flesh", 2, 4, 3], ["carrot", 1, 2, 3], ["potato", 1, 2, 3], ["arrow", 2, 3, 3], ["string", 2, 4, 3], ["tripwire_hook", 1, 2, 2], ["snowball", 4, 8, 3], ["gold_nugget", 1, 2, 2]],
      rare: [["iron_ingot", 1, 3, 3], ["emerald", 1, 2, 2], ["golden_apple", 1, 1, 1], ["experience_bottle", 1, 3, 2], ["dark_oak_log", 4, 4, 2], ["stone_axe", 1, 1, 1]],
    },
  },
  {
    name: "The Nether", color: "§c", len: 901, mobChance: 0.0144,
    blocks: [["netherrack", 52], ["soul_sand", 10], ["soul_soil", 3], ["glowstone", 6], ["quartz_ore", 6], ["nether_gold_ore", 4], ["magma", 3], ["obsidian", 3], ["nether_wart_block", 3], ["red_nether_brick", 3], ["nether_brick", 3], ["blackstone", 2], ["gold_block", 1], ["ancient_debris", 1]],
    mobs: [["blaze", 3], ["enderman", 2], ["ghast", 1], ["magma_cube", 1], ["skeleton", 1], ["wither_skeleton", 1], ["zombie_pigman", 1]],
    chest: {
      common: [["gold_nugget", 2, 5, 4], ["nether_wart", 2, 5, 4], ["flint", 1, 2, 3], ["fire_charge", 1, 3, 3], ["obsidian", 1, 3, 3], ["quartz", 2, 4, 3], ["glowstone_dust", 2, 4, 2], ["magma_cream", 1, 1, 1], ["light_weighted_pressure_plate", 1, 1, 1], ["blaze_rod", 1, 1, 3]],
      rare: [["gold_ingot", 1, 3, 3], ["golden_sword", 1, 1, 1], ["golden_chestplate", 1, 1, 1], ["golden_helmet", 1, 1, 1], ["golden_pickaxe", 1, 1, 1], ["golden_horse_armor", 1, 1, 1], ["saddle", 1, 1, 1], ["flint_and_steel", 1, 1, 1], ["iron_ingot", 1, 2, 1], ["diamond", 1, 1, 1], ["golden_carrot", 1, 2, 1], ["glistering_melon_slice", 1, 1, 1], ["golden_apple", 1, 1, 1], ["clock", 1, 1, 1], ["blaze_rod", 1, 2, 3]],
      // vai junto no baú de fim de fase (além da peça do portal)
      bonus: [["blaze_rod", 3, 3]],
    },
  },
  {
    name: "The End", color: "§5", len: 742, mobChance: 0.0144,
    blocks: [["end_stone", 68], ["obsidian", 7], ["purpur_block", 8], ["purpur_pillar", 4], ["end_bricks", 5], ["purple_stained_glass", 4]],
    mobs: [["enderman", 1], ["endermite", 1], ["shulker", 1]],
    chest: {
      common: [["chorus_fruit", 2, 4, 4], ["chorus_flower", 1, 2, 4], ["ender_pearl", 1, 2, 5], ["popped_chorus_fruit", 1, 2, 2], ["end_rod", 1, 2, 2], ["purpur_block", 2, 4, 2]],
      rare: [["diamond", 1, 1, 3], ["diamond_sword", 1, 1, 1], ["diamond_helmet", 1, 1, 1], ["diamond_chestplate", 1, 1, 1], ["diamond_leggings", 1, 1, 1], ["diamond_boots", 1, 1, 1], ["shulker_shell", 1, 1, 1], ["ender_pearl", 3, 4, 2]],
    },
  },

  // ================================================================ BIOMAS NOVOS
  {
    name: "Cerejeira", color: "§d", len: 800, mobChance: 0.0144,
    blocks: [["grass_block", 38], ["cherry_log", 22], ["cherry_leaves", 16], ["dirt", 10], ["stone", 6], ["moss_block", 4], ["bee_nest", 1]],
    mobs: [["bee", 1], ["rabbit", 1], ["sheep", 1], ["pig", 1], ["horse", 1]],
    chest: {
      common: [["cherry_sapling", 1, 2, 4], ["pink_petals", 2, 4, 4], ["bone_meal", 2, 4, 3], ["sweet_berries", 1, 3, 3], ["wheat_seeds", 2, 3, 3], ["honeycomb", 1, 2, 2], ["cherry_log", 2, 4, 2]],
      rare: [["honey_bottle", 1, 2, 2], ["emerald", 1, 2, 2], ["iron_ingot", 1, 2, 2], ["golden_carrot", 1, 2, 1], ["saddle", 1, 1, 1]],
    },
  },
  {
    name: "Montanhas", color: "§f", len: 800, mobChance: 0.0144,
    blocks: [["stone", 34], ["snow", 10], ["calcite", 6], ["packed_ice", 4], ["coal_ore", 8], ["iron_ore", 7], ["emerald_ore", 2], ["spruce_log", 10], ["spruce_leaves", 6], ["coarse_dirt", 5], ["grass_block", 5], ["powder_snow", 3]],
    mobs: [["goat", 3], ["llama", 1], ["rabbit", 1], ["fox", 1]],
    chest: {
      common: [["coal", 3, 5, 3], ["raw_iron", 1, 3, 3], ["snowball", 3, 6, 3], ["spruce_sapling", 1, 2, 3], ["sweet_berries", 1, 3, 2], ["leather", 1, 2, 2], ["emerald", 1, 1, 1]],
      rare: [["emerald", 2, 4, 3], ["raw_iron", 3, 5, 2], ["iron_ingot", 2, 3, 2], ["amethyst_shard", 2, 4, 2], ["diamond", 1, 1, 1]],
    },
  },
  {
    name: "Cavernas Lush", color: "§a", len: 800, mobChance: 0.0144,
    blocks: [["moss_block", 28], ["stone", 18], ["clay", 10], ["rooted_dirt", 8], ["azalea_leaves", 10], ["flowering_azalea_leaves", 6], ["deepslate", 8], ["copper_ore", 6], ["mossy_cobblestone", 4], ["iron_ore", 2]],
    mobs: [["axolotl", 2], ["glow_squid", 1], ["creeper", 1], ["zombie", 1]],
    chest: {
      common: [["glow_berries", 2, 4, 4], ["azalea", 1, 1, 3], ["flowering_azalea", 1, 1, 2], ["moss_carpet", 2, 4, 3], ["small_dripleaf_block", 1, 1, 2], ["big_dripleaf", 1, 1, 2], ["spore_blossom", 1, 1, 1], ["clay_ball", 2, 4, 3]],
      rare: [["axolotl_bucket", 1, 1, 1], ["raw_copper", 3, 5, 2], ["glow_ink_sac", 1, 2, 2], ["iron_ingot", 1, 2, 2], ["amethyst_shard", 2, 4, 2]],
    },
  },
  {
    name: "Cavernas de Dripstone", color: "§6", len: 800, mobChance: 0.0144,
    blocks: [["dripstone_block", 28], ["stone", 20], ["tuff", 12], ["calcite", 6], ["copper_ore", 10], ["deepslate_copper_ore", 6], ["deepslate_iron_ore", 6], ["granite", 6], ["raw_copper_block", 2], ["deepslate_gold_ore", 2], ["deepslate_diamond_ore", 1]],
    mobs: [["zombie", 2], ["skeleton", 2], ["creeper", 1], ["drowned", 1]],
    chest: {
      common: [["pointed_dripstone", 2, 4, 4], ["raw_copper", 3, 6, 4], ["copper_ingot", 2, 4, 3], ["coal", 2, 4, 3], ["raw_iron", 1, 2, 2], ["torch", 2, 4, 2]],
      rare: [["iron_ingot", 2, 4, 3], ["gold_ingot", 1, 2, 2], ["amethyst_shard", 3, 5, 2], ["lightning_rod", 1, 1, 1], ["diamond", 1, 1, 1]],
    },
  },
  {
    name: "Mangue", color: "§a", len: 800, mobChance: 0.0144,
    blocks: [["mud", 24], ["mangrove_log", 20], ["mangrove_leaves", 12], ["mangrove_roots", 10], ["muddy_mangrove_roots", 10], ["packed_mud", 8], ["mud_bricks", 4], ["clay", 8], ["grass_block", 4]],
    mobs: [["frog", 3], ["slime", 1], ["drowned", 1], ["witch", 1]],
    chest: {
      common: [["mangrove_propagule", 1, 2, 4], ["mud", 2, 4, 3], ["clay_ball", 2, 4, 3], ["waterlily", 1, 2, 3], ["vine", 2, 4, 3], ["slime_ball", 1, 2, 2]],
      rare: [["slime_ball", 3, 5, 2], ["lead", 1, 1, 2], ["emerald", 1, 2, 2], ["ochre_froglight", 1, 1, 1], ["verdant_froglight", 1, 1, 1], ["pearlescent_froglight", 1, 1, 1]],
    },
  },
  {
    name: "Pale Garden", color: "§7", len: 800, mobChance: 0.0144,
    blocks: [["pale_oak_log", 24], ["pale_oak_leaves", 14], ["pale_moss_block", 18], ["grass_block", 18], ["dirt", 10], ["dark_oak_log", 8], ["resin_block", 2]],
    mobs: [["creaking", 1], ["zombie", 2], ["skeleton", 1], ["spider", 1]],
    chest: {
      common: [["pale_oak_sapling", 1, 2, 4], ["pale_moss_carpet", 2, 4, 3], ["pale_hanging_moss", 1, 3, 3], ["resin_clump", 2, 4, 4], ["open_eyeblossom", 1, 1, 2], ["closed_eyeblossom", 1, 1, 2], ["dark_oak_sapling", 1, 2, 2]],
      rare: [["resin_brick", 2, 4, 2], ["creaking_heart", 1, 1, 1], ["iron_ingot", 1, 3, 2], ["emerald", 1, 2, 2], ["golden_apple", 1, 1, 1]],
    },
  },
  {
    name: "Trial Chambers", color: "§6", len: 800, mobChance: 0.0144,
    blocks: [["tuff_bricks", 18], ["tuff", 14], ["polished_tuff", 10], ["chiseled_tuff", 6], ["chiseled_tuff_bricks", 4], ["copper_block", 7], ["exposed_copper", 5], ["weathered_copper", 4], ["oxidized_copper", 4], ["cut_copper", 6], ["copper_grate", 5], ["chiseled_copper", 4]],
    mobs: [["breeze", 3], ["bogged", 3], ["zombie", 2], ["spider", 1]],
    chest: {
      common: [["arrow", 4, 8, 4], ["copper_ingot", 2, 4, 3], ["raw_copper", 2, 4, 2], ["bread", 1, 3, 3], ["baked_potato", 1, 3, 2], ["wind_charge", 2, 4, 3], ["breeze_rod", 1, 1, 1], ["emerald", 1, 2, 2]],
      rare: [["ominous_bottle", 1, 1, 1], ["diamond", 1, 2, 2], ["emerald", 2, 4, 2], ["golden_apple", 1, 1, 2], ["iron_ingot", 2, 3, 2], ["flow_armor_trim_smithing_template", 1, 1, 1], ["bolt_armor_trim_smithing_template", 1, 1, 1]],
    },
  },
  {
    name: "Deep Dark", color: "§3", len: 800, mobChance: 0.0144,
    blocks: [["sculk", 24], ["deepslate", 18], ["deepslate_tiles", 10], ["deepslate_bricks", 8], ["polished_deepslate", 6], ["cracked_deepslate_tiles", 4], ["sculk_sensor", 4], ["sculk_catalyst", 2], ["sculk_shrieker", 2], ["gray_wool", 3], ["deepslate_gold_ore", 4], ["deepslate_redstone_ore", 3], ["deepslate_diamond_ore", 2]],
    mobs: [["enderman", 3], ["skeleton", 2], ["zombie", 2]],
    chest: {
      common: [["sculk", 2, 4, 3], ["candle", 1, 3, 3], ["bone", 2, 4, 3], ["coal", 3, 5, 3], ["soul_torch", 2, 4, 3], ["gray_wool", 1, 3, 2], ["echo_shard", 1, 1, 1]],
      rare: [["echo_shard", 2, 3, 2], ["disc_fragment_5", 1, 2, 2], ["diamond", 1, 2, 2], ["golden_apple", 1, 1, 1], ["ward_armor_trim_smithing_template", 1, 1, 1], ["amethyst_shard", 3, 5, 1]],
    },
  },
];

// Mobs hostis usados na fase Ultimate (o Wither boss NUNCA aparece).
export const ULTIMATE_MOBS = [["zombie", 4], ["skeleton", 4], ["husk", 2], ["stray", 2], ["drowned", 2], ["wither_skeleton", 2], ["spider", 2], ["creeper", 2], ["enderman", 2], ["blaze", 2], ["piglin_brute", 1], ["vindicator", 1], ["breeze", 1], ["bogged", 1]];

// Mobs que podem vir com armadura (precisam ser humanoides).
export const ARMORED_MOBS = [["zombie", 4], ["skeleton", 4], ["husk", 2], ["stray", 2], ["drowned", 1], ["wither_skeleton", 2], ["piglin_brute", 1], ["bogged", 1]];
