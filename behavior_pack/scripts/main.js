import { world, system, Player, EquipmentSlot } from "@minecraft/server";

/**
 * CONFIG
 */
const CONFIG = {
  worldCenter: { x: 0, z: 0 },
  armorIds: {
    head: "halloween:helmet",
    chest: "halloween:chestplate",
    legs: "halloween:leggings",
    feet: "halloween:boots"
  },
  // Diamond seeding
  seedDiamondsOnStart: true,
  desiredDiamonds: 100000,
};

/** Armor special: on damage, 1% to +1 max heart (full set: 3%) */
world.afterEvents.entityHurt.subscribe((ev) => {
  const ent = ev.entity;
  if (!(ent instanceof Player)) return;
  const eq = ent.getComponent("equippable");
  if (!eq) return;
  let count = 0;
  try {
    if (eq.getEquipment(EquipmentSlot.Head)?.typeId === CONFIG.armorIds.head) count++;
    if (eq.getEquipment(EquipmentSlot.Chest)?.typeId === CONFIG.armorIds.chest) count++;
    if (eq.getEquipment(EquipmentSlot.Legs)?.typeId === CONFIG.armorIds.legs) count++;
    if (eq.getEquipment(EquipmentSlot.Feet)?.typeId === CONFIG.armorIds.feet) count++;
  } catch {}
  if (count === 0) return;
  const full = count === 4;
  const chance = full ? 0.03 : 0.01;
  if (Math.random() < chance) {
    const hp = ent.getComponent("health");
    if (!hp) return;
    // store bonus hearts as a dynamic property so it persists
    const cur = ent.getDynamicProperty("bonusHearts") ?? 0;
    ent.setDynamicProperty("bonusHearts", cur + 1);
    // each "heart" = 2.0 health
    const newMax = Math.min(hp.effectiveMax + 2, 20);
    hp.setMaxValue(newMax);
    hp.setCurrentValue(hp.currentValue + 2);
    ent.sendMessage("§6[할로윈] §a최대 체력이 1칸 증가했습니다!");
  } else {
    ent.sendMessage("§6[할로윈] §a방어구가 피해를 흡수했습니다!");
  }
});