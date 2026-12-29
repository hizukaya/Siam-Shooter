# Blood Lotus: Siam v2.0 — Dark-Anime Sprite Generation Prompts

**Style:** 2D Dark-Anime + Bold Crisp Black Ink Outlines + High-Contrast Cel-Shading  
**Pipeline:** Agent Sprite Forge (`master_still.py` / `generate2dsprite.py`) or `image-generator`  
**Chroma Key Rule:** Default `#00FF00` (`#FF00FF` recommended for green/cyan-heavy characters like `neon_nang_tani` and `cyber_phiphong` to avoid green color spill).

---

## Master Template & Negative Prompt

**Negative Prompt (All Characters):**

```text
photorealistic, 3D render, CGI, blurry, painterly soft edges, watercolor, background scenery, floor shadow, cast shadow, ground gradient, smoke bleeding onto background, outer glow spilling into background, green rim light, text, letters, numbers, labels, UI border, watermark, signature, cropped limbs, extra duplicate frames overlapping
```

**Camera / Layout Suffixes:**

- **Character Reference Sheet (`16:9`):**
  `turnaround character sheet layout, front view, 3/4 combat view, and back view spaced cleanly apart with wide flat gaps`
- **Game Sprite Pipeline (`3:2` or `16:9`):**
  `consistent top-down 3/4 action game sprite pose facing right, centered full body with generous empty padding around silhouette`

---

## Priority Queue (When Quota Is Limited)

1. **Key Bosses:** `blood_lotus_deity`, `haunted_songthaew`, `cyber_phi_ta_khon`
2. **Frequent Mobs:** `cyber_pop`, `mecha_kong_koi`, `cursed_nang_ram`
3. **Remaining New Mobs & Bosses:** `neon_nang_tani`, `neural_phi_am`, `rogue_black_kuman`, `signal_phrai`, `rider_reaper`, `blood_pong_khang`, `cell_tower_pret`, `cyber_phiphong`, `abyssal_krasue`, `colossal_pret`

---

## Part 1: 10 New Cyber-Occult Thai Ghosts

### 1. ผีปอบคลั่ง (`cyber_pop`)
```text
2D dark-anime game character sheet, Thai folklore cyber-occult horror monster "Cyber Pop", gaunt feral female ghoul with wild tangled black hair, glowing crimson eyes, bolted dark steel lower jaw with sharp rusted mechanical fangs, torn faded dark indigo Thai tube skirt (pha thung) stained with dark blood, exposed biomechanical veins on arms ending in jagged iron claws, feral hunched lunging posture, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no ground shadow, no green rim light, no text, wide spacing between front 3/4 and side views
```

### 2. นางตานีสายหมอก (`neon_nang_tani`) — *swap to `#FF00FF` if needed*
```text
2D dark-anime game character sheet, Thai folklore cyber-occult spirit "Neon Nang Tani", eerie floating banana-tree maiden with pale porcelain skin, tattered antique Thai sabai wrap and pleated skirt woven from translucent teal-cyan fiber-optic banana leaves, glowing cyan circuit veins along shoulders and vines, sharp mechanical whip-vines floating around waist, cold serene glowing amber eyes, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no ground shadow, no glow bleeding onto background, no text, front view and 3/4 action view cleanly separated
```

### 3. ผีอำเงามืด (`neural_phi_am`)
```text
2D dark-anime game character sheet, Thai cyber-occult ambush wraith "Neural Phi Am", shadowy silhouette entity draped in shredded deep-violet and matte-black ritual shroud, cracked white neural-interface visor across eyes with dangling fiber-optic cables wrapping its skull and neck, unnaturally long skeletal clawed hands reaching forward, tiny glowing crimson signal dots on chest core, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no cast shadow, no background haze, no text, front 3/4 and crouched pounce view spaced apart
```

### 4. ผีกองกอยจักรกล (`mecha_kong_koi`)
```text
2D dark-anime game character sheet, Thai folklore cyber-occult hopper monster "Mecha Kong Koi", small feral pale-grey forest imp with a single muscular leg fused to a heavy rusted titanium hydraulic spring piston and jagged talon foot, asymmetrical mechanical shoulder brace with hazard stripes, grinning mouth with tiny metallic teeth, glowing orange eyes, dynamic mid-hop coiled pose, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform flat background, no floor shadow, no text, front view, side hop view, and back view
```

### 5. นางรำต้องสาป (`cursed_nang_ram`)
```text
2D dark-anime game character sheet, Thai cyber-occult elite ghost "Cursed Nang Ram", haunting classical Thai dancer spirit wearing a cracked ornate gold chada headdress wired with glowing magenta micro-circuits, tattered crimson-and-gold brocade sabai costume adorned with traditional kanok patterns and shattered holographic lotus petals orbiting her wrists, graceful bent Thai dance fingers tipping into sharp dark metal nails, weeping dark mascara and glowing pale eyes, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no ground shadow, no text, front 3/4 dance pose and back view
```

### 6. กุมารดำไร้หัว (`rogue_black_kuman`)
```text
2D dark-anime game character sheet, Thai cyber-occult kamikaze construct "Rogue Black Kuman", small antique wooden-and-obsidian doll body wearing tattered crimson-black Thai loincloth (jongkraben) and cracked brass neck amulets, completely headless with severed neck collar venting dense purple-black toxic spark coils and glowing red warning LEDs, corrupted dark talisman paper wrapped across chest, frantically sprinting pose with arms outstretched, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no floor shadow, no smoke touching edges, no text, front 3/4 and side sprint view
```

### 7. พรายกระซิบคลื่นรบกวน (`signal_phrai`)
```text
2D dark-anime game character sheet, Thai cyber-occult disrupter spirit "Signal Phrai", slender levitating phantom wrapped in translucent indigo burial linen, head partially fused with vintage rusted radio antenna rods and a cracked rotary speaker mask over its mouth, tangled cassette tape ribbons and coaxial wires floating like hair, subtle electric-blue static rings tightly bound around torso, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no ground shadow, no background fog, no text, front 3/4 and side view cleanly spaced
```

### 8. ผีตายโหงหมวกกันน็อก (`rider_reaper`)
```text
2D dark-anime game character sheet, Thai urban cyber-occult charger monster "Rider Reaper", menacing undead street biker wearing a shredded dark-grey racing jacket patched with crimson cloth yantra tags and a cracked black full-face motorcycle helmet with glowing red eyes peering through the shattered visor, oil-slicked gauntlets gripping handlebars of a rusted spectral demonic motorbike frame leaking thick black engine oil and purple exhaust sparks, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform flat background, no ground shadow, no text, side 3/4 riding pose and front charging pose
```

### 9. ผีโป่งค่างเลือด (`blood_pong_khang`)
```text
2D dark-anime game character sheet, Thai folklore cyber-occult assassin beast "Blood Pong Khang", emaciated feral simian-humanoid horror clinging low on all fours, ash-white scarred skin splashed with dried dark crimson blood, spine reinforced with protruding steel brackets, glowing feral red eyes, extra-long curved bone-and-steel climbing claws dripping dark red, tattered amulet cord tied around waist, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no floor shadow, no text, crouched ambush view and airborne pounce view
```

### 10. เปรตเสาโทรเลข (`cell_tower_pret` — Mini-Boss)
```text
2D dark-anime game character sheet, Thai cyber-occult mini-boss "Cell-Tower Pret", towering impossibly tall skeletal giant with a rusted steel cellular transmission tower fused directly along its spine and ribcage, tangled power cables and glowing red warning beacons wrapped around overly long gaunt arms, tiny needle-like shrunken screaming mouth, yellow paper sak-yant talismans fluttering from steel struts, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no floor shadow, generous top padding for tall tower silhouette, no text, front 3/4 and back view
```

---

## Part 2: 6 Classic & Key Bosses

### 11. ขุนโจรผีตาโขนไซเบอร์ (`cyber_phi_ta_khon` — Stage 2 Boss)
```text
2D dark-anime game character sheet, Thai cyber-occult boss "Cyber Phi Ta Khon Bandit Lord", tall imposing outlaw spirit wearing an oversized painted Thai Phi Ta Khon wooden mask retrofitted with hot-magenta and cyan neon circuit trims, curved long nose fitted with a red optical laser sensor, layered tattered patchwork cloak woven from dark red and cobalt tribal strips with glowing yantra runes, wielding twin jagged cyber-daggers crackling with pink-red energy, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no cast shadow, no text, front 3/4 combat view and back view
```

### 12. ไซเบอร์ผีโพง (`cyber_phiphong`) — *swap to `#FF00FF` if needed*
```text
2D dark-anime game character sheet, Thai cyber-occult horror creature "Cyber Phiphong", twisted hunched Thai villager ghoul in torn muddy brown peasant shirt, intense glowing pale-amber yellow bioluminescent beams shining from hollow nostrils and sunken eyes, rusted pressurized bio-toxin canister strapped tightly to its back connected to a cracked breather tube leaking faint amber-yellow vapor, crooked gripping fingers, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform flat background, no floor shadow, no glow spilling onto background, no text, front 3/4 and back view
```

### 13. กระสือสมุทรกลืนเมือง (`abyssal_krasue` — Stage 4 Boss)
```text
2D dark-anime game character sheet, Thai cyber-occult floating boss "Abyssal Krasue", terrifying pale drowned woman's severed head with drenched swirling midnight-blue hair and barnacle-encrusted bronze collar, glowing crimson-violet eyes, trailing glowing red heart and twisted biomechanical intestines intertwined with translucent pulsing fiber-optic tendrils and spectral jellyfish fins beneath the neck, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no ground shadow, no aura bleeding onto background, no text, front 3/4 floating view and side profile
```

### 14. พญาเปรตห้าร่าง (`colossal_pret` — Stage 5 Boss)
```text
2D dark-anime game character sheet, Thai cyber-occult colossal boss "Five-Faced Colossal Pret", grotesque towering starved swamp giant with five distinct agonized screaming faces merging across its shoulders and chest, bloated dark charcoal ribcage fused with crimson blood-lotus roots, four massive disproportionately long gaunt arms ending in enormous muddy clawed hands, ancient bronze shackles broken at wrists, tattered swamp cloth around hips, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no floor shadow, no text, imposing front 3/4 view and rear view
```

### 15. แม่ย่านางรถ (`haunted_songthaew` — Stage 3 Boss)
```text
2D dark-anime game character sheet, Thai urban horror boss "Haunted Songthaew", demonic possessed vintage red-and-rusted Thai passenger pickup truck (songthaew), cracked windshield plastered with weathered gold paper yantra talismans, glaring crimson-violet headlights like angry eyes, rusted grill deformed into jagged steel teeth, spectral weeping passenger silhouettes visible in open rear cabin, purple occult exhaust pipes belching small dark-violet sparks strictly close to chassis, spinning worn tires, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform flat background, no ground shadow, no text, front 3/4 angled view and rear 3/4 view
```

### 16. เทพบุตรบัวโลหิต ดร.เมฆา (`blood_lotus_deity` — Final Boss)
```text
2D dark-anime game character sheet, Thai cyber-occult final boss "Blood Lotus Deity Dr. Mekha", charismatic sinister ex-doctor turned dark god, sleek black surgical coat fused with ornate dark-crimson Thai ritual robe and gold shoulder armor inscribed with ancient Khmer yantra glyphs, levitating above a giant opening mechanical crimson blood lotus throne, pale serene face with glowing blood-red third eye and cracked gold glasses, halo of a stark black-and-crimson solar eclipse ring directly behind head, twin floating articulated golden cyber-arms holding ritual blood beads, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform background, no floor shadow, no outer glow bleeding onto background, no text, front 3/4 commanding view and back view
```
