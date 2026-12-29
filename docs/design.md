# Blood Lotus: Siam (ปทุมโลหิต: ล่าอสูรสยาม) — Game Design Document

**Version:** 2.0 (Grand Siam Eclipse Edition) · **Updated:** 2026-12-27 · **Engine:** Phaser 3 (Static ES Modules + HTML Overlay HUD)

---

## v2.0 Implementation Status Ledger

| Module / Track | Status | Target Files | Notes |
|---|---|---|---|
| **GDD v2.0 Modular Data Split** | `implemented` | [heroes.js](../src/data/heroes.js), [weapons.js](../src/data/weapons.js), [bosses.js](../src/data/bosses.js), [perksAndTalismans.js](../src/data/perksAndTalismans.js) | Complete modular split |
| **4 Playable Heroes & `[Q]` Ultimates** | `implemented` | [heroes.js](../src/data/heroes.js), [PlayScene.js](../src/scenes/PlayScene.js) | Captain Siam, Shaman Naree, Maha Thera Khongkha, Chakraphon |
| **12 Weapons & Elemental Reactions 2.0** | `implemented` | [weapons.js](../src/data/weapons.js), [PlayScene.js](../src/scenes/PlayScene.js) | Fan parry & Sai Sin pull, Bleed, Holy-Water Burn, Oil Inferno, Homing Brahmastra |
| **12 Roguelite Perks & 6 Meta Talismans (2 Slots)** | `implemented` | [perksAndTalismans.js](../src/data/perksAndTalismans.js), [gameRules.js](../src/rules/gameRules.js) | Full 12 perks + 2-slot talisman equipment |
| **Effekseer Multi-Layer VFX & WebGL Shockwave** | `implemented` | [vfxEngine.js](../src/render/vfxEngine.js), [BootScene.js](../src/scenes/BootScene.js) | Shipped (`OccultShockwavePipeline` + 5 procedural flipbooks) |
| **15 Character Aseprite Atlases & Adaptive HP** | `implemented` | [thaiContent.js](../src/data/thaiContent.js), [tuning.json](../tuning.json) | Complete |
| **8 Stages / 3 Acts, 8 Bosses, 8 Chapters, 5 Endings** | `implemented` | [stages.js](../src/data/stages.js), [storyScript.js](../src/data/storyScript.js) | 8 arenas + hazards + 8 bosses + 5 endings live |
| **Blood Moon Heat, Boss Rush & 64px Flow-Field** | `implemented` | [gameRules.js](../src/rules/gameRules.js), [flowField.js](../src/ai/flowField.js) | Boss Rush (8 bosses) + Blood Moon Heat (2× Merit) live |

---

## 1. Executive Summary & Core Vision

**Blood Lotus: Siam** is a Thai dark-fantasy top-down 2.5D twin-stick horde shooter for desktop and mobile browsers. During a millennial **Blood Eclipse** (*Suriyakhrat Si Lueat*), former fellow disciple **Dr. Mekha** shatters the four-corner yantra seal beneath Bangkok to erase death through forbidden Bio-Occult rites. Four exorcists—led by **Captain Siam** and **Shaman Naree**, joined by **Phra Maha Thera Khongkha** and **Chakraphon (Kuman-Tech Engineer)**—must fight through **8 chapters across 3 acts** and confront Dr. Mekha at the Blood Lotus Altar to trigger one of **5 endings**.

| Category | Specification |
| --- | --- |
| **Genre & Camera** | Top-down 2.5D dark-anime cyber-occult twin-stick horde shooter (Y-sorted sprites & landmarks: `depth = 10 + y * 0.01`) |
| **Target Audience** | Teen and core action-arcade / bullet-heaven players who enjoy fast horde combat and Thai horror folklore |
| **Platforms & Input** | Browser — Desktop (Keyboard + Mouse); Mobile responsive (dual touch sticks + action bar when viewport `< 680px`) |
| **Modes & Session** | **8-Stage Story Campaign** (~30–45 min/run), **Endless Survive** (`SURVIVE`), and **Boss Rush** |
| **Engine & Tech** | Phaser 3 (`Phaser.AUTO`, Arcade Physics, WebGL postFX bloom/vignette + `OccultShockwavePipeline`, WebAudio synth + WAV SFX, static ES modules + DOM HUD) — [main.js](../src/main.js) |
| **References** | *Alien Shooter* (dark flashlight horde tension), *Hades* (character story portraits, choice boons, crisp dash), *Vampire Survivors* (swarms, leveling perks, weapon synergies) |

### Design Pillars

* **Dark-Thai Occult Identity:** Every hero, monster, weapon, landmark, and procedural synth cue stems from Thai folklore twisted with cyber-alien bio-horror (sacred threads, yantra fans, cursed spirit houses, haunted songthaew boss).
* **Horde Readability Inside Darkness:** High-contrast flashlight cones, glowing ritual portals, red/blue ground telegraphs, and Y-sorted 2.5D depth keep swarms of ~150–200 enemies readable without brightening away horror tension.
* **Snappy Risk-Reward Combat:** Infinite-ammo **Yantra Iron Fan** melee/cone parries projectiles while players rotate through 11 additional firearms/spells/relics, chain **Perfect Dash (`Shift`)**, trigger **Elemental Reactions 2.0**, and unleash avatar ultimates (`Q`).
* **Meaningful Run & Meta Progression:** Pre-stage story choices, 12 draftable Roguelite Perks, high-risk Shrine Pacts, 8 collectible Lore Scrolls, persistent `merit` currency unlocking 6 Meta Talismans (2 equipped slots), and a **Blood Moon Heat** challenge system.

### Core Gameplay Loop

```text
Choose Hero & Story Buff → Fight Horde & Seal Portals → Collect Baht / Lore / Relics
         ↑                                                            │
Unlock Talismans (Merit) ← Defeat Stage Boss / Clear Wave ← Shop, Implants, Perks & Shrine Pacts
```

* **Micro (Seconds):** Move (`WASD`), aim & fire/slash (`Mouse` / touch stick), timed Dash (`Shift`) for invulnerability & Perfect Dash reload, manage flashlight (`F`) and giant firecracker (`Space`), build Kill Combo into **Fever Mode (Taba Taek)**.
* **Meso (Minutes):** Spend Baht in the Occult Shop on weapons, armor (3 tiers), medkits, auto-revive amulet (`เหรียญหลวงปู่คุ้มภัย`), **Kuman Thong** drones, or repeatable stat implants; draft 1 of 3 **Roguelite Perks** every 40 kills; bargain at `[E]` Cursed Shrines; defeat the stage boss with telegraphed attacks.
* **Macro (Between Sessions):** Earn persistent `merit` (every 5 kills and from Lore Scrolls) to unlock **6 permanent Talismans (`TALISMAN_META`, 2 active slots)**, fill the 11+ monster **Bestiary (`BESTIARY_ENTRIES`)**, save/resume active runs via `localStorage`, and push **Blood Moon Heat** modifiers for `2× Merit`.

---

## 2. Playable Heroes (4 Archetypes)

*(Base stats live in [heroes.js](../src/data/heroes.js) & [tuning.json](../tuning.json).)*

| # | Hero | Archetype | HP / Speed | Starting Weapons | Passive Ability | Avatar Ultimate (`[Q]`) |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | **Captain Siam** *(ผู้กองสยาม)* | Balanced Frontliner | 135 / 270 | **Yantra Iron Fan** (`∞`) + Twin Takrut Pistols | **Focused Mind:** Fan swings deflect enemy projectiles and build Fever gauge. | **Thao Wessuwan:** Giant mace slam unleashes a 360° shockwave and grants a golden shield. |
| **2** | **Shaman Naree** *(หมอผีนารี)* | Glass-Cannon Crit | 105 / 315 | **Consecrated Salt Shotgun** + Ritual Knife | **Shadow of the Lost:** Dash drops a poison mist & reduces Dash CD by 25%. | **Mae Thorani:** Sweeps the entire screen with sacred water, inflicting **Wet** on all enemies. |
| **3** | **Maha Thera Khongkha** *(มหาเถรคงคา)* | Control / Tank | 175 / 245 | **Yantra Iron Fan** + Sacred Thread SMG | **Sacred Thread:** Leaves glowing *sai sin* trails behind while moving, slowing enemies by 40%. | **Grand Yantra Dome:** Deploys a 6s golden dome that reflects projectiles and heals 25% HP. |
| **4** | **Chakraphon** *(จักรพล — ช่างกลกุมารา)* | Summoner / Techno-Occult | 120 / 280 | **Nine-Row Yantra Laser** + Fan | **Kuman Network:** Deploys up to 3 Kuman Thong drones simultaneously. | **Mecha-Hanuman:** Summons a colossal cyber-Hanuman slamming the ground 3 times with cyber-fire storms. |

---

## 3. Expanded Campaign: 8 Stages & 3 Acts

### Act I: Midnight in Bangkok

| Stage | Arena Theme (`key`) | Arena Hazard / Mechanic | Stage Boss |
| --- | --- | --- | --- |
| **1** | **Storm-Wracked Temple** (`storm_temple`) | Heavy rain + random blue lightning strikes | **Mutant Naga** *(นาคกลายพันธุ์)* |
| **2** | **Yaowarat Neon Alley** (`neon_alley`) | Flickering neon signs + narrow alleys for Flow-Field herding | **Cyber Phi Ta Khon** *(ขุนโจรผีตาโขนไซเบอร์)* |
| **3** | **Cursed Songthaew Depot** (`cursed_depot`) | Flammable oil spills + phantom songthaews cutting lanes | **Haunted Songthaew** *(แม่ย่านางรถ)* |

### Act II: Blood Basin & Cyber Citadel

| Stage | Arena Theme (`key`) | Arena Hazard / Mechanic | Stage Boss |
| --- | --- | --- | --- |
| **4** | **Phantom Floating Market** (`ghost_market`) | Moving wooden rafts + flooded canals (amplifies **Takrut Lightning**) | **Abyssal Krasue** *(กระสือสมุทรกลืนเมือง)* |
| **5** | **Blood Eclipse Swamp** (`blood_swamp`) | Low-lying poison mist + explosive blood lotus bulbs | **Five-Faced Colossal Pret** *(พญาเปรตห้าร่าง)* |
| **6** | **Bio-Occult Laboratory** (`cyber_lab`) | Timed laser gates + volatile bio-tanks | **Dr. Mekha (Mech-Lab Form)** |

### Act III: The Blood Lotus Altar

| Stage | Arena Theme (`key`) | Arena Hazard / Mechanic | Stage Boss |
| --- | --- | --- | --- |
| **7** | **Cursed Rama Bridge** (`cursed_bridge`) | Linear arena + howling wind gusts shifting players & bullets | **Twin Cyber-Yaksha** *(จตุรเทพยักษ์คู่)* |
| **8** | **Blood Lotus Sanctum** (`blood_sanctum`) | **Total Eclipse:** 80% darkness; flashlights & floor yantras illuminate combat | **Blood Lotus Deity Dr. Mekha** *(3 Phases)* |

---

## 4. Story Script: 8 Chapters & 5 Endings

- **8 Chapters across 3 Acts** ([storyScript.js](../src/data/storyScript.js)) linking Captain Siam, Shaman Naree, Maha Thera Khongkha, Chakraphon, and Dr. Mekha across all 8 stages with tactical pre-stage & boss-intro choices plus 8 collectible Lore Scrolls.
- **Five Multiple Endings:**
  1. **Protector of Siam** *(Standard Good)*: Beat Stage 8 Phase 2 and choose **Seal the Rift**.
  2. **Heir of the Blood Lotus** *(Dark)*: Accept `≥ 2` Shrine Pacts in the run, then choose **Absorb the Lotus**.
  3. **Return to Mortal** *(Bittersweet)*: Beat Stage 8 and choose **Destroy All Yantras & Sorcery**.
  4. **Cyber-Fusion** *(Sci-Fi Neutral)*: Clear Stage 6+ as Chakraphon or with `≥ 3` Drones/Implants, then choose **Build Cyber Cage**.
  5. **True Ending: Golden Eclipse** *(Canon True)*: Collect **all 8 Lore Scrolls** and defeat **Dr. Mekha Phase 3**.

---

## 5. Boss Design: Attack Patterns, Telegraphs & Phases

### Global Telegraph Rules

* **Solid Red / Glowing Border:** High-danger lunge or blast area (evade with `Shift` for **Perfect Dash**).
* **Flashing Blue / Purple:** Lightning, poison, or laser tied to arena hazards (water/oil/wind).
* **Short Drum/Bell Cue + White Flash (`0.25s`):** Window to parry projectiles with **Yantra Iron Fan** or trigger Perfect Dash.
* **Punish Window:** `1.0–1.8s` recovery after major attacks.

*(Full 8-boss roster specifications match the Phase 2 rollout in `stages.js` & `PlayScene.js`: Mutant Naga, Cyber Phi Ta Khon, Haunted Songthaew, Abyssal Krasue, Five-Faced Colossal Pret, Dr. Mekha Mech-Lab, Twin Cyber-Yaksha, and 3-Phase Blood Lotus Deity Dr. Mekha.)*

---

## 6. Weapon Balance (12 Weapons) & Elemental Reactions 2.0

Defined in [weapons.js](../src/data/weapons.js):

1. **Yantra Iron Fan** *(Melee, ∞)* — `110°` parry + Shroud-Bind Pull
2. **Ritual Knife** *(Melee, ∞)* — Dash slash + **Bleed** DoT
3. **Twin Takrut Pistols** *(Firearm)* — Dual combo builder
4. **Consecrated Salt Shotgun** *(Firearm)* — 6 pellets, heavy knockback
5. **Sacred Thread SMG** *(Firearm)* — Rapid fire applying **Sai Sin** slow
6. **Nine-Row Yantra Laser** *(Firearm)* — Armor-piercing line beam
7. **Takrut Lightning** *(Occult)* — Chains 4–6 foes, triggers **Wrathful Thunder** on Wet
8. **Boiling Holy-Water Wok** *(Occult)* — Cone fire/steam, triggers **Hellfire** & **Bangkok Inferno**
9. **Phiphong Poison Mist** *(Occult)* — Persistent 4s toxic zone priming explosions
10. **Giant Dragon Firecracker** *(Occult)* — `165px` blast & poison/oil ignition
11. **Brahmastra Bow** *(Relic)* — Homing sacred arrow ignoring wind
12. **Ancestral Hell** *(Relic)* — Full-arena spirit nova triggering active reactions

### Elemental Synergy Matrix 2.0

* **Water/Wet + Takrut Lightning → Wrathful Thunder:** `1.45×` damage with chained shock in a `150px` AoE.
* **Fire/Explosive + Poison Mist → Hellfire Detonation:** Ignites clouds for `145+ dmg` blast & knockback.
* **Oil Spill + Fire → Bangkok Inferno:** Ignites depot floors for 5s, burning enemies over time.
* **Sacred Thread (`Sai Sin`) + Yantra Fan → Shroud-Bind Pull:** Pulls linked enemies toward the fan strike cluster.

---

## 7. Roguelite Perks (12) & Meta Talismans (6)

Defined in [perksAndTalismans.js](../src/data/perksAndTalismans.js):

- **12 Roguelite Perks (Draft 1 of 3 every 40 kills):** *Merciless Chain, Hellfire Echo, Soul-Binding Pull, Elemental Catalyst, Mirror Deflection, Vengeful Blood, Whispering Step, Dimensional Pierce, Sacrificial Arrow, Consecrated Ammo, Kuman Overclock, Unbound Fever.*
- **6 Meta Talismans (`localStorage`, 2 Equipped Slots):** *Demon-Slaying Takrut (40), Occult-Ward Shell (60), Twin-Swan Yantra Cloth (75), Chinnabanchorn Bell (90), Mecha-Hoon Payon (110), Golden Eclipse Medallion (160, unlocks after 1 clear).*

---

## 8. Endgame, Audio-Visuals & Technical Architecture

* **Blood Moon Heat System:** Post-clear optional curses granting **`2× Merit`** and golden aura cosmetics.
* **Anime Cut-in Banners & Effekseer VFX:** Boss intros/`[Q]` cut-ins, traditional Thai percussion, WebGL `OccultShockwavePipeline` refraction, and 5 procedural multi-frame flipbook sheets ([vfxEngine.js](../src/render/vfxEngine.js)).
* **Phaser 3 Scalability:** Chunked Flow-Field grid ([flowField.js](../src/ai/flowField.js)), pooled combat decals/particles, and modular data registries (`heroes.js`, `weapons.js`, `perksAndTalismans.js`, `stages.js`, `storyScript.js`).

## Decisions & Change log

| ID | Date | Decision | Why | Affects |
|---|---|---|---|---|
| D-001 | 2026-12-27 | Phaser 3 + Arcade Physics + DOM HUD | Fast browser boot, WebGL shaders & responsive modals | [main.js](../src/main.js) |
| D-002 | 2026-12-27 | Dark-Thai Occult Roster & Folklore Weapons | Authentic cultural horror identity | [weapons.js](../src/data/weapons.js) |
| D-003 | 2026-12-27 | BFS Flow-Field + Modular v2.0 Registry | Scales swarms smoothly and separates data from `PlayScene` | [flowField.js](../src/ai/flowField.js) |

- **2.1 (2026-12-27):** Replaced vector-style `hero_singha`, `kuman_cyber`, and `yak_guardian` sprites with Dark-Anime painterly master PNGs ([BootScene.js](../src/scenes/BootScene.js)) baked into 24-frame sheets by [spriteAnimator.js](../src/render/spriteAnimator.js) after AI image quota exhaustion.
- **2.0 (2026-12-27):** Shipped complete **Grand Siam Eclipse Edition (v2.0)** across Phase 1 & Phase 2: modular registries ([heroes.js](../src/data/heroes.js), [weapons.js](../src/data/weapons.js), [bosses.js](../src/data/bosses.js), [perksAndTalismans.js](../src/data/perksAndTalismans.js)), 4 heroes with unique passives & `[Q]` ultimates, 12 weapons + Elemental Reactions 2.0, 12 Roguelite Perks, 6 Meta Talismans (2 active slots), 8 Stages/Bosses/Chapters with stage hazards, 5 Multiple Endings, Boss Rush (8 bosses), Blood Moon Heat (2× Merit), and 64px Flow-Field.
- **1.4 (2026-12-27):** Rebalanced monster & boss HP, progressive stage HP curve, `swarm.hpMult` tuning slider, and normalized `damageMult` to `1.0`.
- **1.3 (2026-12-27):** Overhauled combat & boss VFX ([vfxEngine.js](../src/render/vfxEngine.js)) with WebGL `OccultShockwavePipeline` and 5 procedural Effekseer-style flipbooks.
