// Evo Duelist game data (all numbers the game uses). Source of truth for GoT-v2.html.
// Edit with editor.html (Data Editor) or by hand. Everything after "EVO_GAME_DATA = " must stay valid JSON (double quotes, no comments, no trailing commas).
// _notes = the notes and ⚠️ ASSUMPTION tags that were next to each table in the code.
window.EVO_GAME_DATA = {
  "CLASS_DATA": {
    "Warrior": {"name": "Warrior Trainee", "avatar": "🛡️", "atk": 15, "def": 9, "spd": 3, "hp": 120, "mp": 20, "skill": "slash"},
    "Mage": {"name": "Mage Apprentice", "avatar": "🧙‍♂️", "atk": 22, "def": 3, "spd": 2, "hp": 80, "mp": 50, "skill": "fireball"},
    "Rogue": {"name": "Novice Thief", "avatar": "🥷", "atk": 18, "def": 4, "spd": 5, "hp": 90, "mp": 25, "skill": "quick_strike"}
  },
  "CLASS_LV2": {
    "Berserker": {"line": "Warrior", "avatar": "🪓", "atk": 33, "def": 12, "spd": 5.5, "hp": 150, "mp": 30, "skill": "power_slash"},
    "Paladin": {"line": "Warrior", "avatar": "🛡️", "atk": 30, "def": 15, "spd": 4.5, "hp": 200, "mp": 30, "skill": "holy_strike"},
    "WuxiaHero": {"line": "Warrior", "avatar": "🗡️", "atk": 37, "def": 10, "spd": 4.5, "hp": 170, "mp": 40, "skill": "flying_sword", "name": "Wuxia Hero"},
    "Archmage": {"line": "Mage", "avatar": "🔥", "atk": 46, "def": 6, "spd": 4, "hp": 165, "mp": 70, "skill": "fire_tornado"},
    "Warden": {"line": "Mage", "avatar": "🔰", "atk": 28, "def": 12, "spd": 4.5, "hp": 150, "mp": 60, "skill": "guardian_golem"},
    "Warlock": {"line": "Mage", "avatar": "🕯️", "atk": 40, "def": 8, "spd": 4, "hp": 185, "mp": 90, "skill": "curse_bolt"},
    "Shadow": {"line": "Rogue", "avatar": "🌑", "atk": 22, "def": 10, "spd": 7.5, "hp": 135, "mp": 45, "skill": "shadow_strike"},
    "Assassin": {"line": "Rogue", "avatar": "🥷", "atk": 38, "def": 6, "spd": 6, "hp": 170, "mp": 35, "skill": "execute"},
    "Duelist": {"line": "Rogue", "avatar": "🤺", "atk": 29, "def": 12, "spd": 6.5, "hp": 155, "mp": 40, "skill": "riposte_thrust"}
  },
  "EVOLUTION": {
    "TABLE": {"Warrior": {"atk": "Berserker", "hp": "Paladin", "mp": "WuxiaHero"}, "Mage": {"atk": "Archmage", "hp": "Warden", "mp": "Warlock"}, "Rogue": {"atk": "Assassin", "hp": "Duelist", "mp": "Shadow"}},
    "TIE_ORDER": ["atk", "hp", "mp"],
    "HYBRID_MIN": 0.25,
    "HYBRID_STATS": ["atk", "mp"],
    "FORM3_MULT": 1.2
  },
  "LEVEL_UP": {
    "KEY_STAT_POINTS": 3,
    "FREE_POINTS": 3,
    "POINT_STATS": ["atk", "hp", "spd", "mp"],
    "POINT_VALUE": {"atk": 1, "hp": 4, "spd": 0.5, "mp": 3},
    "HP_REGEN_PER_POINT": 0.0001,
    "KEY_STAT": {"Warrior": "hp", "Mage": "atk", "Rogue": "atk"}
  },
  "PROGRESSION": {"EXP_PER_LEVEL": 100, "ULT_UNLOCK_TOTAL_EXP": 120, "MAX_EVOLUTIONS": 2, "STAGES_PER_PHASE": 6, "EXTRA_STAGE_STEP": 0.1},
  "PROVOKE_BASE": {"Warrior": 50, "Mage": 20, "Rogue": 30},
  "MONSTER_LEVEL": {"ENABLED": true, "PHASE_START": {"1": 1, "2": 5, "3": 9}, "LEVEL_PER_STAGE": null, "PHASE_SPAN": 2, "MAX_ABOVE_PLAYER": 2, "BOSS_MAX_ABOVE_PLAYER": 2, "START": {"hp": 108, "atk": 9, "def": 4, "spd": 2.5, "exp": 40, "gold": 25}, "GROWTH": {"hp": 1.19, "atk": 1.17, "exp": 1.05, "gold": 1.07}, "DEF_PER_LEVEL": 1.2, "SPD_PER_LEVEL": 0.2, "BOSS": {"hp": 1.3, "atk": 1.1, "def": 1.1, "spd": 1.1, "exp": 1.3, "gold": 1.5}},
  "ENEMY_TABLE": {
    "1-1": {"hp": 108, "atk": 9, "def": 4, "spd": 2.5, "exp": 40, "gold": 25},
    "1-2": {"hp": 144, "atk": 12, "def": 6, "spd": 2.5, "exp": 40, "gold": 25},
    "1-3": {"hp": 204, "atk": 15, "def": 8, "spd": 3, "exp": 60, "gold": 40, "unique": "rally_roar"},
    "2-1": {"hp": 260, "atk": 24, "def": 10, "spd": 3.5, "exp": 50, "gold": 35},
    "2-2": {"hp": 325, "atk": 29, "def": 12, "spd": 3.5, "exp": 50, "gold": 35},
    "2-3": {"hp": 429, "atk": 39, "def": 14, "spd": 4.5, "exp": 70, "gold": 55, "unique": "crushing_quake"},
    "3-1": {"hp": 470, "atk": 42, "def": 14, "spd": 4, "exp": 60, "gold": 45},
    "3-2": {"hp": 560, "atk": 48, "def": 16, "spd": 4, "exp": 60, "gold": 45},
    "3-3": {"hp": 690, "atk": 52, "def": 18, "spd": 5, "exp": 80, "gold": 70, "unique": "doom_flame"}
  },
  "SKILL_DB": {
    "slash": {"id": "slash", "name": "Slash", "kind": "normal", "mode": "active", "dmg": 20, "cd": 5, "mpUse": 7, "price": 30},
    "fireball": {"id": "fireball", "name": "Fireball", "kind": "normal", "mode": "active", "dmg": 35, "cd": 5, "mpUse": 18, "price": 30, "status": {"id": "burn", "chance": 0.3}},
    "quick_strike": {"id": "quick_strike", "name": "Quick Strike", "kind": "normal", "mode": "active", "dmg": 22, "cd": 4, "mpUse": 12, "price": 30},
    "power_smash": {"id": "power_smash", "name": "Power Smash", "kind": "normal", "mode": "active", "dmg": 30, "cd": 6, "mpUse": 10, "price": 30},
    "sharp_edge": {"id": "sharp_edge", "name": "Sharp Edge", "kind": "normal", "mode": "passive", "price": 30, "bonus": {"atk": 5}},
    "iron_skin": {"id": "iron_skin", "name": "Iron Skin", "kind": "normal", "mode": "passive", "price": 30, "bonus": {"def": 5}},
    "omega_buster": {"id": "omega_buster", "name": "Omega Buster", "kind": "ultimate", "mode": "active", "dmg": 70, "price": 60, "gauge": 100},
    "meteor_fall": {"id": "meteor_fall", "name": "Meteor Fall", "kind": "ultimate", "mode": "active", "dmg": 120, "price": 60, "gauge": 160},
    "last_stand": {"id": "last_stand", "name": "Last Stand", "kind": "ultimate", "mode": "passive", "price": 60, "bonus": {"hp": 30}},
    "power_slash": {"id": "power_slash", "name": "Power Slash", "kind": "normal", "mode": "active", "dmg": 50, "cd": 6, "mpUse": 14, "price": 30},
    "holy_strike": {"id": "holy_strike", "name": "Holy Strike", "kind": "normal", "mode": "active", "dmg": 62, "cd": 5, "mpUse": 15, "price": 30},
    "sword_qi": {"id": "sword_qi", "name": "Sword Qi", "kind": "normal", "mode": "active", "dmg": 62, "cd": 5, "mpUse": 18, "price": 30},
    "fire_spirit": {"id": "fire_spirit", "name": "Fire Spirit", "kind": "normal", "mode": "active", "dmg": 0, "cd": 12, "mpUse": 30, "price": 60, "summon": "fire_spirit"},
    "crimson_rage": {"id": "crimson_rage", "name": "Crimson Rage", "kind": "normal", "mode": "active", "dmg": 75, "cd": 7, "mpUse": 16, "price": 60},
    "arcane_nova": {"id": "arcane_nova", "name": "Arcane Nova", "kind": "normal", "mode": "active", "dmg": 110, "cd": 9, "mpUse": 40, "price": 120, "status": {"id": "burn", "chance": 0.6}},
    "fire_tornado": {"id": "fire_tornado", "name": "Fire Tornado", "kind": "normal", "mode": "active", "dmg": 70, "cd": 6, "mpUse": 28, "price": 30, "status": {"id": "burn", "chance": 0.5}},
    "guardian_bolt": {"id": "guardian_bolt", "name": "Guardian Bolt", "kind": "normal", "mode": "active", "dmg": 60, "cd": 5, "mpUse": 20, "price": 30, "status": {"id": "frost", "chance": 0.4}},
    "curse_bolt": {"id": "curse_bolt", "name": "Curse Bolt", "kind": "normal", "mode": "active", "dmg": 66, "cd": 5, "mpUse": 22, "price": 30, "status": {"id": "poison", "chance": 0.5}},
    "shadow_strike": {"id": "shadow_strike", "name": "Shadow Strike", "kind": "normal", "mode": "active", "dmg": 50, "cd": 6, "mpUse": 14, "price": 30, "status": {"id": "sleep", "chance": 0.25}},
    "execute": {"id": "execute", "name": "Execute", "kind": "normal", "mode": "active", "dmg": 70, "cd": 8, "mpUse": 20, "price": 30, "status": {"id": "death", "chance": 0.25}},
    "riposte_thrust": {"id": "riposte_thrust", "name": "Riposte Thrust", "kind": "normal", "mode": "active", "dmg": 50, "cd": 6, "mpUse": 16, "price": 30},
    "flying_sword": {"id": "flying_sword", "name": "flying_sword", "kind": "normal", "mode": "active", "dmg": 62, "cd": 5, "mpUse": 18, "price": 60},
    "guardian_golem": {"id": "guardian_golem", "name": "guardian_golem", "kind": "normal", "mode": "active", "dmg": 10, "cd": 20, "mpUse": 50, "price": 60, "bonus": {"def": 20}, "summon": "stone_golem"},
    "whirlwind": {"id": "whirlwind", "name": "Whirlwind", "kind": "normal", "mode": "active", "dmg": 30, "cd": 7, "mpUse": 14, "price": 60, "aoe": true},
    "flame_wave": {"id": "flame_wave", "name": "Flame Wave", "kind": "normal", "mode": "active", "dmg": 45, "cd": 7, "mpUse": 24, "price": 60, "aoe": true, "status": {"id": "burn", "chance": 0.2}},
    "blade_fan": {"id": "blade_fan", "name": "Blade Fan", "kind": "normal", "mode": "active", "dmg": 30, "cd": 6, "mpUse": 14, "price": 60, "aoe": true},
    "war_cry": {"id": "war_cry", "name": "War Cry", "kind": "normal", "mode": "active", "dmg": 0, "cd": 12, "mpUse": 15, "price": 60, "support": {"target": "team", "duration": 6, "atk": 0.2, "spd": 0.1}},
    "stone_skin": {"id": "stone_skin", "name": "Stone Skin", "kind": "normal", "mode": "active", "dmg": 0, "cd": 14, "mpUse": 15, "price": 60, "support": {"target": "self", "duration": 8, "def": 10, "shield": 0.15}},
    "meditate": {"id": "meditate", "name": "Meditate", "kind": "normal", "mode": "active", "dmg": 0, "cd": 12, "mpUse": 5, "price": 60, "support": {"target": "self", "duration": 6, "hpRegen": 0.02, "mpRegen": 0.05}}
  },
  "SKILL_LEARN": {
    "crimson_rage": {"classes": ["Berserker"]},
    "arcane_nova": {"classes": ["Archmage"], "minForm": 3},
    "slash": {"weapons": ["sword"]},
    "fireball": {"classes": ["Mage"]},
    "quick_strike": {"weapons": ["dagger"]},
    "power_smash": {"weapons": ["sword"]},
    "sharp_edge": {},
    "iron_skin": {},
    "omega_buster": {},
    "meteor_fall": {},
    "last_stand": {},
    "power_slash": {"weapons": ["sword"]},
    "holy_strike": {"weapons": ["sword"]},
    "sword_qi": {"weapons": ["sword"]},
    "fire_tornado": {"classes": ["Mage"]},
    "guardian_bolt": {"classes": ["Mage"]},
    "curse_bolt": {"classes": ["Mage"]},
    "shadow_strike": {"weapons": ["dagger"]},
    "execute": {"weapons": ["dagger"]},
    "riposte_thrust": {"weapons": ["sword", "dagger"]},
    "whirlwind": {"classes": ["Warrior"]},
    "flame_wave": {"classes": ["Mage"]},
    "blade_fan": {"classes": ["Rogue"]},
    "war_cry": {},
    "stone_skin": {},
    "meditate": {}
  },
  "CLASS_WEAPON": {"Warrior": "sword, dagger", "Mage": "staff", "Rogue": "dagger"},
  "EQUIP_DB": {
    "berserker_axe": {"name": "Berserker Axe", "slot": "weapon", "classes": ["Berserker"], "weapon": "sword", "stats": {"atk": 14, "hp": 15}},
    "ancient_necklet": {"name": "Ancient Necklet", "slot": "necklace", "minForm": 3, "stats": {"hp": 40, "atk": 4}},
    "sword": {"name": "Sword", "slot": "weapon", "classes": ["Warrior"], "weapon": "sword", "stats": {"atk": 8}},
    "wand": {"name": "Wand", "slot": "weapon", "classes": ["Mage"], "weapon": "staff", "stats": {"atk": 6, "mp": 15}},
    "dagger": {"name": "Dagger", "slot": "weapon", "classes": ["Rogue"], "weapon": "dagger", "stats": {"atk": 5, "spd": 0.5}},
    "chainmail": {"name": "Chainmail", "slot": "body", "classes": ["Warrior"], "stats": {"def": 6, "hp": 20, "spd": -0.5}},
    "robe": {"name": "Robe", "slot": "body", "classes": ["Mage"], "stats": {"def": 2, "mp": 20}},
    "cloth": {"name": "Cloth", "slot": "body", "classes": null, "stats": {"def": 3, "hp": 10}},
    "glove": {"name": "Glove", "slot": "hands", "classes": null, "stats": {"atk": 2, "def": 1}},
    "sandals": {"name": "Sandals", "slot": "shoes", "classes": null, "stats": {"spd": 0.5}},
    "sock": {"name": "Sock", "slot": "shoes", "classes": null, "stats": {"hp": 10}},
    "ring": {"name": "Ring", "slot": "ring", "classes": null, "stats": {"atk": 3}},
    "necklet": {"name": "Necklet", "slot": "necklace", "classes": null, "stats": {"hp": 20}}
  },
  "EQUIP_RANKS": {
    "C": {"mult": 1, "price": 30},
    "B": {"mult": 1.4, "price": 60},
    "A": {"mult": 1.9, "price": 120},
    "S": {"mult": 2.6, "price": 240}
  },
  "MERGE": {"MULT": 1.2},
  "DROP": {
    "SKILL": 35,
    "EQUIP": 65,
    "RANKS": {"C": 50, "B": 30, "A": 15, "S": 5}
  },
  "SHOP": {
    "SLOTS": 3,
    "EQUIP_SLOTS": 3,
    "SECRET_COST": 200,
    "SECRET_RANKS": {"B": 60, "A": 30, "S": 10},
    "REROLL_COST": 20,
    "RANKS": {"C": {"weight": 60, "price": 30}, "B": {"weight": 60, "price": 60}, "A": {"weight": 60, "price": 120}},
    "ITEMS": {"slash": {"rank": "C", "classes": ["Warrior"]}, "fireball": {"rank": "C", "classes": ["Mage"]}, "fire_spirit": {"rank": "B", "classes": ["Mage"]}, "crimson_rage": {"rank": "B", "classes": ["Berserker"]}, "arcane_nova": {"rank": "A", "classes": ["Archmage"]}, "quick_strike": {"rank": "C", "classes": ["Rogue"]}, "power_smash": {"rank": "C"}, "sharp_edge": {"rank": "B"}, "iron_skin": {"rank": "B"}, "power_slash": {"rank": "B", "classes": ["Warrior"]}, "holy_strike": {"rank": "B", "classes": ["Warrior"]}, "sword_qi": {"rank": "B", "classes": ["Warrior"]}, "fire_tornado": {"rank": "B", "classes": ["Mage"]}, "guardian_bolt": {"rank": "B", "classes": ["Mage"]}, "curse_bolt": {"rank": "B", "classes": ["Mage"]}, "shadow_strike": {"rank": "B", "classes": ["Rogue"]}, "execute": {"rank": "B", "classes": ["Rogue"]}, "riposte_thrust": {"rank": "B", "classes": ["Rogue"]}, "omega_buster": {"rank": "A"}, "meteor_fall": {"rank": "A"}, "last_stand": {"rank": "A"}, "flying_sword": {"rank": "B", "classes": ["Warrior"]}, "guardian_golem": {"rank": "B", "classes": ["Mage"]}, "whirlwind": {"rank": "B", "classes": ["Warrior"]}, "flame_wave": {"rank": "B", "classes": ["Mage"]}, "blade_fan": {"rank": "B", "classes": ["Rogue"]}, "war_cry": {"rank": "B"}, "stone_skin": {"rank": "B"}, "meditate": {"rank": "B"}}
  },
  "MONSTER_DB": {
    "slime": {"name": "Slime", "avatar": "🟢", "tier": "weak", "hpMult": 0.4, "atkMult": 0.4, "defMult": 0.5, "spdMult": 0.8, "reward": 0.5},
    "goblin": {"name": "Goblin", "avatar": "👺", "tier": "weak", "hpMult": 0.35, "atkMult": 0.5, "defMult": 0.6, "spdMult": 1, "reward": 0.5},
    "zombie": {"name": "Zombie", "avatar": "🧟", "tier": "weak", "hpMult": 0.4, "atkMult": 0.4, "defMult": 0.4, "spdMult": 0.7, "reward": 0.6, "undead": true},
    "bat": {"name": "Bat", "avatar": "🦇", "tier": "weak", "hpMult": 0.3, "atkMult": 0.4, "defMult": 0.3, "spdMult": 1.4, "reward": 0.5},
    "orc": {"name": "Orc", "avatar": "👹", "tier": "medium", "hpMult": 0.8, "atkMult": 0.8, "defMult": 1, "spdMult": 0.9, "reward": 1},
    "skeleton": {"name": "Skeleton", "avatar": "💀", "tier": "medium", "hpMult": 0.5, "atkMult": 0.9, "defMult": 0.6, "spdMult": 1, "reward": 1, "status": {"id": "poison", "chance": 0.2}, "undead": true},
    "dragon": {"name": "Dragon", "avatar": "🐉", "tier": "medium", "hpMult": 0.6, "atkMult": 1.2, "defMult": 1, "spdMult": 0.7, "reward": 1.2, "status": {"id": "burn", "chance": 0.3}}
  },
  "ENCOUNTERS": {
    "1": {"weakMin": 1, "weakMax": 2, "mediumMin": 0, "mediumMax": 0, "bossEscortMin": 0, "bossEscortMax": 0},
    "2": {"weakMin": 1, "weakMax": 1, "mediumMin": 1, "mediumMax": 1, "bossEscortMin": 1, "bossEscortMax": 1},
    "3": {"weakMin": 1, "weakMax": 1, "mediumMin": 1, "mediumMax": 2, "bossEscortMin": 1, "bossEscortMax": 1}
  },
  "MONSTER_SKILL_DB": {
    "heavy_hit": {"name": "Heavy Hit", "tier": "basic", "atkMult": 1.3, "cd": 10},
    "toxic_spit": {"name": "Toxic Spit", "tier": "basic", "atkMult": 0.8, "cd": 10, "status": {"id": "poison", "chance": 0.4}},
    "howl": {"name": "Howl", "tier": "basic", "atkMult": 0, "cd": 15, "support": {"target": "self", "duration": 6, "atk": 0.15}},
    "ground_slam": {"name": "Ground Slam", "tier": "medium", "atkMult": 1, "cd": 12, "aoe": true},
    "frost_breath": {"name": "Frost Breath", "tier": "medium", "atkMult": 1, "cd": 12, "status": {"id": "frost", "chance": 0.4}},
    "bone_shield": {"name": "Bone Shield", "tier": "medium", "atkMult": 0, "cd": 16, "support": {"target": "self", "duration": 8, "shield": 0.1}},
    "rally_roar": {"name": "Rally Roar", "tier": "unique", "atkMult": 0, "cd": 18, "support": {"target": "team", "duration": 8, "atk": 0.2, "spd": 0.1}},
    "crushing_quake": {"name": "Crushing Quake", "tier": "unique", "atkMult": 1.4, "cd": 12, "aoe": true, "status": {"id": "sleep", "chance": 0.2}},
    "doom_flame": {"name": "Doom Flame", "tier": "unique", "atkMult": 1.6, "cd": 14, "aoe": true, "status": {"id": "burn", "chance": 0.4}}
  },
  "MONSTER_SKILL_RULES": {
    "weak": {"basic": 1, "medium": 0, "unique": 0, "basicOrMedium": 0, "revivePct": 0.2},
    "medium": {"basic": 2, "medium": 0, "unique": 0, "basicOrMedium": 0, "revivePct": 0.5},
    "boss": {"basic": 0, "medium": 0, "unique": 1, "basicOrMedium": 2, "revivePct": 1}
  },
  "SUMMON_DB": {
    "stone_golem": {"name": "Stone Golem", "avatar": "🗿", "hp": 80, "atk": 8, "def": 10, "spd": 2, "provoke": 80, "duration": 15},
    "fire_spirit": {"name": "Fire Spirit", "avatar": "🔥", "hp": 40, "atk": 14, "def": 0, "spd": 4, "provoke": 20, "duration": 12, "status": {"id": "burn", "chance": 0.3}}
  },
  "STATUS": {
    "DB": {"sleep": {"name": "Sleep", "icon": "💤", "duration": 3}, "poison": {"name": "Poison", "icon": "☠️", "duration": 6, "tick": 1, "pctMaxHp": 0.02}, "burn": {"name": "Burn", "icon": "🔥", "duration": 4, "tick": 1, "atkPct": 0.25}, "frost": {"name": "Frost", "icon": "❄️", "duration": 5, "tick": 1, "atkPct": 0.1, "slow": 0.4}, "death": {"name": "Death", "icon": "💀", "duration": 5, "stacksToKill": 2}},
    "BOSS_IMMUNE": ["death"]
  },
  "BAG": {"START_SLOTS": 6, "SLOTS_PER_EVOLUTION": 3},
  "ULT_RULES": {"GAUGE_PER_HIT_DEALT": 15, "GAUGE_PER_HIT_TAKEN": 7},
  "BATTLE_RULES": {"SPD_K": 10, "TURN_INTERVAL": 1, "MAX_TIME": 300, "MIN_DMG": 1, "MAX_BASE_DEF_PCT": 90, "MP_REGEN_RATE": 0.05, "MIN_ACTION_INTERVAL": 1, "OVERDRIVE_RATE": 0.5, "CDR_PER_MP": 0.002, "CDR_MAX": 0.35, "TEAM_MAX": 3, "MONSTER_TEAM_MAX": 3, "RANDOM_MONSTERS": true, "AOE_DMG_MULT": 0.6, "MONSTER_SKILLS": true, "ENEMY_TARGET": "weighted", "REPLAY_MS_PER_SEC": 800, "FAST_SPEED": 2, "PREP_TIMER_SEC": 60, "PREP_TIMER_WARN_SEC": 10},
  "COMPANION": {"COST": 300, "MAX": 2, "SECOND_MULT": 2, "REVIVE_MULT": 0.7, "EQUIP_SLOTS": ["weapon", "body"], "SKILL_SLOT": 0, "EXP_SHARE": 1},
  "_notes": {"MONSTER_LEVEL": ["เลเวลมอนสเตอร์ (เจ้านาย 2026-12-07: ใช้เลเวลแทนการคูณค่า) · เลเวลด่าน = PHASE_START[phase] + (ด่าน − 1) × LEVEL_PER_STAGE (ปัดเศษ) · hp/atk/exp/gold = START × GROWTH^(เลเวล − 1) · def/spd = START + *_PER_LEVEL × (เลเวล − 1) · บอส × BOSS · ⚠️ ASSUMPTION ทุกค่า · LEVEL_PER_STAGE ว่าง = อัตโนมัติ PHASE_SPAN ÷ (ด่านต่อ Phase − 1) บอสเลเวลเท่าเดิมทุกจำนวนด่าน · MAX_ABOVE_PLAYER / BOSS_MAX_ABOVE_PLAYER = เลเวลมอนสเตอร์ไม่เกินเลเวลผู้เล่น + ค่านี้ (เจ้านาย 2026-12-07: ไม่สูงกว่าผู้เล่นมากเกินไป; ว่าง = ไม่จำกัด) ⚠️ ASSUMPTION +2"], "PROGRESSION": ["STAGES_PER_PHASE = จำนวนด่านต่อ Phase (ด่านสุดท้าย = บอส, ขั้นต่ำ 3) · เจ้านาย 2026-12-07: เพิ่มด่านให้ฟาร์มทอง/ของ ⚠️ ASSUMPTION 6 (runner ดีกว่า 4/5) · EXTRA_STAGE_STEP ใช้เฉพาะตอนปิดเลเวลมอนสเตอร์: ด่านเพิ่ม = แถวด่าน 2 × (1 + ค่านี้ × ลำดับ)"], "MONSTER_SKILL_DB": ["สกิลมอนสเตอร์ (เจ้านาย 2026-12-07) · tier = basic / medium / unique · ดาเมจ = ATK ของมอนสเตอร์ × atkMult (0 = ไม่โจมตี ใช้แค่ support) · cd = วินาทีจำลอง (ใช้ครั้งแรกเมื่อผ่าน cd ครึ่งหนึ่ง) · aoe / aoeMult / status / support ใช้รูปแบบเดียวกับสกิลผู้เล่น · บอสได้สกิล unique ตามคอลัมน์ unique ใน ENEMY_TABLE · ⚠️ ASSUMPTION ทุกชื่อและตัวเลข"], "MONSTER_SKILL_RULES": ["แต่ละ tier ของมอนสเตอร์ได้สกิลกี่อัน (เจ้านาย 2026-12-07): weak = basic 1 · medium = basic 2 · boss = unique 1 + สุ่มจาก basic/medium 2 (basicOrMedium) · revivePct = มอนสเตอร์ที่ undead (zombie / skeleton) ฟื้นคืนชีพ 1 ครั้งที่ % ของ HP สูงสุด: weak 20% / medium 50% / boss 100% · ⚠️ ASSUMPTION: ฟื้นได้ 1 ครั้งต่อไฟต์"], "CLASS_DATA": ["mp = ค่า Lv1 จาก 02_Classes_v2 (งาน C3: เพิ่ม MP เป็นสเตตัส ยังไม่มีผลในการต่อสู้จนกว่างาน D6)", "Warrior DEF 9 SPD 6, Mage SPD 5 = 02_Classes_v2 values (code had 8/5 and 6): ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md"], "EVOLUTION": ["สาย → อาชีพตามแต้มที่ใส่มากสุด (เฉพาะแต้มที่ผู้เล่นใส่เอง ไม่นับแต้ม key stat อัตโนมัติ)", "TIE_ORDER: แต้มเสมอ: ATK > HP > MP (ไม่ใส่แต้มเลย = ATK)", "HYBRID_MIN: ⚠️ ASSUMPTION (ในชีท): Warrior ที่ ATK และ MP ต่างก็ ≥ 25% → Wuxia Hero", "FORM3_MULT: ⚠️ ASSUMPTION: ร่าง 3 = base ของอาชีพ Lv2 × 1.2 จนกว่าจะมีตาราง Lv3 (Q10)", "Boss 2026-12-07: evolution still uses ATK / HP / MP (for now); SPD points do not decide the class", "HYBRID_STATS: Warrior with ATK and MP each ≥ HYBRID_MIN → Wuxia Hero"], "LEVEL_UP": ["POINT_VALUE: ⚠️ 1 แต้ม = +1 ATK / +4 HP / +3 MP (HP 5→4: ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md)", "KEY_STAT: ⚠️ Warrior = ความอึด, Mage/Rogue = โจมตี", "Boss 2026-12-07: SPD is assignable, +0.5 SPD per point. MP stays assignable (boss confirmed): cooldown cut + decides evolution", "HP_REGEN_PER_POINT: boss 2026-12-07: each HP point (free + key stat) regenerates 0.01% of max HP per simulated second (0.0001). Per assigned point (boss confirmed 2026-12-07)", "KEY_STAT Mage = atk (boss 2026-12-07, was mp)"], "PROGRESSION": ["ULT_UNLOCK_TOTAL_EXP: กติกาเดิม: ปลดล็อก Ultimate เมื่อ EXP สะสม ≥ 80", "MAX_EVOLUTIONS: Q10 (เจ้านายเลือก): วิวัฒนาการทุก Phase = จบ Phase 1 → ร่าง 2, จบ Phase 2 → ร่าง 3", "(ไม่วิวัฒนาการตอนจบ Phase สุดท้ายก่อน Tournament ตามงาน A6)"], "ENEMY_TABLE": ["ตอน MONSTER_LEVEL.ENABLED = true ค่า hp/atk/def/spd/exp/gold ในตารางนี้ไม่ถูกใช้ (คำนวณจากเลเวลแทน) ยังใช้คอลัมน์ unique / undead / status / immune · แถว p-3 = บอสของ Phase", "1-3: บอส", "2-3: บอส", "3-3: บอส", "atk/hp ×1.7/×1.2 (P1), ×2.4–2.8/×1.3 (P2), ×2.9–3/×1.45 (P3) from the B1 draft: ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md"], "MONSTER_DB": ["⚠️ ASSUMPTION ทุกค่า (เจ้านาย 2026-12-07: โซนมอนสเตอร์) · ด่านธรรมดา (ไม่ใช่บอส) สุ่มทีมมอนสเตอร์ · ค่าของมอนสเตอร์ = แถวของด่านใน ENEMY_TABLE × hpMult/atkMult/defMult/spdMult · tier = weak/medium · reward = ตัวคูณ EXP/ทอง (แถวด่าน × ผลรวม reward ของทีม) · status/immune ใส่ได้ · บอสยังใช้ ENEMY_TABLE ตัวเดียว"], "ENCOUNTERS": ["bossEscortMin/Max = ลูกน้อง tier weak ที่มากับบอส (เจ้านาย 2026-12-07: ตั้งแต่ Phase 2 มอนสเตอร์มากกว่า 1 ตัว) ค่าจากแถวด่านก่อนบอส · ⚠️ ASSUMPTION Phase 2–3 = 1 ตัว · 0 = บอสมาตัวเดียว", "กี่ตัวต่อ tier ในด่านธรรมดาของแต่ละ Phase (สุ่มระหว่าง Min–Max) · Phase 1 มีแต่ weak 1–2 · Phase 2 เพิ่ม medium 1 + weak 1 · Phase 3 ⚠️ ASSUMPTION medium 1 + weak 1–2 · รวมไม่เกิน BATTLE_RULES.MONSTER_TEAM_MAX"], "SUMMON_DB": ["⚠️ ASSUMPTION ทุกค่า · สกิลที่มี summon = id ในตารางนี้ เรียกตัวช่วยลงสนามเมื่อใช้สกิล (ฮีโร่เท่านั้น มีได้ทีละ 1 ตัว) · duration = วินาทีจำลองที่อยู่ในสนาม · provoke = โอกาสโดนศัตรูเลือกตี · status = สถานะที่โจมตีติดให้ศัตรู"], "SKILL_DB": ["aoe: true = ตีศัตรูทุกตัว แรงต่อเป้า × BATTLE_RULES.AOE_DMG_MULT (0.6) หรือ aoeMult ของสกิล (เจ้านาย 2026-12-07: AOE ต้องแรงน้อยกว่าสกิลเดี่ยว) · whirlwind / flame_wave / blade_fan ⚠️ ASSUMPTION ทุกตัวเลข", "support = สกิลสนับสนุน {target self|team, duration, atk, def, spd, hpRegen, mpRegen, shield}: atk/spd = สัดส่วนที่เพิ่ม (0.2 = +20%), def = base DEF% ที่บวก, hpRegen/mpRegen = สัดส่วนของค่าสูงสุดต่อวินาที, shield = โล่ = สัดส่วนของ HP สูงสุด · dmg 0 = ไม่โจมตี · war_cry / stone_skin / meditate = ตัวอย่าง ⚠️ ASSUMPTION", "power_smash: ⚠️ MP 10 (ชีทไม่มีค่า)", "Ultimate active: gauge = ขนาดเกจ ต่างกันตามแต่ละ Ultimate (D4) ⚠️ ASSUMPTION รอ B3", "C5: สกิลเริ่มต้นของ 9 อาชีพ Lv2 (dmg, MP use, CD จาก 02_Classes_v2; CD เป็นสมมติฐานในชีท) ⚠️ ราคา 30"], "SKILL_LEARN": ["classes ใส่ได้ทั้งสาย Lv1 และอาชีพ Lv2 (ผู้ที่วิวัฒนาการแล้วยังใช้ของสาย Lv1 เดิมได้) · minForm = ต้องถึงร่าง 2/3 (ร่าง 3 = จบ Phase 2) · ⚠️ ASSUMPTION ตัวอย่าง: crimson_rage (Berserker), arcane_nova (Archmage ร่าง 3)", "riposte_thrust: ท่าแทง = อาวุธระยะประชิด"], "EQUIP_RANKS": ["stats = ค่า rank C × mult · price = ราคาซื้อ (ขายได้ครึ่งหนึ่ง)", "mult C/B/A/S 1/1.4/1.9/2.6 (was 1/1.5/2.5/4): ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md"], "SHOP": ["SLOTS: จำนวน Skill Book ต่อด่าน", "EQUIP_SLOTS: C4: จำนวนอุปกรณ์ต่อด่าน ⚠️", "SECRET_COST: Secret Item ต่อการสุ่ม 1 ครั้ง (เจ้านาย)", "SECRET_RANKS: \"Rare ขึ้นไป\" ⚠️ ASSUMPTION: Rare = rank B ขึ้นไป · น้ำหนักสุ่ม 60/30/10 (สกิลไม่มี rank S จึงได้ B/A)", "REROLL_COST: ราคารีโรลร้าน (เจ้านายไม่ได้ระบุ ⚠️ ASSUMPTION · ตั้ง 0 = ฟรี)", "C: โอกาสสัมพัทธ์ 60 : 30 : 10", "rank ของแต่ละสกิล และ Class (สาย Lv1) ที่เห็นสกิลนี้ในร้าน · ไม่ระบุ classes = ทุก Class"], "BATTLE_RULES": ["AOE_DMG_MULT: สกิล AOE ตีศัตรูทุกตัว แรงต่อเป้า = (ATK + dmg) × ค่านี้ ก่อนหักเกราะ (เจ้านาย 2026-12-07: ต้องน้อยกว่าสกิลเดี่ยว) ⚠️ ASSUMPTION 0.6", "SPD_K: D2 (01_Rules ตกลงแล้ว): ระยะห่างต่อ action = K ÷ SPD วินาทีจำลอง · ค่า K = 10 ⚠️ ASSUMPTION", "TURN_INTERVAL: ใช้เมื่อไม่มีค่า SPD (เช่น หุ่นทดสอบ) = 1 วินาทีต่อ action แบบเดิม", "MAX_TIME: เกินเวลานี้ (วินาทีจำลอง) ถือว่าเสมอ = ผู้เล่นไม่ชนะ", "MIN_DMG: ⚠️ ASSUMPTION: ดาเมจขั้นต่ำต่อครั้ง", "MAX_BASE_DEF_PCT: ⚠️ ASSUMPTION: base DEF% สูงสุด กันไม่ให้อมตะ", "MP_REGEN_RATE: D6 (01_Rules ตกลงแล้ว): ฟื้น MP ต่อวินาที = MP สูงสุด × 0.27 (ค่าทดลอง) · เริ่มไฟต์ MP เต็ม", "ศัตรูเลือกเป้าหมายในทีมฮีโร่ (เจ้านาย 2026-12-07: ใช้ค่า Provoke Rate) ⚠️ ASSUMPTION รอเจ้านายยืนยันวิธี", "'weighted' = สุ่มถ่วงน้ำหนักตาม Provoke (ผลรวมไม่ต้อง 100% ระบบคิดสัดส่วนเอง) · 'highest' = ตีคนที่ Provoke สูงสุดเสมอ", "'alternate' = วนทีละคน · 'hero' = ตีฮีโร่คนเดียว", "TEAM_MAX: เจ้านาย 2026-12-07: ทีมฮีโร่ = ฮีโร่+Companion+Summon ไม่เกิน 3 (แถวล่าง 3 ช่อง) · ทีมมอนสเตอร์ไม่เกิน 3 (แถวบน) · แถวกลางว่าง", "REPLAY_MS_PER_SEC: ความเร็วตอนเล่นภาพบนจอ: 1 วินาทีจำลอง = 800 ms (เท่าเกมเดิม)", "FAST_SPEED: boss 2026-12-07: the ⏩ button plays the battle this many times faster (2 = 2x)", "PREP_TIMER_SEC: boss 2026-12-07: prep-phase countdown in real seconds; at 0 the fight starts by itself (0 = no timer). 60: ⚠️ ASSUMPTION", "PREP_TIMER_SEC (boss 2026-12-07 update): on time-up, points the player selected but did not confirm are NOT spent (they stay as free points); on the post-win prep screen before an evolution the timer also runs and at 0 the hero evolves with the stats confirmed so far", "PREP_TIMER_WARN_SEC: boss 2026-12-07: at this many seconds left the timer pulses red and the prep window border flashes as a caution", "MIN_ACTION_INTERVAL: boss 2026-12-07: nobody acts more than once per this many simulated seconds (1 = SPD 10 at K 10)", "OVERDRIVE_RATE: SPD above the cap turns into bonus damage on every hit (Overdrive): bonus = (SPD × MIN_ACTION_INTERVAL ÷ SPD_K − 1) × rate. Rate 0.5 = SPD 50% over the cap gives +25% damage. Name OVERDRIVE = boss 2026-12-07 · rate 0.5 ⚠️ ASSUMPTION", "CDR_PER_MP / CDR_MAX: boss 2026-12-07: each 1 MP (total MP stat) cuts skill cooldowns by 0.2%, cap 35% (boss approved 2026-12-07; was 0.05%)"], "CLASS_LV2": ["HP/DEF/ATK tuned so every Lv2 class has a similar Power index (DPS × EHP); glass cannons get extra ATK: ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md", "SPD cap + Overdrive pass 2026-12-07 (Rogue line lost speed): Assassin ATK 34→38, HP 150→170 · Duelist ATK 26→29 · Shadow ATK 24→20, DEF 10→8, HP 145→130: ⚠️ ASSUMPTION, see ai-docs/balance-rules.md", "SPD scale halved (boss 2026-12-07): every SPD value in this file (Lv1, Lv2, ENEMY_TABLE, EQUIP_DB, SUMMON_DB) is half of before so Overdrive comes later · Lv1 SPD W 3 / M 2 / R 5 (boss asked Mage 1, too slow: ⚠️ ASSUMPTION)", "Mage key stat ATK pass 2026-12-07 (Mage became the strongest line): Archmage ATK 48→46 HP 175→165 · Warden ATK 32→28 DEF 14→12 HP 180→150 · Warlock ATK 36→34 HP 180→165: ⚠️ ASSUMPTION", "After evolution went back to ATK/HP/MP (mp+shop bot): Warlock ATK 40 HP 185 · Shadow ATK 22 DEF 10 HP 135 · Wuxia Hero ATK 34→37: ⚠️ ASSUMPTION"], "EQUIP_DB": ["Dagger SPD 2→1 (item budget): ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md"], "STATUS": ["poison 3%→2% max HP per second (status budget ≤ 30% of caster DPS): ⚠️ ASSUMPTION F5 balance pass 2026-12-07, see ai-docs/balance-rules.md"]}
};
