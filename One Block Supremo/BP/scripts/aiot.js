// AIOT: gasta durabilidade, ara a terra, faz caminho e descasca troncos.
import { world, system, EquipmentSlot, BlockPermutation } from "@minecraft/server";

const isAiot = (item) => item?.typeId?.startsWith("obs:aiot_");

function damageHeld(player, amount = 1) {
  const eq = player.getComponent("minecraft:equippable");
  if (!eq) return;
  const item = eq.getEquipment(EquipmentSlot.Mainhand);
  if (!isAiot(item)) return;
  const dur = item.getComponent("minecraft:durability");
  if (!dur) return;
  let unbreaking = 0;
  try { unbreaking = item.getComponent("minecraft:enchantable")?.getEnchantment("unbreaking")?.level ?? 0; } catch { /* */ }
  for (let i = 0; i < amount; i++) {
    if (Math.random() < 1 / (unbreaking + 1)) dur.damage = Math.min(dur.damage + 1, dur.maxDurability);
  }
  if (dur.damage >= dur.maxDurability) {
    eq.setEquipment(EquipmentSlot.Mainhand, undefined);
    try { player.playSound("random.break"); } catch { /* */ }
  } else {
    eq.setEquipment(EquipmentSlot.Mainhand, item);
  }
}

const TILLABLE = new Set(["minecraft:grass_block", "minecraft:dirt", "minecraft:dirt_path", "minecraft:coarse_dirt", "minecraft:rooted_dirt"]);

function strippedId(id) {
  const name = id.replace("minecraft:", "");
  if (name.startsWith("stripped_")) return undefined;
  if (/_log$|_wood$|_stem$|_hyphae$/.test(name) || name === "bamboo_block") return "minecraft:stripped_" + name;
  return undefined;
}

export function initAiot() {
  world.afterEvents.playerBreakBlock.subscribe((ev) => {
    if (isAiot(ev.itemStackBeforeBreak)) damageHeld(ev.player);
  });

  world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
    if (!isAiot(ev.itemStack)) return;
    const block = ev.block;
    const player = ev.player;
    const id = block.typeId;
    system.run(() => {
      try {
        const above = block.above();
        if (TILLABLE.has(id) && above?.isAir) {
          if (player.isSneaking && id === "minecraft:grass_block") {
            block.setType("minecraft:dirt_path");
          } else if (id === "minecraft:coarse_dirt" || id === "minecraft:rooted_dirt") {
            block.setType("minecraft:dirt");
          } else if (id !== "minecraft:dirt_path" || !player.isSneaking) {
            block.setType("minecraft:farmland");
          }
          player.playSound("use.gravel");
          damageHeld(player);
          return;
        }
        const stripped = strippedId(id);
        if (stripped) {
          let axis;
          try { axis = block.permutation.getState("pillar_axis"); } catch { /* */ }
          try {
            block.setPermutation(BlockPermutation.resolve(stripped, axis ? { pillar_axis: axis } : {}));
          } catch {
            block.setType(stripped);
          }
          player.playSound("use.wood");
          damageHeld(player);
        }
      } catch { /* bloco mudou */ }
    });
  });
}
